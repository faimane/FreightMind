import React from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/language-context';
import { Check, Globe } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export function LanguageSwitcher({ className }: { className?: string }) {
  const { t } = useTranslation();
  const { currentLanguage, setLanguage, availableLanguages } = useLanguage();

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center gap-2">
        <Globe className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">{t('settings.language')}</span>
      </div>
      
      <Select
        value={currentLanguage}
        onValueChange={(value) => setLanguage(value)}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder={t('settings.language')} />
        </SelectTrigger>
        <SelectContent>
          {availableLanguages.map((language) => (
            <SelectItem key={language.code} value={language.code}>
              <div className="flex items-center justify-between w-full">
                <span>{language.name}</span>
                {currentLanguage === language.code && (
                  <Check className="h-4 w-4 ml-2" />
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}