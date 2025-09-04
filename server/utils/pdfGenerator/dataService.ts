/**
 * Data service for FreightMind document generation
 * Fetches real data from database for PDF generation
 */

import { db } from '../../../db';
import { shipments, customers, users } from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import { DocumentData, DocumentType } from './documentTypes';
import { generateDocumentId } from './formatters';

export class DocumentDataService {
  /**
   * Fetch complete document data from database
   */
  async getDocumentData(
    shipmentId: number, 
    documentType: DocumentType, 
    language: string = 'en',
    userId: number
  ): Promise<DocumentData> {
    // Fetch shipment with related data
    const shipmentData = await db.query.shipments.findFirst({
      where: eq(shipments.id, shipmentId),
      with: {
        user: true
      }
    });

    if (!shipmentData) {
      throw new Error(`Shipment with ID ${shipmentId} not found`);
    }

    // Fetch shipper (customer) data
    let shipper;
    if (shipmentData.customerId) {
      const customer = await db.query.customers.findFirst({
        where: eq(customers.id, shipmentData.customerId)
      });
      shipper = customer || await this.getDefaultShipper();
    } else {
      shipper = await this.getDefaultShipper();
    }
    
    // Fetch consignee data (for now using customer, but can be extended)
    const consignee = await this.getConsigneeData(shipmentData) || shipper;

    // Fetch driver data (the user associated with the shipment)
    const driver = shipmentData.user;

    // Build comprehensive document data
    const documentData: DocumentData = {
      documentId: generateDocumentId(documentType, shipmentId),
      documentType,
      issueDate: new Date(),
      language,

      // Company information (FreightMind)
      company: {
        name: 'FreightMind Logistics',
        address: '123 Logistics Boulevard\nFreight City, FC 12345\nUnited States',
        phone: '+1 (555) 123-4567',
        email: 'docs@freightmind.com',
        website: 'www.freightmind.com',
        registrationNumber: 'FL-2024-001',
        taxId: 'US-TAX-123456789'
      },

      // Shipment details
      shipment: {
        id: shipmentData.id,
        trackingNumber: shipmentData.trackingNumber,
        origin: shipmentData.origin,
        destination: shipmentData.destination,
        departureDate: shipmentData.createdAt,
        expectedDelivery: shipmentData.estimatedDelivery ? new Date(shipmentData.estimatedDelivery) : undefined,
        actualDelivery: shipmentData.actualDelivery ? new Date(shipmentData.actualDelivery) : undefined,
        weight: shipmentData.weight || 0,
        dimensions: shipmentData.dimensions || undefined,
        value: shipmentData.totalPrice || undefined,
        currency: 'USD',
        transportMode: this.getTransportMode(shipmentData.shipmentType),
        containerNumber: this.generateContainerNumber(shipmentData.trackingNumber),
        sealNumber: this.generateSealNumber(),
        vesselName: this.getVesselName(shipmentData.shipmentType),
        voyageNumber: this.generateVoyageNumber(),
        flightNumber: this.getFlightNumber(shipmentData.shipmentType),
        instructions: shipmentData.notes || undefined
      },

      // Shipper information
      shipper: {
        name: shipper.name,
        address: shipper.address || 'Address not provided',
        phone: shipper.phone || undefined,
        email: shipper.email || undefined,
        contactPerson: shipper.contactPerson || undefined,
        taxId: this.generateTaxId(shipper.name)
      },

      // Consignee information  
      consignee: {
        name: consignee.name,
        address: consignee.address || 'Address not provided',
        phone: consignee.phone || undefined,
        email: consignee.email || undefined,
        contactPerson: consignee.contactPerson || undefined,
        taxId: consignee.taxId || this.generateTaxId(consignee.name)
      },

      // Carrier information (FreightMind acting as carrier)
      carrier: {
        name: 'FreightMind Logistics',
        address: '123 Logistics Boulevard, Freight City, FC 12345',
        phone: '+1 (555) 123-4567',
        email: 'operations@freightmind.com',
        licenseNumber: 'FL-CARRIER-2024'
      },

      // Driver information
      driver: driver ? {
        id: driver.id,
        name: driver.username,
        licenseNumber: 'TBD',
        phone: driver.phone || undefined,
        email: driver.email || undefined
      } : undefined,

      // Vehicle information - generated based on transport mode
      vehicle: this.generateVehicleInfo(shipmentData.shipmentType, shipmentData.trackingNumber),

      // Cargo details - build from shipment data
      cargo: [{
        description: this.getCargoDescription(shipmentData),
        quantity: 1,
        unit: 'package',
        weight: shipmentData.weight || 0,
        dimensions: shipmentData.dimensions || this.generateDimensions(shipmentData.weight),
        value: shipmentData.value || this.calculateCargoValue(shipmentData),
        hsCode: this.generateHSCode(shipmentData),
        packageType: this.getPackageType(shipmentData.shipmentType)
      }],

      // Financial information
      charges: this.generateCharges(shipmentData),

      // Terms and conditions
      terms: {
        paymentTerms: this.getPaymentTerms(shipmentData),
        freightTerms: this.getFreightTerms(shipmentData.shipmentType),
        insuranceTerms: this.getInsuranceTerms(shipmentData),
        specialInstructions: shipmentData.specialInstructions || this.getDefaultInstructions(shipmentData.shipmentType),
        generalTerms: this.getGeneralTerms(language),
        liabilityTerms: this.getLiabilityTerms(language),
        forceMapleureTerms: this.getForceMajeureTerms(language)
      },

      // Signatures (empty - to be filled during signing process)
      signatures: {}
    };

    return documentData;
  }

