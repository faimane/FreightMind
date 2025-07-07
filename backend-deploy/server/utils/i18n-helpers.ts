/**
 * Server-side internationalization (i18n) utility functions
 * Used for AI prompts and language-specific operations
 */

/**
 * Maps language codes to locale codes for proper formatting
 */
export function getLocaleFromLanguage(language: string): string {
  const localeMap: Record<string, string> = {
    'en': 'en-US',
    'fr': 'fr-FR',
    'es': 'es-ES',
    'ar': 'ar-SA',
    'zh': 'zh-CN',
    'de': 'de-DE',
    'tr': 'tr-TR',
    'nl': 'nl-NL'
  };
  return localeMap[language] || 'en-US';
}

/**
 * Maps common logistics terms to their localized equivalents for AI prompts
 * @param term The logistics term to translate
 * @param language The language code to translate to
 * @returns The localized term
 */
export function getLocalizedLogisticsTerm(term: string, language: string): string {
  const termsMap: Record<string, Record<string, string>> = {
    'shipping': {
      'en': 'shipping',
      'fr': 'expédition',
      'es': 'envío',
      'ar': 'الشحن',
      'zh': '运输',
      'de': 'Versand',
      'tr': 'nakliye',
      'nl': 'verzending'
    },
    'delivery': {
      'en': 'delivery',
      'fr': 'livraison',
      'es': 'entrega',
      'ar': 'توصيل',
      'zh': '配送',
      'de': 'Lieferung',
      'tr': 'teslimat',
      'nl': 'levering'
    },
    'package': {
      'en': 'package',
      'fr': 'colis',
      'es': 'paquete',
      'ar': 'طرد',
      'zh': '包裹',
      'de': 'Paket',
      'tr': 'paket',
      'nl': 'pakket'
    },
    'route': {
      'en': 'route',
      'fr': 'itinéraire',
      'es': 'ruta',
      'ar': 'مسار',
      'zh': '路线',
      'de': 'Route',
      'tr': 'rota',
      'nl': 'route'
    },
    'tracking': {
      'en': 'tracking',
      'fr': 'suivi',
      'es': 'seguimiento',
      'ar': 'تتبع',
      'zh': '跟踪',
      'de': 'Sendungsverfolgung',
      'tr': 'takip',
      'nl': 'volgen'
    },
    'warehouse': {
      'en': 'warehouse',
      'fr': 'entrepôt',
      'es': 'almacén',
      'ar': 'مستودع',
      'zh': '仓库',
      'de': 'Lager',
      'tr': 'depo',
      'nl': 'magazijn'
    },
    'shipment': {
      'en': 'shipment',
      'fr': 'envoi',
      'es': 'envío',
      'ar': 'شحنة',
      'zh': '货物',
      'de': 'Sendung',
      'tr': 'sevkiyat',
      'nl': 'zending'
    },
    'origin': {
      'en': 'origin',
      'fr': 'origine',
      'es': 'origen',
      'ar': 'منشأ',
      'zh': '始发地',
      'de': 'Ursprung',
      'tr': 'çıkış noktası',
      'nl': 'herkomst'
    },
    'destination': {
      'en': 'destination',
      'fr': 'destination',
      'es': 'destino',
      'ar': 'وجهة',
      'zh': '目的地',
      'de': 'Ziel',
      'tr': 'varış noktası',
      'nl': 'bestemming'
    },
    'weight': {
      'en': 'weight',
      'fr': 'poids',
      'es': 'peso',
      'ar': 'وزن',
      'zh': '重量',
      'de': 'Gewicht',
      'tr': 'ağırlık',
      'nl': 'gewicht'
    },
    'dimensions': {
      'en': 'dimensions',
      'fr': 'dimensions',
      'es': 'dimensiones',
      'ar': 'أبعاد',
      'zh': '尺寸',
      'de': 'Abmessungen',
      'tr': 'boyutlar',
      'nl': 'afmetingen'
    }
  };
  
  return termsMap[term]?.[language] || termsMap[term]?.['en'] || term;
}

/**
 * Get a dictionary of logistics terms in a specific language
 * @param language The language code to get terms for
 * @returns An object with key logistics terms in the specified language
 */
export function getLocalizedLogisticsTerms(language: string): Record<string, string> {
  const terms = [
    'shipping', 'delivery', 'package', 'route', 'tracking', 'warehouse',
    'shipment', 'origin', 'destination', 'weight', 'dimensions'
  ];
  
  return terms.reduce((acc, term) => {
    acc[term] = getLocalizedLogisticsTerm(term, language);
    return acc;
  }, {} as Record<string, string>);
}

/**
 * Format a date string according to locale conventions
 * @param date Date to format
 * @param language Target language code
 * @returns Formatted date string
 */
export function formatLocalizedDate(date: Date, language: string): string {
  const locale = getLocaleFromLanguage(language);
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date);
}

/**
 * Format a number according to locale conventions
 * @param num Number to format
 * @param language Target language code
 * @returns Formatted number string
 */
export function formatLocalizedNumber(num: number, language: string): string {
  const locale = getLocaleFromLanguage(language);
  return new Intl.NumberFormat(locale).format(num);
}

/**
 * Format currency amount according to locale conventions
 * @param amount Amount to format
 * @param language Target language code
 * @param currency Currency code (ISO 4217)
 * @returns Formatted currency string
 */
export function formatLocalizedCurrency(amount: number, language: string, currency = 'USD'): string {
  const locale = getLocaleFromLanguage(language);
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency
  }).format(amount);
}