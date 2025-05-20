import React from 'react';
import { useTranslation } from 'react-i18next';
import { SettingsPanel } from '@/components/settings-panel';
import { Container } from '@/components/ui/container';
import { PageHeader } from '@/components/ui/page-header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Settings, User, Bell } from 'lucide-react';

export default function SettingsPage() {
  const { t } = useTranslation();

  return (
    <Container>
      <PageHeader
        title={t('settings.settings')}
        description={t('settings.application_preferences')}
      />

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="general">
            <Settings className="h-4 w-4 mr-2" />
            {t('settings.general')}
          </TabsTrigger>
          <TabsTrigger value="profile">
            <User className="h-4 w-4 mr-2" />
            {t('settings.profile')}
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="h-4 w-4 mr-2" />
            {t('settings.notifications')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SettingsPanel />
            
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">{t('settings.date_format')}</h2>
              <p className="text-muted-foreground mb-4">
                {t('settings.application_preferences')}
              </p>
              {/* Additional settings would go here */}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="profile">
          <div className="grid grid-cols-1 gap-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">{t('settings.profile')}</h2>
              <p className="text-muted-foreground mb-4">
                {t('settings.profile')}
              </p>
              {/* Profile settings would go here */}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="notifications">
          <div className="grid grid-cols-1 gap-6">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">{t('settings.notifications')}</h2>
              <p className="text-muted-foreground mb-4">
                {t('settings.notifications')}
              </p>
              {/* Notification settings would go here */}
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </Container>
  );
}