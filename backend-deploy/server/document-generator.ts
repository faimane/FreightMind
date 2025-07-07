import PDFDocument from 'pdfkit';
import { Response } from 'express';

export interface DocumentData {
  shipmentId: string;
  trackingNumber: string;
  shipper: {
    name: string;
    address: string;
    city: string;
    country: string;
    phone: string;
    email: string;
  };
  consignee: {
    name: string;
    address: string;
    city: string;
    country: string;
    phone: string;
    email: string;
  };
  items: Array<{
    description: string;
    quantity: number;
    weight: number;
    value: number;
    hsCode?: string;
  }>;
  totalWeight: number;
  totalValue: number;
  currency: string;
  incoterms: string;
  portOfLoading: string;
  portOfDischarge: string;
  vesselVoyage?: string;
  containerNumber?: string;
  sealNumber?: string;
  freightCharges: number;
  insurance: number;
  otherCharges: number;
  issueDate: Date;
  loadingDate: Date;
  estimatedDelivery: Date;
  carrierName: string;
  carrierAddress: string;
  notifyParty?: {
    name: string;
    address: string;
    city: string;
    country: string;
  };
}

export class DocumentGenerator {
  private addHeader(doc: PDFKit.PDFDocument, title: string, documentNumber: string) {
    doc.fontSize(20).text('FreightMind Logistics', 50, 50);
    doc.fontSize(16).text(title, 50, 80);
    doc.fontSize(12).text(`Document #: ${documentNumber}`, 400, 50);
    doc.fontSize(10).text(`Issue Date: ${new Date().toLocaleDateString()}`, 400, 70);
    
    // Add line separator
    doc.moveTo(50, 110).lineTo(550, 110).stroke();
  }

  private addShipperConsigneeInfo(doc: PDFKit.PDFDocument, data: DocumentData, y: number) {
    // Shipper information
    doc.fontSize(12).text('SHIPPER:', 50, y, { underline: true });
    doc.fontSize(10)
       .text(data.shipper.name, 50, y + 20)
       .text(data.shipper.address, 50, y + 35)
       .text(`${data.shipper.city}, ${data.shipper.country}`, 50, y + 50)
       .text(`Phone: ${data.shipper.phone}`, 50, y + 65)
       .text(`Email: ${data.shipper.email}`, 50, y + 80);

    // Consignee information
    doc.fontSize(12).text('CONSIGNEE:', 300, y, { underline: true });
    doc.fontSize(10)
       .text(data.consignee.name, 300, y + 20)
       .text(data.consignee.address, 300, y + 35)
       .text(`${data.consignee.city}, ${data.consignee.country}`, 300, y + 50)
       .text(`Phone: ${data.consignee.phone}`, 300, y + 65)
       .text(`Email: ${data.consignee.email}`, 300, y + 80);

    return y + 110;
  }

  private addItemsTable(doc: PDFKit.PDFDocument, data: DocumentData, y: number) {
    const tableTop = y;
    const tableHeaders = ['Description', 'Qty', 'Weight (kg)', 'Value', 'HS Code'];
    const colWidths = [200, 50, 80, 80, 80];
    let x = 50;

    // Table headers
    doc.fontSize(10).fillColor('black');
    tableHeaders.forEach((header, i) => {
      doc.rect(x, tableTop, colWidths[i], 20).stroke();
      doc.text(header, x + 5, tableTop + 5, { width: colWidths[i] - 10 });
      x += colWidths[i];
    });

    // Table rows
    let currentY = tableTop + 20;
    data.items.forEach((item, index) => {
      x = 50;
      doc.rect(x, currentY, colWidths[0], 20).stroke();
      doc.text(item.description, x + 5, currentY + 5, { width: colWidths[0] - 10 });
      x += colWidths[0];

      doc.rect(x, currentY, colWidths[1], 20).stroke();
      doc.text(item.quantity.toString(), x + 5, currentY + 5);
      x += colWidths[1];

      doc.rect(x, currentY, colWidths[2], 20).stroke();
      doc.text(item.weight.toString(), x + 5, currentY + 5);
      x += colWidths[2];

      doc.rect(x, currentY, colWidths[3], 20).stroke();
      doc.text(`${data.currency} ${item.value.toFixed(2)}`, x + 5, currentY + 5);
      x += colWidths[3];

      doc.rect(x, currentY, colWidths[4], 20).stroke();
      doc.text(item.hsCode || '', x + 5, currentY + 5);

      currentY += 20;
    });

    // Totals
    currentY += 10;
    doc.fontSize(10)
       .text(`Total Weight: ${data.totalWeight} kg`, 50, currentY)
       .text(`Total Value: ${data.currency} ${data.totalValue.toFixed(2)}`, 300, currentY);

    return currentY + 30;
  }