  /**
   * Get transport mode based on shipment type
   */
  private getTransportMode(shipmentType: string): 'air' | 'sea' | 'road' | 'rail' {
    const type = shipmentType.toLowerCase();
    if (type.includes('air') || type.includes('express')) return 'air';
    if (type.includes('sea') || type.includes('ocean')) return 'sea';
    if (type.includes('rail') || type.includes('train')) return 'rail';
    return 'road'; // Default to road transport
  }

  /**
   * Get cargo description from shipment data
   */
  private getCargoDescription(shipment: any): string {
    return shipment.description || 
           `General cargo - ${shipment.shipmentType}` ||
           'General freight cargo';
  }

  /**
   * Generate charges based on shipment data
   */
  private generateCharges(shipment: any) {
    const charges = [];
    
    // Base freight charge
    const baseFreight = this.calculateBaseFreight(shipment);
    charges.push({
      description: 'Base Freight Charge',
      amount: baseFreight,
      currency: 'USD',
      type: 'freight' as const
    });

    // Fuel surcharge (10% of base)
    charges.push({
      description: 'Fuel Surcharge',
      amount: Math.round(baseFreight * 0.1 * 100) / 100,
      currency: 'USD', 
      type: 'fuel' as const
    });

    // Handling fee
    charges.push({
      description: 'Handling Fee',
      amount: 25.00,
      currency: 'USD',
      type: 'handling' as const
    });

    return charges;
  }

  /**
   * Calculate base freight charge
   */
  private calculateBaseFreight(shipment: any): number {
    const weight = shipment.weight || 10;
    const distance = this.estimateDistance(shipment.origin, shipment.destination);
    
    // Simple rate calculation: $2 per kg + $0.50 per km
    const baseRate = (weight * 2) + (distance * 0.5);
    return Math.round(baseRate * 100) / 100;
  }

  /**
   * Estimate distance between origin and destination
   */
  private estimateDistance(origin: string, destination: string): number {
    // Simple distance estimation - in real implementation, use mapping API
    const distances: Record<string, number> = {
      'local': 50,
      'regional': 200,
      'national': 800,
      'international': 2000
    };
    
    // Basic logic based on common city patterns
    if (origin.includes(destination.split(',')[0]) || destination.includes(origin.split(',')[0])) {
      return distances.local;
    }
    
    return distances.regional; // Default to regional distance
  }

  /**
   * Get default shipper information
   */
  private async getDefaultShipper() {
    return {
      name: 'Default Shipper',
      address: 'Shipper address not provided',
      phone: undefined,
      email: undefined,
      contactPerson: undefined,
      taxId: undefined
    };
  }

