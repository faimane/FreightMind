import PDFDocument from 'pdfkit';
import fs from 'fs';

export interface DeliveryOrderData {
  deliveryOrderNumber: string;
  date: string;
  carrierName: string;
  driverName: string;
  vehicleNumber: string;
  shipperName: string;
  shipperAddress: string;
  consigneeName: string;
  consigneeAddress: string;
  deliveryAddress: string;
  cargo: {
    description: string;
    quantity: number;
    weight: number;
  }[];
  specialInstructions?: string;
  deliveryDate: string;
}

class DeliveryOrderTemplate {
  async generate(data: DeliveryOrderData, filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument();
        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Header
        doc.fontSize(20).text('DELIVERY ORDER', 50, 50, { align: 'center' });
        doc.fontSize(12).text(`Delivery Order No: ${data.deliveryOrderNumber}`, 50, 80);
        doc.text(`Date: ${data.date}`, 400, 80);

        // Carrier and Driver Information
        doc.fontSize(14).text('CARRIER INFORMATION:', 50, 120);
        doc.fontSize(10)
          .text(`Carrier: ${data.carrierName}`, 50, 140)
          .text(`Driver: ${data.driverName}`, 50, 155)
          .text(`Vehicle: ${data.vehicleNumber}`, 50, 170);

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

        // Delivery Information
        doc.fontSize(14).text('DELIVERY DETAILS:', 50, 270);
        doc.fontSize(10)
          .text(`Delivery Address: ${data.deliveryAddress}`, 50, 290)
          .text(`Scheduled Delivery: ${data.deliveryDate}`, 50, 305);

        // Cargo Table Header
        let yPosition = 340;
        doc.fontSize(12).text('CARGO DESCRIPTION', 50, yPosition);
        doc.text('QUANTITY', 250, yPosition);
        doc.text('WEIGHT (kg)', 350, yPosition);

        // Draw line under header
        doc.moveTo(50, yPosition + 15)
          .lineTo(450, yPosition + 15)
          .stroke();

        yPosition += 30;

        // Cargo Items
        data.cargo.forEach((item, index) => {
          doc.fontSize(10)
            .text(item.description, 50, yPosition)
            .text(item.quantity.toString(), 250, yPosition)
            .text(item.weight.toString(), 350, yPosition);
          yPosition += 20;
        });

        // Special Instructions
        if (data.specialInstructions) {
          yPosition += 20;
          doc.fontSize(12).text('SPECIAL INSTRUCTIONS:', 50, yPosition);
          doc.fontSize(10).text(data.specialInstructions, 50, yPosition + 15);
        }

        // Delivery Confirmation Section
        yPosition += 60;
        doc.fontSize(12).text('DELIVERY CONFIRMATION:', 50, yPosition);
        doc.fontSize(10).text('Received in good condition by:', 50, yPosition + 20);

        // Signature Section
        yPosition += 40;
        doc.fontSize(12).text('RECIPIENT SIGNATURE:', 50, yPosition);
        doc.text('DATE:', 300, yPosition);
        
        // Signature lines
        doc.moveTo(50, yPosition + 30)
          .lineTo(250, yPosition + 30)
          .stroke();
        doc.moveTo(300, yPosition + 30)
          .lineTo(450, yPosition + 30)
          .stroke();

        yPosition += 50;
        doc.fontSize(12).text('DRIVER SIGNATURE:', 50, yPosition);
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

export const deliveryOrderTemplate = new DeliveryOrderTemplate();