  /**
   * Generate Bill of Lading (B/L)
   */
  async generateBillOfLading(data: DocumentData, res: Response) {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=BOL-${data.trackingNumber}.pdf`);
    doc.pipe(res);

    this.addHeader(doc, 'BILL OF LADING', data.trackingNumber);

    let y = 130;
    y = this.addShipperConsigneeInfo(doc, data, y);

    // B/L specific information
    doc.fontSize(12).text('TRANSPORT DETAILS:', 50, y, { underline: true });
    y += 20;
    
    doc.fontSize(10)
       .text(`Port of Loading: ${data.portOfLoading}`, 50, y)
       .text(`Port of Discharge: ${data.portOfDischarge}`, 300, y);
    y += 15;
    
    doc.text(`Vessel/Voyage: ${data.vesselVoyage || 'TBD'}`, 50, y)
       .text(`Container No: ${data.containerNumber || 'TBD'}`, 300, y);
    y += 15;
    
    doc.text(`Seal No: ${data.sealNumber || 'TBD'}`, 50, y)
       .text(`Loading Date: ${data.loadingDate.toLocaleDateString()}`, 300, y);
    y += 30;

    y = this.addItemsTable(doc, data, y);

    // Terms and conditions
    doc.fontSize(10)
       .text('TERMS & CONDITIONS:', 50, y, { underline: true });
    y += 15;
    doc.text(`Incoterms: ${data.incoterms}`, 50, y);
    y += 15;
    doc.text('This Bill of Lading is subject to the terms and conditions printed on the reverse side.', 50, y);

    // Signature blocks
    y += 40;
    doc.text('Carrier Signature: ________________________', 50, y);
    doc.text('Date: ____________', 350, y);

    doc.end();
  }

  /**
   * Generate Commercial Invoice
   */
  async generateCommercialInvoice(data: DocumentData, res: Response) {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=CI-${data.trackingNumber}.pdf`);
    doc.pipe(res);

    this.addHeader(doc, 'COMMERCIAL INVOICE', data.trackingNumber);

    let y = 130;
    y = this.addShipperConsigneeInfo(doc, data, y);

    // Invoice details
    doc.fontSize(12).text('INVOICE DETAILS:', 50, y, { underline: true });
    y += 20;
    
    doc.fontSize(10)
       .text(`Invoice Date: ${data.issueDate.toLocaleDateString()}`, 50, y)
       .text(`Terms of Sale: ${data.incoterms}`, 300, y);
    y += 15;
    
    doc.text(`Country of Origin: ${data.shipper.country}`, 50, y)
       .text(`Country of Destination: ${data.consignee.country}`, 300, y);
    y += 30;

    y = this.addItemsTable(doc, data, y);

    // Charges breakdown
    doc.fontSize(12).text('CHARGES:', 50, y, { underline: true });
    y += 20;
    
    doc.fontSize(10)
       .text(`Freight Charges: ${data.currency} ${data.freightCharges.toFixed(2)}`, 50, y)
       .text(`Insurance: ${data.currency} ${data.insurance.toFixed(2)}`, 300, y);
    y += 15;
    
    doc.text(`Other Charges: ${data.currency} ${data.otherCharges.toFixed(2)}`, 50, y);
    y += 20;
    
    const totalInvoiceValue = data.totalValue + data.freightCharges + data.insurance + data.otherCharges;
    doc.fontSize(12)
       .text(`TOTAL INVOICE VALUE: ${data.currency} ${totalInvoiceValue.toFixed(2)}`, 50, y, { underline: true });

