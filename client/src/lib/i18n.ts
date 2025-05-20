import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation resources
import translationEN from '../translations/en.json';
import translationFR from '../translations/fr.json';
import translationES from '../translations/es.json';
import translationDE from '../translations/de.json';
import translationIT from '../translations/it.json';
import translationZH from '../translations/zh.json';
import translationJA from '../translations/ja.json';
import translationPT from '../translations/pt.json';

// Structure the resources for i18next
const resources = {
  en: {
    translation: translationEN
  },
  fr: {
    translation: translationFR
  },
  es: {
    translation: translationES
  },
  de: {
    translation: translationDE
  },
  it: {
    translation: translationIT
  },
  zh: {
    translation: translationZH
  },
  ja: {
    translation: translationJA
  },
  pt: {
    translation: translationPT
  }
};

// Initialize i18next
i18n
  .use(LanguageDetector) // Detects user language
  .use(initReactI18next) // Passes i18n down to react-i18next
  .init({
    resources,
    fallbackLng: 'en', // Default language if translation is missing
    interpolation: {
      escapeValue: false // React already safes from XSS
    },
    detection: {
      order: ['querystring', 'cookie', 'localStorage', 'sessionStorage', 'navigator'],
      lookupQuerystring: 'lng',
      lookupCookie: 'i18next',
      lookupLocalStorage: 'i18nextLng',
      caches: ['localStorage', 'cookie'],
      cookieExpirationDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365), // 1 year
    },
    react: {
      useSuspense: false // Prevents suspense issues with SSR
    },
    saveMissing: process.env.NODE_ENV === 'development', // Save missing translations in development
    debug: process.env.NODE_ENV === 'development' // Enable debug in development
  });

export default i18n;