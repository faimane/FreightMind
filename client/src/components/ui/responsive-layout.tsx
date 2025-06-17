import React from 'react';
import { cn } from '@/lib/utils';

interface ResponsiveLayoutProps {
  children: React.ReactNode;
  className?: string;
}

// Main responsive grid: grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4
export function ResponsiveMainGrid({ children, className = '' }: ResponsiveLayoutProps) {
  return (
    <div className={cn('grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4', className)}>
      {children}
    </div>
  );
}

// Cards grid: grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4
export function ResponsiveCardsGrid({ children, className = '' }: ResponsiveLayoutProps) {
  return (
    <div className={cn('grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4', className)}>
      {children}
    </div>
  );
}

// Flex with wrap: flex flex-wrap gap-4
export function ResponsiveFlexWrap({ children, className = '' }: ResponsiveLayoutProps) {
  return (
    <div className={cn('flex flex-wrap gap-4', className)}>
      {children}
    </div>
  );
}

// Horizontal scroll container: overflow-x-auto
export function HorizontalScrollContainer({ children, className = '' }: ResponsiveLayoutProps) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <div className="flex gap-4 min-w-max">
        {children}
      </div>
    </div>
  );
}

// Stats/Metrics grid: grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4
export function MetricsGrid({ children, className = '' }: ResponsiveLayoutProps) {
  return (
    <div className={cn('grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4', className)}>
      {children}
    </div>
  );
}

// Dashboard sections: grid grid-cols-1 lg:grid-cols-3 gap-4
export function DashboardLayout({ children, className = '' }: ResponsiveLayoutProps) {
  return (
    <div className={cn('grid grid-cols-1 lg:grid-cols-3 gap-4', className)}>
      {children}
    </div>
  );
}

// Table responsive wrapper: overflow-x-auto
export function ResponsiveTable({ children, className = '' }: ResponsiveLayoutProps) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      {children}
    </div>
  );
}

export default ResponsiveMainGrid;