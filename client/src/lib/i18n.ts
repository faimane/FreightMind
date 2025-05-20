import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import language files
import enTranslation from '../translations/en.json';
import frTranslation from '../translations/fr.json';
import esTranslation from '../translations/es.json';
import deTranslation from '../translations/de.json';
import itTranslation from '../translations/it.json';
import zhTranslation from '../translations/zh.json';
import jaTranslation from '../translations/ja.json';
import ptTranslation from '../translations/pt.json';

// Define available languages
export const languages = [
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' },
  { code: 'es', name: 'Español' },
  { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' },
  { code: 'zh', name: '中文' },
  { code: 'ja', name: '日本語' },
  { code: 'pt', name: 'Português' },
];

// Initialize i18next
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslation },
      fr: { translation: frTranslation },
      es: { translation: esTranslation },
      de: { translation: deTranslation },
      it: { translation: itTranslation },
      zh: { translation: zhTranslation },
      ja: { translation: jaTranslation },
      pt: { translation: ptTranslation },
    },
    fallbackLng: 'en',
    debug: process.env.NODE_ENV === 'development',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

// Helper function to get current language
export function getCurrentLanguage(): string {
  return i18n.language || 'en';
}

// Helper function to change language
export async function changeLanguage(language: string): Promise<any> {
  return i18n.changeLanguage(language);
}

// Helper function to get a language name from its code
export function getLanguageName(code: string): string {
  const language = languages.find(lang => lang.code === code);
  return language ? language.name : 'English';
}

export default i18n;