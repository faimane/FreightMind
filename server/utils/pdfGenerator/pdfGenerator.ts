/**
 * Core PDF Generator for FreightMind Logistics Documents
 * AWS-style professional invoice layout — navy section bars, flow layout, no fixed-Y positions.
 */

import PDFDocument from 'pdfkit';
import { DocumentData, DocumentType } from './documentTypes';
import { getDocumentTranslations } from './translations';
import { formatDate, formatCurrency } from './formatters';

// ── Brand & layout constants ──────────────────────────────────────────────────
const MARGIN    = 50;
const PAGE_W    = 595.28;
const CONTENT_W = PAGE_W - 2 * MARGIN;   // 495.28 pt

const NAVY      = '#0B1629';
const TEAL      = '#00C9B1';
const GRAY_BG   = '#F9FAFB';
const GRAY_TXT  = '#6B7280';
const BORDER    = '#E5E7EB';
const WHITE     = '#FFFFFF';
const DARK_TXT  = '#1F2937';

const BADGE: Record<string, { bg: string; fg: string; label: string }> = {
  bill_of_lading:     { bg: NAVY,      fg: WHITE,     label: 'BOL' },
  commercial_invoice: { bg: NAVY,      fg: WHITE,     label: 'INVOICE' },
  packing_list:       { bg: '#059669', fg: WHITE,     label: 'PACKING LIST' },
  freight_invoice:    { bg: '#0EA5E9', fg: WHITE,     label: 'FREIGHT INVOICE' },
  delivery_order:     { bg: '#7C3AED', fg: WHITE,     label: 'DELIVERY ORDER' },
  proof_of_delivery:  { bg: '#059669', fg: WHITE,     label: 'PROOF OF DELIVERY' },
  air_waybill:        { bg: '#0EA5E9', fg: WHITE,     label: 'AIR WAYBILL' },
  sea_waybill:        { bg: '#0EA5E9', fg: WHITE,     label: 'SEA WAYBILL' },
  road_transport_cmr: { bg: '#DC2626', fg: WHITE,     label: 'CMR' },
};

export class PDFGenerator {
  constructor() {}

