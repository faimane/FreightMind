import PDFDocument from 'pdfkit';
import fs from 'fs';

export interface CMRTransportData {
  cmrNumber: string;
  date: string;
  carrierName: string;
  carrierAddress: string;
  driverName: string;
  vehicleRegistration: string;
  shipperName: string;
  shipperAddress: string;
  consigneeName: string;
  consigneeAddress: string;
  placeOfDelivery: string;
  cargo: {
    description: string;
    quantity: number;
    weight: number;
    packaging: string;
  }[];
  specialAgreements?: string;
  paymentInstructions?: string;
}

class CMRTransportTemplate {
  async generate(data: CMRTransportData, filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument();
        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Header
        doc.fontSize(20).text('CMR - ROAD TRANSPORT DOCUMENT', 50, 30, { align: 'center' });
        doc.fontSize(10).text('(Convention on the Contract for the International Carriage of Goods by Road)', 50, 55, { align: 'center' });
        doc.fontSize(12).text(`CMR No: ${data.cmrNumber}`, 50, 80);
        doc.text(`Date: ${data.date}`, 400, 80);

        // Carrier Information
        doc.fontSize(14).text('CARRIER:', 50, 110);
        doc.fontSize(10)
          .text(data.carrierName, 50, 130)
          .text(data.carrierAddress, 50, 145)
          .text(`Driver: ${data.driverName}`, 50, 160)
          .text(`Vehicle: ${data.vehicleRegistration}`, 50, 175);

        // Shipper Information
        doc.fontSize(14).text('SHIPPER:', 50, 200);
        doc.fontSize(10)
          .text(data.shipperName, 50, 220)
          .text(data.shipperAddress, 50, 235);

        // Consignee Information
        doc.fontSize(14).text('CONSIGNEE:', 300, 200);
        doc.fontSize(10)
          .text(data.consigneeName, 300, 220)
          .text(data.consigneeAddress, 300, 235);

        // Place of Delivery
        doc.fontSize(12).text(`PLACE OF DELIVERY: ${data.placeOfDelivery}`, 50, 270);

        // Cargo Table Header
        let yPosition = 300;
        doc.fontSize(12).text('GOODS DESCRIPTION', 50, yPosition);
        doc.text('QTY', 200, yPosition);
        doc.text('WEIGHT', 250, yPosition);
        doc.text('PACKAGING', 350, yPosition);

        // Draw line under header
        doc.moveTo(50, yPosition + 15)
          .lineTo(500, yPosition + 15)
          .stroke();

        yPosition += 30;

        // Cargo Items
        let totalWeight = 0;
        
        data.cargo.forEach((item, index) => {
          doc.fontSize(10)
            .text(item.description, 50, yPosition)
            .text(item.quantity.toString(), 200, yPosition)
            .text(`${item.weight} kg`, 250, yPosition)
            .text(item.packaging, 350, yPosition);
          
          totalWeight += item.weight;
          yPosition += 20;
        });

        // Total Weight
        yPosition += 10;
        doc.moveTo(50, yPosition)
          .lineTo(500, yPosition)
          .stroke();
        
        yPosition += 10;
        doc.fontSize(12).text(`TOTAL WEIGHT: ${totalWeight} kg`, 250, yPosition);

        // Special Agreements
        if (data.specialAgreements) {
          yPosition += 30;
          doc.fontSize(12).text('SPECIAL AGREEMENTS:', 50, yPosition);
          doc.fontSize(10).text(data.specialAgreements, 50, yPosition + 15);
        }

        // Payment Instructions
        if (data.paymentInstructions) {
          yPosition += 40;
          doc.fontSize(12).text('PAYMENT INSTRUCTIONS:', 50, yPosition);
          doc.fontSize(10).text(data.paymentInstructions, 50, yPosition + 15);
        }

        // CMR Convention Notice
        yPosition += 50;
        doc.fontSize(8).text('This document is subject to the CMR Convention. The carrier\'s liability is limited as provided in the Convention.', 50, yPosition);

        // Signature Section
        yPosition += 30;
        doc.fontSize(12).text('SHIPPER:', 50, yPosition);
        doc.text('CARRIER:', 200, yPosition);
        doc.text('CONSIGNEE:', 350, yPosition);
        
        yPosition += 15;
        doc.fontSize(10).text('Signature:', 50, yPosition);
        doc.text('Signature:', 200, yPosition);
        doc.text('Signature:', 350, yPosition);

        // Signature lines
        doc.moveTo(50, yPosition + 30)
          .lineTo(150, yPosition + 30)
          .stroke();
        doc.moveTo(200, yPosition + 30)
          .lineTo(300, yPosition + 30)
          .stroke();
        doc.moveTo(350, yPosition + 30)
          .lineTo(450, yPosition + 30)
          .stroke();

        yPosition += 40;
        doc.fontSize(10).text('Date:', 50, yPosition);
        doc.text('Date:', 200, yPosition);
        doc.text('Date:', 350, yPosition);

        doc.end();
        
        stream.on('finish', () => resolve());
        stream.on('error', (error) => reject(error));
      } catch (error) {
        reject(error);
      }
    });
  }
}

export const cmrTransportTemplate = new CMRTransportTemplate();
