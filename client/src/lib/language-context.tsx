import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Type for missing translations tracking
declare global {
  interface Window {
    __missingTranslations?: Record<string, string[]>;
    __translationCoverage?: Record<string, { total: number, missing: number }>;
  }
}

// Define the list of supported languages
export type Language = 'en' | 'tr' | 'zh' | 'ar' | 'es' | 'nl' | 'fr' | 'de';

// Language labels for display
export const languageLabels: Record<Language, string> = {
  'en': 'English',
  'tr': 'Türkçe',
  'zh': '中文',
  'ar': 'العربية',
  'es': 'Español',
  'nl': 'Nederlands',
  'fr': 'Français',
  'de': 'Deutsch'
};

// Language flags (emoji)
export const languageFlags: Record<Language, string> = {
  'en': '🇺🇸',
  'tr': '🇹🇷',
  'zh': '🇨🇳',
  'ar': '🇸🇦',
  'es': '🇪🇸',
  'nl': '🇳🇱',
  'fr': '🇫🇷',
  'de': '🇩🇪'
};

// Define the LanguageContext type
interface LanguageContextType {
  currentLanguage: Language;
  setLanguage: (lang: Language) => Promise<void>;
  t: (key: string, fallbackOrParams?: string | Record<string, string | number>, params?: Record<string, string | number>) => string;
  isRtl: boolean;
  isLanguageChanging: boolean;
  getMissingTranslations: () => Record<string, string[]>;
  getTranslationCoverage: () => Record<string, { total: number, missing: number }>;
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
  // Add loading state for language transitions
  const [isLanguageChanging, setIsLanguageChanging] = useState(false);
  
  // Function to change the language
  const setLanguage = async (lang: Language) => {
    setIsLanguageChanging(true);
    setCurrentLanguage(lang);
    localStorage.setItem('preferred_language', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtlLanguage(lang) ? 'rtl' : 'ltr';
    
    // Allow UI to update before completing transition
    await new Promise(resolve => setTimeout(resolve, 300));
    setIsLanguageChanging(false);
    
    // Log the language change (for debugging)
    console.log(`Language changed to ${languageLabels[lang]}`);
  };
  
  // Check if the language is RTL
  const isRtlLanguage = (lang: Language) => {
    return ['ar'].includes(lang);
  };
  
  // Translation function
  const t = (key: string, fallbackOrParams?: string | Record<string, string | number>, params?: Record<string, string | number>): string => {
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
      
      // If a fallback string is provided, use that instead
      if (typeof fallbackOrParams === 'string') {
        translation = fallbackOrParams;
      }
      
      // Track missing translations in development mode
      if (import.meta.env.DEV) {
        // Log warning for missing translations
        console.warn(`Missing translation for key "${key}" in language "${currentLanguage}"`);
        
        // Track missing keys for later reporting
        if (typeof window !== 'undefined') {
          window.__missingTranslations = window.__missingTranslations || {};
          window.__missingTranslations[currentLanguage] = window.__missingTranslations[currentLanguage] || [];
          if (!window.__missingTranslations[currentLanguage].includes(key)) {
            window.__missingTranslations[currentLanguage].push(key);
          }
          
          // Update translation coverage statistics
          window.__translationCoverage = window.__translationCoverage || {};
          window.__translationCoverage[currentLanguage] = window.__translationCoverage[currentLanguage] || { total: 0, missing: 0 };
          window.__translationCoverage[currentLanguage].total++;
          window.__translationCoverage[currentLanguage].missing++;
        }
      }
    } else {
      // Update translation coverage statistics for found translations
      if (import.meta.env.DEV && typeof window !== 'undefined') {
        window.__translationCoverage = window.__translationCoverage || {};
        window.__translationCoverage[currentLanguage] = window.__translationCoverage[currentLanguage] || { total: 0, missing: 0 };
        window.__translationCoverage[currentLanguage].total++;
      }
    }
    
    // Determine which parameters to use for substitution
    let replacementParams: Record<string, string | number> | undefined;
    
    if (typeof fallbackOrParams === 'object' && fallbackOrParams !== null) {
      // If fallbackOrParams is an object, use it as the parameters
      replacementParams = fallbackOrParams;
    } else if (params) {
      // Otherwise, use the params parameter if provided
      replacementParams = params;
    }
    
    // Replace params if provided
    if (replacementParams && typeof translation === 'string') {
      return Object.keys(replacementParams).reduce((str, paramKey) => {
        return str.replace(new RegExp(`{{${paramKey}}}`, 'g'), String(replacementParams![paramKey]));
      }, translation);
    }
    
    return translation || key;
  };
  
  // Helper function to get a nested value by array of keys
  const getNestedValue = (obj: any, keys: string[]): string | undefined => {
    return keys.reduce((acc, key) => acc && acc[key], obj);
  };
  
  // Function to get missing translations
  const getMissingTranslations = (): Record<string, string[]> => {
    if (typeof window !== 'undefined') {
      return window.__missingTranslations || {};
    }
    return {};
  };
  
  // Function to get translation coverage statistics
  const getTranslationCoverage = (): Record<string, { total: number, missing: number }> => {
    if (typeof window !== 'undefined') {
      return window.__translationCoverage || {};
    }
    return {};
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
    <LanguageContext.Provider value={{ 
      currentLanguage, 
      setLanguage, 
      t, 
      isRtl,
      isLanguageChanging,
      getMissingTranslations,
      getTranslationCoverage
    }}>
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