  async generateDocument(data: DocumentData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: MARGIN, size: 'A4' });
        const chunks: Buffer[] = [];
        doc.on('data', (chunk: Buffer) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);
        this.createDocument(doc, data);
        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  private createDocument(doc: PDFKit.PDFDocument, data: DocumentData): void {
    const translations = getDocumentTranslations(data.language);
    switch (data.documentType) {
      case 'bill_of_lading':     this.createBillOfLading(doc, data, translations);     break;
      case 'commercial_invoice': this.createCommercialInvoice(doc, data, translations); break;
      case 'packing_list':       this.createPackingList(doc, data, translations);       break;
      case 'freight_invoice':    this.createFreightInvoice(doc, data, translations);    break;
      case 'delivery_order':     this.createDeliveryOrder(doc, data, translations);     break;
      case 'proof_of_delivery':  this.createProofOfDelivery(doc, data, translations);  break;
      case 'air_waybill':        this.createAirWaybill(doc, data, translations);        break;
      case 'sea_waybill':        this.createSeaWaybill(doc, data, translations);        break;
      case 'road_transport_cmr': this.createCMR(doc, data, translations);               break;
      default:                   this.createBillOfLading(doc, data, translations);
    }
    this.addFooter(doc);
  }

  // ── Layout helpers ────────────────────────────────────────────────────────

  /** Add a new page if less than `needed` pt remains before the bottom margin. */
  private checkPageBreak(doc: PDFKit.PDFDocument, needed: number): void {
    const bottomMargin = (doc.page.margins as any)?.bottom ?? MARGIN;
    if (doc.y + needed > doc.page.height - bottomMargin) {
      doc.addPage();
    }
  }

  /** Navy bar with uppercase white label. Sets doc.y past the bar. */
  private drawSectionHeader(doc: PDFKit.PDFDocument, label: string): void {
    this.checkPageBreak(doc, 28);
    const barY = doc.y;
    doc.rect(MARGIN, barY, CONTENT_W, 22).fill(NAVY);
    doc.fontSize(9).font('Helvetica-Bold').fillColor(WHITE)
       .text(label.toUpperCase(), MARGIN + 10, barY + 7, { width: CONTENT_W - 20, align: 'left' });
    doc.fillColor(DARK_TXT).font('Helvetica');
    doc.y = barY + 26;   // 22pt bar + 4pt gap
  }

  /** Thin horizontal rule. */
  private drawRule(doc: PDFKit.PDFDocument): void {
    doc.moveTo(MARGIN, doc.y).lineTo(MARGIN + CONTENT_W, doc.y)
       .strokeColor(BORDER).lineWidth(0.5).stroke()
       .strokeColor('#000000').lineWidth(1);
    doc.y += 8;
  }

  /** Footer pinned to bottom of the current (last) page. */
  private addFooter(doc: PDFKit.PDFDocument): void {
    const bottomMargin = (doc.page.margins as any)?.bottom ?? MARGIN;
    const footerY = doc.page.height - bottomMargin - 14;
    doc.fontSize(8).fillColor(GRAY_TXT).font('Helvetica')
       .text(
         'freightmind.co  ·  support@freightmind.co  ·  USHTC LLC, Wyoming USA',
         MARGIN, footerY, { width: CONTENT_W, align: 'center' }
       );
    doc.fillColor(DARK_TXT);
  }

  // ── Header block ──────────────────────────────────────────────────────────

  /**
   * Header: company name + contact left; document title + number + type badge right.
   * Uses fully manual Y tracking so left and right columns don't interfere.
   */
  private createHeader(
    doc: PDFKit.PDFDocument,
    data: DocumentData,
    translations: any,
    title: string
  ): void {
    const badge = BADGE[data.documentType] ?? { bg: NAVY, fg: WHITE, label: data.documentType.toUpperCase() };
    const halfW  = CONTENT_W * 0.55;
    const rightX = MARGIN + CONTENT_W * 0.57;
    const rightW = CONTENT_W * 0.43;

    // ── Left column: company ──────────────────────────────────────────────
    let leftY = MARGIN;
    doc.fontSize(18).font('Helvetica-Bold').fillColor(NAVY)
       .text(data.company.name, MARGIN, leftY, { width: halfW });
    leftY += 24;
    doc.fontSize(8).font('Helvetica').fillColor(GRAY_TXT)
       .text(data.company.address, MARGIN, leftY, { width: halfW });
    leftY += 12;
    doc.text(
      [data.company.phone, data.company.email].filter(Boolean).join('  ·  '),
      MARGIN, leftY, { width: halfW }
    );
    leftY += 12;

    // ── Right column: title + doc# + badge ───────────────────────────────
    let rightY = MARGIN;
    doc.fontSize(16).font('Helvetica-Bold').fillColor(DARK_TXT)
       .text(title, rightX, rightY, { width: rightW, align: 'right' });
    rightY += 22;
    doc.fontSize(9).font('Helvetica').fillColor(GRAY_TXT)
       .text(`# ${data.documentId}`, rightX, rightY, { width: rightW, align: 'right' });
    rightY += 12;
    doc.text(
      `${translations.issueDate || 'Date'}: ${formatDate(data.issueDate)}`,
      rightX, rightY, { width: rightW, align: 'right' }
    );
    rightY += 12;
    doc.text(
      `Tracking: ${data.shipment.trackingNumber}`,
      rightX, rightY, { width: rightW, align: 'right' }
    );
    rightY += 14;

    // Badge
    const badgeW = 100;
    const badgeH  = 16;
    const badgeX  = MARGIN + CONTENT_W - badgeW;
    doc.rect(badgeX, rightY, badgeW, badgeH).fill(badge.bg);
    doc.fontSize(7).font('Helvetica-Bold').fillColor(badge.fg)
       .text(badge.label, badgeX, rightY + 4, { width: badgeW, align: 'center' });
    rightY += badgeH + 4;

    doc.fillColor(DARK_TXT).font('Helvetica');
    doc.y = Math.max(leftY, rightY) + 10;
    this.drawRule(doc);
  }

  // ── Meta bar ──────────────────────────────────────────────────────────────

  private createMetaBar(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.checkPageBreak(doc, 34);
    const barY = doc.y;
    doc.rect(MARGIN, barY, CONTENT_W, 28).fill(GRAY_BG);

    const cols: Array<{ label: string; value: string }> = [
      { label: 'ISSUE DATE',   value: formatDate(data.issueDate) },
      { label: 'SHIP DATE',    value: formatDate(data.shipment.departureDate) },
      { label: 'ETA',          value: formatDate(data.shipment.expectedDelivery) },
      { label: 'TRANSPORT',    value: data.shipment.transportMode.toUpperCase() },
    ];

    const colW = CONTENT_W / cols.length;
    cols.forEach((col, i) => {
      const x = MARGIN + i * colW + 8;
      doc.fontSize(7).font('Helvetica').fillColor(GRAY_TXT)
         .text(col.label, x, barY + 5, { width: colW - 10 });
      doc.fontSize(8).font('Helvetica-Bold').fillColor(DARK_TXT)
         .text(col.value, x, barY + 15, { width: colW - 10 });
    });

    doc.fillColor(DARK_TXT).font('Helvetica');
    doc.y = barY + 36;
  }

  // ── Parties block (Bill From / Bill To) ───────────────────────────────────

  private createParties(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.checkPageBreak(doc, 120);
    const startY  = doc.y;
    const colW    = (CONTENT_W - 16) / 2;
    const rightX  = MARGIN + colW + 16;

    // Column header fills
    doc.rect(MARGIN, startY, colW, 18).fill('#F3F4F6');
    doc.rect(rightX,  startY, colW, 18).fill('#F3F4F6');
    doc.fontSize(8).font('Helvetica-Bold').fillColor(GRAY_TXT)
       .text('BILL FROM', MARGIN + 8, startY + 5, { width: colW - 8 })
       .text('BILL TO',   rightX + 8, startY + 5, { width: colW - 8 });
    doc.font('Helvetica').fillColor(DARK_TXT);

    let leftY  = startY + 24;
    let rightY = startY + 24;

    // Bill From: company
    const fromLines = [
      data.company.name,
      data.company.address,
      data.company.phone,
      data.company.email,
    ].filter(Boolean) as string[];

    fromLines.forEach(line => {
      doc.fontSize(9).text(line, MARGIN + 8, leftY, { width: colW - 8 });
      leftY += 14;
    });

    // Bill To: consignee — never show empty block
    const toLines = [
      data.consignee.name,
      data.consignee.address,
      data.consignee.phone,
      data.consignee.email,
      data.consignee.contactPerson,
    ].filter(Boolean) as string[];

    if (toLines.length === 0) toLines.push('—');

    toLines.forEach(line => {
      doc.fontSize(9).text(line, rightX + 8, rightY, { width: colW - 8 });
      rightY += 14;
    });

    doc.y = Math.max(leftY, rightY) + 14;
  }

  // ── Cargo table ───────────────────────────────────────────────────────────

  /**
   * Renders cargo items as a table with a navy header row, alternating row shading,
   * and a totals footer row. Skipped entirely if data.cargo is empty.
   */
  private createCargoTable(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    if (!data.cargo || data.cargo.length === 0) return;

    this.drawSectionHeader(doc, translations.cargoDetails || 'Cargo Details');
    this.checkPageBreak(doc, 40);

    // Column definitions — total width ≤ CONTENT_W (495pt)
    type Align = 'left' | 'right';
    const cols: Array<{ x: number; w: number; label: string; align: Align }> = [
      { x: MARGIN,       w: 190, label: 'Description', align: 'left'  },
      { x: MARGIN + 195, w:  45, label: 'Qty',         align: 'right' },
      { x: MARGIN + 245, w:  55, label: 'Unit',        align: 'left'  },
      { x: MARGIN + 305, w:  75, label: 'Weight',      align: 'right' },
      { x: MARGIN + 385, w: 110, label: 'Value',       align: 'right' },
    ];

    // Header row
    const headerY = doc.y;
    doc.rect(MARGIN, headerY, CONTENT_W, 20).fill(NAVY);
    doc.fontSize(8).font('Helvetica-Bold').fillColor(WHITE);
    cols.forEach(c => {
      doc.text(c.label, c.x + 4, headerY + 6, { width: c.w - 4, align: c.align });
    });
    doc.fillColor(DARK_TXT).font('Helvetica');
    doc.y = headerY + 22;

    // Data rows
    data.cargo.forEach((item, idx) => {
      this.checkPageBreak(doc, 20);
      const rowY = doc.y;
      if (idx % 2 === 0) doc.rect(MARGIN, rowY, CONTENT_W, 18).fill(GRAY_BG);

      const desc = item.description.length > 32
        ? item.description.substring(0, 32) + '…'
        : item.description;

      doc.fontSize(9).font('Helvetica').fillColor(DARK_TXT)
         .text(desc,                   cols[0].x + 4, rowY + 4, { width: cols[0].w - 4 })
         .text(String(item.quantity),  cols[1].x + 4, rowY + 4, { width: cols[1].w - 4, align: 'right' })
         .text(item.unit,              cols[2].x + 4, rowY + 4, { width: cols[2].w - 4 })
         .text(`${item.weight} kg`,    cols[3].x + 4, rowY + 4, { width: cols[3].w - 4, align: 'right' });

      if (item.value != null && item.value > 0) {
        doc.text(
          formatCurrency(item.value, data.shipment.currency || 'USD'),
          cols[4].x + 4, rowY + 4, { width: cols[4].w - 4, align: 'right' }
        );
      }
      doc.y = rowY + 20;
    });

    // Totals row
    this.checkPageBreak(doc, 28);
    const totY = doc.y;
    doc.rect(MARGIN, totY, CONTENT_W, 22).fill('#F3F4F6');
    const totalWt  = data.cargo.reduce((s, i) => s + i.weight, 0);
    const totalVal = data.cargo.reduce((s, i) => s + (i.value ?? 0), 0);
    const totalQty = data.cargo.reduce((s, i) => s + i.quantity, 0);

    doc.fontSize(9).font('Helvetica-Bold').fillColor(DARK_TXT)
       .text('TOTALS',                 cols[0].x + 4, totY + 6, { width: cols[0].w - 4 })
       .text(String(totalQty),         cols[1].x + 4, totY + 6, { width: cols[1].w - 4, align: 'right' })
       .text(`${totalWt.toFixed(2)} kg`, cols[3].x + 4, totY + 6, { width: cols[3].w - 4, align: 'right' });

    if (totalVal > 0) {
      doc.text(
        formatCurrency(totalVal, data.shipment.currency || 'USD'),
        cols[4].x + 4, totY + 6, { width: cols[4].w - 4, align: 'right' }
      );
    }
    doc.fillColor(DARK_TXT).font('Helvetica');
    doc.y = totY + 30;
  }

  // ── Charges table ─────────────────────────────────────────────────────────

  private createChargesTable(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    if (!data.charges || data.charges.length === 0) return;

    this.drawSectionHeader(doc, translations.charges || 'Charges & Fees');
    this.checkPageBreak(doc, 40);

    type Align = 'left' | 'right';
    const cols: Array<{ x: number; w: number; label: string; align: Align }> = [
      { x: MARGIN,       w: 255, label: 'Description', align: 'left'  },
      { x: MARGIN + 260, w: 100, label: 'Type',        align: 'left'  },
      { x: MARGIN + 365, w: 130, label: 'Amount',      align: 'right' },
    ];

    const headerY = doc.y;
    doc.rect(MARGIN, headerY, CONTENT_W, 20).fill(NAVY);
    doc.fontSize(8).font('Helvetica-Bold').fillColor(WHITE);
    cols.forEach(c => doc.text(c.label, c.x + 4, headerY + 6, { width: c.w - 4, align: c.align }));
    doc.fillColor(DARK_TXT).font('Helvetica');
    doc.y = headerY + 22;

    let subtotal = 0;
    data.charges.forEach((charge, idx) => {
      this.checkPageBreak(doc, 20);
      const rowY = doc.y;
      if (idx % 2 === 0) doc.rect(MARGIN, rowY, CONTENT_W, 18).fill(GRAY_BG);

      doc.fontSize(9).font('Helvetica').fillColor(DARK_TXT)
         .text(charge.description, cols[0].x + 4, rowY + 4, { width: cols[0].w - 4 })
         .text(charge.type,        cols[1].x + 4, rowY + 4, { width: cols[1].w - 4 })
         .text(
           `${charge.amount.toFixed(2)} ${charge.currency}`,
           cols[2].x + 4, rowY + 4, { width: cols[2].w - 4, align: 'right' }
         );
      subtotal += charge.amount;
      doc.y = rowY + 20;
    });

    this.createSummaryBox(doc, subtotal, 0, 0, data.charges[0]?.currency ?? 'USD');
  }

  // ── Summary box ───────────────────────────────────────────────────────────

  private createSummaryBox(
    doc: PDFKit.PDFDocument,
    subtotal: number,
    tax: number,
    discount: number,
    currency: string
  ): void {
    const rows: Array<{ label: string; value: string; total?: boolean }> = [
      { label: 'Subtotal', value: formatCurrency(subtotal, currency) },
    ];
    if (tax > 0)      rows.push({ label: 'Tax',      value: formatCurrency(tax, currency) });
    if (discount > 0) rows.push({ label: 'Discount', value: `−${formatCurrency(discount, currency)}` });
    rows.push({
      label: 'TOTAL',
      value: formatCurrency(subtotal + tax - discount, currency),
      total: true,
    });

    const boxH = rows.length * 22 + 8;
    this.checkPageBreak(doc, boxH + 16);

    const boxW = 210;
    const boxX = MARGIN + CONTENT_W - boxW;
    let rowY   = doc.y + 10;

    rows.forEach(row => {
      doc.rect(boxX, rowY, boxW, 20).fill(row.total ? '#ECFDF5' : GRAY_BG);
      doc.fillColor(row.total ? TEAL : GRAY_TXT)
         .fontSize(row.total ? 10 : 9)
         .font(row.total ? 'Helvetica-Bold' : 'Helvetica')
         .text(row.label, boxX + 10, rowY + 5, { width: 80 });
      doc.fillColor(row.total ? TEAL : DARK_TXT)
         .fontSize(row.total ? 13 : 9)
         .font(row.total ? 'Helvetica-Bold' : 'Helvetica')
         .text(row.value, boxX + 10, rowY + (row.total ? 3 : 5), { width: boxW - 20, align: 'right' });
      rowY += 22;
    });

    doc.fillColor(DARK_TXT).font('Helvetica');
    doc.y = rowY + 10;
  }

  // ── Terms section ─────────────────────────────────────────────────────────

  private createTermsSection(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    const lines = [
      data.terms?.paymentTerms       ? `Payment: ${data.terms.paymentTerms}` : null,
      data.terms?.freightTerms       ? `Freight: ${data.terms.freightTerms}` : null,
      data.terms?.insuranceTerms     ? `Insurance: ${data.terms.insuranceTerms}` : null,
      data.terms?.specialInstructions ? `Special Instructions: ${data.terms.specialInstructions}` : null,
      data.terms?.generalTerms       ? `General Terms: ${data.terms.generalTerms}` : null,
      data.terms?.liabilityTerms     ? `Liability: ${data.terms.liabilityTerms}` : null,
    ].filter(Boolean) as string[];

    if (lines.length === 0) return;    // skip entirely if no terms data

    this.checkPageBreak(doc, lines.length * 14 + 42);
    this.drawSectionHeader(doc, translations.terms || 'Terms & Conditions');

    lines.forEach(line => {
      this.checkPageBreak(doc, 16);
      doc.fontSize(8).font('Helvetica').fillColor(GRAY_TXT)
         .text(line, MARGIN + 10, doc.y, { width: CONTENT_W - 20 });
      doc.y += 4;
    });

    doc.fillColor(DARK_TXT);
    doc.y += 10;
  }

  // ── Standard legal notice ─────────────────────────────────────────────────

  private createStandardNotice(doc: PDFKit.PDFDocument): void {
    this.checkPageBreak(doc, 28);
    doc.fontSize(7).font('Helvetica').fillColor(GRAY_TXT)
       .text(
         'This document is issued under the terms and conditions of FreightMind Logistics. ' +
         'The shipper certifies that all particulars herein are correct and complete.',
         MARGIN, doc.y, { width: CONTENT_W }
       );
    doc.fillColor(DARK_TXT);
    doc.y += 14;
  }

  // ── Signature section ─────────────────────────────────────────────────────

  private createSignatureSection(doc: PDFKit.PDFDocument, translations: any): void {
    this.checkPageBreak(doc, 90);
    this.drawSectionHeader(doc, 'Authorised Signatures');
    const sigY = doc.y + 8;

    const slots = [
      { label: translations.shipperSignature  || 'Shipper',    x: MARGIN },
      { label: translations.carrierSignature  || 'Carrier',    x: MARGIN + CONTENT_W / 3 },
      { label: translations.recipientSignature || 'Recipient', x: MARGIN + (CONTENT_W * 2) / 3 },
    ];
    const slotW = CONTENT_W / 3 - 12;

    slots.forEach(slot => {
      doc.fontSize(8).font('Helvetica').fillColor(GRAY_TXT)
         .text(slot.label, slot.x, sigY, { width: slotW });
      doc.moveTo(slot.x, sigY + 34)
         .lineTo(slot.x + slotW, sigY + 34)
         .strokeColor(BORDER).lineWidth(0.5).stroke()
         .strokeColor('#000000').lineWidth(1);
      doc.fontSize(8).fillColor(GRAY_TXT)
         .text('Date: ____________', slot.x, sigY + 40, { width: slotW });
    });

    doc.fillColor(DARK_TXT).font('Helvetica');
    doc.y = sigY + 60;
  }

  // ── Two-column key-value info block ───────────────────────────────────────

  private createInfoBlock(
    doc: PDFKit.PDFDocument,
    left: Array<{ label: string; value: string }>,
    right: Array<{ label: string; value: string }>
  ): void {
    if (left.length === 0 && right.length === 0) return;
    const colW = (CONTENT_W - 16) / 2;
    const rightX = MARGIN + colW + 16;
    let leftY  = doc.y;
    let rightY = doc.y;

    left.forEach(row => {
      this.checkPageBreak(doc, 16);
      doc.fontSize(7).font('Helvetica').fillColor(GRAY_TXT)
         .text(row.label.toUpperCase(), MARGIN + 8, leftY, { width: colW - 8 });
      leftY += 10;
      doc.fontSize(9).font('Helvetica-Bold').fillColor(DARK_TXT)
         .text(row.value || '—', MARGIN + 8, leftY, { width: colW - 8 });
      leftY += 16;
    });

    right.forEach(row => {
      doc.fontSize(7).font('Helvetica').fillColor(GRAY_TXT)
         .text(row.label.toUpperCase(), rightX + 8, rightY, { width: colW - 8 });
      rightY += 10;
      doc.fontSize(9).font('Helvetica-Bold').fillColor(DARK_TXT)
         .text(row.value || '—', rightX + 8, rightY, { width: colW - 8 });
      rightY += 16;
    });

    doc.fillColor(DARK_TXT).font('Helvetica');
    doc.y = Math.max(leftY, rightY) + 8;
  }

  // ── Document templates ────────────────────────────────────────────────────

  private createBillOfLading(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.billOfLading || 'Bill of Lading');
    this.createMetaBar(doc, data, translations);
    this.createParties(doc, data, translations);
    this.drawRule(doc);

    // Route / vessel info
    this.checkPageBreak(doc, 70);
    this.drawSectionHeader(doc, 'Route Information');
    const leftRoute = [
      { label: 'Origin',      value: data.shipment.origin },
      { label: 'Destination', value: data.shipment.destination },
      { label: 'Mode',        value: data.shipment.transportMode.toUpperCase() },
    ];
    const rightRoute: Array<{ label: string; value: string }> = [];
    if (data.shipment.transportMode === 'sea') {
      rightRoute.push(
        { label: 'Vessel / Voyage', value: [data.shipment.vesselName, data.shipment.voyageNumber].filter(Boolean).join(' / ') || '—' },
        { label: 'Container No',    value: data.shipment.containerNumber || '—' },
        { label: 'Seal No',         value: data.shipment.sealNumber || '—' },
      );
    }
    this.createInfoBlock(doc, leftRoute, rightRoute);

    this.createCargoTable(doc, data, translations);
    this.createTermsSection(doc, data, translations);
    this.createStandardNotice(doc);
    this.createSignatureSection(doc, translations);
  }

  private createCommercialInvoice(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.commercialInvoice || 'Commercial Invoice');
    this.createMetaBar(doc, data, translations);
    this.createParties(doc, data, translations);
    this.drawRule(doc);

    this.createCargoTable(doc, data, translations);

    const subtotal = data.cargo.reduce((s, i) => s + (i.value ?? 0), 0);
    if (subtotal > 0) {
      this.createSummaryBox(doc, subtotal, 0, 0, data.shipment.currency || 'USD');
    }

    this.createTermsSection(doc, data, translations);
    this.createSignatureSection(doc, translations);
  }

  private createPackingList(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.packingList || 'Packing List');
    this.createMetaBar(doc, data, translations);
    this.createParties(doc, data, translations);
    this.drawRule(doc);

    if (!data.cargo || data.cargo.length === 0) {
      this.checkPageBreak(doc, 40);
      doc.fontSize(10).fillColor(GRAY_TXT).font('Helvetica')
         .text('No cargo items recorded. Please update shipment cargo details.', MARGIN, doc.y, {
           width: CONTENT_W, align: 'center'
         });
      doc.y += 30;
      this.createSignatureSection(doc, translations);
      return;
    }

    this.createCargoTable(doc, data, translations);

    // Customs info (only if HS codes present)
    const hsCodes = data.cargo.map(i => i.hsCode).filter(Boolean).join(', ');
    if (hsCodes) {
      this.checkPageBreak(doc, 60);
      this.drawSectionHeader(doc, 'Customs Information');
      this.createInfoBlock(doc,
        [
          { label: 'HS Code(s)',           value: hsCodes },
          { label: 'Country of Origin',    value: '—' },
          { label: 'Special Instructions', value: data.terms?.specialInstructions || '—' },
        ],
        []
      );
    }

    this.createSignatureSection(doc, translations);
  }

  private createFreightInvoice(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.freightInvoice || 'Freight Invoice');
    this.createMetaBar(doc, data, translations);
    this.createParties(doc, data, translations);
    this.drawRule(doc);

    this.createChargesTable(doc, data, translations);
    this.createTermsSection(doc, data, translations);
    this.createSignatureSection(doc, translations);
  }

  private createDeliveryOrder(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.deliveryOrder || 'Delivery Order');
    this.createMetaBar(doc, data, translations);
    this.createParties(doc, data, translations);
    this.drawRule(doc);

    if (data.shipment.instructions) {
      this.checkPageBreak(doc, 55);
      this.drawSectionHeader(doc, 'Delivery Instructions');
      doc.fontSize(9).font('Helvetica').fillColor(DARK_TXT)
         .text(data.shipment.instructions, MARGIN + 10, doc.y + 4, { width: CONTENT_W - 20 });
      doc.y += 18;
    }

    this.createCargoTable(doc, data, translations);
    this.createSignatureSection(doc, translations);
  }

  private createProofOfDelivery(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.proofOfDelivery || 'Proof of Delivery');
    this.createMetaBar(doc, data, translations);
    this.createParties(doc, data, translations);
    this.drawRule(doc);

    this.checkPageBreak(doc, 80);
    this.drawSectionHeader(doc, 'Delivery Details');
    const delivDate = data.shipment.actualDelivery || new Date();
    this.createInfoBlock(doc,
      [
        { label: 'Delivery Date', value: formatDate(delivDate) },
        { label: 'Received By',   value: data.consignee.contactPerson || data.consignee.name },
      ],
      [
        { label: 'Condition',     value: '☐ Good   ☐ Damaged   ☐ Partial' },
        { label: 'Remarks',       value: 'Goods received in good condition.' },
      ]
    );

    this.createCargoTable(doc, data, translations);
    this.createSignatureSection(doc, translations);
  }

  private createAirWaybill(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.airWaybill || 'Air Waybill');
    this.createMetaBar(doc, data, translations);
    this.createParties(doc, data, translations);
    this.drawRule(doc);

    if (data.shipment.flightNumber || data.shipment.origin) {
      this.checkPageBreak(doc, 80);
      this.drawSectionHeader(doc, 'Flight Details');
      this.createInfoBlock(doc,
        [
          { label: 'Airport of Departure',   value: data.shipment.origin },
          { label: 'Airport of Destination', value: data.shipment.destination },
          { label: 'Flight Number',          value: data.shipment.flightNumber || '—' },
        ],
        [
          { label: 'Departure Date', value: formatDate(data.shipment.departureDate) },
          { label: 'ETA',            value: formatDate(data.shipment.expectedDelivery) },
          { label: 'Transport Mode', value: 'Air Freight' },
        ]
      );
    }

    this.createCargoTable(doc, data, translations);
    this.createTermsSection(doc, data, translations);
    this.createSignatureSection(doc, translations);
  }

  private createSeaWaybill(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, translations.seaWaybill || 'Sea Waybill');
    this.createMetaBar(doc, data, translations);
    this.createParties(doc, data, translations);
    this.drawRule(doc);

    this.checkPageBreak(doc, 90);
    this.drawSectionHeader(doc, 'Vessel & Port Details');
    const vesselName = [data.shipment.vesselName, data.shipment.voyageNumber]
      .filter(Boolean).join(' / Voyage ') || '—';
    this.createInfoBlock(doc,
      [
        { label: 'Port of Loading',    value: data.shipment.origin },
        { label: 'Port of Discharge',  value: data.shipment.destination },
        { label: 'Vessel / Voyage',    value: vesselName },
      ],
      [
        { label: 'Container No', value: data.shipment.containerNumber || '—' },
        { label: 'Seal No',      value: data.shipment.sealNumber || '—' },
        { label: 'Incoterms',    value: data.terms?.freightTerms || '—' },
      ]
    );

    this.createCargoTable(doc, data, translations);
    this.createTermsSection(doc, data, translations);
    this.createSignatureSection(doc, translations);
  }

  private createCMR(doc: PDFKit.PDFDocument, data: DocumentData, translations: any): void {
    this.createHeader(doc, data, translations, 'Road Consignment Note (CMR)');
    this.createMetaBar(doc, data, translations);
    this.createParties(doc, data, translations);
    this.drawRule(doc);

    this.checkPageBreak(doc, 90);
    this.drawSectionHeader(doc, 'Transport Details');
    const leftTransport = [
      { label: 'Place of Takeover', value: data.shipment.origin },
      { label: 'Place of Delivery', value: data.shipment.destination },
      { label: 'Departure Date',    value: formatDate(data.shipment.departureDate) },
    ];
    const rightTransport: Array<{ label: string; value: string }> = [];
    if (data.driver) {
      rightTransport.push(
        { label: 'Driver',         value: data.driver.name },
        { label: 'License No',     value: data.driver.licenseNumber },
      );
    }
    if (data.vehicle) {
      rightTransport.push(
        { label: 'Vehicle',        value: `${data.vehicle.type} — ${data.vehicle.plateNumber}` },
      );
    }
    this.createInfoBlock(doc, leftTransport, rightTransport);

    this.createCargoTable(doc, data, translations);
    this.createTermsSection(doc, data, translations);
    this.createStandardNotice(doc);
    this.createSignatureSection(doc, translations);
  }
}

// Singleton instance used by routes
export const pdfGenerator = new PDFGenerator();
