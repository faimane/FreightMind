import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { ChevronDown, Globe, Check, Loader2 } from 'lucide-react';

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

const languages: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱' },
];

export function LanguageSelector() {
  const { i18n, t } = useTranslation();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isChanging, setIsChanging] = useState(false);
  
  const currentLanguage = languages.find(lang => lang.code === i18n.language) || languages[0];

  const handleLanguageChange = async (languageCode: string) => {
    if (languageCode === i18n.language) {
      setIsOpen(false);
      return;
    }
    
    setIsChanging(true);
    setIsOpen(false);
    
    try {
      // Change language using i18n
      await i18n.changeLanguage(languageCode);
      
      // Store language preference in localStorage
      localStorage.setItem('preferredLanguage', languageCode);
      
      // Update document language and direction
      document.documentElement.setAttribute('lang', languageCode);
      const rtlLanguages = ['ar'];
      const direction = rtlLanguages.includes(languageCode) ? 'rtl' : 'ltr';
      document.documentElement.setAttribute('dir', direction);
      
      // Show success notification
      const selectedLang = languages.find(lang => lang.code === languageCode);
      toast({
        title: t('language.switchSuccess', { language: selectedLang?.nativeName || languageCode }),
        description: t('language.current') + ': ' + selectedLang?.nativeName,
      });
      
    } catch (error) {
      console.error('Language change failed:', error);
      toast({
        title: "Error",
        description: "Failed to change language. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsChanging(false);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && !(event.target as Element).closest('.language-selector')) {
        setIsOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent, languageCode?: string) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (languageCode) {
        handleLanguageChange(languageCode);
      } else {
        setIsOpen(!isOpen);
      }
    }
  };

  return (
    <div className="relative language-selector">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(e) => handleKeyDown(e)}
        disabled={isChanging}
        className="flex items-center gap-2 px-3 py-2 h-auto bg-white border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-50"
        title={t('language.select')}
        aria-label={t('language.current') + ': ' + currentLanguage.nativeName}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        {isChanging ? (
          <Loader2 className="w-4 h-4 text-gray-500 animate-spin" />
        ) : (
          <Globe className="w-4 h-4 text-gray-500" />
        )}
        <span className="text-lg">{currentLanguage.flag}</span>
        <span className="text-sm font-medium text-gray-700 hidden sm:inline">
          {currentLanguage.nativeName}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </Button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-30" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown Menu */}
          <div 
            className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-200 z-40 overflow-hidden"
            role="listbox"
            aria-label={t('language.select')}
          >
            <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
              <div className="flex items-center gap-3 text-sm font-semibold text-gray-900">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Globe className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <div>{t('language.select')}</div>
                  <div className="text-xs text-gray-600 font-normal">
                    {t('language.selectDescription')}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="max-h-80 overflow-y-auto">
              {languages.map((language, index) => (
                <button
                  key={language.code}
                  onClick={() => handleLanguageChange(language.code)}
                  onKeyDown={(e) => handleKeyDown(e, language.code)}
                  className={`w-full flex items-center gap-4 px-4 py-3 text-left hover:bg-gray-50 transition-all duration-200 group ${
                    currentLanguage.code === language.code 
                      ? 'bg-blue-50 border-r-4 border-blue-500 shadow-sm' 
                      : 'hover:shadow-sm'
                  } ${i18n.language === 'ar' ? 'text-right' : 'text-left'}`}
                  role="option"
                  aria-selected={currentLanguage.code === language.code}
                  tabIndex={0}
                  title={t('language.switch', { language: language.nativeName })}
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform">
                    {language.flag}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-900 truncate">
                        {language.nativeName}
                      </span>
                      {currentLanguage.code === language.code && (
                        <div className="flex items-center gap-1">
                          <Check className="w-4 h-4 text-blue-600" />
                          <Badge variant="secondary" className="text-xs px-2 py-0.5">
                            {t('language.current')}
                          </Badge>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500 font-medium">
                        {language.name}
                      </span>
                      {language.code === 'ar' && (
                        <span className="text-xs text-blue-600 font-medium">
                          {t('language.rtlSupport')}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
            
            <div className="p-4 border-t border-gray-100 bg-gradient-to-r from-gray-50 to-slate-50">
              <div className="flex items-center justify-between">
                <div className="text-xs text-gray-600">
                  <div className="font-semibold">FreightMind International</div>
                  <div className="text-gray-500">Global Logistics Platform</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs px-2 py-1 bg-white">
                    {languages.length} Languages
                  </Badge>
                  <Badge variant="secondary" className="text-xs px-2 py-1">
                    v2.0
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}