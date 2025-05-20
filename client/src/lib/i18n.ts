import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation resources
import en from '../translations/en.json';
import fr from '../translations/fr.json';
import es from '../translations/es.json';
import de from '../translations/de.json';
import it from '../translations/it.json';
import zh from '../translations/zh.json';
import ja from '../translations/ja.json';
import pt from '../translations/pt.json';

// Define language names for the UI
export const languages = [
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' },
  { code: 'es', name: 'Español' },
  { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' },
  { code: 'zh', name: '中文' },
  { code: 'ja', name: '日本語' },
  { code: 'pt', name: 'Português' }
];

// Structure the resources for i18next
const resources = {
  en: { translation: en },
  fr: { translation: fr },
  es: { translation: es },
  de: { translation: de },
  it: { translation: it },
  zh: { translation: zh },
  ja: { translation: ja },
  pt: { translation: pt }
};

// Initialize i18next
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // React already handles XSS
    },
    detection: {
      order: ['querystring', 'localStorage', 'cookie', 'navigator'],
      lookupQuerystring: 'lang',
      lookupLocalStorage: 'i18nextLng',
      caches: ['localStorage']
    }
  });

// Helper functions
export const changeLanguage = (lng: string) => {
  return i18n.changeLanguage(lng);
};

export const getCurrentLanguage = () => {
  return i18n.language || 'en';
};

export const getLanguageName = (code: string) => {
  const language = languages.find(lang => lang.code === code);
  return language ? language.name : 'English';
};

export default i18n;