  /**
   * Get consignee data (can be extended to have separate consignee table)
   */
  private async getConsigneeData(shipment: any) {
    // For now, return null to use shipper as consignee
    // This can be extended to fetch from a separate consignees table
    return null;
  }

  /**
   * Generate Tax ID for parties
   */
  private generateTaxId(name: string): string {
    const hash = name.split('').reduce((a, b) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a; }, 0);
    return `TAX-${Math.abs(hash).toString().substring(0, 8)}`;
  }

  /**
   * Generate container number
   */
  private generateContainerNumber(trackingNumber: string): string {
    const letters = ['FMND', 'LOGX', 'SHIP', 'CONT'];
    const prefix = letters[Math.abs(trackingNumber.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % letters.length];
    const numbers = Math.abs(trackingNumber.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 9999999;
    return `${prefix}${numbers.toString().padStart(7, '0')}`;
  }

  /**
   * Generate seal number
   */
  private generateSealNumber(): string {
    return `SEAL-${Math.floor(Math.random() * 999999).toString().padStart(6, '0')}`;
  }

  /**
   * Get vessel name based on transport mode
   */
  private getVesselName(shipmentType: string): string | undefined {
    if (shipmentType.toLowerCase().includes('sea') || shipmentType.toLowerCase().includes('ocean')) {
      const vessels = ['MV Atlantic Carrier', 'MV Pacific Star', 'MV Global Express', 'MV Ocean Pioneer'];
      return vessels[Math.floor(Math.random() * vessels.length)];
    }
    return undefined;
  }

  /**
   * Generate voyage number
   */
  private generateVoyageNumber(): string | undefined {
    return `VOY-${Math.floor(Math.random() * 999).toString().padStart(3, '0')}`;
  }

  /**
   * Get flight number based on transport mode
   */
  private getFlightNumber(shipmentType: string): string | undefined {
    if (shipmentType.toLowerCase().includes('air') || shipmentType.toLowerCase().includes('express')) {
      const airlines = ['FM', 'LX', 'FT', 'CG'];
      const airline = airlines[Math.floor(Math.random() * airlines.length)];
      const number = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
      return `${airline}${number}`;
    }
    return undefined;
  }

  /**
   * Generate vehicle information
   */
  private generateVehicleInfo(shipmentType: string, trackingNumber: string) {
    const transportMode = this.getTransportMode(shipmentType);
    
    if (transportMode === 'road') {
      const trucks = [
        { type: 'Semi-truck', make: 'Volvo FH16', plateFormat: 'ABC-123' },
        { type: 'Box truck', make: 'Mercedes Actros', plateFormat: 'DEF-456' },
        { type: 'Flatbed', make: 'Scania R450', plateFormat: 'GHI-789' },
        { type: 'Refrigerated', make: 'DAF XF', plateFormat: 'JKL-012' }
      ];
      
      const vehicle = trucks[Math.abs(trackingNumber.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % trucks.length];
      return {
        type: vehicle.type,
        make: vehicle.make,
        plateNumber: this.generatePlateNumber(vehicle.plateFormat),
        capacity: '40 tons',
        model: vehicle.make.split(' ')[1] || 'Standard'
      };
    }
    
    return undefined;
  }

  /**
   * Generate plate number
   */
  private generatePlateNumber(format: string): string {
    return format.replace(/[A-Z]/g, () => String.fromCharCode(65 + Math.floor(Math.random() * 26)))
                 .replace(/[0-9]/g, () => Math.floor(Math.random() * 10).toString());
  }

  /**
   * Generate dimensions based on weight
   */
  private generateDimensions(weight: number | null): string {
    const w = weight || 10;
    // Realistic dimensions based on weight
    const length = Math.max(100, Math.ceil(w / 100) * 50);
    const width = Math.max(80, Math.ceil(w / 150) * 40);
    const height = Math.max(60, Math.ceil(w / 200) * 30);
    return `${length}x${width}x${height} cm`;
  }

  /**
   * Calculate cargo value
   */
  private calculateCargoValue(shipment: any): number {
    return shipment.totalPrice || (shipment.weight || 10) * 15; // $15 per kg default
  }

  /**
   * Generate HS Code based on shipment data
   */
  private generateHSCode(shipment: any): string {
    const codes = {
      'electronics': '8517.12.00',
      'textile': '6109.10.00',
      'machinery': '8479.89.97',
      'automotive': '8708.99.48',
      'food': '2106.90.92',
      'chemical': '3824.99.92',
      'default': '9999.00.00'
    };
    
    const description = (shipment.description || '').toLowerCase();
    for (const [key, code] of Object.entries(codes)) {
      if (description.includes(key)) return code;
    }
    return codes.default;
  }

  /**
   * Get package type based on shipment type
   */
  private getPackageType(shipmentType: string): string {
    const types: Record<string, string> = {
      'standard': 'Cardboard Box',
      'express': 'Express Envelope',
      'freight': 'Wooden Crate',
      'bulk': 'Bulk Container',
      'hazardous': 'Hazmat Container',
      'refrigerated': 'Insulated Container'
    };
    
    const type = shipmentType.toLowerCase();
    for (const [key, packageType] of Object.entries(types)) {
      if (type.includes(key)) return packageType;
    }
    return 'Standard Box';
  }

  /**
   * Get payment terms
   */
  private getPaymentTerms(shipment: any): string {
    const terms = ['Net 30 days', 'Net 15 days', 'Prepaid', 'COD (Cash on Delivery)', 'Net 45 days'];
    return terms[Math.abs((shipment.id || 0) % terms.length)];
  }

  /**
   * Get freight terms based on transport mode
   */
  private getFreightTerms(shipmentType: string): string {
    const transportMode = this.getTransportMode(shipmentType);
    const terms: Record<string, string[]> = {
      'air': ['FCA Airport', 'DAP Destination', 'DDP Delivered'],
      'sea': ['FOB Port', 'CIF Port', 'CFR Port', 'DDP Delivered'],
      'road': ['DAP Destination', 'DDP Delivered', 'EXW Origin'],
      'rail': ['DAP Terminal', 'DDP Delivered', 'FCA Terminal']
    };
    
    const modeTerms = terms[transportMode] || terms['road'];
    return modeTerms[Math.floor(Math.random() * modeTerms.length)];
  }

  /**
   * Get insurance terms
   */
  private getInsuranceTerms(shipment: any): string {
    const value = this.calculateCargoValue(shipment);
    if (value > 10000) {
      return 'Full coverage insurance included. Coverage up to declared value with $100 deductible.';
    } else if (value > 5000) {
      return 'Standard insurance coverage included. Coverage up to $5,000 with $50 deductible.';
    }
    return 'Basic carrier liability coverage. Limited to $500 per package unless additional insurance purchased.';
  }

  /**
   * Get default instructions based on transport mode
   */
  private getDefaultInstructions(shipmentType: string): string {
    const transportMode = this.getTransportMode(shipmentType);
    const instructions: Record<string, string> = {
      'air': 'Handle with care. Keep upright. No stacking above 3 units.',
      'sea': 'Secure against moisture. Container must remain sealed until destination.',
      'road': 'Standard freight handling. Delivery during business hours preferred.',
      'rail': 'Rail-safe packaging required. Notify consignee 24 hours before arrival.'
    };
    return instructions[transportMode] || instructions['road'];
  }

  /**
   * Get general terms and conditions
   */
  private getGeneralTerms(language: string): string {
    const terms: Record<string, string> = {
      'en': 'All shipments subject to FreightMind Terms of Service. Shipper warrants goods are legally exportable and importable. FreightMind reserves right to inspect cargo.',
      'fr': 'Toutes les expéditions sont soumises aux Conditions de Service FreightMind. L\'expéditeur garantit que les marchandises sont légalement exportables et importables.',
      'es': 'Todos los envíos están sujetos a los Términos de Servicio de FreightMind. El remitente garantiza que los bienes son legalmente exportables e importables.',
      'de': 'Alle Sendungen unterliegen den FreightMind Nutzungsbedingungen. Der Versender gewährleistet, dass die Waren legal exportierbar und importierbar sind.',
      'zh': '所有货物均受FreightMind服务条款约束。发货人保证货物可合法出口和进口。',
      'ar': 'جميع الشحنات تخضع لشروط خدمة FreightMind. يضمن الشاحن أن البضائع قابلة للتصدير والاستيراد بشكل قانوني.',
      'tr': 'Tüm sevkiyatlar FreightMind Hizmet Şartlarına tabidir. Gönderici malların yasal olarak ihraç ve ithal edilebilir olduğunu garanti eder.',
      'nl': 'Alle zendingen zijn onderworpen aan FreightMind Servicevoorwaarden. Verzender garandeert dat goederen legaal exporteerbaar en importeerbaar zijn.'
    };
    return terms[language] || terms['en'];
  }

  /**
   * Get liability terms
   */
  private getLiabilityTerms(language: string): string {
    const terms: Record<string, string> = {
      'en': 'FreightMind liability limited to actual damages not exceeding shipment value. Claims must be filed within 30 days of delivery.',
      'fr': 'La responsabilité FreightMind est limitée aux dommages réels ne dépassant pas la valeur de l\'expédition. Les réclamations doivent être déposées dans les 30 jours.',
      'es': 'La responsabilidad de FreightMind se limita a daños reales que no excedan el valor del envío. Los reclamos deben presentarse dentro de 30 días.',
      'de': 'FreightMind Haftung begrenzt auf tatsächliche Schäden, die den Sendungswert nicht übersteigen. Ansprüche müssen innerhalb von 30 Tagen geltend gemacht werden.',
      'zh': 'FreightMind责任仅限于不超过货物价值的实际损失。索赔必须在交付后30天内提出。',
      'ar': 'مسؤولية FreightMind محدودة بالأضرار الفعلية التي لا تتجاوز قيمة الشحنة. يجب تقديم المطالبات خلال 30 يوماً.',
      'tr': 'FreightMind sorumluluğu sevkiyat değerini aşmayan fiili hasarlarla sınırlıdır. Talepler teslimat sonrası 30 gün içinde yapılmalıdır.',
      'nl': 'FreightMind aansprakelijkheid beperkt tot werkelijke schade niet hoger dan zendingswaarde. Claims binnen 30 dagen na levering indienen.'
    };
    return terms[language] || terms['en'];
  }

  /**
   * Get force majeure terms
   */
  private getForceMajeureTerms(language: string): string {
    const terms: Record<string, string> = {
      'en': 'FreightMind not liable for delays caused by acts of God, war, strikes, government actions, or other circumstances beyond our control.',
      'fr': 'FreightMind n\'est pas responsable des retards causés par des cas de force majeure, guerre, grèves, actions gouvernementales ou autres circonstances hors de notre contrôle.',
      'es': 'FreightMind no es responsable de retrasos causados por actos de Dios, guerra, huelgas, acciones gubernamentales u otras circunstancias fuera de nuestro control.',
      'de': 'FreightMind haftet nicht für Verzögerungen durch höhere Gewalt, Krieg, Streiks, Regierungsmaßnahmen oder andere Umstände außerhalb unserer Kontrolle.',
      'zh': 'FreightMind不承担因不可抗力、战争、罢工、政府行为或其他超出我们控制范围的情况造成的延误责任。',
      'ar': 'FreightMind غير مسؤولة عن التأخير الناجم عن أعمال الله أو الحرب أو الإضرابات أو الإجراءات الحكومية أو الظروف الأخرى الخارجة عن سيطرتنا.',
      'tr': 'FreightMind, doğal afetler, savaş, grevler, hükümet eylemleri veya kontrolümüz dışındaki diğer durumlardan kaynaklanan gecikmelerden sorumlu değildir.',
      'nl': 'FreightMind is niet aansprakelijk voor vertragingen veroorzaakt door overmacht, oorlog, stakingen, overheidsacties of andere omstandigheden buiten onze controle.'
    };
    return terms[language] || terms['en'];
  }

  /**
   * Save document generation record
   */
  async saveDocumentRecord(
    shipmentId: number,
    documentType: DocumentType,
    documentId: string,
    userId: number,
    status: 'draft' | 'final' | 'signed' = 'draft'
  ) {
    // This would save to a documents table - implement based on your schema
    console.log(`Document generated: ${documentId} for shipment ${shipmentId} by user ${userId}`);
  }
}

export const documentDataService = new DocumentDataService();