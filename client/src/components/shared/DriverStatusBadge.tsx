import { useEffect, useState } from 'react';
import { formatDistanceToNow, differenceInMinutes } from 'date-fns';
import { enUS, fr, ar, de, es, it, nl, pl, pt } from 'date-fns/locale';
import type { Locale } from 'date-fns';

type ShipmentStatus = 'pending' | 'in_transit' | 'delivered' | 'cancelled' | string;

interface DriverStatusBadgeProps {
  driverLastSeen: string | Date | null | undefined;
  shipmentStatus: ShipmentStatus;
  locale?: string;
}

const LOCALE_MAP: Record<string, Locale> = {
  en: enUS, fr, ar, de, es, it, nl, pl, pt,
};

const TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    'driver.active': 'Driver Active',
    'driver.recentlyActive': 'Recently Active',
    'driver.offline': 'Driver Offline',
    'driver.notConnected': 'Not Connected',
    'driver.minAgo': 'm ago',
  },
  fr: {
    'driver.active': 'Chauffeur actif',
    'driver.recentlyActive': 'Récemment actif',
    'driver.offline': 'Chauffeur hors ligne',
    'driver.notConnected': 'Non connecté',
    'driver.minAgo': 'min',
  },
  ar: {
    'driver.active': 'السائق متصل',
    'driver.recentlyActive': 'نشط مؤخرًا',
    'driver.offline': 'السائق غير متصل',
    'driver.notConnected': 'غير متصل',
    'driver.minAgo': 'د',
  },
  de: {
    'driver.active': 'Fahrer aktiv',
    'driver.recentlyActive': 'Kürzlich aktiv',
    'driver.offline': 'Fahrer offline',
    'driver.notConnected': 'Nicht verbunden',
    'driver.minAgo': 'Min',
  },
  es: {
    'driver.active': 'Conductor activo',
    'driver.recentlyActive': 'Recientemente activo',
    'driver.offline': 'Conductor desconectado',
    'driver.notConnected': 'No conectado',
    'driver.minAgo': 'min',
  },
  it: {
    'driver.active': 'Autista attivo',
    'driver.recentlyActive': 'Recentemente attivo',
    'driver.offline': 'Autista offline',
    'driver.notConnected': 'Non connesso',
    'driver.minAgo': 'min',
  },
  nl: {
    'driver.active': 'Chauffeur actief',
    'driver.recentlyActive': 'Recent actief',
    'driver.offline': 'Chauffeur offline',
    'driver.notConnected': 'Niet verbonden',
    'driver.minAgo': 'min',
  },
  pl: {
    'driver.active': 'Kierowca aktywny',
    'driver.recentlyActive': 'Niedawno aktywny',
    'driver.offline': 'Kierowca offline',
    'driver.notConnected': 'Niepołączony',
    'driver.minAgo': 'min',
  },
  pt: {
    'driver.active': 'Motorista ativo',
    'driver.recentlyActive': 'Recentemente ativo',
    'driver.offline': 'Motorista offline',
    'driver.notConnected': 'Não conectado',
    'driver.minAgo': 'min',
  },
  tr: {
    'driver.active': 'Sürücü Aktif',
    'driver.recentlyActive': 'Son Zamanlarda Aktif',
    'driver.offline': 'Sürücü Çevrimdışı',
    'driver.notConnected': 'Bağlı Değil',
    'driver.minAgo': 'dk',
  },
  zh: {
    'driver.active': '司机在线',
    'driver.recentlyActive': '最近活跃',
    'driver.offline': '司机离线',
    'driver.notConnected': '未连接',
    'driver.minAgo': '分钟前',
  },
};

function t(key: string, locale: string): string {
  return TRANSLATIONS[locale]?.[key] ?? TRANSLATIONS['en'][key] ?? key;
}

export function DriverStatusBadge({ driverLastSeen, shipmentStatus, locale = 'en' }: DriverStatusBadgeProps) {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    if (shipmentStatus === 'delivered' || shipmentStatus === 'cancelled' || !driverLastSeen) return;
    const interval = setInterval(() => forceUpdate(n => n + 1), 30_000);
    return () => clearInterval(interval);
  }, [driverLastSeen, shipmentStatus]);

  if (shipmentStatus === 'delivered' || shipmentStatus === 'cancelled') {
    return null;
  }

  if (!driverLastSeen) {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0" />
        {t('driver.notConnected', locale)}
      </span>
    );
  }

  const lastSeen = new Date(driverLastSeen);
  const minutesAgo = differenceInMinutes(new Date(), lastSeen);
  const dateLocale = LOCALE_MAP[locale] ?? enUS;

  if (minutesAgo < 2) {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400"
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
      >
        <span className="relative flex h-1.5 w-1.5 flex-shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
        </span>
        {t('driver.active', locale)}
      </span>
    );
  }

  if (minutesAgo < 60) {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
        {t('driver.recentlyActive', locale)} · {minutesAgo}{t('driver.minAgo', locale)}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0" />
      {t('driver.offline', locale)} · {formatDistanceToNow(lastSeen, { addSuffix: true, locale: dateLocale })}
    </span>
  );
}
