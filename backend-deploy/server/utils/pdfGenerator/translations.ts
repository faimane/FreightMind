/**
 * Multilingual translations for FreightMind document generation
 */

export interface DocumentTranslations {
  // Document types
  billOfLading: string;
  commercialInvoice: string;
  packingList: string;
  freightInvoice: string;
  deliveryOrder: string;
  proofOfDelivery: string;
  airWaybill: string;
  seaWaybill: string;
  cmrDocument: string;
  
  // Common fields
  documentId: string;
  issueDate: string;
  trackingNumber: string;
  phone: string;
  email: string;
  contact: string;
  regNumber: string;
  
  // Parties
  shipper: string;
  consignee: string;
  carrier: string;
  driver: string;
  notifyParty: string;
  
  // Locations
  origin: string;
  destination: string;
  portOfLoading: string;
  portOfDischarge: string;
  airportOfDeparture: string;
  airportOfDestination: string;
  placeOfTakeover: string;
  placeOfDelivery: string;
  
  // Cargo details
  cargoDetails: string;
  description: string;
  quantity: string;
  unit: string;
  weight: string;
  dimensions: string;
  packageType: string;
  hsCode: string;
  
  // Financial
  amount: string;
  currency: string;
  unitPrice: string;
  totalValue: string;
  total: string;
  charges: string;
  
  // Transport details
  vessel: string;
  voyage: string;
  etd: string;
  eta: string;
  flight: string;
  vehicle: string;
  plateNumber: string;
  vehicleType: string;
  licenseNumber: string;
  name: string;
  
  // Delivery
  deliveryDate: string;
  deliveryTime: string;
  deliveryInstructions: string;
  receivedBy: string;
  condition: string;
  good: string;
  damaged: string;
  partial: string;
  remarks: string;
  
  // Terms
  terms: string;
  paymentTerms: string;
  freightTerms: string;
  
  // Totals
  totalPackages: string;
  totalWeight: string;
  totalVolume: string;
  
  // Signatures
  signature: string;
  date: string;
}

