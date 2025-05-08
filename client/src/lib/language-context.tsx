import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Define the list of supported languages
export type Language = 'en' | 'fr' | 'es' | 'ar' | 'zh' | 'de' | 'it' | 'ja' | 'ko' | 'pt' | 'ru' | 'tr' | 'nl' | 'hi' | 'bn';

// Language labels for display
export const languageLabels: Record<Language, string> = {
  'en': 'English',
  'fr': 'Français',
  'es': 'Español',
  'ar': 'العربية',
  'zh': '中文',
  'de': 'Deutsch',
  'it': 'Italiano',
  'ja': '日本語',
  'ko': '한국어',
  'pt': 'Português',
  'ru': 'Русский',
  'tr': 'Türkçe',
  'nl': 'Nederlands',
  'hi': 'हिन्दी',
  'bn': 'বাংলা'
};

// Language flags (emoji)
export const languageFlags: Record<Language, string> = {
  'en': '🇺🇸',
  'fr': '🇫🇷',
  'es': '🇪🇸',
  'ar': '🇸🇦',
  'zh': '🇨🇳',
  'de': '🇩🇪',
  'it': '🇮🇹',
  'ja': '🇯🇵',
  'ko': '🇰🇷',
  'pt': '🇵🇹',
  'ru': '🇷🇺',
  'tr': '🇹🇷',
  'nl': '🇳🇱',
  'hi': '🇮🇳',
  'bn': '🇧🇩'
};

// Define the LanguageContext type
interface LanguageContextType {
  currentLanguage: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  isRtl: boolean;
}

// Create the context with a default value
export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Define the properties for the LanguageProvider component
interface LanguageProviderProps {
  children: ReactNode;
  initialLanguage?: Language;
}

// This is the translation data
import translations from './translations';

// Create the LanguageProvider component
export function LanguageProvider({ children, initialLanguage = 'en' }: LanguageProviderProps) {
  // State to store the current language - always default to English
  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');
  
  // Function to change the language
  const setLanguage = (lang: Language) => {
    setCurrentLanguage(lang);
    localStorage.setItem('preferred_language', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtlLanguage(lang) ? 'rtl' : 'ltr';
    
    // Log the language change (for debugging)
    console.log(`Language changed to ${languageLabels[lang]}`);
  };
  
  // Check if the language is RTL
  const isRtlLanguage = (lang: Language) => {
    return ['ar'].includes(lang);
  };
  
  // Translation function
  const t = (key: string, params?: Record<string, string | number>): string => {
    // Split the key by dots to navigate nested objects
    const keys = key.split('.');
    
    // Get the translations for the current language
    const langTranslations = translations[currentLanguage] || translations.en;
    
    // Navigate to the correct translation
    let translation: any = langTranslations;
    for (const k of keys) {
      if (!translation) break;
      translation = translation[k];
    }
    
    // If translation is not found, fall back to English or the key itself
    if (!translation) {
      translation = getNestedValue(translations.en, keys) || key;
    }
    
    // Replace params if provided
    if (params && typeof translation === 'string') {
      return Object.keys(params).reduce((str, paramKey) => {
        return str.replace(new RegExp(`{{${paramKey}}}`, 'g'), String(params[paramKey]));
      }, translation);
    }
    
    return translation || key;
  };
  
  // Helper function to get a nested value by array of keys
  const getNestedValue = (obj: any, keys: string[]): string | undefined => {
    return keys.reduce((acc, key) => acc && acc[key], obj);
  };
  
  // Initialize from localStorage on component mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem('preferred_language');
    if (savedLanguage && Object.keys(languageLabels).includes(savedLanguage)) {
      setLanguage(savedLanguage as Language);
    } else {
      // Always default to English if no saved language
      setLanguage('en');
    }
  }, []);
  
  // Check if the current language is RTL
  const isRtl = isRtlLanguage(currentLanguage);
  
  // Provide the context value
  return (
    <LanguageContext.Provider value={{ currentLanguage, setLanguage, t, isRtl }}>
      {children}
    </LanguageContext.Provider>
  );
}

// Custom hook to use the language context
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}