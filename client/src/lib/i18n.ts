import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import enTranslations from '../translations/en.json';
import esTranslations from '../translations/es.json';
import frTranslations from '../translations/fr.json';
import deTranslations from '../translations/de.json';
import itTranslations from '../translations/it.json';
import zhTranslations from '../translations/zh.json';
import jaTranslations from '../translations/ja.json';
import ptTranslations from '../translations/pt.json';

// Define available languages
export const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' },
  { code: 'zh', name: '中文' },
  { code: 'ja', name: '日本語' },
  { code: 'pt', name: 'Português' }
];

// Initialize i18n
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslations },
      es: { translation: esTranslations },
      fr: { translation: frTranslations },
      de: { translation: deTranslations },
      it: { translation: itTranslations },
      zh: { translation: zhTranslations },
      ja: { translation: jaTranslations },
      pt: { translation: ptTranslations }
    },
    fallbackLng: 'en',
    debug: process.env.NODE_ENV === 'development',
    interpolation: {
      escapeValue: false // React already escapes
    },
    detection: {
      // Order of detection
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    }
  });

// Helper to change language
export async function changeLanguage(language: string): Promise<void> {
  return i18n.changeLanguage(language);
}

// Helper to get current language
export function getCurrentLanguage(): string {
  return i18n.language || 'en';
}

export default i18n;