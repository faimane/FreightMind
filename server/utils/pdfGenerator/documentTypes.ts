/**
 * Document type definitions for FreightMind PDF generation
 */

export interface DocumentBase {
  id: string;
  type: DocumentType;
  shipmentId: number;
  createdAt: Date;
  language: string;
  status: 'draft' | 'final' | 'signed';
}

export type DocumentType = 
  | 'bill_of_lading'
  | 'commercial_invoice'
  | 'packing_list'
  | 'freight_invoice'
  | 'delivery_order'
  | 'proof_of_delivery'
  | 'air_waybill'
  | 'sea_waybill'
  | 'road_transport_cmr';

export interface DocumentData {
  // Document metadata
  documentId: string;
  documentType: DocumentType;
  issueDate: Date;
  language: string;
  
  // Company information
  company: {
    name: string;
    address: string;
    phone: string;
    email: string;
    website?: string;
    logo?: string;
    registrationNumber?: string;
    taxId?: string;
  };
  
  // Shipment details
  shipment: {
    id: number;
    trackingNumber: string;
    origin: string;
    destination: string;
    departureDate: Date;
    expectedDelivery: Date;
    actualDelivery?: Date;
    weight: number;
    dimensions?: string;
    value?: number;
    currency?: string;
    transportMode: 'air' | 'sea' | 'road' | 'rail';
    containerNumber?: string;
    sealNumber?: string;
    vesselName?: string;
    voyageNumber?: string;
    flightNumber?: string;
    instructions?: string;
  };
  
  // Parties involved
  shipper: {
    name: string;
    address: string;
    phone?: string;
    email?: string;
    contactPerson?: string;
    taxId?: string;
  };
  
  consignee: {
    name: string;
    address: string;
    phone?: string;
    email?: string;
    contactPerson?: string;
    taxId?: string;
  };
  
  carrier?: {
    name: string;
    address: string;
    phone?: string;
    email?: string;
    licenseNumber?: string;
  };
  
  // Driver information (for road transport)
  driver?: {
    id: number;
    name: string;
    licenseNumber: string;
    phone?: string;
    email?: string;
  };
  
  // Vehicle information
  vehicle?: {
    id: number;
    plateNumber: string;
    type: string;
    capacity?: number;
    model?: string;
  };
  
  // Cargo details
  cargo: Array<{
    description: string;
    quantity: number;
    unit: string;
    weight: number;
    dimensions?: string;
    value?: number;
    hsCode?: string;
    packageType?: string;
  }>;
  
  // Financial information
  charges?: Array<{
    description: string;
    amount: number;
    currency: string;
    type: 'freight' | 'fuel' | 'handling' | 'insurance' | 'customs' | 'other';
  }>;
  
  // Terms and conditions
  terms?: {
    paymentTerms?: string;
    freightTerms?: string;
    insuranceTerms?: string;
    specialInstructions?: string;
    generalTerms?: string;
    liabilityTerms?: string;
    forceMapleureTerms?: string;
  };
  
  // Signatures
  signatures?: {
    shipper?: {
      name: string;
      date: Date;
      signature?: string; // Base64 encoded signature
    };
    consignee?: {
      name: string;
      date: Date;
      signature?: string;
    };
    carrier?: {
      name: string;
      date: Date;
      signature?: string;
    };
    driver?: {
      name: string;
      date: Date;
      signature?: string;
    };
  };
}

export interface BillOfLadingData extends DocumentData {
  billOfLadingNumber: string;
  notifyParty?: {
    name: string;
    address: string;
    phone?: string;
  };
  portOfLoading: string;
  portOfDischarge: string;
  freightPayableAt: string;
  numberOfOriginals: number;
}

export interface CommercialInvoiceData extends DocumentData {
  invoiceNumber: string;
  salesTerms: string;
  countryOfOrigin: string;
  exportLicense?: string;
  totalValue: number;
  totalWeight: number;
  totalPackages: number;
}

export interface PackingListData extends DocumentData {
  packingListNumber: string;
  totalPackages: number;
  totalWeight: number;
  totalVolume?: number;
  packingDetails: Array<{
    packageNumber: string;
    description: string;
    quantity: number;
    weight: number;
    dimensions?: string;
  }>;
}

export interface FreightInvoiceData extends DocumentData {
  invoiceNumber: string;
  dueDate: Date;
  totalAmount: number;
  taxAmount?: number;
  discountAmount?: number;
  paymentMethod?: string;
}

export interface DeliveryOrderData extends DocumentData {
  deliveryOrderNumber: string;
  releaseDate: Date;
  deliveryLocation: string;
  specialHandling?: string;
  releaseConditions?: string;
}

export interface ProofOfDeliveryData extends DocumentData {
  podNumber: string;
  deliveryDate: Date;
  deliveryTime: string;
  receivedBy: string;
  receiverSignature?: string;
  condition: 'good' | 'damaged' | 'partial';
  remarks?: string;
  photos?: string[]; // Base64 encoded images
}

export interface AirWaybillData extends DocumentData {
  awbNumber: string;
  airportOfDeparture: string;
  airportOfDestination: string;
  flightDetails: {
    carrierCode: string;
    flightNumber: string;
    departureDate: Date;
    departureTime: string;
  };
  handlingInformation?: string;
}

export interface SeaWaybillData extends DocumentData {
  swbNumber: string;
  portOfLoading: string;
  portOfDischarge: string;
  vesselDetails: {
    name: string;
    imoNumber?: string;
    voyage: string;
    etd: Date;
    eta: Date;
  };
  freightDetails: {
    basis: 'prepaid' | 'collect';
    rate: number;
    currency: string;
  };
}

export interface RoadTransportCMRData extends DocumentData {
  cmrNumber: string;
  placeOfTakeover: string;
  placeOfDelivery: string;
  routeDetails?: string;
  successiveCMR?: boolean;
  cashOnDeliveryAmount?: number;
  documentsAttached?: string[];
}