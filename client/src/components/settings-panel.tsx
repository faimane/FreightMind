import React from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { LanguageSwitcher } from '@/components/language-switcher';
import { LucideSettings } from 'lucide-react';

interface SettingsPanelProps {
  className?: string;
}

/**
 * Settings Panel component for application-wide settings
 * Contains language preferences and other global settings
 */
export function SettingsPanel({ className = '' }: SettingsPanelProps) {
  const { t } = useTranslation();
  
  return (
    <Card className={`w-full ${className}`}>
      <CardHeader>
        <div className="flex items-center space-x-2">
          <LucideSettings className="h-5 w-5 text-primary" />
          <CardTitle>{t('settings.settings')}</CardTitle>
        </div>
        <CardDescription>
          {t('settings.application_preferences')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-2">{t('settings.language_preferences')}</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {t('settings.language_description')}
          </p>
          <div className="flex items-center justify-between">
            <span className="font-medium">{t('settings.language')}</span>
            <LanguageSwitcher />
          </div>
        </div>
        
        <Separator />
        
        <div className="flex justify-end">
          <Button variant="outline" className="mr-2">{t('common.cancel')}</Button>
          <Button>{t('common.save')}</Button>
        </div>
      </CardContent>
    </Card>
  );
}