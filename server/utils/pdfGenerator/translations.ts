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
  driverSignature: string;
  recipientSignature: string;
  shipperSignature: string;
  carrierSignature: string;
  
  // Additional terms
  insuranceTerms: string;
  specialInstructions: string;
  taxId: string;
  registrationNumber: string;
  containerNumber: string;
  sealNumber: string;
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
    date: 'Date',
    driverSignature: 'Driver Signature',
    recipientSignature: 'Recipient Signature',
    shipperSignature: 'Shipper Signature',
    carrierSignature: 'Carrier Signature',
    insuranceTerms: 'Insurance Terms',
    specialInstructions: 'Special Instructions',
    taxId: 'Tax ID',
    registrationNumber: 'Registration Number',
    containerNumber: 'Container Number',
    sealNumber: 'Seal Number'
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
    date: 'Date',
    driverSignature: 'Signature du Conducteur',
    recipientSignature: 'Signature du Destinataire',
    shipperSignature: 'Signature de l\'Expéditeur',
    carrierSignature: 'Signature du Transporteur',
    insuranceTerms: 'Conditions d\'Assurance',
    specialInstructions: 'Instructions Spéciales',
    taxId: 'Numéro Fiscal',
    registrationNumber: 'Numéro d\'Enregistrement',
    containerNumber: 'Numéro de Conteneur',
    sealNumber: 'Numéro de Scellé'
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
    date: 'Fecha',
    driverSignature: 'Firma del Conductor',
    recipientSignature: 'Firma del Destinatario',
    shipperSignature: 'Firma del Remitente',
    carrierSignature: 'Firma del Transportista',
    insuranceTerms: 'Términos de Seguro',
    specialInstructions: 'Instrucciones Especiales',
    taxId: 'ID Fiscal',
    registrationNumber: 'Número de Registro',
    containerNumber: 'Número de Contenedor',
    sealNumber: 'Número de Sello'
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
    date: 'Datum',
    driverSignature: 'Fahrerunterschrift',
    recipientSignature: 'Empfängerunterschrift',
    shipperSignature: 'Versenderunterschrift',
    carrierSignature: 'Befördererunterschrift',
    insuranceTerms: 'Versicherungsbedingungen',
    specialInstructions: 'Spezielle Anweisungen',
    taxId: 'Steuernummer',
    registrationNumber: 'Registrierungsnummer',
    containerNumber: 'Containernummer',
    sealNumber: 'Siegelnummer'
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
    date: '日期',
    driverSignature: '司机签名',
    recipientSignature: '收货人签名',
    shipperSignature: '发货人签名',
    carrierSignature: '承运人签名',
    insuranceTerms: '保险条款',
    specialInstructions: '特殊说明',
    taxId: '税务编号',
    registrationNumber: '注册号码',
    containerNumber: '集装箱号',
    sealNumber: '封条号'
  }
};