const translations: Record<string, DocumentTranslations> = {
  en: {
    billOfLading: 'Bill of Lading',
    commercialInvoice: 'Commercial Invoice',
    packingList: 'Packing List',
    freightInvoice: 'Freight Invoice',
    deliveryOrder: 'Delivery Order',
    proofOfDelivery: 'Proof of Delivery',
    airWaybill: 'Air Waybill',
    seaWaybill: 'Sea Waybill',
    cmrDocument: 'CMR - Road Transport Document',
    
    documentId: 'Document ID',
    issueDate: 'Issue Date',
    trackingNumber: 'Tracking Number',
    phone: 'Phone',
    email: 'Email',
    contact: 'Contact Person',
    regNumber: 'Registration Number',
    
    shipper: 'Shipper',
    consignee: 'Consignee',
    carrier: 'Carrier',
    driver: 'Driver',
    notifyParty: 'Notify Party',
    
    origin: 'Origin',
    destination: 'Destination',
    portOfLoading: 'Port of Loading',
    portOfDischarge: 'Port of Discharge',
    airportOfDeparture: 'Airport of Departure',
    airportOfDestination: 'Airport of Destination',
    placeOfTakeover: 'Place of Takeover',
    placeOfDelivery: 'Place of Delivery',
    
    cargoDetails: 'Cargo Details',
    description: 'Description',
    quantity: 'Quantity',
    unit: 'Unit',
    weight: 'Weight',
    dimensions: 'Dimensions',
    packageType: 'Package Type',
    hsCode: 'HS Code',
    
    amount: 'Amount',
    currency: 'Currency',
    unitPrice: 'Unit Price',
    totalValue: 'Total Value',
    total: 'Total',
    charges: 'Charges',
    
    vessel: 'Vessel',
    voyage: 'Voyage',
    etd: 'ETD',
    eta: 'ETA',
    flight: 'Flight',
    vehicle: 'Vehicle',
    plateNumber: 'Plate Number',
    vehicleType: 'Vehicle Type',
    licenseNumber: 'License Number',
    name: 'Name',
    
    deliveryDate: 'Delivery Date',
    deliveryTime: 'Delivery Time',
    deliveryInstructions: 'Delivery Instructions',
    receivedBy: 'Received By',
    condition: 'Condition',
    good: 'Good',
    damaged: 'Damaged',
    partial: 'Partial',
    remarks: 'Remarks',
    
    terms: 'Terms and Conditions',
    paymentTerms: 'Payment Terms',
    freightTerms: 'Freight Terms',
    
    totalPackages: 'Total Packages',
    totalWeight: 'Total Weight',
    totalVolume: 'Total Volume',
    
    signature: 'Signature',
    date: 'Date'
  },
  
  fr: {
    billOfLading: 'Connaissement',
    commercialInvoice: 'Facture Commerciale',
    packingList: 'Liste de Colisage',
    freightInvoice: 'Facture de Fret',
    deliveryOrder: 'Bon de Livraison',
    proofOfDelivery: 'Preuve de Livraison',
    airWaybill: 'Lettre de Transport Aérien',
    seaWaybill: 'Lettre de Transport Maritime',
    cmrDocument: 'CMR - Document de Transport Routier',
    
    documentId: 'ID du Document',
    issueDate: 'Date d\'Émission',
    trackingNumber: 'Numéro de Suivi',
    phone: 'Téléphone',
    email: 'E-mail',
    contact: 'Personne de Contact',
    regNumber: 'Numéro d\'Enregistrement',
    
    shipper: 'Expéditeur',
    consignee: 'Destinataire',
    carrier: 'Transporteur',
    driver: 'Conducteur',
    notifyParty: 'Partie à Notifier',
    
    origin: 'Origine',
    destination: 'Destination',
    portOfLoading: 'Port de Chargement',
    portOfDischarge: 'Port de Déchargement',
    airportOfDeparture: 'Aéroport de Départ',
    airportOfDestination: 'Aéroport de Destination',
    placeOfTakeover: 'Lieu de Prise en Charge',
    placeOfDelivery: 'Lieu de Livraison',
    
    cargoDetails: 'Détails de la Cargaison',
    description: 'Description',
    quantity: 'Quantité',
    unit: 'Unité',
    weight: 'Poids',
    dimensions: 'Dimensions',
    packageType: 'Type d\'Emballage',
    hsCode: 'Code SH',
    
    amount: 'Montant',
    currency: 'Devise',
    unitPrice: 'Prix Unitaire',
    totalValue: 'Valeur Totale',
    total: 'Total',
    charges: 'Frais',
    
    vessel: 'Navire',
    voyage: 'Voyage',
    etd: 'HDP',
    eta: 'HDA',
    flight: 'Vol',
    vehicle: 'Véhicule',
    plateNumber: 'Numéro de Plaque',
    vehicleType: 'Type de Véhicule',
    licenseNumber: 'Numéro de Permis',
    name: 'Nom',
    
    deliveryDate: 'Date de Livraison',
    deliveryTime: 'Heure de Livraison',
    deliveryInstructions: 'Instructions de Livraison',
    receivedBy: 'Reçu par',
    condition: 'État',
    good: 'Bon',
    damaged: 'Endommagé',
    partial: 'Partiel',
    remarks: 'Remarques',
    
    terms: 'Termes et Conditions',
    paymentTerms: 'Conditions de Paiement',
    freightTerms: 'Conditions de Fret',
    
    totalPackages: 'Total des Colis',
    totalWeight: 'Poids Total',
    totalVolume: 'Volume Total',
    
    signature: 'Signature',
    date: 'Date'
  },
  
  es: {
    billOfLading: 'Conocimiento de Embarque',
    commercialInvoice: 'Factura Comercial',
    packingList: 'Lista de Empaque',
    freightInvoice: 'Factura de Flete',
    deliveryOrder: 'Orden de Entrega',
    proofOfDelivery: 'Prueba de Entrega',
    airWaybill: 'Guía Aérea',
    seaWaybill: 'Guía Marítima',
    cmrDocument: 'CMR - Documento de Transporte por Carretera',
    
    documentId: 'ID del Documento',
    issueDate: 'Fecha de Emisión',
    trackingNumber: 'Número de Seguimiento',
    phone: 'Teléfono',
    email: 'Correo Electrónico',
    contact: 'Persona de Contacto',
    regNumber: 'Número de Registro',
    
    shipper: 'Remitente',
    consignee: 'Consignatario',
    carrier: 'Transportista',
    driver: 'Conductor',
    notifyParty: 'Parte a Notificar',
    
    origin: 'Origen',
    destination: 'Destino',
    portOfLoading: 'Puerto de Carga',
    portOfDischarge: 'Puerto de Descarga',
    airportOfDeparture: 'Aeropuerto de Salida',
    airportOfDestination: 'Aeropuerto de Destino',
    placeOfTakeover: 'Lugar de Recogida',
    placeOfDelivery: 'Lugar de Entrega',
    
    cargoDetails: 'Detalles de la Carga',
    description: 'Descripción',
    quantity: 'Cantidad',
    unit: 'Unidad',
    weight: 'Peso',
    dimensions: 'Dimensiones',
    packageType: 'Tipo de Paquete',
    hsCode: 'Código SA',
    
    amount: 'Cantidad',
    currency: 'Moneda',
    unitPrice: 'Precio Unitario',
    totalValue: 'Valor Total',
    total: 'Total',
    charges: 'Cargos',
    
    vessel: 'Buque',
    voyage: 'Viaje',
    etd: 'FSP',
    eta: 'FLP',
    flight: 'Vuelo',
    vehicle: 'Vehículo',
    plateNumber: 'Número de Placa',
    vehicleType: 'Tipo de Vehículo',
    licenseNumber: 'Número de Licencia',
    name: 'Nombre',
    
    deliveryDate: 'Fecha de Entrega',
    deliveryTime: 'Hora de Entrega',
    deliveryInstructions: 'Instrucciones de Entrega',
    receivedBy: 'Recibido por',
    condition: 'Condición',
    good: 'Bueno',
    damaged: 'Dañado',
    partial: 'Parcial',
    remarks: 'Observaciones',
    
    terms: 'Términos y Condiciones',
    paymentTerms: 'Términos de Pago',
    freightTerms: 'Términos de Flete',
    
    totalPackages: 'Total de Paquetes',
    totalWeight: 'Peso Total',
    totalVolume: 'Volumen Total',
    
    signature: 'Firma',
    date: 'Fecha'
  },
  
  de: {
    billOfLading: 'Konnossement',
    commercialInvoice: 'Handelsrechnung',
    packingList: 'Packliste',
    freightInvoice: 'Frachtrechnung',
    deliveryOrder: 'Lieferauftrag',
    proofOfDelivery: 'Liefernachweis',
    airWaybill: 'Luftfrachtbrief',
    seaWaybill: 'Seefrachtbrief',
    cmrDocument: 'CMR - Straßentransportdokument',
    
    documentId: 'Dokument-ID',
    issueDate: 'Ausstellungsdatum',
    trackingNumber: 'Sendungsnummer',
    phone: 'Telefon',
    email: 'E-Mail',
    contact: 'Ansprechpartner',
    regNumber: 'Registrierungsnummer',
    
    shipper: 'Versender',
    consignee: 'Empfänger',
    carrier: 'Beförderer',
    driver: 'Fahrer',
    notifyParty: 'Benachrichtigungspartei',
    
    origin: 'Ursprung',
    destination: 'Ziel',
    portOfLoading: 'Ladehafen',
    portOfDischarge: 'Entladehafen',
    airportOfDeparture: 'Abflughafen',
    airportOfDestination: 'Zielflughafen',
    placeOfTakeover: 'Übernahmeort',
    placeOfDelivery: 'Lieferort',
    
    cargoDetails: 'Frachtdetails',
    description: 'Beschreibung',
    quantity: 'Menge',
    unit: 'Einheit',
    weight: 'Gewicht',
    dimensions: 'Abmessungen',
    packageType: 'Verpackungsart',
    hsCode: 'HS-Code',
    
    amount: 'Betrag',
    currency: 'Währung',
    unitPrice: 'Stückpreis',
    totalValue: 'Gesamtwert',
    total: 'Gesamt',
    charges: 'Gebühren',
    
    vessel: 'Schiff',
    voyage: 'Reise',
    etd: 'ETA',
    eta: 'ETD',
    flight: 'Flug',
    vehicle: 'Fahrzeug',
    plateNumber: 'Kennzeichen',
    vehicleType: 'Fahrzeugtyp',
    licenseNumber: 'Führerscheinnummer',
    name: 'Name',
    
    deliveryDate: 'Lieferdatum',
    deliveryTime: 'Lieferzeit',
    deliveryInstructions: 'Lieferanweisungen',
    receivedBy: 'Empfangen von',
    condition: 'Zustand',
    good: 'Gut',
    damaged: 'Beschädigt',
    partial: 'Teilweise',
    remarks: 'Bemerkungen',
    
    terms: 'Geschäftsbedingungen',
    paymentTerms: 'Zahlungsbedingungen',
    freightTerms: 'Frachtbedingungen',
    
    totalPackages: 'Gesamtpakete',
    totalWeight: 'Gesamtgewicht',
    totalVolume: 'Gesamtvolumen',
    
    signature: 'Unterschrift',
    date: 'Datum'
  },
  
  zh: {
    billOfLading: '提单',
    commercialInvoice: '商业发票',
    packingList: '装箱单',
    freightInvoice: '运费发票',
    deliveryOrder: '交货单',
    proofOfDelivery: '交货证明',
    airWaybill: '航空运单',
    seaWaybill: '海运单',
    cmrDocument: 'CMR - 公路运输单据',
    
    documentId: '单据编号',
    issueDate: '签发日期',
    trackingNumber: '跟踪号码',
    phone: '电话',
    email: '电子邮件',
    contact: '联系人',
    regNumber: '注册号码',
    
    shipper: '发货人',
    consignee: '收货人',
    carrier: '承运人',
    driver: '司机',
    notifyParty: '通知方',
    
    origin: '起运地',
    destination: '目的地',
    portOfLoading: '装货港',
    portOfDischarge: '卸货港',
    airportOfDeparture: '起飞机场',
    airportOfDestination: '到达机场',
    placeOfTakeover: '接货地点',
    placeOfDelivery: '交货地点',
    
    cargoDetails: '货物详情',
    description: '描述',
    quantity: '数量',
    unit: '单位',
    weight: '重量',
    dimensions: '尺寸',
    packageType: '包装类型',
    hsCode: 'HS编码',
    
    amount: '金额',
    currency: '货币',
    unitPrice: '单价',
    totalValue: '总价值',
    total: '总计',
    charges: '费用',
    
    vessel: '船只',
    voyage: '航次',
    etd: '预计离港',
    eta: '预计到港',
    flight: '航班',
    vehicle: '车辆',
    plateNumber: '车牌号',
    vehicleType: '车辆类型',
    licenseNumber: '执照号码',
    name: '姓名',
    
    deliveryDate: '交货日期',
    deliveryTime: '交货时间',
    deliveryInstructions: '交货说明',
    receivedBy: '接收人',
    condition: '状态',
    good: '良好',
    damaged: '损坏',
    partial: '部分',
    remarks: '备注',
    
    terms: '条款和条件',
    paymentTerms: '付款条件',
    freightTerms: '运费条件',
    
    totalPackages: '总包装数',
    totalWeight: '总重量',
    totalVolume: '总体积',
    
    signature: '签名',
    date: '日期'
  }
};

// Add simplified versions for other supported languages
translations.ja = { ...translations.en }; // Japanese - would need proper translation
translations.ar = { ...translations.en }; // Arabic - would need proper translation  
translations.pt = { ...translations.en }; // Portuguese - would need proper translation
translations.it = { ...translations.en }; // Italian - would need proper translation

export function getDocumentTranslations(language: string): DocumentTranslations {
  return translations[language] || translations.en;
}