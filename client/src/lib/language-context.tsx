import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { languages, changeLanguage, getCurrentLanguage } from './i18n';

type LanguageContextType = {
  currentLanguage: string;
  setLanguage: (language: string) => Promise<void>;
  availableLanguages: typeof languages;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState<string>(getCurrentLanguage());
  const { i18n } = useTranslation();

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