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

    if (data.documentType === 'commercial_invoice' || data.documentType === 'bill_of_lading') {
      doc.text(translations.value || 'Value (USD)', valueX, tableTop);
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
        doc.fontSize(8).text(item.dimensions, dimensionsX, currentY, { width: 70 });
      }
      
      if (item.hsCode) {
        doc.fontSize(8).text(item.hsCode, hsCodeX, currentY);
      }
      
      if (item.packageType) {
        doc.fontSize(8).text(`(${item.packageType})`, descriptionX, currentY + 12, { width: 140 });
      }

      if ((data.documentType === 'commercial_invoice' || data.documentType === 'bill_of_lading') && item.value) {
        doc.fontSize(9).text(formatCurrency(item.value, data.shipment.currency || 'USD'), valueX, currentY);
      }

      currentY += lineHeight;
    });

    // Bottom line
    doc.moveTo(50, currentY)
       .lineTo(550, currentY)
       .stroke();

    // Totals section for commercial invoice and BOL
    if (data.documentType === 'commercial_invoice' || data.documentType === 'bill_of_lading') {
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

    // Maritime details — shown only for sea/ocean transport
    if (data.shipment.transportMode === 'sea') {
      doc.moveDown(0.5);
      const mTitle = doc.y;
      doc.fontSize(12).text('Maritime Details', 50, mTitle, { underline: true });
      const mY = mTitle + 20;
      const vessel = data.shipment.vesselName
        ? data.shipment.vesselName + (data.shipment.voyageNumber ? ' / ' + data.shipment.voyageNumber : '')
        : '_______________';
      doc.fontSize(10)
         .text(`Port of Loading:     ${data.shipment.origin}`, 50, mY)
         .text(`Port of Discharge:   ${data.shipment.destination}`, 50, mY + 15)
         .text(`Vessel / Voyage:     ${vessel}`, 50, mY + 30)
         .text(`Container No:        ${data.shipment.containerNumber || '_______________'}`, 300, mY)
         .text(`Seal No:             ${data.shipment.sealNumber || '_______________'}`, 300, mY + 15)
         .text(`Incoterms:           ${data.terms?.freightTerms || '_______________'}`, 300, mY + 30)
         .text(`BOL Type:            Original / Seaway Bill`, 300, mY + 45);
      doc.y = mY + 65;
    }

    // Standard BOL terms and conditions text
    doc.moveDown(0.5);
    doc.fontSize(8).text(
      'This Bill of Lading is subject to the terms and conditions of FreightMind Logistics. ' +
      'The shipper certifies that the particulars on the face hereof are correct.',
      50, doc.y, { width: 500 }
    );
    doc.moveDown(0.5);

    // Full terms section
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
   * Packing List document — full items table with totals and customs section
   */
  private createPackingList(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.packingList);
    this.createParties(doc, data, translations);

    // Empty cargo guard
    if (!data.cargo || data.cargo.length === 0) {
      doc.fontSize(11).text(
        'No items recorded. Please update shipment cargo details.',
        50, doc.y + 15, { width: 500, align: 'center' }
      );
      doc.y += 50;
      this.createSignatureSection(doc, translations);
      return;
    }

    // ── Items Table ─────────────────────────────────────────────────────────
    doc.fontSize(12).text('Package Details', 50, doc.y, { underline: true });
    doc.moveDown(0.4);

    const tableTop = doc.y;
    const c = { no: 50, desc: 72, marks: 210, pkg: 285, gross: 330, net: 385, dim: 435 };

    doc.fontSize(8)
       .text('#',           c.no,    tableTop)
       .text('Description', c.desc,  tableTop, { width: 133 })
       .text('Marks/Nos',   c.marks, tableTop, { width: 70 })
       .text('Packages',    c.pkg,   tableTop, { width: 40 })
       .text('Gross Wt',    c.gross, tableTop, { width: 50 })
       .text('Net Wt',      c.net,   tableTop, { width: 45 })
       .text('Dimensions',  c.dim,   tableTop, { width: 110 });

    doc.moveTo(50, tableTop + 13).lineTo(550, tableTop + 13).stroke();

    let currentY = tableTop + 20;
    let totalPackages = 0;
    let totalGrossWeight = 0;

    data.cargo.forEach((item, index) => {
      const desc   = item.description.length > 22 ? item.description.substring(0, 22) + '…' : item.description;
      const marks  = item.packageType || item.hsCode || '—';
      const pkgs   = `${item.quantity} ${item.unit}`;
      const grossWt = `${item.weight} kg`;
      const netWt   = `${(item.weight * 0.9).toFixed(1)} kg`;
      const dims    = item.dimensions || '—';

      doc.fontSize(8)
         .text(String(index + 1), c.no,    currentY)
         .text(desc,              c.desc,  currentY, { width: 133 })
         .text(marks,             c.marks, currentY, { width: 70 })
         .text(pkgs,              c.pkg,   currentY, { width: 40 })
         .text(grossWt,           c.gross, currentY, { width: 50 })
         .text(netWt,             c.net,   currentY, { width: 45 })
         .text(dims,              c.dim,   currentY, { width: 110 });

      totalPackages    += item.quantity;
      totalGrossWeight += item.weight;
      currentY += 18;
    });

    // Totals row
    doc.moveTo(50, currentY).lineTo(550, currentY).stroke();
    currentY += 5;
    doc.fontSize(9)
       .text('TOTALS',                               c.desc,  currentY)
       .text(String(totalPackages),                  c.pkg,   currentY)
       .text(`${totalGrossWeight.toFixed(2)} kg`,    c.gross, currentY)
       .text(`${(totalGrossWeight * 0.9).toFixed(2)} kg`, c.net, currentY);
    currentY += 20;
    doc.y = currentY;

    // ── Summary Section ──────────────────────────────────────────────────────
    doc.moveDown(0.8);
    doc.fontSize(12).text('Summary', 50, doc.y, { underline: true });
    const sumY = doc.y + 16;
    doc.fontSize(10)
       .text(`Total Packages:      ${totalPackages}`,                              50, sumY)
       .text(`Total Gross Weight:  ${totalGrossWeight.toFixed(2)} kg`,             50, sumY + 15)
       .text(`Total Net Weight:    ${(totalGrossWeight * 0.9).toFixed(2)} kg`,     50, sumY + 30)
       .text(`Total Volume:        ${data.shipment.dimensions || 'N/A'}`,          50, sumY + 45);
    doc.y = sumY + 65;

    // ── Customs Section ──────────────────────────────────────────────────────
    const allHsCodes = data.cargo.map(i => i.hsCode).filter(Boolean).join(', ') || '_______________';
    doc.fontSize(12).text('Customs Information', 50, doc.y, { underline: true });
    const cusY = doc.y + 16;
    doc.fontSize(10)
       .text('Country of Origin:    _______________', 50, cusY)
       .text(`HS Code(s):           ${allHsCodes}`,   50, cusY + 15)
       .text('Special Instructions: _______________', 50, cusY + 30);
    doc.y = cusY + 50;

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
    // Guard: if less than 200 px remain, start a fresh page to avoid blank overflow pages
    const margins = doc.page.margins as any;
    const bottomMargin = typeof margins?.bottom === 'number' ? margins.bottom : 50;
    const pageBottom = doc.page.height - bottomMargin;
    if (doc.y + 200 > pageBottom) {
      doc.addPage();
    }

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
    // Total space needed: 40 (gap) + 130 (two rows * 80px each, last ends at +50)
    const neededHeight = 180;
    const margins = doc.page.margins as any;
    const bottomMargin = typeof margins?.bottom === 'number' ? margins.bottom : 50;
    const pageBottom = doc.page.height - bottomMargin;

    // If there isn't enough room for both signature rows, start a fresh page
    if (doc.y + neededHeight > pageBottom) {
      doc.addPage();
    }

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

    // Advance doc.y past all signature content so pdfkit doesn't add overflow blank pages
    doc.y = secondRowY + 70;
  }
}

// Create singleton instance
export const pdfGenerator = new PDFGenerator();