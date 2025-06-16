import PDFDocument from 'pdfkit';
import fs from 'fs';

export interface CommercialInvoiceData {
  invoiceNumber: string;
  invoiceDate: string;
  sellerName: string;
  sellerAddress: string;
  buyerName: string;
  buyerAddress: string;
  items: {
    description: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
  currency: string;
  totalAmount: number;
  paymentTerms?: string;
}

class CommercialInvoiceTemplate {
  async generate(data: CommercialInvoiceData, filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument();
        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Header
        doc.fontSize(20).text('COMMERCIAL INVOICE', 50, 50, { align: 'center' });
        doc.fontSize(12).text(`Invoice No: ${data.invoiceNumber}`, 50, 80);
        doc.text(`Date: ${data.invoiceDate}`, 400, 80);

        // Seller Information
        doc.fontSize(14).text('SELLER:', 50, 120);
        doc.fontSize(10)
          .text(data.sellerName, 50, 140)
          .text(data.sellerAddress, 50, 155);

        // Buyer Information
        doc.fontSize(14).text('BUYER:', 300, 120);
        doc.fontSize(10)
          .text(data.buyerName, 300, 140)
          .text(data.buyerAddress, 300, 155);

        // Items Table Header
        let yPosition = 200;
        doc.fontSize(12).text('DESCRIPTION', 50, yPosition);
        doc.text('QTY', 200, yPosition);
        doc.text('UNIT PRICE', 250, yPosition);
        doc.text('TOTAL', 350, yPosition);

        // Draw line under header
        doc.moveTo(50, yPosition + 15)
          .lineTo(450, yPosition + 15)
          .stroke();

        yPosition += 30;

        // Items
        data.items.forEach((item, index) => {
          doc.fontSize(10)
            .text(item.description, 50, yPosition)
            .text(item.quantity.toString(), 200, yPosition)
            .text(`${data.currency} ${item.unitPrice.toFixed(2)}`, 250, yPosition)
            .text(`${data.currency} ${item.totalPrice.toFixed(2)}`, 350, yPosition);
          yPosition += 20;
        });

        // Total
        yPosition += 20;
        doc.moveTo(50, yPosition)
          .lineTo(450, yPosition)
          .stroke();
        
        yPosition += 10;
        doc.fontSize(12).text(`TOTAL AMOUNT: ${data.currency} ${data.totalAmount.toFixed(2)}`, 250, yPosition);

        // Payment Terms
        if (data.paymentTerms) {
          yPosition += 40;
          doc.fontSize(12).text('PAYMENT TERMS:', 50, yPosition);
          doc.fontSize(10).text(data.paymentTerms, 50, yPosition + 15);
        }

        // Certification
        yPosition += 60;
        doc.fontSize(10).text('I hereby certify that this invoice shows the actual price of the goods described and that all particulars are true and correct.', 50, yPosition);

        // Signature Section
        yPosition += 40;
        doc.fontSize(12).text('SIGNATURE:', 50, yPosition);
        doc.text('DATE:', 300, yPosition);
        
        // Signature lines
        doc.moveTo(50, yPosition + 30)
          .lineTo(250, yPosition + 30)
          .stroke();
        doc.moveTo(300, yPosition + 30)
          .lineTo(450, yPosition + 30)
          .stroke();

        doc.end();
        
        stream.on('finish', () => resolve());
        stream.on('error', (error) => reject(error));
      } catch (error) {
        reject(error);
      }
    });
  }
}

export const commercialInvoiceTemplate = new CommercialInvoiceTemplate();
