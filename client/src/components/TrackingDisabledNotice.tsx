import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { AlertTriangle, Package, FileText, CheckCircle } from 'lucide-react';

interface TrackingDisabledNoticeProps {
  title?: string;
  description?: string;
  showAlternatives?: boolean;
}

export function TrackingDisabledNotice({ 
  title = "Real-time Tracking Temporarily Unavailable",
  description = "GPS tracking and live map features are undergoing maintenance for enhanced performance and reliability.",
  showAlternatives = true 
}: TrackingDisabledNoticeProps) {
  return (
    <Card className="border-l-4 border-l-yellow-500 bg-yellow-50 dark:bg-yellow-900/20">
      <CardContent className="p-6">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">{title}</h3>
            <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
              {description}
            </p>
            
            {showAlternatives && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                  Available Features:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex items-center space-x-2 text-sm text-yellow-700 dark:text-yellow-300">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Shipment Management</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-yellow-700 dark:text-yellow-300">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Status Updates</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-yellow-700 dark:text-yellow-300">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Document Generation</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-yellow-700 dark:text-yellow-300">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Booking System</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-yellow-700 dark:text-yellow-300">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Fleet Management</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-yellow-700 dark:text-yellow-300">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Analytics Dashboard</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default TrackingDisabledNotice;