import PDFDocument from 'pdfkit';
import { t } from '../translations/billOfLading';
import { getFontForLocale, isRTL } from '../fonts';

interface BOLGenerationOptions {
  shipment: any;
  user: any;
  copies?: 'single' | 'triplicate';
}

export async function generateBillOfLading(options: BOLGenerationOptions): Promise<Buffer> {
  const { shipment, user, copies = 'triplicate' } = options;
  const locale: string = user.preferred_language || user.language || 'en';
  const rtl = isRTL(locale);

  const isMaritime = (shipment.service_type || shipment.shipmentType || '').toLowerCase().includes('maritime') ||
    (shipment.service_type || shipment.shipmentType || '').toLowerCase().includes('sea') ||
    (shipment.service_type || shipment.shipmentType || '').toLowerCase().includes('ocean');

  const copyCount = (copies === 'triplicate' && isMaritime) ? 3 : 1;

  const copyLabels = [
    t(locale, 'copyOriginal'),
    t(locale, 'copyDuplicate'),
    t(locale, 'copyTriplicate'),
  ];
  const watermarkLabels: (string | null)[] = [
    null,
    t(locale, 'watermarkDuplicate'),
    t(locale, 'watermarkTriplicate'),
  ];

  const fontBody = getFontForLocale(locale, 'regular');
  const fontBold = getFontForLocale(locale, 'bold');

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 50, bottom: 60, left: 50, right: 50 },
    bufferPages: true,
    info: {
      Title: `${t(locale, 'title')} ${shipment.tracking_number || shipment.trackingNumber || ''}`,
      Author: user.company_name || user.companyName || 'FreightMind',
    },
  });

  doc.registerFont('body', fontBody);
  doc.registerFont('bold', fontBold);
  doc.font('body');

  const buffers: Buffer[] = [];
  doc.on('data', (c: Buffer) => buffers.push(c));

  for (let copyIdx = 0; copyIdx < copyCount; copyIdx++) {
    if (copyIdx > 0) doc.addPage();

    const copyLabel = copyCount > 1 ? copyLabels[copyIdx] : undefined;
    const watermark = copyCount > 1 ? watermarkLabels[copyIdx] : null;

    renderBOLCopy(doc, shipment, user, locale, rtl, copyLabel, watermark);
  }

  return new Promise((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);
    doc.end();
  });
}

function renderBOLCopy(
  doc: PDFKit.PDFDocument,
  shipment: any,
  user: any,
  locale: string,
  rtl: boolean,
  copyLabel: string | undefined,
  watermark: string | null,
) {
  renderPageHeader(doc, user, copyLabel, locale, rtl);

  if (watermark) {
    renderWatermark(doc, watermark, locale);
  }

  doc.moveDown(1);
  doc.fontSize(20).font('bold').text(t(locale, 'title'), { align: 'center' });

  doc.moveDown(0.8);
  doc.fontSize(10).font('body');
  const align = rtl ? 'right' : 'left';
  const tn = shipment.tracking_number || shipment.trackingNumber || 'N/A';
  doc.text(`${t(locale, 'documentNumber')}: ${tn}`, { align });
  doc.text(`${t(locale, 'date')}: ${formatDate(shipment.created_at || shipment.createdAt, locale)}`, { align });
  doc.text(`${t(locale, 'status')}: ${(shipment.status || 'N/A').toUpperCase()}`, { align });

  renderParties(doc, shipment, locale, rtl);
  renderShipmentInfo(doc, shipment, locale, rtl);
  renderCargoTable(doc, shipment, locale, rtl);

  if (isMaritime(shipment)) {
    renderMaritimeDetails(doc, shipment, locale, rtl);
  }

  renderSignatureSection(doc, locale, rtl);
  renderFooter(doc, locale);
}

function isMaritime(shipment: any): boolean {
  const t = (shipment.service_type || shipment.shipmentType || '').toLowerCase();
  return t.includes('maritime') || t.includes('sea') || t.includes('ocean');
}

