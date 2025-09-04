import React from 'react';
import { cn } from '@/lib/utils';

interface ResponsiveGridProps {
  children: React.ReactNode;
  className?: string;
  cols?: {
    default?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  gap?: number;
}

export function ResponsiveGrid({ 
  children, 
  className = '', 
  cols = { default: 1, sm: 2, md: 3, lg: 4 },
  gap = 4 
}: ResponsiveGridProps) {
  const gridClasses = [
    'grid',
    `grid-cols-${cols.default || 1}`,
    cols.sm && `sm:grid-cols-${cols.sm}`,
    cols.md && `md:grid-cols-${cols.md}`,
    cols.lg && `lg:grid-cols-${cols.lg}`,
    cols.xl && `xl:grid-cols-${cols.xl}`,
    `gap-${gap}`
  ].filter(Boolean).join(' ');

  return (
    <div className={cn(gridClasses, className)}>
      {children}
    </div>
  );
}

interface ResponsiveFlexProps {
  children: React.ReactNode;
  className?: string;
  wrap?: boolean;
  gap?: number;
  direction?: 'row' | 'col';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  align?: 'start' | 'center' | 'end' | 'stretch';
}

export function ResponsiveFlex({ 
  children, 
  className = '',
  wrap = true,
  gap = 4,
  direction = 'row',
  justify = 'start',
  align = 'start'
}: ResponsiveFlexProps) {
  const flexClasses = [
    'flex',
    `flex-${direction}`,
    wrap && 'flex-wrap',
    `gap-${gap}`,
    `justify-${justify}`,
    `items-${align}`
  ].filter(Boolean).join(' ');

  return (
    <div className={cn(flexClasses, className)}>
      {children}
    </div>
  );
}

interface ScrollableContainerProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'horizontal' | 'vertical' | 'both';
}

export function ScrollableContainer({ 
  children, 
  className = '',
  direction = 'vertical'
}: ScrollableContainerProps) {
  const scrollClasses = {
    horizontal: 'overflow-x-auto overflow-y-hidden',
    vertical: 'overflow-y-auto overflow-x-hidden',
    both: 'overflow-auto'
  };

  return (
    <div className={cn(scrollClasses[direction], className)}>
      {children}
    </div>
  );
}

// Responsive stats grid component
interface StatsGridProps {
  stats: Array<{
    label: string;
    value: string | number;
    icon?: React.ReactNode;
    change?: string;
    trend?: 'up' | 'down' | 'neutral';
  }>;
  className?: string;
}

export function StatsGrid({ stats, className = '' }: StatsGridProps) {
  return (
    <ResponsiveGrid 
      cols={{ default: 1, sm: 2, md: 4 }} 
      gap={4} 
      className={className}
    >
      {stats.map((stat, index) => (
        <div 
          key={index}
          className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {stat.label}
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stat.value}
              </p>
              {stat.change && (
                <p className={`text-sm ${
                  stat.trend === 'up' 
                    ? 'text-green-600 dark:text-green-400' 
                    : stat.trend === 'down' 
                    ? 'text-red-600 dark:text-red-400' 
                    : 'text-gray-600 dark:text-gray-400'
                }`}>
                  {stat.change}
                </p>
              )}
            </div>
            {stat.icon && (
              <div className="text-neon-primary">
                {stat.icon}
              </div>
            )}
          </div>
        </div>
      ))}
    </ResponsiveGrid>
  );
}

// Responsive card grid component
interface CardGridProps {
  children: React.ReactNode;
  className?: string;
  minCardWidth?: string;
}

export function CardGrid({ 
  children, 
  className = '',
  minCardWidth = '280px'
}: CardGridProps) {
  return (
    <div 
      className={cn('grid gap-4', className)}
      style={{
        gridTemplateColumns: `repeat(auto-fill, minmax(${minCardWidth}, 1fr))`
      }}
    >
      {children}
    </div>
  );
}

export default ResponsiveGrid;