import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { getQueryFn } from '@/lib/queryClient';
import { useLanguage } from '@/lib/language-context';

interface CarrierSelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  includeAllOption?: boolean;
  className?: string;
}

export function CarrierSelect({
  value,
  onChange,
  placeholder,
  disabled = false,
  includeAllOption = true,
  className = '',
}: CarrierSelectProps) {
  const { t } = useLanguage();
  const { data: carriers = [], isLoading } = useQuery({
    queryKey: ['/api/carriers'],
    queryFn: getQueryFn(),
  });

  if (isLoading) {
    return <Skeleton className={`h-10 w-full ${className}`} />;
  }

  return (
    <Select
      value={value}
      onValueChange={onChange}
      disabled={disabled}
    >
      <SelectTrigger className={className}>
        <SelectValue placeholder={placeholder || t('Select a carrier')} />
      </SelectTrigger>
      <SelectContent>
        {includeAllOption && (
          <SelectItem value="all">{t('All Carriers')}</SelectItem>
        )}
        {carriers?.map((carrier: any) => (
          <SelectItem key={carrier.id} value={carrier.id.toString()}>
            {carrier.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}