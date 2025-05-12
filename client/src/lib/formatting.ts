/**
 * Formatting utilities for internationalization
 * Provides locale-aware formatting for dates, numbers, currencies, and other values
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
 * Format a date according to the current language locale
 * @param date The date to format (can be Date object, ISO string, or null)
 * @param language The language code to use for formatting
 * @param options Optional Intl.DateTimeFormatOptions
 * @returns Formatted date string in the appropriate locale format
 */
export function formatLocalizedDate(
  date: Date | string | null | undefined,
  language: string,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }
): string {
  if (!date) return '';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    if (!(dateObj instanceof Date) || isNaN(dateObj.getTime())) {
      return typeof date === 'string' ? date : '';
    }
    
    const locale = getLocaleFromLanguage(language);
    return new Intl.DateTimeFormat(locale, options).format(dateObj);
  } catch (error) {
    console.error('Date formatting error:', error);
    return typeof date === 'string' ? date : date?.toString() || '';
  }
}

/**
 * Format a number according to the current language locale
 * @param number The number to format
 * @param language The language code to use for formatting
 * @param options Optional Intl.NumberFormatOptions
 * @returns Formatted number string in the appropriate locale format
 */
export function formatLocalizedNumber(
  number: number | string | null | undefined,
  language: string,
  options: Intl.NumberFormatOptions = {}
): string {
  if (number === null || number === undefined) return '';
  
  try {
    const numValue = typeof number === 'string' ? parseFloat(number) : number;
    if (isNaN(numValue)) return typeof number === 'string' ? number : '';
    
    const locale = getLocaleFromLanguage(language);
    return new Intl.NumberFormat(locale, options).format(numValue);
  } catch (error) {
    console.error('Number formatting error:', error);
    return number?.toString() || '';
  }
}

/**
 * Format a currency amount according to the current language locale
 * @param amount The amount to format
 * @param language The language code to use for formatting
 * @param currencyCode The ISO currency code (USD, EUR, etc.)
 * @returns Formatted currency string in the appropriate locale format
 */
export function formatLocalizedCurrency(
  amount: number | string | null | undefined,
  language: string,
  currencyCode: string = 'USD'
): string {
  if (amount === null || amount === undefined) return '';
  
  try {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return '';
    
    const locale = getLocaleFromLanguage(language);
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode
    }).format(numAmount);
  } catch (error) {
    console.error('Currency formatting error:', error);
    return amount?.toString() || '';
  }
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
    'shipping', 'delivery', 'package', 'route', 'tracking', 'warehouse'
  ];
  
  return terms.reduce((acc, term) => {
    acc[term] = getLocalizedLogisticsTerm(term, language);
    return acc;
  }, {} as Record<string, string>);
}