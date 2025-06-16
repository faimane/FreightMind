import PDFDocument from 'pdfkit';
import fs from 'fs';

export interface BillOfLadingData {
  shipperName: string;
  shipperAddress: string;
  consigneeName: string;
  consigneeAddress: string;
  billOfLadingNumber: string;
  shipmentDate: string;
  cargo: {
    description: string;
    quantity: number;
    weight: number;
    dimensions?: string;
  }[];
  specialInstructions?: string;
}

class BillOfLadingTemplate {
  async generate(data: BillOfLadingData, filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument();
        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Header
        doc.fontSize(20).text('BILL OF LADING', 50, 50, { align: 'center' });
        doc.fontSize(12).text(`Bill of Lading No: ${data.billOfLadingNumber}`, 50, 80);
        doc.text(`Date: ${data.shipmentDate}`, 400, 80);

        // Shipper Information
        doc.fontSize(14).text('SHIPPER:', 50, 120);
        doc.fontSize(10)
          .text(data.shipperName, 50, 140)
          .text(data.shipperAddress, 50, 155);

        // Consignee Information
        doc.fontSize(14).text('CONSIGNEE:', 300, 120);
        doc.fontSize(10)
          .text(data.consigneeName, 300, 140)
          .text(data.consigneeAddress, 300, 155);

        // Cargo Table Header
        let yPosition = 200;
        doc.fontSize(12).text('CARGO DESCRIPTION', 50, yPosition);
        doc.text('QTY', 250, yPosition);
        doc.text('WEIGHT (kg)', 300, yPosition);
        doc.text('DIMENSIONS', 400, yPosition);

        // Draw line under header
        doc.moveTo(50, yPosition + 15)
          .lineTo(550, yPosition + 15)
          .stroke();

        yPosition += 30;

        // Cargo Items
        data.cargo.forEach((item, index) => {
          doc.fontSize(10)
            .text(item.description, 50, yPosition)
            .text(item.quantity.toString(), 250, yPosition)
            .text(item.weight.toString(), 300, yPosition)
            .text(item.dimensions || 'N/A', 400, yPosition);
          yPosition += 20;
        });

        // Special Instructions
        if (data.specialInstructions) {
          yPosition += 20;
          doc.fontSize(12).text('SPECIAL INSTRUCTIONS:', 50, yPosition);
          doc.fontSize(10).text(data.specialInstructions, 50, yPosition + 15);
        }

        // Signature Section
        yPosition += 80;
        doc.fontSize(12).text('CARRIER SIGNATURE:', 50, yPosition);
        doc.text('DATE:', 300, yPosition);
        
        // Signature lines
        doc.moveTo(50, yPosition + 30)
          .lineTo(250, yPosition + 30)
          .stroke();
        doc.moveTo(300, yPosition + 30)
          .lineTo(450, yPosition + 30)
          .stroke();

        // Footer
        doc.fontSize(8).text('This Bill of Lading is subject to the terms and conditions on the reverse side.', 50, 750);

        doc.end();
        
        stream.on('finish', () => resolve());
        stream.on('error', (error) => reject(error));
      } catch (error) {
        reject(error);
      }
    });
  }
}

export const billOfLadingTemplate = new BillOfLadingTemplate();
