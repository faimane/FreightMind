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
        containerNumber: shipmentData.trackingNumber || undefined,
        sealNumber: undefined,
        vesselName: undefined,
        voyageNumber: undefined,
        flightNumber: undefined,
        instructions: shipmentData.notes || undefined
      },

      // Shipper information
      shipper: {
        name: shipper.name,
        address: shipper.address || 'Address not provided',
        phone: shipper.phone || undefined,
        email: shipper.email || undefined,
        contactPerson: shipper.contactPerson || undefined,
        taxId: undefined
      },

      // Consignee information  
      consignee: {
        name: consignee.name,
        address: consignee.address || 'Address not provided',
        phone: consignee.phone || undefined,
        email: consignee.email || undefined,
        contactPerson: consignee.contactPerson || undefined,
        taxId: undefined
      },

      // Consignee information  
      consignee: {
        name: consignee.name,
        address: consignee.address || 'Address not provided',
        phone: consignee.phone || undefined,
        email: consignee.email || undefined,
        contactPerson: consignee.contactPerson || undefined,
        taxId: consignee.taxId || undefined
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

      // Vehicle information - will be null since no vehicle table currently
      vehicle: undefined,

      // Cargo details - build from shipment data
      cargo: [{
        description: this.getCargoDescription(shipmentData),
        quantity: 1,
        unit: 'package',
        weight: shipmentData.weight || 0,
        dimensions: shipmentData.dimensions || undefined,
        value: shipmentData.value || undefined,
        hsCode: undefined,
        packageType: 'Box'
      }],

      // Financial information
      charges: this.generateCharges(shipmentData),

      // Terms and conditions
      terms: {
        paymentTerms: 'Net 30 days',
        freightTerms: 'FOB Origin',
        insuranceTerms: 'Carrier liability as per terms of service',
        specialInstructions: shipmentData.specialInstructions || undefined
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