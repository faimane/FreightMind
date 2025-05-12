import React from 'react';
import { useLanguage } from '@/lib/language-context';
import { 
  formatLocalizedDate, 
  formatLocalizedNumber, 
  formatLocalizedCurrency 
} from '@/lib/formatting';
import { cn } from '@/lib/utils';

interface LocalizedValuesProps {
  date?: Date | string;
  number?: number;
  currency?: number;
  currencyCode?: string;
  className?: string;
  type: 'date' | 'number' | 'currency';
  dateOptions?: Intl.DateTimeFormatOptions;
  numberOptions?: Intl.NumberFormatOptions;
}

/**
 * Component to display localized values (dates, numbers, currency) based on current language
 */
export default function LocalizedValue({
  date,
  number,
  currency,
  currencyCode = 'USD',
  className,
  type,
  dateOptions,
  numberOptions
}: LocalizedValuesProps) {
  const { currentLanguage } = useLanguage();
  
  // Format based on type
  if (type === 'date' && date) {
    return (
      <span className={cn("font-normal", className)}>
        {formatLocalizedDate(date, currentLanguage, dateOptions)}
      </span>
    );
  }
  
  if (type === 'number' && (number !== undefined && number !== null)) {
    return (
      <span className={cn("tabular-nums", className)}>
        {formatLocalizedNumber(number, currentLanguage, numberOptions)}
      </span>
    );
  }
  
  if (type === 'currency' && (currency !== undefined && currency !== null)) {
    return (
      <span className={cn("font-medium tabular-nums", className)}>
        {formatLocalizedCurrency(currency, currentLanguage, currencyCode)}
      </span>
    );
  }
  
  // Fallback for missing or invalid data
  return <span className={cn("text-muted-foreground", className)}>-</span>;
}