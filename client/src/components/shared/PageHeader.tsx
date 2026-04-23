import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';

interface StatItem {
  label: string;
  value: string | number;
  highlight?: boolean;
}

interface PageHeaderProps {
  icon?: LucideIcon;
  title: string;
  subtitle?: string;
  stats?: StatItem[];
  primaryAction?: ReactNode;
  moreMenu?: ReactNode;
}

export function PageHeader({ icon: Icon, title, subtitle, stats, primaryAction, moreMenu }: PageHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
      <div className="flex items-start gap-3 min-w-0">
        {Icon && (
          <div className="mt-1 text-teal-500 flex-shrink-0">
            <Icon className="w-6 h-6" />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-2xl md:text-3xl font-bold font-['Syne'] text-[#0B1629] dark:text-white truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-['DM_Sans']">
              {subtitle}
            </p>
          )}
          {stats && stats.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-sm">
              {stats.map((s, i) => (
                <span key={i} className="flex items-center gap-1">
                  {i > 0 && <span className="text-slate-400">·</span>}
                  <span className={s.highlight ? 'text-orange-500 font-medium' : 'text-slate-500'}>
                    {s.value} {s.label}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      {(primaryAction || moreMenu) && (
        <div className="flex gap-2 flex-shrink-0">
          {primaryAction}
          {moreMenu}
        </div>
      )}
    </div>
  );
}
