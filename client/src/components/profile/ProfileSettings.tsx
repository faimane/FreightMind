import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ProfileForm } from './ProfileForm';
import { PasswordChangeForm } from './PasswordChangeForm';
import { User } from '@shared/schema';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, MapPin, Globe, CreditCard } from 'lucide-react';

export function ProfileSettings() {
  const { t } = useTranslation();
  
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ['/api/user'],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !user) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          {t('error.failed_to_load_profile')}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-semibold text-primary">
                {user.fullName?.charAt(0)?.toUpperCase() || user.username?.charAt(0)?.toUpperCase()}
              </span>
            </div>
            <div>
              <h3 className="text-xl font-semibold">{user.fullName}</h3>
              <p className="text-sm text-muted-foreground">@{user.username}</p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="capitalize">
                {user.role}
              </Badge>
            </div>
            
            {user.companyName && (
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{user.companyName}</span>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">
                {t('profile.member_since')} {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>
            
            {user.currencyPreference && (
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{user.currencyPreference}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Profile Form */}
      <ProfileForm user={user} />

      <Separator />

      {/* Password Change Form */}
      <PasswordChangeForm />

      {/* Account Status & Billing */}
      <Card>
        <CardHeader>
          <CardTitle>{t('profile.account_status')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="text-sm font-medium">{t('profile.email_status')}</span>
              <Badge variant={user.emailVerified ? 'default' : 'secondary'}>
                {user.emailVerified ? t('profile.verified') : t('profile.unverified')}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="text-sm font-medium">{t('profile.phone_status')}</span>
              <Badge variant={user.phoneVerified ? 'default' : 'secondary'}>
                {user.phoneVerified ? t('profile.verified') : t('profile.unverified')}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="text-sm font-medium">{t('profile.two_factor')}</span>
              <Badge variant={user.twoFactorEnabled ? 'default' : 'outline'}>
                {user.twoFactorEnabled ? t('profile.enabled') : t('profile.disabled')}
              </Badge>
            </div>
          </div>
          
          <div className="text-sm text-muted-foreground">
            <p>{t('profile.account_created')}: {new Date(user.createdAt).toLocaleString()}</p>
            <p>{t('profile.last_updated')}: {new Date(user.updatedAt).toLocaleString()}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}