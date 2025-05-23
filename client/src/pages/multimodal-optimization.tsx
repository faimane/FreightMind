import React from 'react';
import { useTranslation } from 'react-i18next';
import MultiModalOptimizer from '@/components/MultiModalOptimizer';

export default function MultiModalOptimizationPage() {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto px-4 py-6">
      <MultiModalOptimizer />
    </div>
  );
}