function renderPageHeader(
  doc: PDFKit.PDFDocument,
  user: any,
  copyLabel: string | undefined,
  locale: string,
  rtl: boolean,
) {
  const companyName = user.company_name || user.companyName || 'Your Company Name';
  const email = user.email || '';
  const align = rtl ? 'right' : 'left';
  const copyAlign = rtl ? 'left' : 'right';
  const pageW = doc.page.width - 100;

  doc.fontSize(9).fillColor('#64748b').font('body');
  doc.text(companyName, 50, 30, { align, width: pageW });
  if (email) {
    doc.text(email, 50, 42, { align, width: pageW });
  }

  if (copyLabel) {
    doc.fontSize(9).fillColor('#00C9B1').font('bold')
      .text(copyLabel, 50, 30, { align: copyAlign, width: pageW });
  }

  doc.fillColor('#000').fontSize(10).font('body');
  doc.y = 60;
}

function renderWatermark(doc: PDFKit.PDFDocument, text: string, _locale: string) {
  doc.save();
  doc.rotate(-45, { origin: [doc.page.width / 2, doc.page.height / 2] });
  doc.fontSize(90).fillColor('#e2e8f0').opacity(0.25).font('bold')
    .text(text, 0, doc.page.height / 2 - 50, {
      align: 'center',
      width: doc.page.width,
      lineBreak: false,
    });
  doc.opacity(1).fillColor('#000').font('body');
  doc.restore();
}

function renderParties(doc: PDFKit.PDFDocument, shipment: any, locale: string, rtl: boolean) {
  doc.moveDown(1);

  const shipperName = shipment.shipper_name || shipment.shipperName;
  const shipperAddr = shipment.shipper_address || shipment.shipperAddress;
  const shipperPhone = shipment.shipper_phone || shipment.shipperPhone;
  const shipperEmail = shipment.shipper_email || shipment.shipperEmail;

  const consigneeName = shipment.consignee_name || shipment.consigneeName;
  const consigneeAddr = shipment.consignee_address || shipment.consigneeAddress;
  const consigneePhone = shipment.consignee_phone || shipment.consigneePhone;
  const consigneeEmail = shipment.consignee_email || shipment.consigneeEmail;

  const hasShipper = shipperName || shipperAddr;
  const hasConsignee = consigneeName || consigneeAddr;

  if (!hasShipper && !hasConsignee) {
    doc.fontSize(10).fillColor('#dc2626').font('bold')
      .text(t(locale, 'warningIncompleteParties'), { align: rtl ? 'right' : 'left' })
      .fillColor('#000').font('body');
    return;
  }

  const startY = doc.y;
  const leftCol = rtl ? 300 : 50;
  const rightCol = rtl ? 50 : 300;

  doc.fontSize(11).font('bold').text(t(locale, 'shipper'), leftCol, startY);
  doc.fontSize(10).font('body');
  let yL = startY + 16;
  if (shipperName) { doc.text(shipperName, leftCol, yL, { width: 240 }); yL = doc.y; }
  if (shipperAddr) { doc.text(shipperAddr, leftCol, yL, { width: 240 }); yL = doc.y; }
  if (shipperPhone) { doc.text(`${t(locale, 'tel')}: ${shipperPhone}`, leftCol, yL, { width: 240 }); yL = doc.y; }
  if (shipperEmail) { doc.text(shipperEmail, leftCol, yL, { width: 240 }); yL = doc.y; }

  doc.fontSize(11).font('bold').text(t(locale, 'consignee'), rightCol, startY);
  doc.fontSize(10).font('body');
  let yR = startY + 16;
  if (consigneeName) { doc.text(consigneeName, rightCol, yR, { width: 240 }); yR = doc.y; }
  if (consigneeAddr) { doc.text(consigneeAddr, rightCol, yR, { width: 240 }); yR = doc.y; }
  if (consigneePhone) { doc.text(`${t(locale, 'tel')}: ${consigneePhone}`, rightCol, yR, { width: 240 }); yR = doc.y; }
  if (consigneeEmail) { doc.text(consigneeEmail, rightCol, yR, { width: 240 }); yR = doc.y; }

  doc.y = Math.max(yL, yR) + 10;
}

