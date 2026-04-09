import { useTranslation } from 'react-i18next';
import { useCallback } from 'react';

const LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  fr: 'fr-FR',
  ar: 'ar-SA',
  de: 'de-DE',
  es: 'es-ES',
  zh: 'zh-CN',
  tr: 'tr-TR',
  nl: 'nl-NL',
};

export function useIntlFormat() {
  const { i18n } = useTranslation();
  const locale = LOCALE_MAP[i18n.language] ?? 'en-US';

  const formatNumber = useCallback(
    (value: number, options?: Intl.NumberFormatOptions) =>
      new Intl.NumberFormat(locale, options).format(value),
    [locale]
  );

  const formatCurrency = useCallback(
    (value: number, currency = 'USD') =>
      new Intl.NumberFormat(locale, { style: 'currency', currency }).format(value),
    [locale]
  );

  const formatDate = useCallback(
    (value: Date | string | number, options?: Intl.DateTimeFormatOptions) => {
      const date = value instanceof Date ? value : new Date(value);
      if (isNaN(date.getTime())) return '';
      return new Intl.DateTimeFormat(locale, options).format(date);
    },
    [locale]
  );

  const formatRelativeDate = useCallback(
    (value: Date | string | number) => {
      const date = value instanceof Date ? value : new Date(value);
      if (isNaN(date.getTime())) return '';
      const diffMs = date.getTime() - Date.now();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
      const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
      if (Math.abs(diffDays) < 1) {
        const diffHours = Math.round(diffMs / (1000 * 60 * 60));
        return rtf.format(diffHours, 'hour');
      }
      if (Math.abs(diffDays) < 30) return rtf.format(diffDays, 'day');
      const diffMonths = Math.round(diffDays / 30);
      return rtf.format(diffMonths, 'month');
    },
    [locale]
  );

  const formatWeight = useCallback(
    (value: number, unit: 'kilogram' | 'pound' = 'kilogram') =>
      new Intl.NumberFormat(locale, {
        style: 'unit',
        unit,
        unitDisplay: 'short',
      }).format(value),
    [locale]
  );

  return { formatNumber, formatCurrency, formatDate, formatRelativeDate, formatWeight, locale };
}
