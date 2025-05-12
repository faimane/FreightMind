import React, { useState, useEffect } from 'react';
import { useLanguage, languageLabels, Language } from '@/lib/language-context';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import LanguageSwitcher from '@/components/layout/LanguageSwitcher';
import { LanguageTransition } from '@/components/ui/language-transition';
import LocalizedValue from '@/components/i18n/LocalizedValues';
import { Badge } from '@/components/ui/badge';
import { 
  Globe, 
  Calendar, 
  DollarSign, 
  Hash, 
  RefreshCw, 
  CheckCircle, 
  Languages, 
  Info,
  Loader2 
} from 'lucide-react';

export default function InternationalizationPage() {
  const { t, currentLanguage, getMissingTranslations, getTranslationCoverage, isLanguageChanging } = useLanguage();
  const [currentTab, setCurrentTab] = useState('demo');
  const [refreshingStats, setRefreshingStats] = useState(false);
  const [stats, setStats] = useState<{
    missingTranslations: Record<string, string[]>;
    coverage: Record<string, { total: number, missing: number }>;
  }>({
    missingTranslations: {},
    coverage: {}
  });
  
  // For demonstration data
  const currentDate = new Date();
  const sampleNumber = 1234567.89;
  const sampleCurrency = 9876.54;
  
  // Calculate i18n statistics
  const refreshStats = () => {
    setRefreshingStats(true);
    setTimeout(() => {
      setStats({
        missingTranslations: getMissingTranslations(),
        coverage: getTranslationCoverage()
      });
      setRefreshingStats(false);
    }, 500);
  };
  
  // Initial stats load
  useEffect(() => {
    refreshStats();
  }, []);
  
  // Refresh stats when language changes
  useEffect(() => {
    if (!isLanguageChanging) {
      refreshStats();
    }
  }, [isLanguageChanging]);
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{t('common.internationalization')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('common.internationalization_description')}
          </p>
        </div>
        <LanguageSwitcher className="self-start" />
      </div>
      
      <Tabs defaultValue="demo" value={currentTab} onValueChange={setCurrentTab}>
        <div className="flex justify-between items-center mb-4">
          <TabsList>
            <TabsTrigger value="demo" className="flex items-center gap-1">
              <Globe className="h-4 w-4" />
              <span>{t('common.demo')}</span>
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center gap-1">
              <Info className="h-4 w-4" />
              <span>{t('common.statistics')}</span>
            </TabsTrigger>
          </TabsList>
          
          {currentTab === 'stats' && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={refreshStats}
              disabled={refreshingStats}
            >
              {refreshingStats ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-1" />
              )}
              {t('common.refresh')}
            </Button>
          )}
        </div>
        
        <TabsContent value="demo">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Date Formatting Card */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center gap-1.5">
                    <Calendar className="h-5 w-5 text-primary" />
                    {t('common.date_formatting')}
                  </CardTitle>
                  <Badge variant="outline">{currentLanguage}</Badge>
                </div>
                <CardDescription>
                  {t('common.date_formatting_description')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <Label className="text-xs text-muted-foreground">
                    {t('common.default_format')}:
                  </Label>
                  <div className="p-2 rounded-md bg-muted mt-1 font-mono text-sm">
                    <LocalizedValue type="date" date={currentDate} />
                  </div>
                </div>
                
                <div>
                  <Label className="text-xs text-muted-foreground">
                    {t('common.short_format')}:
                  </Label>
                  <div className="p-2 rounded-md bg-muted mt-1 font-mono text-sm">
                    <LocalizedValue 
                      type="date" 
                      date={currentDate} 
                      dateOptions={{ 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      }} 
                    />
                  </div>
                </div>
                
                <div>
                  <Label className="text-xs text-muted-foreground">
                    {t('common.time_format')}:
                  </Label>
                  <div className="p-2 rounded-md bg-muted mt-1 font-mono text-sm">
                    <LocalizedValue 
                      type="date" 
                      date={currentDate} 
                      dateOptions={{ 
                        hour: '2-digit', 
                        minute: '2-digit', 
                        second: '2-digit',
                        hour12: true
                      }} 
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Number Formatting Card */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center gap-1.5">
                    <Hash className="h-5 w-5 text-primary" />
                    {t('common.number_formatting')}
                  </CardTitle>
                  <Badge variant="outline">{currentLanguage}</Badge>
                </div>
                <CardDescription>
                  {t('common.number_formatting_description')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <Label className="text-xs text-muted-foreground">
                    {t('common.default_format')}:
                  </Label>
                  <div className="p-2 rounded-md bg-muted mt-1 font-mono text-sm">
                    <LocalizedValue type="number" number={sampleNumber} />
                  </div>
                </div>
                
                <div>
                  <Label className="text-xs text-muted-foreground">
                    {t('common.decimal_format')}:
                  </Label>
                  <div className="p-2 rounded-md bg-muted mt-1 font-mono text-sm">
                    <LocalizedValue 
                      type="number" 
                      number={sampleNumber} 
                      numberOptions={{ 
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      }} 
                    />
                  </div>
                </div>
                
                <div>
                  <Label className="text-xs text-muted-foreground">
                    {t('common.percent_format')}:
                  </Label>
                  <div className="p-2 rounded-md bg-muted mt-1 font-mono text-sm">
                    <LocalizedValue 
                      type="number" 
                      number={0.4567} 
                      numberOptions={{ 
                        style: 'percent',
                        minimumFractionDigits: 1
                      }} 
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Currency Formatting Card */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center gap-1.5">
                    <DollarSign className="h-5 w-5 text-primary" />
                    {t('common.currency_formatting')}
                  </CardTitle>
                  <Badge variant="outline">{currentLanguage}</Badge>
                </div>
                <CardDescription>
                  {t('common.currency_formatting_description')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <Label className="text-xs text-muted-foreground">
                    USD ({t('common.us_dollar')}):
                  </Label>
                  <div className="p-2 rounded-md bg-muted mt-1 font-mono text-sm">
                    <LocalizedValue 
                      type="currency" 
                      currency={sampleCurrency} 
                      currencyCode="USD" 
                    />
                  </div>
                </div>
                
                <div>
                  <Label className="text-xs text-muted-foreground">
                    EUR ({t('common.euro')}):
                  </Label>
                  <div className="p-2 rounded-md bg-muted mt-1 font-mono text-sm">
                    <LocalizedValue 
                      type="currency" 
                      currency={sampleCurrency} 
                      currencyCode="EUR" 
                    />
                  </div>
                </div>
                
                <div>
                  <Label className="text-xs text-muted-foreground">
                    JPY ({t('common.japanese_yen')}):
                  </Label>
                  <div className="p-2 rounded-md bg-muted mt-1 font-mono text-sm">
                    <LocalizedValue 
                      type="currency" 
                      currency={sampleCurrency} 
                      currencyCode="JPY" 
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="stats">
          <div className="space-y-6">
            {/* Coverage Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  {t('common.translation_coverage')}
                </CardTitle>
                <CardDescription>
                  {t('common.translation_coverage_description')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(stats.coverage).map(([lang, data]) => {
                    const percentage = data.total > 0 
                      ? Math.round(((data.total - data.missing) / data.total) * 100) 
                      : 0;
                    
                    return (
                      <div 
                        key={lang} 
                        className="flex flex-col p-4 rounded-lg border bg-card text-card-foreground shadow-sm"
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-sm">{Object.keys(languageLabels).includes(lang) ? languageLabels[lang as Language] : lang}</span>
                          <Badge 
                            variant={percentage > 90 ? "default" : percentage > 70 ? "secondary" : "destructive"}
                          >
                            {percentage}%
                          </Badge>
                        </div>
                        
                        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary rounded-full" 
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        
                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                          <span>{t('common.total')}: {data.total}</span>
                          <span>{t('common.missing')}: {data.missing}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
            
            {/* Missing Translations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Languages className="h-5 w-5 text-amber-500" />
                  {t('common.missing_translations')}
                </CardTitle>
                <CardDescription>
                  {t('common.missing_translations_description')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {Object.entries(stats.missingTranslations).map(([lang, keys]) => (
                    <div key={lang} className="space-y-2">
                      <h4 className="text-sm font-medium flex items-center gap-1.5">
                        <Badge variant="outline">{Object.keys(languageLabels).includes(lang) ? languageLabels[lang as Language] : lang}</Badge>
                        <span className="text-muted-foreground">({keys.length} {t('common.missing')})</span>
                      </h4>
                      
                      {keys.length > 0 ? (
                        <div className="max-h-60 overflow-y-auto rounded-md border">
                          <div className="p-1">
                            {keys.slice(0, 100).map((key, index) => (
                              <div 
                                key={index} 
                                className="text-xs font-mono p-1.5 rounded-sm odd:bg-muted/50 flex justify-between"
                              >
                                <span className="truncate">{key}</span>
                              </div>
                            ))}
                            {keys.length > 100 && (
                              <div className="text-xs text-center py-1 text-muted-foreground italic">
                                +{keys.length - 100} {t('common.more')}...
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="text-sm text-muted-foreground italic">
                          {t('common.no_missing_translations')}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}