function renderShipmentInfo(doc: PDFKit.PDFDocument, shipment: any, locale: string, rtl: boolean) {
  doc.moveDown(1);
  const siBarY = doc.y;
  doc.rect(50, siBarY, 495, 20).fill('#0B1629');
  doc.fontSize(10).fillColor('#ffffff').font('bold')
    .text(t(locale, 'shipmentInfo'), 58, siBarY + 5, { width: 479 });
  doc.fillColor('#000').font('body');
  doc.y = siBarY + 24;

  const pairs: [string, string][] = [
    [t(locale, 'origin'), shipment.origin || shipment.pickupAddress || '\u2014'],
    [t(locale, 'destination'), shipment.destination || shipment.deliveryAddress || '\u2014'],
    [t(locale, 'serviceType'), shipment.service_type || shipment.shipmentType || '\u2014'],
    [t(locale, 'trackingNumber'), shipment.tracking_number || shipment.trackingNumber || '\u2014'],
    [t(locale, 'createdDate'), formatDate(shipment.created_at || shipment.createdAt, locale)],
    [t(locale, 'estDelivery'), (shipment.estimated_delivery || shipment.estimatedDelivery)
      ? formatDate(shipment.estimated_delivery || shipment.estimatedDelivery, locale)
      : t(locale, 'toBeConfirmed')],
  ];

  for (let i = 0; i < pairs.length; i += 2) {
    const y = doc.y;
    doc.font('bold').fontSize(8).text(pairs[i][0], 50, y);
    doc.font('body').fontSize(10).text(pairs[i][1], 50, y + 10);
    if (pairs[i + 1]) {
      doc.font('bold').fontSize(8).text(pairs[i + 1][0], 300, y);
      doc.font('body').fontSize(10).text(pairs[i + 1][1], 300, y + 10);
    }
    doc.y = y + 32;
  }
}

function renderCargoTable(doc: PDFKit.PDFDocument, shipment: any, locale: string, rtl: boolean) {
  doc.moveDown(1);
  const cdBarY = doc.y;
  doc.rect(50, cdBarY, 495, 20).fill('#00C9B1');
  doc.fontSize(10).fillColor('#0B1629').font('bold')
    .text(t(locale, 'cargoDetails'), 58, cdBarY + 5, { width: 479 });
  doc.fillColor('#000').font('body');
  doc.y = cdBarY + 24;

  const items: any[] = shipment.items || shipment.cargoItems || [];

  if (items.length === 0) {
    doc.fillColor('#dc2626').font('bold')
      .text(t(locale, 'warningNoCargo'))
      .fillColor('#000').font('body');
    return;
  }

  const headers = ['#', t(locale, 'description'), t(locale, 'qty'), t(locale, 'unit'), t(locale, 'weight'), t(locale, 'value')];
  const colWidths = [30, 195, 50, 60, 80, 85];
  const tableX = 50;
  let x = tableX;
  const tableY = doc.y + 5;

  doc.font('bold').fontSize(9);
  headers.forEach((h, i) => { doc.text(h, x, tableY, { width: colWidths[i] - 2 }); x += colWidths[i]; });
  doc.moveTo(tableX, tableY + 16).lineTo(tableX + 500, tableY + 16).lineWidth(0.5).stroke();
  doc.y = tableY + 20;

  doc.font('body').fontSize(10);
  items.forEach((item: any, idx: number) => {
    x = tableX;
    const rowY = doc.y;
    const row = [
      String(idx + 1),
      item.description || item.name || '',
      String(item.qty || item.quantity || ''),
      item.unit || '',
      String(item.weight || ''),
      String(item.value || item.declaredValue || ''),
    ];
    row.forEach((cell, i) => {
      doc.text(cell, x, rowY, { width: colWidths[i] - 2 });
      x += colWidths[i];
    });
    doc.y = rowY + 18;
  });
}