    doc.end();
  }

  /**
   * Generate CMR (Convention Relative au Contrat de Transport International de Marchandises par Route)
   */
  async generateCMR(data: DocumentData, res: Response) {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=CMR-${data.trackingNumber}.pdf`);
    doc.pipe(res);

    this.addHeader(doc, 'CMR - INTERNATIONAL CONSIGNMENT NOTE', data.trackingNumber);

    let y = 130;
    y = this.addShipperConsigneeInfo(doc, data, y);

    // Carrier information
    doc.fontSize(12).text('CARRIER:', 50, y, { underline: true });
    y += 20;
    doc.fontSize(10)
       .text(data.carrierName, 50, y)
       .text(data.carrierAddress, 50, y + 15);
    y += 50;

    // Delivery information
    doc.fontSize(12).text('DELIVERY DETAILS:', 50, y, { underline: true });
    y += 20;
    doc.fontSize(10)
       .text(`Place of Loading: ${data.portOfLoading}`, 50, y)
       .text(`Place of Delivery: ${data.portOfDischarge}`, 300, y);
    y += 15;
    doc.text(`Loading Date: ${data.loadingDate.toLocaleDateString()}`, 50, y)
       .text(`Est. Delivery: ${data.estimatedDelivery.toLocaleDateString()}`, 300, y);
    y += 30;

    y = this.addItemsTable(doc, data, y);

    // CMR specific clauses
    doc.fontSize(10)
       .text('This consignment note is governed by the Convention on the Contract for the International Carriage of Goods by Road (CMR).', 50, y);
    y += 20;
    
    // Signature blocks
    doc.text('Sender: ________________________', 50, y);
    doc.text('Carrier: ________________________', 300, y);
    y += 20;
    doc.text('Date: ____________', 50, y);
    doc.text('Date: ____________', 300, y);

    doc.end();
  }

  /**
   * Generate Air Waybill (AWB)
   */
  async generateAirWaybill(data: DocumentData, res: Response) {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=AWB-${data.trackingNumber}.pdf`);
    doc.pipe(res);

    this.addHeader(doc, 'AIR WAYBILL', data.trackingNumber);

    let y = 130;
    
    // Airport information
    doc.fontSize(12).text('ROUTING:', 50, y, { underline: true });
    y += 20;
    doc.fontSize(10)
       .text(`Airport of Departure: ${data.portOfLoading}`, 50, y)
       .text(`Airport of Destination: ${data.portOfDischarge}`, 300, y);
    y += 20;

    y = this.addShipperConsigneeInfo(doc, data, y);
    y = this.addItemsTable(doc, data, y);

    // Air transport specific information
    doc.fontSize(10)
       .text('This Air Waybill is subject to the rules relating to liability established by the Warsaw Convention or Montreal Convention.', 50, y);

    doc.end();
  }

  /**
   * Generate Packing List
   */
  async generatePackingList(data: DocumentData, res: Response) {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=PL-${data.trackingNumber}.pdf`);
    doc.pipe(res);

    this.addHeader(doc, 'PACKING LIST', data.trackingNumber);

    let y = 130;
    y = this.addShipperConsigneeInfo(doc, data, y);

    // Packing details
    doc.fontSize(12).text('PACKAGE DETAILS:', 50, y, { underline: true });
    y += 20;
    
    const tableHeaders = ['Package #', 'Description', 'Qty', 'Gross Weight', 'Net Weight', 'Dimensions'];
    const colWidths = [60, 150, 40, 70, 70, 100];
    let x = 50;

    // Table headers
    doc.fontSize(9).fillColor('black');
    tableHeaders.forEach((header, i) => {
      doc.rect(x, y, colWidths[i], 20).stroke();
      doc.text(header, x + 2, y + 5, { width: colWidths[i] - 4 });
      x += colWidths[i];
    });

    // Package rows
    let currentY = y + 20;
    data.items.forEach((item, index) => {
      x = 50;
      doc.rect(x, currentY, colWidths[0], 20).stroke();
      doc.text(`PKG-${(index + 1).toString().padStart(3, '0')}`, x + 2, currentY + 5);
      x += colWidths[0];

      doc.rect(x, currentY, colWidths[1], 20).stroke();
      doc.text(item.description, x + 2, currentY + 5, { width: colWidths[1] - 4 });
      x += colWidths[1];

      doc.rect(x, currentY, colWidths[2], 20).stroke();
      doc.text(item.quantity.toString(), x + 2, currentY + 5);
      x += colWidths[2];

      doc.rect(x, currentY, colWidths[3], 20).stroke();
      doc.text(`${item.weight} kg`, x + 2, currentY + 5);
      x += colWidths[3];

      doc.rect(x, currentY, colWidths[4], 20).stroke();
      doc.text(`${(item.weight * 0.9).toFixed(1)} kg`, x + 2, currentY + 5);
      x += colWidths[4];

      doc.rect(x, currentY, colWidths[5], 20).stroke();
      doc.text('40x30x20 cm', x + 2, currentY + 5);

      currentY += 20;
    });

    doc.end();
  }

  /**
   * Generate Delivery Order
   */
  async generateDeliveryOrder(data: DocumentData, res: Response) {
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=DO-${data.trackingNumber}.pdf`);
    doc.pipe(res);

    this.addHeader(doc, 'DELIVERY ORDER', data.trackingNumber);

    let y = 130;
    y = this.addShipperConsigneeInfo(doc, data, y);

    // Delivery instructions
    doc.fontSize(12).text('DELIVERY INSTRUCTIONS:', 50, y, { underline: true });
    y += 20;
    
    doc.fontSize(10)
       .text(`Release cargo against presentation of this Delivery Order and original Bill of Lading.`, 50, y)
       .text(`Delivery Address: ${data.consignee.address}, ${data.consignee.city}, ${data.consignee.country}`, 50, y + 20)
       .text(`Special Instructions: Handle with care`, 50, y + 40);
    
    y += 80;
    y = this.addItemsTable(doc, data, y);

    // Authorization
    doc.fontSize(10)
       .text('This Delivery Order authorizes the release of the above cargo to the consignee upon proper identification.', 50, y);

    doc.end();
  }
}

export const documentGenerator = new DocumentGenerator();