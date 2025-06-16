import PDFDocument from 'pdfkit';
import fs from 'fs';

export interface PackingListData {
  packingListNumber: string;
  date: string;
  shipperName: string;
  shipperAddress: string;
  consigneeName: string;
  consigneeAddress: string;
  packages: {
    packageNumber: string;
    description: string;
    quantity: number;
    weight: number;
    dimensions: string;
  }[];
  totalPackages: number;
  totalWeight: number;
}

class PackingListTemplate {
  async generate(data: PackingListData, filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument();
        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Header
        doc.fontSize(20).text('PACKING LIST', 50, 50, { align: 'center' });
        doc.fontSize(12).text(`Packing List No: ${data.packingListNumber}`, 50, 80);
        doc.text(`Date: ${data.date}`, 400, 80);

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

        // Packages Table Header
        let yPosition = 200;
        doc.fontSize(12).text('PKG NO', 50, yPosition);
        doc.text('DESCRIPTION', 100, yPosition);
        doc.text('QTY', 250, yPosition);
        doc.text('WEIGHT', 300, yPosition);
        doc.text('DIMENSIONS', 400, yPosition);

        // Draw line under header
        doc.moveTo(50, yPosition + 15)
          .lineTo(550, yPosition + 15)
          .stroke();

        yPosition += 30;

        // Package Items
        data.packages.forEach((pkg, index) => {
          doc.fontSize(10)
            .text(pkg.packageNumber, 50, yPosition)
            .text(pkg.description, 100, yPosition)
            .text(pkg.quantity.toString(), 250, yPosition)
            .text(`${pkg.weight} kg`, 300, yPosition)
            .text(pkg.dimensions, 400, yPosition);
          yPosition += 20;
        });

        // Totals
        yPosition += 20;
        doc.moveTo(50, yPosition)
          .lineTo(550, yPosition)
          .stroke();
        
        yPosition += 10;
        doc.fontSize(12)
          .text(`TOTAL PACKAGES: ${data.totalPackages}`, 50, yPosition)
          .text(`TOTAL WEIGHT: ${data.totalWeight} kg`, 300, yPosition);

        // Certification
        yPosition += 40;
        doc.fontSize(10).text('I hereby certify that this packing list is correct and complete.', 50, yPosition);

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

export const packingListTemplate = new PackingListTemplate();