function renderMaritimeDetails(doc: PDFKit.PDFDocument, shipment: any, locale: string, _rtl: boolean) {
  doc.moveDown(1);
  const mdBarY = doc.y;
  doc.rect(50, mdBarY, 495, 20).fill('#0B1629');
  doc.fontSize(10).fillColor('#ffffff').font('bold')
    .text(t(locale, 'maritimeDetails'), 58, mdBarY + 5, { width: 479 });
  doc.fillColor('#000').font('body');
  doc.y = mdBarY + 24;

  const portLoading = shipment.port_of_loading || shipment.portOfLoading;
  const portDischarge = shipment.port_of_discharge || shipment.portOfDischarge;
  const vesselName = shipment.vessel_name || shipment.vesselName;
  const voyageNum = shipment.voyage_number || shipment.voyageNumber;
  const container = shipment.container_number || shipment.containerNumber;
  const incoterms = shipment.incoterms;
  const bolType = shipment.bol_type || shipment.bolType;

  const hasData = portLoading || portDischarge || vesselName || container;
  if (!hasData) {
    doc.fillColor('#dc2626').font('bold')
      .text(t(locale, 'warningMissingMaritime'))
      .fillColor('#000').font('body');
    return;
  }

  const pairs: [string, string][] = [
    [t(locale, 'portOfLoading'), portLoading || '\u2014'],
    [t(locale, 'portOfDischarge'), portDischarge || '\u2014'],
    [t(locale, 'vesselVoyage'), vesselName ? `${vesselName}${voyageNum ? ' / ' + voyageNum : ''}` : '\u2014'],
    [t(locale, 'containerNumber'), container || '\u2014'],
    [t(locale, 'incoterms'), incoterms || '\u2014'],
    [t(locale, 'bolType'), bolType || t(locale, 'originalSeaway')],
  ];

  for (let i = 0; i < pairs.length; i += 2) {
    const y = doc.y;
    doc.font('bold').fontSize(8).text(pairs[i][0], 50, y);
    doc.font('body').fontSize(10).text(pairs[i][1], 50, y + 10);
    if (pairs[i + 1]) {
      doc.font('bold').fontSize(8).text(pairs[i + 1][0], 300, y);
      doc.font('body').fontSize(10).text(pairs[i + 1][1], 300, y + 10);
    }
    doc.y = y + 32;
  }
}

function renderSignatureSection(doc: PDFKit.PDFDocument, locale: string, rtl: boolean) {
  const SIGNATURE_HEIGHT = 100;
  const FOOTER_RESERVE = 50;
  const remaining = doc.page.height - doc.y - (doc.page.margins as any).bottom - FOOTER_RESERVE;

  if (remaining < SIGNATURE_HEIGHT) {
    return;
  }

  doc.moveDown(2);
  doc.fontSize(10).font('body');
  doc.text(`${t(locale, 'authorizedSignature')}:`, { align: rtl ? 'right' : 'left' });
  doc.moveDown(0.5);
  const sigX = rtl ? doc.page.width - 300 : 50;
  doc.moveTo(sigX, doc.y).lineTo(sigX + 250, doc.y).lineWidth(0.5).stroke();
  doc.moveDown(1.5);
  doc.text(`${t(locale, 'date')}:`, { align: rtl ? 'right' : 'left' });
  doc.moveDown(0.5);
  doc.moveTo(sigX, doc.y).lineTo(sigX + 200, doc.y).lineWidth(0.5).stroke();
}

function renderFooter(doc: PDFKit.PDFDocument, locale: string) {
  // Must be < (page.height - margins.bottom) = 841.89 - 60 = 781.89
  // footerY = 771.89 keeps text safely within the printable area.
  const footerY = doc.page.height - (doc.page.margins as any).bottom - 10;
  doc.y = footerY - 1; // clamp BEFORE any text call to prevent pdfkit page overflow
  doc.fontSize(8).fillColor('#94a3b8').font('body')
    .text(t(locale, 'poweredBy'), 50, footerY, {
      align: 'center',
      width: doc.page.width - 100,
      lineBreak: false,
    });
  doc.fillColor('#000');
  doc.y = footerY - 1;
}

function formatDate(date: string | Date | null | undefined, locale: string): string {
  if (!date) return 'N/A';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return String(date);
    return d.toLocaleDateString(locale === 'zh' ? 'zh-CN' : locale === 'ar' ? 'ar-SA' : locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return String(date);
  }
}
