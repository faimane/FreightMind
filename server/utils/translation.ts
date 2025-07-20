/**
 * Translation utility for AI Recommendations PDF generation
 */

interface TranslationKeys {
  [key: string]: {
    [language: string]: string;
  };
}

const translations: TranslationKeys = {
  ai_insights_report: {
    en: 'AI Insights & Recommendations Report',
    ar: 'تقرير الذكاء الاصطناعي والتوصيات',
    fr: 'Rapport d\'Insights et Recommandations IA',
    es: 'Informe de Información y Recomendaciones de IA',
    de: 'KI-Einblicke & Empfehlungsbericht',
    zh: 'AI洞察和建议报告',
    tr: 'AI Görüş ve Öneriler Raporu',
    nl: 'AI Inzichten & Aanbevelingen Rapport'
  },
  route_information: {
    en: 'Route Information',
    ar: 'معلومات الطريق',
    fr: 'Informations sur l\'itinéraire',
    es: 'Información de la ruta',
    de: 'Routeninformationen',
    zh: '路线信息',
    tr: 'Rota Bilgileri',
    nl: 'Route Informatie'
  },
  origin: {
    en: 'Origin',
    ar: 'المنشأ',
    fr: 'Origine',
    es: 'Origen',
    de: 'Ursprung',
    zh: '起点',
    tr: 'Başlangıç',
    nl: 'Oorsprong'
  },
  destination: {
    en: 'Destination',
    ar: 'الوجهة',
    fr: 'Destination',
    es: 'Destino',
    de: 'Ziel',
    zh: '目的地',
    tr: 'Hedef',
    nl: 'Bestemming'
  },
  distance: {
    en: 'Distance',
    ar: 'المسافة',
    fr: 'Distance',
    es: 'Distancia',
    de: 'Entfernung',
    zh: '距离',
    tr: 'Mesafe',
    nl: 'Afstand'
  },
  transport_mode: {
    en: 'Transport Mode',
    ar: 'وسيلة النقل',
    fr: 'Mode de transport',
    es: 'Modo de transporte',
    de: 'Transportart',
    zh: '运输方式',
    tr: 'Ulaşım Modu',
    nl: 'Vervoerswijze'
  },
  generated_at: {
    en: 'Generated At',
    ar: 'تاريخ الإنشاء',
    fr: 'Généré le',
    es: 'Generado en',
    de: 'Erstellt am',
    zh: '生成时间',
    tr: 'Oluşturulma Tarihi',
    nl: 'Gegenereerd op'
  },
  report_language: {
    en: 'Report Language',
    ar: 'لغة التقرير',
    fr: 'Langue du rapport',
    es: 'Idioma del informe',
    de: 'Berichtssprache',
    zh: '报告语言',
    tr: 'Rapor Dili',
    nl: 'Rapporttaal'
  },
  user_information: {
    en: 'User Information',
    ar: 'معلومات المستخدم',
    fr: 'Informations utilisateur',
    es: 'Información del usuario',
    de: 'Benutzerinformationen',
    zh: '用户信息',
    tr: 'Kullanıcı Bilgileri',
    nl: 'Gebruikersinformatie'
  },
  company: {
    en: 'Company',
    ar: 'الشركة',
    fr: 'Entreprise',
    es: 'Empresa',
    de: 'Unternehmen',
    zh: '公司',
    tr: 'Şirket',
    nl: 'Bedrijf'
  },
  email: {
    en: 'Email',
    ar: 'البريد الإلكتروني',
    fr: 'E-mail',
    es: 'Correo electrónico',
    de: 'E-Mail',
    zh: '电子邮件',
    tr: 'E-posta',
    nl: 'E-mail'
  },
  executive_summary: {
    en: 'Executive Summary',
    ar: 'الملخص التنفيذي',
    fr: 'Résumé exécutif',
    es: 'Resumen ejecutivo',
    de: 'Zusammenfassung',
    zh: '执行摘要',
    tr: 'Yönetici Özeti',
    nl: 'Managementsamenvatting'
  },
  recommendations: {
    en: 'AI Recommendations',
    ar: 'توصيات الذكاء الاصطناعي',
    fr: 'Recommandations IA',
    es: 'Recomendaciones de IA',
    de: 'KI-Empfehlungen',
    zh: 'AI推荐',
    tr: 'AI Önerileri',
    nl: 'AI Aanbevelingen'
  },
  critical: {
    en: 'Critical',
    ar: 'حرج',
    fr: 'Critique',
    es: 'Crítico',
    de: 'Kritisch',
    zh: '关键',
    tr: 'Kritik',
    nl: 'Kritiek'
  },
  warning: {
    en: 'Warning',
    ar: 'تحذير',
    fr: 'Avertissement',
    es: 'Advertencia',
    de: 'Warnung',
    zh: '警告',
    tr: 'Uyarı',
    nl: 'Waarschuwing'
  },
  info: {
    en: 'Information',
    ar: 'معلومات',
    fr: 'Information',
    es: 'Información',
    de: 'Information',
    zh: '信息',
    tr: 'Bilgi',
    nl: 'Informatie'
  },
  confidence: {
    en: 'Confidence',
    ar: 'الثقة',
    fr: 'Confiance',
    es: 'Confianza',
    de: 'Vertrauen',
    zh: '置信度',
    tr: 'Güven',
    nl: 'Vertrouwen'
  },
  impact: {
    en: 'Impact',
    ar: 'التأثير',
    fr: 'Impact',
    es: 'Impacto',
    de: 'Auswirkung',
    zh: '影响',
    tr: 'Etki',
    nl: 'Impact'
  },
  recommendation: {
    en: 'Recommendation',
    ar: 'التوصية',
    fr: 'Recommandation',
    es: 'Recomendación',
    de: 'Empfehlung',
    zh: '建议',
    tr: 'Öneri',
    nl: 'Aanbeveling'
  }
};

export function getLocalizedFallback(key: string, language: string = 'en', fallback?: string): string {
  const translation = translations[key];
  if (translation && translation[language]) {
    return translation[language];
  }
  
  // Fallback to English if language not found
  if (translation && translation['en']) {
    return translation['en'];
  }
  
  // Use provided fallback or key itself
  return fallback || key;
}