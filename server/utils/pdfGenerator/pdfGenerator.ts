/**
 * Core PDF Generator for FreightMind Logistics Documents
 */

import PdfPrinter from 'pdfmake/src/printer';
import { TDocumentDefinitions, TFontDictionary } from 'pdfmake/interfaces';
import { DocumentData, DocumentType } from './documentTypes';
import { getDocumentTranslations } from './translations';
import { formatDate, formatCurrency } from './formatters';

// Font configuration for multilingual support
const fonts: TFontDictionary = {
  Roboto: {
    normal: 'node_modules/roboto-font/fonts/Roboto/roboto-regular-webfont.ttf',
    bold: 'node_modules/roboto-font/fonts/Roboto/roboto-bold-webfont.ttf',
    italics: 'node_modules/roboto-font/fonts/Roboto/roboto-italic-webfont.ttf',
    bolditalics: 'node_modules/roboto-font/fonts/Roboto/roboto-bolditalic-webfont.ttf'
  }
};

export class PDFGenerator {
  private printer: PdfPrinter;

  constructor() {
    this.printer = new PdfPrinter(fonts);
  }

  /**
   * Generate PDF document based on type and data
   */
  async generateDocument(data: DocumentData): Promise<Buffer> {
    const documentDefinition = this.createDocumentDefinition(data);
    
    return new Promise((resolve, reject) => {
      try {
        const pdfDoc = this.printer.createPdfKitDocument(documentDefinition);
        const chunks: Buffer[] = [];

        pdfDoc.on('data', (chunk) => chunks.push(chunk));
        pdfDoc.on('end', () => resolve(Buffer.concat(chunks)));
        pdfDoc.on('error', reject);

        pdfDoc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Create document definition based on document type
   */
  private createDocumentDefinition(data: DocumentData): TDocumentDefinitions {
    const translations = getDocumentTranslations(data.language);
    
    const baseDefinition: TDocumentDefinitions = {
      pageSize: 'A4',
      pageMargins: [40, 60, 40, 60],
      defaultStyle: {
        font: 'Roboto',
        fontSize: 10,
        lineHeight: 1.3
      },
      styles: {
        header: { fontSize: 18, bold: true, margin: [0, 0, 0, 10] },
        subheader: { fontSize: 14, bold: true, margin: [0, 10, 0, 5] },
        tableHeader: { bold: true, fillColor: '#f0f0f0', margin: [5, 5, 5, 5] },
        signature: { margin: [0, 20, 0, 0] }
      }
    };

    switch (data.documentType) {
      case 'bill_of_lading':
        return this.createBillOfLading(data, translations, baseDefinition);
      case 'commercial_invoice':
        return this.createCommercialInvoice(data, translations, baseDefinition);
      case 'packing_list':
        return this.createPackingList(data, translations, baseDefinition);
      case 'freight_invoice':
        return this.createFreightInvoice(data, translations, baseDefinition);
      case 'delivery_order':
        return this.createDeliveryOrder(data, translations, baseDefinition);
      case 'proof_of_delivery':
        return this.createProofOfDelivery(data, translations, baseDefinition);
      case 'air_waybill':
        return this.createAirWaybill(data, translations, baseDefinition);
      case 'sea_waybill':
        return this.createSeaWaybill(data, translations, baseDefinition);
      case 'road_transport_cmr':
        return this.createRoadTransportCMR(data, translations, baseDefinition);
      default:
        throw new Error(`Unsupported document type: ${data.documentType}`);
    }
  }

  /**
   * Create common header for all documents
   */
  private createDocumentHeader(data: DocumentData, translations: any, title: string) {
    return {
      columns: [
        {
          width: '60%',
          stack: [
            { text: data.company.name, style: 'header' },
            { text: data.company.address, fontSize: 9 },
            { text: `${translations.phone}: ${data.company.phone}`, fontSize: 9 },
            { text: `${translations.email}: ${data.company.email}`, fontSize: 9 },
            data.company.website ? { text: data.company.website, fontSize: 9 } : {},
            data.company.registrationNumber ? { text: `${translations.regNumber}: ${data.company.registrationNumber}`, fontSize: 9 } : {}
          ]
        },
        {
          width: '40%',
          stack: [
            { text: title, style: 'header', alignment: 'right' },
            { text: `${translations.documentId}: ${data.documentId}`, fontSize: 9, alignment: 'right' },
            { text: `${translations.issueDate}: ${formatDate(data.issueDate)}`, fontSize: 9, alignment: 'right' },
            { text: `${translations.trackingNumber}: ${data.shipment.trackingNumber}`, fontSize: 9, alignment: 'right' }
          ]
        }
      ],
      margin: [0, 0, 0, 20]
    };
  }

  /**
   * Create parties section (shipper, consignee, etc.)
   */
  private createPartiesSection(data: DocumentData, translations: any) {
    return {
      columns: [
        {
          width: '48%',
          stack: [
            { text: translations.shipper, style: 'subheader' },
            { text: data.shipper.name, bold: true },
            { text: data.shipper.address },
            data.shipper.phone ? { text: `${translations.phone}: ${data.shipper.phone}` } : {},
            data.shipper.email ? { text: `${translations.email}: ${data.shipper.email}` } : {},
            data.shipper.contactPerson ? { text: `${translations.contact}: ${data.shipper.contactPerson}` } : {}
          ]
        },
        {
          width: '4%',
          text: ''
        },
        {
          width: '48%',
          stack: [
            { text: translations.consignee, style: 'subheader' },
            { text: data.consignee.name, bold: true },
            { text: data.consignee.address },
            data.consignee.phone ? { text: `${translations.phone}: ${data.consignee.phone}` } : {},
            data.consignee.email ? { text: `${translations.email}: ${data.consignee.email}` } : {},
            data.consignee.contactPerson ? { text: `${translations.contact}: ${data.consignee.contactPerson}` } : {}
          ]
        }
      ],
      margin: [0, 0, 0, 20]
    };
  }

  /**
   * Create cargo table
   */
  private createCargoTable(data: DocumentData, translations: any) {
    const tableBody = [
      [
        { text: translations.description, style: 'tableHeader' },
        { text: translations.quantity, style: 'tableHeader' },
        { text: translations.unit, style: 'tableHeader' },
        { text: translations.weight, style: 'tableHeader' },
        { text: translations.dimensions, style: 'tableHeader' }
      ]
    ];

    data.cargo.forEach(item => {
      tableBody.push([
        item.description,
        item.quantity.toString(),
        item.unit,
        `${item.weight} kg`,
        item.dimensions || 'N/A'
      ]);
    });

    return {
      table: {
        headerRows: 1,
        widths: ['40%', '15%', '15%', '15%', '15%'],
        body: tableBody
      },
      layout: 'lightHorizontalLines',
      margin: [0, 10, 0, 20]
    };
  }

  /**
   * Create signature section
   */
  private createSignatureSection(data: DocumentData, translations: any, parties: string[]) {
    const columns: any[] = [];
    const columnWidth = `${Math.floor(100 / parties.length)}%`;

    parties.forEach(party => {
      const signature = data.signatures?.[party as keyof typeof data.signatures];
      columns.push({
        width: columnWidth,
        stack: [
          { text: translations[party], bold: true },
          { text: '', margin: [0, 30, 0, 5] }, // Space for signature
          { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 150, y2: 0, lineWidth: 1 }] },
          signature ? { text: signature.name, fontSize: 9 } : { text: '', fontSize: 9 },
          signature ? { text: formatDate(signature.date), fontSize: 8 } : { text: '', fontSize: 8 }
        ]
      });
    });

    return {
      columns,
      margin: [0, 30, 0, 0],
      pageBreak: 'before'
    };
  }

  /**
   * Bill of Lading document
   */
  private createBillOfLading(data: DocumentData, translations: any, baseDefinition: TDocumentDefinitions): TDocumentDefinitions {
    return {
      ...baseDefinition,
      content: [
        this.createDocumentHeader(data, translations, translations.billOfLading),
        this.createPartiesSection(data, translations),
        
        // Transport details
        {
          columns: [
            {
              width: '48%',
              stack: [
                { text: translations.portOfLoading, style: 'subheader' },
                { text: data.shipment.origin }
              ]
            },
            {
              width: '4%',
              text: ''
            },
            {
              width: '48%',
              stack: [
                { text: translations.portOfDischarge, style: 'subheader' },
                { text: data.shipment.destination }
              ]
            }
          ],
          margin: [0, 0, 0, 20]
        },

        // Cargo details
        { text: translations.cargoDetails, style: 'subheader' },
        this.createCargoTable(data, translations),

        // Terms
        {
          text: translations.terms,
          style: 'subheader'
        },
        {
          text: data.terms?.freightTerms || 'Standard freight terms apply',
          margin: [0, 5, 0, 20]
        },

        // Signatures
        this.createSignatureSection(data, translations, ['shipper', 'carrier', 'consignee'])
      ]
    };
  }

  /**
   * Commercial Invoice document
   */
  private createCommercialInvoice(data: DocumentData, translations: any, baseDefinition: TDocumentDefinitions): TDocumentDefinitions {
    const tableBody = [
      [
        { text: translations.description, style: 'tableHeader' },
        { text: translations.quantity, style: 'tableHeader' },
        { text: translations.unitPrice, style: 'tableHeader' },
        { text: translations.totalValue, style: 'tableHeader' }
      ]
    ];

    let totalValue = 0;
    data.cargo.forEach(item => {
      const itemValue = item.value || 0;
      totalValue += itemValue;
      tableBody.push([
        item.description,
        item.quantity.toString(),
        formatCurrency(itemValue / item.quantity, data.shipment.currency || 'USD'),
        formatCurrency(itemValue, data.shipment.currency || 'USD')
      ]);
    });

    return {
      ...baseDefinition,
      content: [
        this.createDocumentHeader(data, translations, translations.commercialInvoice),
        this.createPartiesSection(data, translations),

        // Invoice details
        {
          table: {
            headerRows: 1,
            widths: ['40%', '20%', '20%', '20%'],
            body: [
              ...tableBody,
              [
                { text: translations.total, style: 'tableHeader', colSpan: 3 },
                {},
                {},
                { text: formatCurrency(totalValue, data.shipment.currency || 'USD'), style: 'tableHeader' }
              ]
            ]
          },
          layout: 'lightHorizontalLines',
          margin: [0, 10, 0, 20]
        },

        // Payment terms
        {
          text: `${translations.paymentTerms}: ${data.terms?.paymentTerms || 'Net 30'}`,
          margin: [0, 10, 0, 20]
        },

        this.createSignatureSection(data, translations, ['shipper'])
      ]
    };
  }

  /**
   * Packing List document
   */
  private createPackingList(data: DocumentData, translations: any, baseDefinition: TDocumentDefinitions): TDocumentDefinitions {
    return {
      ...baseDefinition,
      content: [
        this.createDocumentHeader(data, translations, translations.packingList),
        this.createPartiesSection(data, translations),
        
        // Summary
        {
          columns: [
            { text: `${translations.totalPackages}: ${data.cargo.length}`, width: '33%' },
            { text: `${translations.totalWeight}: ${data.cargo.reduce((sum, item) => sum + item.weight, 0)} kg`, width: '33%' },
            { text: `${translations.totalVolume}: ${data.shipment.dimensions || 'N/A'}`, width: '34%' }
          ],
          margin: [0, 0, 0, 20]
        },

        this.createCargoTable(data, translations),
        this.createSignatureSection(data, translations, ['shipper'])
      ]
    };
  }

  /**
   * Freight Invoice document
   */
  private createFreightInvoice(data: DocumentData, translations: any, baseDefinition: TDocumentDefinitions): TDocumentDefinitions {
    const chargesBody = [
      [
        { text: translations.description, style: 'tableHeader' },
        { text: translations.amount, style: 'tableHeader' },
        { text: translations.currency, style: 'tableHeader' }
      ]
    ];

    let totalAmount = 0;
    data.charges?.forEach(charge => {
      totalAmount += charge.amount;
      chargesBody.push([
        charge.description,
        charge.amount.toString(),
        charge.currency
      ]);
    });

    return {
      ...baseDefinition,
      content: [
        this.createDocumentHeader(data, translations, translations.freightInvoice),
        this.createPartiesSection(data, translations),

        // Charges table
        {
          table: {
            headerRows: 1,
            widths: ['60%', '20%', '20%'],
            body: [
              ...chargesBody,
              [
                { text: translations.total, style: 'tableHeader' },
                { text: totalAmount.toString(), style: 'tableHeader' },
                { text: data.charges?.[0]?.currency || 'USD', style: 'tableHeader' }
              ]
            ]
          },
          layout: 'lightHorizontalLines',
          margin: [0, 10, 0, 20]
        },

        this.createSignatureSection(data, translations, ['carrier'])
      ]
    };
  }

  /**
   * Delivery Order document
   */
  private createDeliveryOrder(data: DocumentData, translations: any, baseDefinition: TDocumentDefinitions): TDocumentDefinitions {
    return {
      ...baseDefinition,
      content: [
        this.createDocumentHeader(data, translations, translations.deliveryOrder),
        this.createPartiesSection(data, translations),
        
        // Delivery instructions
        {
          text: translations.deliveryInstructions,
          style: 'subheader'
        },
        {
          text: data.shipment.instructions || 'Standard delivery procedures apply',
          margin: [0, 5, 0, 20]
        },

        this.createCargoTable(data, translations),
        this.createSignatureSection(data, translations, ['carrier', 'consignee'])
      ]
    };
  }

  /**
   * Proof of Delivery document
   */
  private createProofOfDelivery(data: DocumentData, translations: any, baseDefinition: TDocumentDefinitions): TDocumentDefinitions {
    return {
      ...baseDefinition,
      content: [
        this.createDocumentHeader(data, translations, translations.proofOfDelivery),
        this.createPartiesSection(data, translations),
        
        // Delivery details
        {
          columns: [
            {
              width: '48%',
              stack: [
                { text: `${translations.deliveryDate}: ${formatDate(data.shipment.actualDelivery || new Date())}` },
                { text: `${translations.deliveryTime}: ${new Date().toLocaleTimeString()}` }
              ]
            },
            {
              width: '4%',
              text: ''
            },
            {
              width: '48%',
              stack: [
                { text: `${translations.receivedBy}: ${data.consignee.contactPerson || data.consignee.name}` },
                { text: `${translations.condition}: ${translations.good}` }
              ]
            }
          ],
          margin: [0, 0, 0, 20]
        },

        this.createCargoTable(data, translations),
        
        // Remarks section
        {
          text: translations.remarks,
          style: 'subheader'
        },
        {
          text: 'Goods received in good condition without any damages.',
          margin: [0, 5, 0, 30]
        },

        this.createSignatureSection(data, translations, ['driver', 'consignee'])
      ]
    };
  }

  /**
   * Air Waybill document
   */
  private createAirWaybill(data: DocumentData, translations: any, baseDefinition: TDocumentDefinitions): TDocumentDefinitions {
    return {
      ...baseDefinition,
      content: [
        this.createDocumentHeader(data, translations, translations.airWaybill),
        this.createPartiesSection(data, translations),
        
        // Flight details
        {
          columns: [
            {
              width: '48%',
              stack: [
                { text: translations.airportOfDeparture, style: 'subheader' },
                { text: data.shipment.origin }
              ]
            },
            {
              width: '4%',
              text: ''
            },
            {
              width: '48%',
              stack: [
                { text: translations.airportOfDestination, style: 'subheader' },
                { text: data.shipment.destination }
              ]
            }
          ],
          margin: [0, 0, 0, 20]
        },

        this.createCargoTable(data, translations),
        this.createSignatureSection(data, translations, ['shipper', 'carrier'])
      ]
    };
  }

  /**
   * Sea Waybill document
   */
  private createSeaWaybill(data: DocumentData, translations: any, baseDefinition: TDocumentDefinitions): TDocumentDefinitions {
    return {
      ...baseDefinition,
      content: [
        this.createDocumentHeader(data, translations, translations.seaWaybill),
        this.createPartiesSection(data, translations),
        
        // Vessel details
        {
          columns: [
            {
              width: '48%',
              stack: [
                { text: `${translations.vessel}: ${data.shipment.vesselName || 'TBD'}` },
                { text: `${translations.voyage}: ${data.shipment.voyageNumber || 'TBD'}` }
              ]
            },
            {
              width: '4%',
              text: ''
            },
            {
              width: '48%',
              stack: [
                { text: `${translations.etd}: ${formatDate(data.shipment.departureDate)}` },
                { text: `${translations.eta}: ${formatDate(data.shipment.expectedDelivery)}` }
              ]
            }
          ],
          margin: [0, 0, 0, 20]
        },

        this.createCargoTable(data, translations),
        this.createSignatureSection(data, translations, ['shipper', 'carrier'])
      ]
    };
  }

  /**
   * Road Transport CMR document
   */
  private createRoadTransportCMR(data: DocumentData, translations: any, baseDefinition: TDocumentDefinitions): TDocumentDefinitions {
    return {
      ...baseDefinition,
      content: [
        this.createDocumentHeader(data, translations, translations.cmrDocument),
        this.createPartiesSection(data, translations),
        
        // Vehicle and driver details
        {
          columns: [
            {
              width: '48%',
              stack: [
                { text: translations.vehicle, style: 'subheader' },
                { text: `${translations.plateNumber}: ${data.vehicle?.plateNumber || 'TBD'}` },
                { text: `${translations.vehicleType}: ${data.vehicle?.type || 'TBD'}` }
              ]
            },
            {
              width: '4%',
              text: ''
            },
            {
              width: '48%',
              stack: [
                { text: translations.driver, style: 'subheader' },
                { text: `${translations.name}: ${data.driver?.name || 'TBD'}` },
                { text: `${translations.licenseNumber}: ${data.driver?.licenseNumber || 'TBD'}` }
              ]
            }
          ],
          margin: [0, 0, 0, 20]
        },

        this.createCargoTable(data, translations),
        this.createSignatureSection(data, translations, ['shipper', 'carrier', 'consignee'])
      ]
    };
  }
}

export const pdfGenerator = new PDFGenerator();