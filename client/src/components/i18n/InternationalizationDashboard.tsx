import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage, Language, languageLabels, languageFlags } from '@/lib/language-context';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import LocalizedValue from './LocalizedValues';
import {
  CheckCircle,
  Languages,
  Globe,
  Clock,
  Calendar,
  DollarSign,
  Hash,
} from 'lucide-react';

/**
 * Component that showcases internationalization features in a dashboard format
 */
export default function InternationalizationDashboard() {
  const { currentLanguage, setLanguage, t } = useLanguage();
  
  // Demo data for formatted values
  const today = new Date();
  const largeNumber = 1234567.89;
  const price = 9876.54;
  
  return (
    <Card className="shadow-md">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            <CardTitle>{t('common.internationalization_dashboard')}</CardTitle>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-sm text-muted-foreground">{t('common.current_language')}:</span>
            <Badge variant="outline" className="font-medium">
              {languageFlags[currentLanguage]} {languageLabels[currentLanguage]}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pb-4">
        <Tabs defaultValue="formats">
          <TabsList className="mb-4">
            <TabsTrigger value="formats" className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span>{t('common.formats')}</span>
            </TabsTrigger>
            <TabsTrigger value="languages" className="flex items-center gap-1.5">
              <Languages className="h-3.5 w-3.5" />
              <span>{t('common.languages')}</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="formats">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Date card */}
              <Card>
                <CardHeader className="py-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    <CardTitle className="text-base">{t('common.date_formats')}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pb-4">
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">{t('common.default')}:</div>
                      <div className="text-sm font-medium">
                        <LocalizedValue type="date" date={today} />
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">{t('common.short')}:</div>
                      <div className="text-sm font-medium">
                        <LocalizedValue 
                          type="date" 
                          date={today} 
                          dateOptions={{ 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          }} 
                        />
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">{t('common.time')}:</div>
                      <div className="text-sm font-medium">
                        <LocalizedValue 
                          type="date" 
                          date={today} 
                          dateOptions={{ 
                            hour: '2-digit', 
                            minute: '2-digit', 
                            second: '2-digit',
                            hour12: true
                          }} 
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Number card */}
              <Card>
                <CardHeader className="py-4">
                  <div className="flex items-center gap-2">
                    <Hash className="h-4 w-4 text-primary" />
                    <CardTitle className="text-base">{t('common.number_formats')}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pb-4">
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">{t('common.default')}:</div>
                      <div className="text-sm font-medium">
                        <LocalizedValue type="number" number={largeNumber} />
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">{t('common.decimal')}:</div>
                      <div className="text-sm font-medium">
                        <LocalizedValue 
                          type="number" 
                          number={largeNumber} 
                          numberOptions={{ 
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          }} 
                        />
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">{t('common.percentage')}:</div>
                      <div className="text-sm font-medium">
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
                  </div>
                </CardContent>
              </Card>
              
              {/* Currency card */}
              <Card>
                <CardHeader className="py-4">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-primary" />
                    <CardTitle className="text-base">{t('common.currency_formats')}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pb-4">
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">USD:</div>
                      <div className="text-sm font-medium">
                        <LocalizedValue 
                          type="currency" 
                          currency={price} 
                          currencyCode="USD" 
                        />
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">EUR:</div>
                      <div className="text-sm font-medium">
                        <LocalizedValue 
                          type="currency" 
                          currency={price} 
                          currencyCode="EUR" 
                        />
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">JPY:</div>
                      <div className="text-sm font-medium">
                        <LocalizedValue 
                          type="currency" 
                          currency={price} 
                          currencyCode="JPY" 
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="languages">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {Object.entries(languageLabels).map(([lang, label]) => (
                <Button
                  key={lang}
                  variant={currentLanguage === lang ? "default" : "outline"}
                  className="flex items-center justify-start gap-2 h-auto py-2.5"
                  onClick={() => setLanguage(lang as Language)}
                >
                  <div className="text-base sm:text-lg mr-1.5">
                    {languageFlags[lang as Language]}
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-xs sm:text-sm font-medium">{label}</span>
                    <span className="text-[10px] opacity-70">{lang.toUpperCase()}</span>
                  </div>
                  {currentLanguage === lang && (
                    <CheckCircle className="h-3.5 w-3.5 ml-auto text-white" />
                  )}
                </Button>
              ))}
            </div>
            
            <Separator className="my-4" />
            
            <div className="text-sm">
              <p className="text-muted-foreground mb-2">
                {t('common.language_explanation')}
              </p>
              <p className="font-medium">
                {t('common.hello_world')}
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}