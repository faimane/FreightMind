import PDFDocument from 'pdfkit';
import fs from 'fs';

export interface AirWaybillData {
  awbNumber: string;
  date: string;
  airlineName: string;
  flightNumber: string;
  shipperName: string;
  shipperAddress: string;
  consigneeName: string;
  consigneeAddress: string;
  originAirport: string;
  destinationAirport: string;
  cargo: {
    description: string;
    pieces: number;
    weight: number;
    dimensions?: string;
  }[];
  specialHandling?: string;
  declaredValue?: number;
  currency: string;
}

class AirWaybillTemplate {
  async generate(data: AirWaybillData, filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument();
        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Header
        doc.fontSize(20).text('AIR WAYBILL', 50, 50, { align: 'center' });
        doc.fontSize(12).text(`AWB No: ${data.awbNumber}`, 50, 80);
        doc.text(`Date: ${data.date}`, 400, 80);

        // Airline Information
        doc.fontSize(14).text('AIRLINE:', 50, 120);
        doc.fontSize(10)
          .text(`Airline: ${data.airlineName}`, 50, 140)
          .text(`Flight: ${data.flightNumber}`, 50, 155);

        // Route Information
        doc.fontSize(14).text('ROUTE:', 300, 120);
        doc.fontSize(10)
          .text(`From: ${data.originAirport}`, 300, 140)
          .text(`To: ${data.destinationAirport}`, 300, 155);

        // Shipper Information
        doc.fontSize(14).text('SHIPPER:', 50, 180);
        doc.fontSize(10)
          .text(data.shipperName, 50, 200)
          .text(data.shipperAddress, 50, 215);

        // Consignee Information
        doc.fontSize(14).text('CONSIGNEE:', 300, 180);
        doc.fontSize(10)
          .text(data.consigneeName, 300, 200)
          .text(data.consigneeAddress, 300, 215);

        // Cargo Table Header
        let yPosition = 250;
        doc.fontSize(12).text('CARGO DESCRIPTION', 50, yPosition);
        doc.text('PIECES', 200, yPosition);
        doc.text('WEIGHT (kg)', 250, yPosition);
        doc.text('DIMENSIONS', 350, yPosition);

        // Draw line under header
        doc.moveTo(50, yPosition + 15)
          .lineTo(500, yPosition + 15)
          .stroke();

        yPosition += 30;

        // Cargo Items
        let totalPieces = 0;
        let totalWeight = 0;
        
        data.cargo.forEach((item, index) => {
          doc.fontSize(10)
            .text(item.description, 50, yPosition)
            .text(item.pieces.toString(), 200, yPosition)
            .text(item.weight.toString(), 250, yPosition)
            .text(item.dimensions || 'N/A', 350, yPosition);
          
          totalPieces += item.pieces;
          totalWeight += item.weight;
          yPosition += 20;
        });

        // Totals
        yPosition += 10;
        doc.moveTo(50, yPosition)
          .lineTo(500, yPosition)
          .stroke();
        
        yPosition += 10;
        doc.fontSize(12)
          .text(`TOTAL PIECES: ${totalPieces}`, 50, yPosition)
          .text(`TOTAL WEIGHT: ${totalWeight} kg`, 250, yPosition);

        // Special Handling
        if (data.specialHandling) {
          yPosition += 30;
          doc.fontSize(12).text('SPECIAL HANDLING:', 50, yPosition);
          doc.fontSize(10).text(data.specialHandling, 50, yPosition + 15);
        }

        // Declared Value
        if (data.declaredValue) {
          yPosition += 40;
          doc.fontSize(12).text(`DECLARED VALUE: ${data.currency} ${data.declaredValue.toFixed(2)}`, 50, yPosition);
        }

        // Terms and Conditions
        yPosition += 40;
        doc.fontSize(8).text('This Air Waybill is subject to the rules and limitations relating to liability established by the Warsaw Convention.', 50, yPosition);

        // Signature Section
        yPosition += 30;
        doc.fontSize(12).text('SHIPPER SIGNATURE:', 50, yPosition);
        doc.text('AIRLINE SIGNATURE:', 300, yPosition);
        
        // Signature lines
        doc.moveTo(50, yPosition + 30)
          .lineTo(200, yPosition + 30)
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

export const airWaybillTemplate = new AirWaybillTemplate();
