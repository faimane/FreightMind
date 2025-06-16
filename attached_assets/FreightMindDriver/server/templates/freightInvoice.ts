import PDFDocument from 'pdfkit';
import fs from 'fs';

export interface FreightInvoiceData {
  invoiceNumber: string;
  invoiceDate: string;
  carrierName: string;
  carrierAddress: string;
  shipperName: string;
  shipperAddress: string;
  origin: string;
  destination: string;
  shipmentDate: string;
  services: {
    description: string;
    quantity: number;
    rate: number;
    amount: number;
  }[];
  currency: string;
  subtotal: number;
  taxes?: number;
  totalAmount: number;
}

class FreightInvoiceTemplate {
  async generate(data: FreightInvoiceData, filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument();
        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Header
        doc.fontSize(20).text('FREIGHT INVOICE', 50, 50, { align: 'center' });
        doc.fontSize(12).text(`Invoice No: ${data.invoiceNumber}`, 50, 80);
        doc.text(`Date: ${data.invoiceDate}`, 400, 80);

        // Carrier Information
        doc.fontSize(14).text('CARRIER:', 50, 120);
        doc.fontSize(10)
          .text(data.carrierName, 50, 140)
          .text(data.carrierAddress, 50, 155);

        // Shipper Information
        doc.fontSize(14).text('SHIPPER:', 300, 120);
        doc.fontSize(10)
          .text(data.shipperName, 300, 140)
          .text(data.shipperAddress, 300, 155);

        // Shipment Details
        doc.fontSize(12).text('SHIPMENT DETAILS:', 50, 200);
        doc.fontSize(10)
          .text(`Origin: ${data.origin}`, 50, 220)
          .text(`Destination: ${data.destination}`, 50, 235)
          .text(`Shipment Date: ${data.shipmentDate}`, 50, 250);

        // Services Table Header
        let yPosition = 280;
        doc.fontSize(12).text('SERVICE DESCRIPTION', 50, yPosition);
        doc.text('QTY', 200, yPosition);
        doc.text('RATE', 250, yPosition);
        doc.text('AMOUNT', 350, yPosition);

        // Draw line under header
        doc.moveTo(50, yPosition + 15)
          .lineTo(450, yPosition + 15)
          .stroke();

        yPosition += 30;

        // Services
        data.services.forEach((service, index) => {
          doc.fontSize(10)
            .text(service.description, 50, yPosition)
            .text(service.quantity.toString(), 200, yPosition)
            .text(`${data.currency} ${service.rate.toFixed(2)}`, 250, yPosition)
            .text(`${data.currency} ${service.amount.toFixed(2)}`, 350, yPosition);
          yPosition += 20;
        });

        // Totals
        yPosition += 20;
        doc.moveTo(50, yPosition)
          .lineTo(450, yPosition)
          .stroke();
        
        yPosition += 10;
        doc.fontSize(12).text(`SUBTOTAL: ${data.currency} ${data.subtotal.toFixed(2)}`, 250, yPosition);
        
        if (data.taxes) {
          yPosition += 20;
          doc.text(`TAXES: ${data.currency} ${data.taxes.toFixed(2)}`, 250, yPosition);
        }
        
        yPosition += 20;
        doc.fontSize(14).text(`TOTAL AMOUNT: ${data.currency} ${data.totalAmount.toFixed(2)}`, 250, yPosition);

        // Payment Terms
        yPosition += 40;
        doc.fontSize(10).text('Payment is due within 30 days of invoice date.', 50, yPosition);

        // Signature Section
        yPosition += 40;
        doc.fontSize(12).text('AUTHORIZED SIGNATURE:', 50, yPosition);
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

export const freightInvoiceTemplate = new FreightInvoiceTemplate();
