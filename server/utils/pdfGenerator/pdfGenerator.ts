/**
 * Core PDF Generator for FreightMind Logistics Documents
 */

import PDFDocument from 'pdfkit';
import { DocumentData, DocumentType } from './documentTypes';
import { getDocumentTranslations } from './translations';
import { formatDate, formatCurrency } from './formatters';

export class PDFGenerator {
  constructor() {}

  /**
   * Generate PDF document based on type and data
   */
  async generateDocument(data: DocumentData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50 });
        const chunks: Buffer[] = [];

        doc.on('data', (chunk: Buffer) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        // Generate document based on type
        this.createDocument(doc, data);
        
        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Create document content based on document type
   */
  private createDocument(doc: PDFKit.PDFDocument, data: DocumentData): void {
    const translations = getDocumentTranslations(data.language);
    
    switch (data.documentType) {
      case 'bill_of_lading':
        this.createBillOfLading(doc, data, translations);
        break;
      case 'commercial_invoice':
        this.createCommercialInvoice(doc, data, translations);
        break;
      case 'packing_list':
        this.createPackingList(doc, data, translations);
        break;
      case 'freight_invoice':
        this.createFreightInvoice(doc, data, translations);
        break;
      case 'delivery_order':
        this.createDeliveryOrder(doc, data, translations);
        break;
      case 'proof_of_delivery':
        this.createProofOfDelivery(doc, data, translations);
        break;
      default:
        this.createBillOfLading(doc, data, translations);
    }
  }

  /**
   * Create document header
   */
  private createHeader(doc: PDFKit.PDFDocument, data: DocumentData, translations: any, title: string): void {
    // Company header
    doc.fontSize(20).text(data.company.name, 50, 50);
    doc.fontSize(10)
       .text(data.company.address, 50, 80)
       .text(`${translations.phone}: ${data.company.phone}`, 50, 95)
       .text(`${translations.email}: ${data.company.email}`, 50, 110);

    // Document title and info
    doc.fontSize(16).text(title, 400, 50);
    doc.fontSize(10)
       .text(`${translations.documentId}: ${data.documentId}`, 400, 80)
       .text(`${translations.issueDate}: ${formatDate(data.issueDate)}`, 400, 95)
       .text(`${translations.trackingNumber}: ${data.shipment.trackingNumber}`, 400, 110);

    doc.moveDown(2);
  }

  /**
   * Create parties section with complete information including tax IDs
   */
  private createParties(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    const currentY = doc.y;
    
    // Shipper
    doc.fontSize(12).text(translations.shipper, 50, currentY, { underline: true });
    doc.fontSize(10)
       .text(data.shipper.name, 50, currentY + 20)
       .text(data.shipper.address, 50, currentY + 35);
    
    let shipperY = currentY + 50;
    if (data.shipper.phone) {
      doc.text(`${translations.phone}: ${data.shipper.phone}`, 50, shipperY);
      shipperY += 15;
    }
    if (data.shipper.email) {
      doc.text(`${translations.email}: ${data.shipper.email}`, 50, shipperY);
      shipperY += 15;
    }
    if (data.shipper.taxId) {
      doc.text(`${translations.taxId}: ${data.shipper.taxId}`, 50, shipperY);
      shipperY += 15;
    }
    if (data.shipper.contactPerson) {
      doc.text(`${translations.contact}: ${data.shipper.contactPerson}`, 50, shipperY);
      shipperY += 15;
    }

    // Consignee
    doc.fontSize(12).text(translations.consignee, 300, currentY, { underline: true });
    doc.fontSize(10)
       .text(data.consignee.name, 300, currentY + 20)
       .text(data.consignee.address, 300, currentY + 35);
    
    let consigneeY = currentY + 50;
    if (data.consignee.phone) {
      doc.text(`${translations.phone}: ${data.consignee.phone}`, 300, consigneeY);
      consigneeY += 15;
    }
    if (data.consignee.email) {
      doc.text(`${translations.email}: ${data.consignee.email}`, 300, consigneeY);
      consigneeY += 15;
    }
    if (data.consignee.taxId) {
      doc.text(`${translations.taxId}: ${data.consignee.taxId}`, 300, consigneeY);
      consigneeY += 15;
    }
    if (data.consignee.contactPerson) {
      doc.text(`${translations.contact}: ${data.consignee.contactPerson}`, 300, consigneeY);
      consigneeY += 15;
    }
    
    // Transport Information Section
    const maxY = Math.max(shipperY, consigneeY);
    if (data.vehicle || data.shipment.containerNumber || data.shipment.vesselName || data.shipment.flightNumber) {
      const transportY = maxY + 10;
      doc.fontSize(12).text(translations.vehicle || 'Transport Information', 50, transportY, { underline: true });
      let currentTransportY = transportY + 20;
      
      if (data.vehicle) {
        doc.fontSize(10)
           .text(`${translations.vehicleType || 'Vehicle'}: ${data.vehicle.type}`, 50, currentTransportY)
           .text(`${translations.plateNumber || 'Plate'}: ${data.vehicle.plateNumber}`, 50, currentTransportY + 15)
           .text(`Model: ${data.vehicle.model}`, 50, currentTransportY + 30);
        currentTransportY += 50;
      }
      
      if (data.shipment.containerNumber) {
        doc.fontSize(10).text(`${translations.containerNumber || 'Container'}: ${data.shipment.containerNumber}`, 300, transportY + 20);
      }
      
      if (data.shipment.sealNumber) {
        doc.fontSize(10).text(`${translations.sealNumber || 'Seal'}: ${data.shipment.sealNumber}`, 300, transportY + 35);
      }
      
      if (data.shipment.vesselName) {
        doc.fontSize(10).text(`${translations.vessel || 'Vessel'}: ${data.shipment.vesselName}`, 300, transportY + 50);
        if (data.shipment.voyageNumber) {
          doc.text(`${translations.voyage || 'Voyage'}: ${data.shipment.voyageNumber}`, 300, transportY + 65);
        }
      }
      
      if (data.shipment.flightNumber) {
        doc.fontSize(10).text(`${translations.flight || 'Flight'}: ${data.shipment.flightNumber}`, 300, transportY + 50);
      }
      
      doc.y = Math.max(currentTransportY, transportY + 80);
    } else {
      doc.y = maxY + 20;
    }
    
    doc.moveDown();
  }

  /**
   * Create comprehensive cargo table with HS codes, dimensions, and values
   */
  private createCargoTable(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    const tableTop = doc.y;
    const descriptionX = 50;
    const quantityX = 200;
    const weightX = 260;
    const dimensionsX = 320;
    const hsCodeX = 400;
    const valueX = 480;

    // Table header
    doc.fontSize(10)
       .text(translations.description, descriptionX, tableTop)
       .text(translations.quantity, quantityX, tableTop)
       .text(translations.weight, weightX, tableTop)
       .text(translations.dimensions || 'Dimensions', dimensionsX, tableTop)
       .text(translations.hsCode || 'HS Code', hsCodeX, tableTop);

    if (data.documentType === 'commercial_invoice') {
      doc.text(translations.value, valueX, tableTop);
    }

    // Header line
    doc.moveTo(50, tableTop + 15)
       .lineTo(550, tableTop + 15)
       .stroke();

    let currentY = tableTop + 25;

    // Table rows with enhanced information
    data.cargo.forEach((item, index) => {
      const lineHeight = 30;
      
      doc.fontSize(9)
         .text(item.description.substring(0, 25) + (item.description.length > 25 ? '...' : ''), descriptionX, currentY, { width: 140 })
         .text(`${item.quantity} ${item.unit}`, quantityX, currentY)
         .text(`${item.weight} kg`, weightX, currentY);
      
      if (item.dimensions) {
        doc.text(item.dimensions, dimensionsX, currentY, { width: 70, fontSize: 8 });
      }
      
      if (item.hsCode) {
        doc.text(item.hsCode, hsCodeX, currentY, { fontSize: 8 });
      }
      
      if (item.packageType) {
        doc.fontSize(8).text(`(${item.packageType})`, descriptionX, currentY + 12, { width: 140 });
      }

      if (data.documentType === 'commercial_invoice' && item.value) {
        doc.fontSize(9).text(formatCurrency(item.value, data.shipment.currency || 'USD'), valueX, currentY);
      }

      currentY += lineHeight;
    });

    // Bottom line
    doc.moveTo(50, currentY)
       .lineTo(550, currentY)
       .stroke();

    // Totals section for commercial invoice
    if (data.documentType === 'commercial_invoice') {
      const totalWeight = data.cargo.reduce((sum, item) => sum + item.weight, 0);
      const totalValue = data.cargo.reduce((sum, item) => sum + (item.value || 0), 0);
      const totalQuantity = data.cargo.reduce((sum, item) => sum + item.quantity, 0);
      
      currentY += 15;
      doc.fontSize(10)
         .text(`${translations.totalPackages || 'Total Packages'}: ${totalQuantity}`, descriptionX, currentY)
         .text(`${translations.totalWeight || 'Total Weight'}: ${totalWeight} kg`, quantityX + 50, currentY)
         .text(`${translations.totalValue || 'Total Value'}: ${formatCurrency(totalValue, data.shipment.currency || 'USD')}`, valueX, currentY);
      
      currentY += 20;
    }

    doc.y = currentY + 20;
  }

  /**
   * Bill of Lading document
   */
  private createBillOfLading(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.billOfLading);
    this.createParties(doc, data, translations);

    // Route information
    doc.fontSize(12).text(translations.routeInformation || 'Route Information', 50, doc.y, { underline: true });
    doc.fontSize(10)
       .text(`${translations.origin || 'Origin'}: ${data.shipment.origin}`, 50, doc.y + 20)
       .text(`${translations.destination || 'Destination'}: ${data.shipment.destination}`, 50, doc.y + 35);

    doc.y += 60;
    
    // Cargo details
    doc.fontSize(12).text(translations.cargoDetails || 'Cargo Details', 50, doc.y, { underline: true });
    doc.moveDown();
    this.createCargoTable(doc, data, translations);

    // Terms and conditions
    this.createTermsSection(doc, data, translations);

    // Signature section
    this.createSignatureSection(doc, translations);
  }

  /**
   * Commercial Invoice document
   */
  private createCommercialInvoice(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.commercialInvoice);
    this.createParties(doc, data, translations);

    // Invoice details
    doc.fontSize(12).text(translations.invoiceDetails || 'Invoice Details', 50, doc.y, { underline: true });
    doc.moveDown();
    this.createCargoTable(doc, data, translations);

    // Calculate total
    const total = data.cargo.reduce((sum, item) => sum + (item.value || 0), 0);
    doc.fontSize(12).text(`${translations.total || 'Total'}: ${formatCurrency(total, data.shipment.currency || 'USD')}`, 400, doc.y);

    doc.moveDown(2);
    
    // Terms and conditions
    this.createTermsSection(doc, data, translations);

    this.createSignatureSection(doc, translations);
  }

  /**
   * Packing List document
   */
  private createPackingList(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.packingList);
    this.createParties(doc, data, translations);

    // Summary
    const totalPackages = data.cargo.length;
    const totalWeight = data.cargo.reduce((sum, item) => sum + item.weight, 0);

    doc.fontSize(12).text(translations.summary || 'Summary', 50, doc.y, { underline: true });
    doc.fontSize(10)
       .text(`${translations.totalPackages || 'Total Packages'}: ${totalPackages}`, 50, doc.y + 20)
       .text(`${translations.totalWeight || 'Total Weight'}: ${totalWeight} kg`, 50, doc.y + 35);

    doc.y += 60;

    // Package details
    doc.fontSize(12).text(translations.packageDetails || 'Package Details', 50, doc.y, { underline: true });
    doc.moveDown();
    this.createCargoTable(doc, data, translations);

    this.createSignatureSection(doc, translations);
  }

  /**
   * Freight Invoice document
   */
  private createFreightInvoice(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.freightInvoice);
    this.createParties(doc, data, translations);

    // Charges
    doc.fontSize(12).text(translations.charges || 'Charges', 50, doc.y, { underline: true });
    doc.moveDown();

    const chargeY = doc.y;
    doc.fontSize(10)
       .text(translations.description || 'Description', 50, chargeY)
       .text(translations.amount || 'Amount', 400, chargeY)
       .text(translations.currency || 'Currency', 500, chargeY);

    doc.moveTo(50, chargeY + 15)
       .lineTo(550, chargeY + 15)
       .stroke();

    let currentY = chargeY + 25;

    if (data.charges) {
      data.charges.forEach(charge => {
        doc.fontSize(9)
           .text(charge.description, 50, currentY)
           .text(charge.amount.toString(), 400, currentY)
           .text(charge.currency, 500, currentY);
        currentY += 20;
      });

      const total = data.charges.reduce((sum, charge) => sum + charge.amount, 0);
      doc.fontSize(12).text(`${translations.total || 'Total'}: ${total} ${data.charges[0]?.currency || 'USD'}`, 400, currentY + 10);
    }

    doc.y = currentY + 40;
    this.createSignatureSection(doc, translations);
  }

  /**
   * Delivery Order document
   */
  private createDeliveryOrder(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.deliveryOrder);
    this.createParties(doc, data, translations);

    // Delivery instructions
    doc.fontSize(12).text(translations.deliveryInstructions || 'Delivery Instructions', 50, doc.y, { underline: true });
    doc.fontSize(10).text(data.shipment.instructions || 'Standard delivery procedures apply', 50, doc.y + 20);

    doc.y += 60;

    // Cargo details
    doc.fontSize(12).text(translations.cargoDetails || 'Cargo Details', 50, doc.y, { underline: true });
    doc.moveDown();
    this.createCargoTable(doc, data, translations);

    this.createSignatureSection(doc, translations);
  }

  /**
   * Proof of Delivery document
   */
  private createProofOfDelivery(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.proofOfDelivery);
    this.createParties(doc, data, translations);

    // Delivery details
    doc.fontSize(12).text(translations.deliveryDetails || 'Delivery Details', 50, doc.y, { underline: true });
    doc.fontSize(10)
       .text(`${translations.deliveryDate || 'Delivery Date'}: ${formatDate(data.shipment.actualDelivery || new Date())}`, 50, doc.y + 20)
       .text(`${translations.receivedBy || 'Received By'}: ${data.consignee.contactPerson || data.consignee.name}`, 50, doc.y + 35);

    doc.y += 60;

    // Cargo details
    doc.fontSize(12).text(translations.cargoDetails || 'Cargo Details', 50, doc.y, { underline: true });
    doc.moveDown();
    this.createCargoTable(doc, data, translations);

    // Remarks
    doc.fontSize(12).text(translations.remarks || 'Remarks', 50, doc.y, { underline: true });
    doc.fontSize(10).text('Goods received in good condition without any damages.', 50, doc.y + 20);

    doc.y += 60;
    this.createSignatureSection(doc, translations);
  }

  /**
   * Create comprehensive terms and conditions section
   */
  private createTermsSection(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    doc.fontSize(12).text(translations.terms || 'Terms and Conditions', 50, doc.y, { underline: true });
    
    let currentY = doc.y + 20;
    
    // Payment terms
    if (data.terms?.paymentTerms) {
      doc.fontSize(10)
         .text(`${translations.paymentTerms || 'Payment Terms'}: ${data.terms.paymentTerms}`, 50, currentY);
      currentY += 15;
    }
    
    // Freight terms
    if (data.terms?.freightTerms) {
      doc.fontSize(10)
         .text(`${translations.freightTerms || 'Freight Terms'}: ${data.terms.freightTerms}`, 50, currentY);
      currentY += 15;
    }
    
    // Insurance terms
    if (data.terms?.insuranceTerms) {
      doc.fontSize(10)
         .text(`${translations.insuranceTerms || 'Insurance Terms'}: ${data.terms.insuranceTerms}`, 50, currentY);
      currentY += 15;
    }
    
    // Special instructions
    if (data.terms?.specialInstructions) {
      doc.fontSize(10)
         .text(`${translations.specialInstructions || 'Special Instructions'}: ${data.terms.specialInstructions}`, 50, currentY);
      currentY += 15;
    }
    
    // General terms
    if (data.terms?.generalTerms) {
      doc.fontSize(10)
         .text(`General Terms: ${data.terms.generalTerms}`, 50, currentY, { width: 500 });
      currentY += 30;
    }
    
    // Liability terms
    if (data.terms?.liabilityTerms) {
      doc.fontSize(10)
         .text(`Liability: ${data.terms.liabilityTerms}`, 50, currentY, { width: 500 });
      currentY += 30;
    }
    
    // Force majeure terms
    if (data.terms?.forceMapleureTerms) {
      doc.fontSize(10)
         .text(`Force Majeure: ${data.terms.forceMapleureTerms}`, 50, currentY, { width: 500 });
      currentY += 30;
    }
    
    doc.y = currentY;
  }

  /**
   * Create comprehensive signature section with all signature types
   */
  private createSignatureSection(doc: PDFKit.PDFDocument, translations: any): void {
    const signatureY = doc.y + 40;
    
    // First row: Driver and Recipient signatures
    doc.fontSize(10)
       .text(translations.driverSignature || 'Driver Signature', 50, signatureY)
       .text('_________________________', 50, signatureY + 30)
       .text(translations.date || 'Date: _______________', 50, signatureY + 50);

    doc.fontSize(10)
       .text(translations.recipientSignature || 'Recipient Signature', 300, signatureY)
       .text('_________________________', 300, signatureY + 30)
       .text(translations.date || 'Date: _______________', 300, signatureY + 50);
    
    // Second row: Shipper and Carrier signatures
    const secondRowY = signatureY + 80;
    
    doc.fontSize(10)
       .text(translations.shipperSignature || 'Shipper Signature', 50, secondRowY)
       .text('_________________________', 50, secondRowY + 30)
       .text(translations.date || 'Date: _______________', 50, secondRowY + 50);

    doc.fontSize(10)
       .text(translations.carrierSignature || 'Carrier Signature', 300, secondRowY)
       .text('_________________________', 300, secondRowY + 30)
       .text(translations.date || 'Date: _______________', 300, secondRowY + 50);
  }
}

// Create singleton instance
export const pdfGenerator = new PDFGenerator();