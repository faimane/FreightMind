import { Router, Request, Response } from "express";
import { generateInvoiceAndEmail, getInvoiceDownloadUrl, checkInvoiceExists } from "../services/invoiceService";
import { sendPaymentConfirmationEmail, sendInvoiceEmail } from "../services/mailer.js";
import { db } from "@db";
import { invoices } from "@shared/schema";
import crypto from "crypto";
import fetch from "node-fetch";

export const billingRouter = Router();

// PayPal webhook endpoint for payment capture events
billingRouter.post("/paypal/webhook", async (req: Request, res: Response) => {
  try {
    // 1) Extract webhook event data
    const event = req.body;
    const eventType = event?.event_type;
    
    console.log(`[PayPal Webhook] Received event: ${eventType}`);

    // Only process payment capture events
    if (eventType !== "CHECKOUT.ORDER.APPROVED" && eventType !== "PAYMENT.CAPTURE.COMPLETED") {
      return res.json({ ignored: true, message: `Ignoring event type: ${eventType}` });
    }

    // 2) Extract payment data from webhook payload
    const resource = event.resource;
    const orderId = resource?.id || resource?.supplementary_data?.related_ids?.order_id;
    const amount = parseInt(Math.round(parseFloat(resource?.amount?.value || "0") * 100).toString());
    const currency = resource?.amount?.currency_code || process.env.VITE_PAYPAL_CURRENCY || "USD";
    const email = resource?.payer?.email_address || resource?.payment_source?.paypal?.email_address;
    const customerName = resource?.payer?.name?.given_name || resource?.payer?.name?.full_name;

    if (!orderId || !email || !amount) {
      console.error("[PayPal Webhook] Missing required fields:", { orderId, email, amount });
      return res.status(400).json({ error: "Incomplete webhook data" });
    }

    // 3) Check for idempotency - skip if we already processed this order
    const alreadyProcessed = await checkInvoiceExists(orderId);
    if (alreadyProcessed) {
      console.log(`[PayPal Webhook] Order ${orderId} already processed, skipping`);
      return res.json({ ok: true, duplicate: true });
    }

    // 4) Try to link to shipment if custom_id was provided
    const shipmentId = resource?.custom_id ? parseInt(resource.custom_id) : null;

    // 5) Generate invoice and send email
    console.log(`[PayPal Webhook] Generating invoice for order ${orderId}`);
    const result = await generateInvoiceAndEmail({
      shipmentId: shipmentId || undefined,
      paypalOrderId: orderId,
      amountCents: amount,
      currency,
      customerEmail: email,
      customerName,
      description: shipmentId ? `FreightMind Shipment #${shipmentId}` : "FreightMind Service"
    });

    console.log(`[PayPal Webhook] Invoice generated: ${result.invoiceNumber}`);
    
    // Send payment confirmation email using new mailer system
    try {
      await sendPaymentConfirmationEmail(email, {
        customer: { name: customerName },
        payment: {
          transactionId: orderId,
          amount: (amount / 100).toFixed(2),
          currency: currency,
          method: 'PayPal',
          description: shipmentId ? `FreightMind Shipment #${shipmentId}` : "FreightMind Service",
          date: new Date().toLocaleDateString()
        },
        invoice: {
          downloadUrl: result.url
        },
        ...(shipmentId && {
          shipment: {
            trackingNumber: `FM-${shipmentId}`,
            origin: 'Origin',
            destination: 'Destination'
          }
        })
      });
      
      console.log(`[PayPal Webhook] Payment confirmation email sent to ${email}`);
    } catch (emailError) {
      console.error('[PayPal Webhook] Failed to send payment confirmation email:', emailError);
      // Don't fail the webhook if email fails
    }

    res.json({ 
      ok: true, 
      invoiceNumber: result.invoiceNumber,
      invoiceUrl: result.url 
    });

  } catch (error) {
    console.error("[PayPal Webhook] Error processing webhook:", error);
    res.status(500).json({ error: "Failed to process webhook" });
  }
});

// Download invoice endpoint
billingRouter.get("/invoices/:invoiceNumber/download", async (req: Request, res: Response) => {
  try {
    const { invoiceNumber } = req.params;
    
    // Get signed S3 URL or regenerate PDF
    const downloadUrl = await getInvoiceDownloadUrl(invoiceNumber);
    
    // Redirect to the signed URL
    res.redirect(downloadUrl);
  } catch (error) {
    console.error("Error downloading invoice:", error);
    
    if ((error as Error).message === "Invoice not found") {
      res.status(404).json({ error: "Invoice not found" });
    } else if ((error as Error).message === "Invoice download not available") {
      res.status(503).json({ error: "Invoice download service temporarily unavailable" });
    } else {
      res.status(500).json({ error: "Failed to generate invoice download" });
    }
  }
});

// Get invoice details endpoint
billingRouter.get("/invoices/:invoiceNumber", async (req: Request, res: Response) => {
  try {
    const { invoiceNumber } = req.params;
    
    const invoice = await db.query.invoices.findFirst({
      where: (invoices, { eq }) => eq(invoices.invoiceNumber, invoiceNumber)
    });
    
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }
    
    res.json({
      invoiceNumber: invoice.invoiceNumber,
      amount: (invoice.amountCents / 100).toFixed(2),
      currency: invoice.currency,
      tax: (invoice.taxCents / 100).toFixed(2),
      total: (invoice.totalCents / 100).toFixed(2),
      status: invoice.status,
      issuedAt: invoice.issuedAt,
      customerEmail: invoice.customerEmail,
      customerName: invoice.customerName
    });
  } catch (error) {
    console.error("Error fetching invoice:", error);
    res.status(500).json({ error: "Failed to fetch invoice" });
  }
});

// List invoices for a customer
billingRouter.get("/invoices", async (req: Request, res: Response) => {
  try {
    const { email } = req.query;
    
    if (!email || typeof email !== "string") {
      return res.status(400).json({ error: "Email parameter is required" });
    }
    
    const customerInvoices = await db.query.invoices.findMany({
      where: (invoices, { eq }) => eq(invoices.customerEmail, email),
      orderBy: (invoices, { desc }) => [desc(invoices.issuedAt)]
    });
    
    res.json({
      invoices: customerInvoices.map(inv => ({
        invoiceNumber: inv.invoiceNumber,
        amount: (inv.totalCents / 100).toFixed(2),
        currency: inv.currency,
        status: inv.status,
        issuedAt: inv.issuedAt,
        downloadUrl: `/api/billing/invoices/${inv.invoiceNumber}/download`
      }))
    });
  } catch (error) {
    console.error("Error listing invoices:", error);
    res.status(500).json({ error: "Failed to list invoices" });
  }
});