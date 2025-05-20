import React from 'react';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/components/language-switcher';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useTheme } from '@/components/ui/theme-provider';
import { Moon, Sun } from 'lucide-react';

export function SettingsPanel() {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('settings.general')}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Language Settings */}
        <LanguageSwitcher />
        
        {/* Theme Settings */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            {theme === 'dark' ? (
              <Moon className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Sun className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="text-sm font-medium">{t('settings.theme')}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <Label htmlFor="theme-mode" className="cursor-pointer">
              {theme === 'dark' ? t('settings.dark') : t('settings.light')}
            </Label>
            <Switch
              id="theme-mode"
              checked={theme === 'dark'}
              onCheckedChange={(checked) => {
                setTheme(checked ? 'dark' : 'light');
              }}
            />
          </div>
        </div>
        
        {/* Other settings can be added here in the future */}
      </CardContent>
    </Card>
  );
}