// Arabic translations
translations.ar = {
  billOfLading: 'بوليصة الشحن',
  commercialInvoice: 'فاتورة تجارية',
  packingList: 'قائمة التعبئة',
  freightInvoice: 'فاتورة الشحن',
  deliveryOrder: 'أمر التسليم',
  proofOfDelivery: 'إثبات التسليم',
  airWaybill: 'بوليصة الشحن الجوي',
  seaWaybill: 'بوليصة الشحن البحري',
  cmrDocument: 'CMR - وثيقة النقل البري',
  
  documentId: 'رقم الوثيقة',
  issueDate: 'تاريخ الإصدار',
  trackingNumber: 'رقم التتبع',
  phone: 'الهاتف',
  email: 'البريد الإلكتروني',
  contact: 'شخص الاتصال',
  regNumber: 'رقم التسجيل',
  
  shipper: 'الشاحن',
  consignee: 'المرسل إليه',
  carrier: 'الناقل',
  driver: 'السائق',
  notifyParty: 'الطرف المُخطر',
  
  origin: 'المنشأ',
  destination: 'الوجهة',
  portOfLoading: 'ميناء التحميل',
  portOfDischarge: 'ميناء التفريغ',
  airportOfDeparture: 'مطار المغادرة',
  airportOfDestination: 'مطار الوصول',
  placeOfTakeover: 'مكان الاستلام',
  placeOfDelivery: 'مكان التسليم',
  
  cargoDetails: 'تفاصيل البضاعة',
  description: 'الوصف',
  quantity: 'الكمية',
  unit: 'الوحدة',
  weight: 'الوزن',
  dimensions: 'الأبعاد',
  packageType: 'نوع العبوة',
  hsCode: 'رمز HS',
  
  amount: 'المبلغ',
  currency: 'العملة',
  unitPrice: 'سعر الوحدة',
  totalValue: 'القيمة الإجمالية',
  total: 'المجموع',
  charges: 'الرسوم',
  
  vessel: 'السفينة',
  voyage: 'الرحلة',
  etd: 'وقت المغادرة المقدر',
  eta: 'وقت الوصول المقدر',
  flight: 'الطيران',
  vehicle: 'المركبة',
  plateNumber: 'رقم اللوحة',
  vehicleType: 'نوع المركبة',
  licenseNumber: 'رقم الرخصة',
  name: 'الاسم',
  
  deliveryDate: 'تاريخ التسليم',
  deliveryTime: 'وقت التسليم',
  deliveryInstructions: 'تعليمات التسليم',
  receivedBy: 'استلمه',
  condition: 'الحالة',
  good: 'جيد',
  damaged: 'تالف',
  partial: 'جزئي',
  remarks: 'ملاحظات',
  
  terms: 'الأحكام والشروط',
  paymentTerms: 'شروط الدفع',
  freightTerms: 'شروط الشحن',
  
  totalPackages: 'إجمالي الطرود',
  totalWeight: 'الوزن الإجمالي',
  totalVolume: 'الحجم الإجمالي',
  
  signature: 'التوقيع',
  date: 'التاريخ',
  driverSignature: 'توقيع السائق',
  recipientSignature: 'توقيع المستلم',
  shipperSignature: 'توقيع الشاحن',
  carrierSignature: 'توقيع الناقل',
  insuranceTerms: 'شروط التأمين',
  specialInstructions: 'تعليمات خاصة',
  taxId: 'الرقم الضريبي',
  registrationNumber: 'رقم التسجيل',
  containerNumber: 'رقم الحاوية',
  sealNumber: 'رقم الختم'
};

// Turkish translations
translations.tr = {
  billOfLading: 'Konşimento',
  commercialInvoice: 'Ticari Fatura',
  packingList: 'Ambalaj Listesi',
  freightInvoice: 'Navlun Faturası',
  deliveryOrder: 'Teslimat Emri',
  proofOfDelivery: 'Teslimat Kanıtı',
  airWaybill: 'Hava Kargo Senedi',
  seaWaybill: 'Deniz Kargo Senedi',
  cmrDocument: 'CMR - Karayolu Taşıma Belgesi',
  
  documentId: 'Belge Kimliği',
  issueDate: 'Düzenleme Tarihi',
  trackingNumber: 'Takip Numarası',
  phone: 'Telefon',
  email: 'E-posta',
  contact: 'İletişim Kişisi',
  regNumber: 'Kayıt Numarası',
  
  shipper: 'Gönderici',
  consignee: 'Alıcı',
  carrier: 'Taşıyıcı',
  driver: 'Sürücü',
  notifyParty: 'Bildirilecek Taraf',
  
  origin: 'Başlangıç',
  destination: 'Varış',
  portOfLoading: 'Yükleme Limanı',
  portOfDischarge: 'Boşaltma Limanı',
  airportOfDeparture: 'Kalkış Havaalanı',
  airportOfDestination: 'Varış Havaalanı',
  placeOfTakeover: 'Teslim Alma Yeri',
  placeOfDelivery: 'Teslimat Yeri',
  
  cargoDetails: 'Kargo Detayları',
  description: 'Açıklama',
  quantity: 'Miktar',
  unit: 'Birim',
  weight: 'Ağırlık',
  dimensions: 'Boyutlar',
  packageType: 'Paket Tipi',
  hsCode: 'HS Kodu',
  
  amount: 'Tutar',
  currency: 'Para Birimi',
  unitPrice: 'Birim Fiyat',
  totalValue: 'Toplam Değer',
  total: 'Toplam',
  charges: 'Ücretler',
  
  vessel: 'Gemi',
  voyage: 'Sefer',
  etd: 'Tahmini Kalkış',
  eta: 'Tahmini Varış',
  flight: 'Uçuş',
  vehicle: 'Araç',
  plateNumber: 'Plaka Numarası',
  vehicleType: 'Araç Tipi',
  licenseNumber: 'Lisans Numarası',
  name: 'Ad',
  
  deliveryDate: 'Teslimat Tarihi',
  deliveryTime: 'Teslimat Zamanı',
  deliveryInstructions: 'Teslimat Talimatları',
  receivedBy: 'Teslim Alan',
  condition: 'Durum',
  good: 'İyi',
  damaged: 'Hasarlı',
  partial: 'Kısmi',
  remarks: 'Açıklamalar',
  
  terms: 'Şartlar ve Koşullar',
  paymentTerms: 'Ödeme Şartları',
  freightTerms: 'Navlun Şartları',
  
  totalPackages: 'Toplam Paket',
  totalWeight: 'Toplam Ağırlık',
  totalVolume: 'Toplam Hacim',
  
  signature: 'İmza',
  date: 'Tarih',
  driverSignature: 'Sürücü İmzası',
  recipientSignature: 'Alıcı İmzası',
  shipperSignature: 'Gönderici İmzası',
  carrierSignature: 'Taşıyıcı İmzası',
  insuranceTerms: 'Sigorta Şartları',
  specialInstructions: 'Özel Talimatlar',
  taxId: 'Vergi Kimliği',
  registrationNumber: 'Kayıt Numarası',
  containerNumber: 'Konteyner Numarası',
  sealNumber: 'Mühür Numarası'
};

