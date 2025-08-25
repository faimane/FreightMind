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

// Stats/Metrics grid: responsive for mobile-first
export function MetricsGrid({ children, className = '' }: ResponsiveLayoutProps) {
  return (
    <div className={cn('grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4', className)}>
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

// Table responsive wrapper with proper mobile handling
export function ResponsiveTable({ children, className = '' }: ResponsiveLayoutProps) {
  return (
    <div className={cn('overflow-x-auto -mx-4 sm:-mx-6 lg:mx-0', className)}>
      <div className="inline-block min-w-full align-middle">
        {children}
      </div>
    </div>
  );
}

export default ResponsiveMainGrid;