import React from 'react';
import { SmartRecommendations } from '@/components/SmartRecommendations';

export default function SmartRecommendationsDemo() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Smart Recommendations Demo</h1>
        <p className="text-gray-600">
          Interactive AI-powered route recommendations with detailed 50km segment analysis
        </p>
      </div>
      
      <SmartRecommendations />
    </div>
  );
}