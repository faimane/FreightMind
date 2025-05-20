import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { languages, changeLanguage, getCurrentLanguage } from './i18n';

export type Language = 'en' | 'es' | 'fr' | 'de' | 'it' | 'zh' | 'ja' | 'pt';

// Language display labels
export const languageLabels: Record<Language, string> = {
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  it: 'Italiano',
  zh: '中文',
  ja: '日本語',
  pt: 'Português'
};

// Language flag emojis for display
export const languageFlags: Record<Language, string> = {
  en: '🇺🇸',
  es: '🇪🇸',
  fr: '🇫🇷',
  de: '🇩🇪',
  it: '🇮🇹',
  zh: '🇨🇳',
  ja: '🇯🇵',
  pt: '🇵🇹'
};

type LanguageContextType = {
  currentLanguage: string;
  setLanguage: (language: string) => Promise<void>;
  availableLanguages: typeof languages;
  t: (key: string, options?: any) => string;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState<string>(getCurrentLanguage());
  const { i18n, t } = useTranslation();

  useEffect(() => {
    // Synchronize with i18n instance
    const language = i18n.language || 'en';
    setCurrentLanguage(language);
  }, [i18n.language]);

  const setLanguage = async (language: string): Promise<void> => {
    try {
      await changeLanguage(language);
      setCurrentLanguage(language);
      localStorage.setItem('i18nextLng', language);
    } catch (error) {
      console.error('Failed to change language:', error);
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        setLanguage,
        availableLanguages: languages,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};