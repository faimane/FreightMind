import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import enTranslations from '../translations/en.json';
import esTranslations from '../translations/es.json';
import frTranslations from '../translations/fr.json';
import deTranslations from '../translations/de.json';
import arTranslations from '../translations/ar.json';
import zhTranslations from '../translations/zh.json';
import jaTranslations from '../translations/ja.json';
import ptTranslations from '../translations/pt.json';

// Define available languages (8 main languages)
export const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'ar', name: 'العربية' },
  { code: 'zh', name: '中文' },
  { code: 'ja', name: '日本語' },
  { code: 'pt', name: 'Português' }
];

// Initialize i18n with a safer approach to prevent double initialization warnings
if (!i18n.isInitialized) {
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: {
        en: { translation: enTranslations },
        es: { translation: esTranslations },
        fr: { translation: frTranslations },
        de: { translation: deTranslations },
        ar: { translation: arTranslations },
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
      },
      // Force reload of translations from JSON files
      load: 'currentOnly',
      // Add key formatting for missing keys
      saveMissing: true,
      missingKeyHandler: (lng, ns, key) => {
        console.log(`Missing translation key: ${key} for language: ${lng}`);
      }
    });
} else {
  // Reload resources if already initialized
  Object.entries({
    en: enTranslations,
    es: esTranslations,
    fr: frTranslations,
    de: deTranslations,
    ar: arTranslations,
    zh: zhTranslations,
    ja: jaTranslations,
    pt: ptTranslations
  }).forEach(([lang, translations]) => {
    i18n.addResourceBundle(lang, 'translation', translations, true, true);
  });
}

// Helper to change language
export async function changeLanguage(language: string): Promise<void> {
  return i18n.changeLanguage(language);
}

// Helper to get current language
export function getCurrentLanguage(): string {
  return i18n.language || 'en';
}

export default i18n;