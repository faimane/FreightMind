import PDFDocument from 'pdfkit';
import fs from 'fs';

export interface ProofOfDeliveryData {
  shipmentId: string;
  deliveryDate: string;
  recipientName: string;
  recipientTitle?: string;
  driverName: string;
  deliveryAddress: string;
  deliveryNotes?: string;
  imagePath?: string;
  deliveredAt: string;
}

class ProofOfDeliveryTemplate {
  async generate(data: ProofOfDeliveryData, filePath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument();
        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Header
        doc.fontSize(20).text('PROOF OF DELIVERY', 50, 50, { align: 'center' });
        doc.fontSize(12).text(`Shipment ID: ${data.shipmentId}`, 50, 80);
        doc.text(`Delivery Date: ${data.deliveryDate}`, 400, 80);

        // Delivery Information
        doc.fontSize(14).text('DELIVERY DETAILS:', 50, 120);
        doc.fontSize(10)
          .text(`Delivered to: ${data.recipientName}`, 50, 140)
          .text(`Title: ${data.recipientTitle || 'N/A'}`, 50, 155)
          .text(`Address: ${data.deliveryAddress}`, 50, 170)
          .text(`Driver: ${data.driverName}`, 50, 185)
          .text(`Delivered at: ${new Date(data.deliveredAt).toLocaleString()}`, 50, 200);

        // Delivery Notes
        let yPosition = 230;
        if (data.deliveryNotes) {
          doc.fontSize(12).text('DELIVERY NOTES:', 50, yPosition);
          doc.fontSize(10).text(data.deliveryNotes, 50, yPosition + 15);
          yPosition += 60;
        }

        // Image section
        if (data.imagePath && fs.existsSync(data.imagePath)) {
          try {
            doc.fontSize(12).text('DELIVERY PHOTO:', 50, yPosition);
            doc.image(data.imagePath, 50, yPosition + 20, {
              width: 300,
              height: 200,
              fit: [300, 200]
            });
            yPosition += 240;
          } catch (imageError) {
            console.warn('Could not include image in PDF:', imageError);
            doc.fontSize(10).text('Delivery photo available separately', 50, yPosition + 15);
            yPosition += 30;
          }
        }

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

        yPosition += 60;
        doc.fontSize(12).text('DRIVER SIGNATURE:', 50, yPosition);
        doc.text('DATE:', 300, yPosition);
        
        // Signature lines
        doc.moveTo(50, yPosition + 30)
          .lineTo(250, yPosition + 30)
          .stroke();
        doc.moveTo(300, yPosition + 30)
          .lineTo(450, yPosition + 30)
          .stroke();

        // Confirmation statement
        yPosition += 60;
        doc.fontSize(10).text('I acknowledge receipt of the above shipment in good condition.', 50, yPosition);

        doc.end();
        
        stream.on('finish', () => resolve());
        stream.on('error', (error) => reject(error));
      } catch (error) {
        reject(error);
      }
    });
  }
}

export const proofOfDeliveryTemplate = new ProofOfDeliveryTemplate();
