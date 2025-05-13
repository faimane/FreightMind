import React from 'react';
import { useLanguage } from '@/lib/language-context';
import { 
  formatLocalizedDate, 
  formatLocalizedNumber, 
  formatLocalizedCurrency 
} from '@/lib/formatting';
import { cn } from '@/lib/utils';

interface CommonProps {
  className?: string;
}

interface DateProps extends CommonProps {
  date: Date | string;
  dateTimeFormat?: 'short' | 'medium' | 'long' | 'full';
  dateOptions?: Intl.DateTimeFormatOptions;
}

interface NumberProps extends CommonProps {
  value: number;
  numberOptions?: Intl.NumberFormatOptions;
}

interface CurrencyProps extends CommonProps {
  value: number;
  currencyCode?: string;
}

// Main component with generic props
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
function LocalizedValue({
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

// Create specialized components
function DateComponent({ date, dateTimeFormat, dateOptions, className }: DateProps) {
  let options: Intl.DateTimeFormatOptions = dateOptions || {};
  
  // Apply predefined formats if specified
  if (dateTimeFormat && !dateOptions) {
    switch (dateTimeFormat) {
      case 'short':
        options = { dateStyle: 'short', timeStyle: 'short' };
        break;
      case 'medium':
        options = { dateStyle: 'medium', timeStyle: 'short' };
        break;
      case 'long':
        options = { dateStyle: 'long', timeStyle: 'medium' };
        break;
      case 'full':
        options = { dateStyle: 'full', timeStyle: 'long' };
        break;
    }
  }
  
  return <LocalizedValue type="date" date={date} dateOptions={options} className={className} />;
}

function NumberComponent({ value, numberOptions, className }: NumberProps) {
  return <LocalizedValue type="number" number={value} numberOptions={numberOptions} className={className} />;
}

function CurrencyComponent({ value, currencyCode = 'USD', className }: CurrencyProps) {
  return <LocalizedValue type="currency" currency={value} currencyCode={currencyCode} className={className} />;
}

// Create namespace for import convenience
const LocalizedValues = {
  Date: DateComponent,
  Number: NumberComponent,
  Currency: CurrencyComponent,
  // Include the base component for backward compatibility
  Value: LocalizedValue
};

// Export both the namespace and the default component
export { LocalizedValues };
export default LocalizedValue;