// Dutch translations
translations.nl = {
  billOfLading: 'Cognossement',
  commercialInvoice: 'Commerciële Factuur',
  packingList: 'Paklijst',
  freightInvoice: 'Vrachtfactuur',
  deliveryOrder: 'Leveringsopdracht',
  proofOfDelivery: 'Bewijs van Levering',
  airWaybill: 'Luchtvrachtbrief',
  seaWaybill: 'Zeevrachtbrief',
  cmrDocument: 'CMR - Wegtransportdocument',
  
  documentId: 'Document ID',
  issueDate: 'Uitgiftedatum',
  trackingNumber: 'Trackingnummer',
  phone: 'Telefoon',
  email: 'E-mail',
  contact: 'Contactpersoon',
  regNumber: 'Registratienummer',
  
  shipper: 'Verzender',
  consignee: 'Ontvanger',
  carrier: 'Vervoerder',
  driver: 'Chauffeur',
  notifyParty: 'Te informeren partij',
  
  origin: 'Herkomst',
  destination: 'Bestemming',
  portOfLoading: 'Laadpoort',
  portOfDischarge: 'Lospoort',
  airportOfDeparture: 'Vertrekhaven',
  airportOfDestination: 'Aankomsthaven',
  placeOfTakeover: 'Overnameplek',
  placeOfDelivery: 'Leveringsplek',
  
  cargoDetails: 'Vrachtdetails',
  description: 'Beschrijving',
  quantity: 'Aantal',
  unit: 'Eenheid',
  weight: 'Gewicht',
  dimensions: 'Afmetingen',
  packageType: 'Pakkettype',
  hsCode: 'HS-code',
  
  amount: 'Bedrag',
  currency: 'Valuta',
  unitPrice: 'Eenheidsprijs',
  totalValue: 'Totale waarde',
  total: 'Totaal',
  charges: 'Kosten',
  
  vessel: 'Schip',
  voyage: 'Reis',
  etd: 'Verwachte vertrek',
  eta: 'Verwachte aankomst',
  flight: 'Vlucht',
  vehicle: 'Voertuig',
  plateNumber: 'Kenteken',
  vehicleType: 'Voertuigtype',
  licenseNumber: 'Licentienummer',
  name: 'Naam',
  
  deliveryDate: 'Leveringsdatum',
  deliveryTime: 'Leveringstijd',
  deliveryInstructions: 'Leveringsinstructies',
  receivedBy: 'Ontvangen door',
  condition: 'Conditie',
  good: 'Goed',
  damaged: 'Beschadigd',
  partial: 'Gedeeltelijk',
  remarks: 'Opmerkingen',
  
  terms: 'Voorwaarden',
  paymentTerms: 'Betalingsvoorwaarden',
  freightTerms: 'Vrachtvoorwaarden',
  
  totalPackages: 'Totaal pakketten',
  totalWeight: 'Totaal gewicht',
  totalVolume: 'Totaal volume',
  
  signature: 'Handtekening',
  date: 'Datum',
  driverSignature: 'Chauffeur handtekening',
  recipientSignature: 'Ontvanger handtekening',
  shipperSignature: 'Verzender handtekening',
  carrierSignature: 'Vervoerder handtekening',
  insuranceTerms: 'Verzekeringsvoorwaarden',
  specialInstructions: 'Speciale instructies',
  taxId: 'BTW-nummer',
  registrationNumber: 'Registratienummer',
  containerNumber: 'Containernummer',
  sealNumber: 'Zegelnummer'
};

export function getDocumentTranslations(language: string): DocumentTranslations {
  return translations[language] || translations.en;
}