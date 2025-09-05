/**
 * Data service for generating document data from shipment information
 */

import { DocumentType, DocumentData } from './documentTypes';
import { DocumentTranslations } from './translations';
import { formatDate, generateDocumentId } from './formatters';
import { db } from '../../db';
import { shipments, users, customers } from '../../shared/schema';
import { eq } from 'drizzle-orm';

export class DocumentDataService {
  /**
   * Get document data for PDF generation
   */
  async getDocumentData(
    shipmentId: number,
    documentType: DocumentType,
    language: string = 'en',
    userId: number
  ): Promise<DocumentData> {
    // Fetch shipment data with related information
    const shipmentData = await db.query.shipments.findFirst({
      where: eq(shipments.id, shipmentId),
      with: {
        user: true,
        originLocation: true,
        destinationLocation: true
      }
    });

    if (!shipmentData) {
      throw new Error(`Shipment with ID ${shipmentId} not found`);
    }

    // Get driver information if available
    const driver = shipmentData.user;

    // Get shipper and consignee information
    const shipper = await this.getDefaultShipper();
    const consignee = await this.getConsigneeData(shipmentData);

    // Generate document ID
    const documentId = generateDocumentId(documentType, shipmentId);

    // Build comprehensive document data
    const documentData: DocumentData = {
      // Document metadata
      documentId,
      documentType,
      issueDate: new Date(),
      language,

      // Company information (FreightMind as the carrier)
      company: {
        name: 'FreightMind Logistics',
        address: '123 Logistics Boulevard, Freight City, FC 12345',
        phone: '+1 (555) 123-4567',
        email: 'operations@freightmind.com',
        website: 'https://freightmind.com',
        registrationNumber: 'FL-REG-2024',
        taxId: 'TAX-123456789'
      },

      // Shipment details
      shipment: {
        id: shipmentData.id,
        trackingNumber: shipmentData.trackingNumber,
        origin: shipmentData.origin,
        destination: shipmentData.destination,
        departureDate: shipmentData.createdAt,
        expectedDelivery: shipmentData.estimatedDelivery ? new Date(shipmentData.estimatedDelivery) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        actualDelivery: shipmentData.actualDelivery ? new Date(shipmentData.actualDelivery) : undefined,
        weight: shipmentData.weight || 0,
        dimensions: shipmentData.dimensions || undefined,
        value: this.calculateShipmentValue(shipmentData),
        currency: 'USD',
        transportMode: this.getTransportMode(shipmentData.shipmentType),
        containerNumber: this.generateContainerNumber(shipmentData.trackingNumber),
        sealNumber: this.generateSealNumber(),
        vesselName: this.getVesselName(shipmentData.shipmentType),
        voyageNumber: this.generateVoyageNumber(),
        flightNumber: this.getFlightNumber(shipmentData.shipmentType),
        instructions: shipmentData.specialInstructions || undefined
      },

      // Parties involved
      shipper: {
        name: shipper.name,
        address: shipper.address,
        phone: shipper.phone,
        email: shipper.email,
        contactPerson: shipper.contactPerson,
        taxId: this.generateTaxId(shipper.name)
      },

      consignee: consignee || {
        name: shipmentData.user?.companyName || shipmentData.user?.fullName || 'Consignee Not Specified',
        address: consignee?.address || 'Address not provided',
        phone: consignee?.phone || undefined,
        email: consignee?.email || undefined,
        contactPerson: consignee?.contactPerson || undefined,
        taxId: this.generateTaxId(consignee?.name || 'default')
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
        phone: undefined,
        email: driver.email || undefined
      } : undefined,

      // Vehicle information - generated based on transport mode
      vehicle: {
        id: 1,
        plateNumber: this.generatePlateNumber(),
        type: this.getVehicleType(shipmentData.shipmentType),
        capacity: 25000,
        model: 'Standard Transport Vehicle'
      },

      // Cargo details - build from shipment data
      cargo: [{
        description: this.getCargoDescription(shipmentData),
        quantity: 1,
        unit: 'package',
        weight: shipmentData.weight || 0,
        dimensions: shipmentData.dimensions || this.generateDimensions(shipmentData.weight || 0),
        value: this.calculateCargoValue(shipmentData),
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
   * Calculate shipment value
   */
  private calculateShipmentValue(shipment: any): number {
    return shipment.totalCost || shipment.estimatedCost || 1000;
  }

  /**
   * Calculate cargo value
   */
  private calculateCargoValue(shipment: any): number {
    return shipment.declaredValue || shipment.totalCost || 500;
  }

  /**
   * Generate plate number
   */
  private generatePlateNumber(): string {
    return `FL-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
  }

  /**
   * Get vehicle type based on shipment type
   */
  private getVehicleType(shipmentType: string): string {
    const type = shipmentType.toLowerCase();
    if (type.includes('express') || type.includes('small')) return 'Van';
    if (type.includes('heavy') || type.includes('large')) return 'Heavy Truck';
    return 'Standard Truck';
  }

  /**
   * Generate dimensions based on weight
   */
  private generateDimensions(weight: number): string {
    const volume = Math.max(weight * 0.001, 0.1); // Rough estimate
    return `${(volume * 2).toFixed(1)}x${(volume * 1.5).toFixed(1)}x${(volume * 1.2).toFixed(1)} m`;
  }

  /**
   * Generate HS Code for cargo
   */
  private generateHSCode(shipment: any): string {
    return '9999.99.99'; // Generic code for general cargo
  }

  /**
   * Get package type based on shipment type
   */
  private getPackageType(shipmentType: string): string {
    const type = shipmentType.toLowerCase();
    if (type.includes('box') || type.includes('carton')) return 'Carton';
    if (type.includes('pallet')) return 'Pallet';
    if (type.includes('container')) return 'Container';
    return 'Package';
  }

  /**
   * Generate charges for shipment
   */
  private generateCharges(shipment: any): Array<{
    description: string;
    amount: number;
    currency: string;
    type: 'freight' | 'fuel' | 'handling' | 'insurance' | 'customs' | 'other';
  }> {
    const baseFreight = shipment.totalCost || 500;
    return [
      {
        description: 'Freight Charges',
        amount: baseFreight * 0.7,
        currency: 'USD',
        type: 'freight'
      },
      {
        description: 'Fuel Surcharge',
        amount: baseFreight * 0.15,
        currency: 'USD',
        type: 'fuel'
      },
      {
        description: 'Handling Fee',
        amount: baseFreight * 0.1,
        currency: 'USD',
        type: 'handling'
      },
      {
        description: 'Insurance',
        amount: baseFreight * 0.05,
        currency: 'USD',
        type: 'insurance'
      }
    ];
  }

  /**
   * Get payment terms
   */
  private getPaymentTerms(shipment: any): string {
    return 'Net 30 days from invoice date';
  }

  /**
   * Get freight terms based on transport mode
   */
  private getFreightTerms(shipmentType: string): string {
    const mode = this.getTransportMode(shipmentType);
    switch (mode) {
      case 'air': return 'CIP (Carriage and Insurance Paid)';
      case 'sea': return 'CIF (Cost, Insurance, and Freight)';
      case 'road': return 'DAP (Delivered at Place)';
      default: return 'FCA (Free Carrier)';
    }
  }

  /**
   * Get insurance terms
   */
  private getInsuranceTerms(shipment: any): string {
    return 'Cargo insured up to declared value. Claims must be reported within 48 hours.';
  }

  /**
   * Get default instructions based on transport mode
   */
  private getDefaultInstructions(shipmentType: string): string {
    const mode = this.getTransportMode(shipmentType);
    switch (mode) {
      case 'air': return 'Handle with care. No liquids or hazardous materials.';
      case 'sea': return 'Container to be sealed and secured for ocean transport.';
      case 'road': return 'Standard road transport. Driver contact required.';
      default: return 'Standard freight handling procedures apply.';
    }
  }

  /**
   * Get general terms based on language
   */
  private getGeneralTerms(language: string): string {
    return 'This shipment is subject to the terms and conditions of FreightMind Logistics. All disputes will be resolved under the jurisdiction of the United States.';
  }

  /**
   * Get liability terms
   */
  private getLiabilityTerms(language: string): string {
    return 'Carrier liability is limited to $100 per kilogram unless otherwise declared and paid for.';
  }

  /**
   * Get force majeure terms
   */
  private getForceMajeureTerms(language: string): string {
    return 'FreightMind Logistics shall not be liable for delays caused by acts of God, war, terrorism, natural disasters, or government actions beyond our control.';
  }

  /**
   * Generate container number
   */
  private generateContainerNumber(trackingNumber: string): string {
    return `FMND${trackingNumber.slice(-6)}`;
  }

  /**
   * Generate seal number
   */
  private generateSealNumber(): string {
    return `SL${Date.now().toString().slice(-6)}`;
  }

  /**
   * Get vessel name for sea transport
   */
  private getVesselName(shipmentType: string): string | undefined {
    if (this.getTransportMode(shipmentType) === 'sea') {
      return 'MV FreightMind Express';
    }
    return undefined;
  }

  /**
   * Generate voyage number
   */
  private generateVoyageNumber(): string {
    return `V${new Date().getFullYear()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
  }

  /**
   * Get flight number for air transport
   */
  private getFlightNumber(shipmentType: string): string | undefined {
    if (this.getTransportMode(shipmentType) === 'air') {
      return `FM${Math.floor(Math.random() * 9000) + 1000}`;
    }
    return undefined;
  }

  /**
   * Generate tax ID for a company
   */
  private generateTaxId(companyName: string): string {
    const hash = companyName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return `TAX-${hash.toString().slice(-6)}`;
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
    // For now, return null to use shipment user as consignee
    return null;
  }

  /**
   * Save document generation record
   */
  async saveDocumentRecord(
    shipmentId: number,
    documentType: DocumentType,
    documentId: string,
    userId: number,
    status: 'draft' | 'final' | 'signed'
  ): Promise<void> {
    // TODO: Implement document record saving to database
    console.log(`Document generated: ${documentType} for shipment ${shipmentId} by user ${userId}`);
  }
}

// Export singleton instance
export const documentDataService = new DocumentDataService();