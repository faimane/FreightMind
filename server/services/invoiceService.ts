import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import PDFDocument from "pdfkit";
import { db } from "@db";
import { invoices } from "@shared/schema";
import { randomUUID } from "crypto";
import * as postmarkEmail from "./postmark-email";
import { eq } from "drizzle-orm";

const s3Client = process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
  ? new S3Client({
      region: process.env.AWS_REGION || "us-east-1",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
      }
    })
  : null;

interface InvoiceOptions {
  shipmentId?: number;
  paypalOrderId?: string;
  amountCents: number;
  currency: string;
  customerEmail: string;
  customerName?: string;
  description?: string;
}

export async function generateInvoiceAndEmail(opts: InvoiceOptions) {
  try {
    const invoiceNumber = `${process.env.INVOICE_PREFIX || "FM"}-${Date.now()}`;
    const taxRate = parseFloat(process.env.TAX_RATE || "0");
    const taxCents = Math.round(opts.amountCents * taxRate);
    const totalCents = opts.amountCents + taxCents;

    // 1) Generate PDF in memory
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    
    doc.on("data", (chunk) => chunks.push(chunk));
    const pdfPromise = new Promise<Buffer>((resolve) => {
      doc.on("end", () => resolve(Buffer.concat(chunks)));
    });

    // Header
    doc.fontSize(24).text(process.env.COMPANY_NAME || "FreightMind", { align: "left" });
    doc.moveDown(0.5);
    doc.fontSize(10).fillColor("#666666");
    doc.text(process.env.COMPANY_ADDRESS || "N Gould St Ste R, Sheridan, WY 82801, USA");
    doc.moveDown();

    // Invoice title
    doc.fontSize(18).fillColor("#000000").text("INVOICE", { align: "right" });
    doc.moveDown(0.5);

    // Invoice details
    doc.fontSize(10).fillColor("#000000");
    doc.text(`Invoice Number: ${invoiceNumber}`, { align: "right" });
    doc.text(`Date: ${new Date().toLocaleDateString("en-US", { 
      year: "numeric", 
      month: "long", 
      day: "numeric" 
    })}`, { align: "right" });
    doc.moveDown(2);

    // Customer details
    doc.fontSize(12).text("Bill To:", { underline: true });
    doc.fontSize(10);
    doc.text(opts.customerName || opts.customerEmail);
    doc.text(opts.customerEmail);
    doc.moveDown(2);

    // Line items table
    doc.fontSize(10);
    const tableTop = doc.y;
    const tableHeaders = ["Description", "Amount"];
    const columnWidths = [400, 100];
    let currentY = tableTop;

    // Table header
    doc.font("Helvetica-Bold");
    doc.text(tableHeaders[0], 50, currentY);
    doc.text(tableHeaders[1], 450, currentY, { align: "right" });
    
    // Draw header line
    currentY += 20;
    doc.moveTo(50, currentY).lineTo(550, currentY).stroke();
    currentY += 10;

    // Table content
    doc.font("Helvetica");
    
    // Main item
    doc.text(opts.description || "FreightMind Service", 50, currentY);
    doc.text(`${(opts.amountCents / 100).toFixed(2)} ${opts.currency}`, 450, currentY, { align: "right" });
    currentY += 20;

    // Tax if applicable
    if (taxCents > 0) {
      doc.text(`Tax (${(taxRate * 100).toFixed(0)}%)`, 50, currentY);
      doc.text(`${(taxCents / 100).toFixed(2)} ${opts.currency}`, 450, currentY, { align: "right" });
      currentY += 20;
    }

    // Draw total line
    currentY += 10;
    doc.moveTo(350, currentY).lineTo(550, currentY).stroke();
    currentY += 10;

    // Total
    doc.font("Helvetica-Bold");
    doc.fontSize(12);
    doc.text("Total:", 350, currentY);
    doc.text(`${(totalCents / 100).toFixed(2)} ${opts.currency}`, 450, currentY, { align: "right" });

    // Footer
    doc.fontSize(8).fillColor("#666666");
    doc.text("Thank you for your business!", 50, 700, { align: "center" });
    
    // Add shipment reference if available
    if (opts.shipmentId) {
      doc.text(`Shipment Reference: ${opts.shipmentId}`, 50, 715, { align: "center" });
    }
    
    if (opts.paypalOrderId) {
      doc.text(`PayPal Order ID: ${opts.paypalOrderId}`, 50, 730, { align: "center" });
    }

    doc.end();
    const pdfBuffer = await pdfPromise;

    // 2) Upload to S3 if configured
    let s3Key: string | null = null;
    if (s3Client && process.env.BILLING_BUCKET) {
      s3Key = `invoices/${invoiceNumber}.pdf`;
      
      await s3Client.send(new PutObjectCommand({
        Bucket: process.env.BILLING_BUCKET,
        Key: s3Key,
        Body: pdfBuffer,
        ContentType: "application/pdf",
        Metadata: {
          invoiceNumber,
          customerEmail: opts.customerEmail,
          amount: opts.amountCents.toString(),
          currency: opts.currency
        }
      }));
    }

    // 3) Save to database
    const [invoice] = await db.insert(invoices).values({
      shipmentId: opts.shipmentId ?? null,
      paypalOrderId: opts.paypalOrderId ?? null,
      invoiceNumber,
      amountCents: opts.amountCents,
      currency: opts.currency,
      taxCents,
      totalCents,
      s3Key,
      status: "issued",
      customerEmail: opts.customerEmail,
      customerName: opts.customerName ?? null
    }).returning();

    // 4) Send email with invoice
    const invoiceUrl = `${process.env.APP_BASE_URL || "https://freightmind.co"}/api/billing/invoices/${invoiceNumber}/download`;
    
    // Use the existing postmark email service
    try {
      // For now, send without attachment if S3 is not configured
      // The user can download the invoice via the link
      await postmarkEmail.sendInvoiceEmail({
        to: opts.customerEmail,
        customerName: opts.customerName || "Customer",
        invoiceNumber,
        totalAmount: (totalCents / 100).toFixed(2),
        currency: opts.currency,
        invoiceUrl
      });
    } catch (emailError) {
      console.error("Failed to send invoice email:", emailError);
      // Don't fail the entire invoice generation if email fails
    }

    return {
      success: true,
      invoiceNumber,
      s3Key,
      url: invoiceUrl,
      invoice
    };
  } catch (error) {
    console.error("Error generating invoice:", error);
    throw error;
  }
}

export async function getInvoiceDownloadUrl(invoiceNumber: string): Promise<string> {
  // First, check if invoice exists in database
  const [invoice] = await db
    .select()
    .from(invoices)
    .where(eq(invoices.invoiceNumber, invoiceNumber))
    .limit(1);

  if (!invoice) {
    throw new Error("Invoice not found");
  }

  // If we have S3 configured and the invoice has an S3 key, generate a signed URL
  if (s3Client && invoice.s3Key && process.env.BILLING_BUCKET) {
    const command = new GetObjectCommand({
      Bucket: process.env.BILLING_BUCKET,
      Key: invoice.s3Key
    });
    
    // Generate a signed URL valid for 1 hour
    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
    return signedUrl;
  }

  // If no S3, we'd need to regenerate the PDF or store it locally
  throw new Error("Invoice download not available");
}

export async function checkInvoiceExists(paypalOrderId: string): Promise<boolean> {
  const existing = await db.query.invoices.findFirst({
    where: eq(invoices.paypalOrderId, paypalOrderId)
  });
  
  return !!existing;
}