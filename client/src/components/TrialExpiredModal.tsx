import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { CreditCard, Clock, CheckCircle } from 'lucide-react';

interface TrialExpiredModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TrialExpiredModal() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { data: trialStatus } = useQuery({
    queryKey: ['/api/user/trial-status'],
    queryFn: async () => {
      const response = await fetch('/api/user/trial-status');
      if (!response.ok) throw new Error('Failed to fetch trial status');
      return response.json();
    },
    refetchInterval: 30000,
    retry: false,
  });

  // Show modal when trial has expired and user needs payment
  useEffect(() => {
    if (trialStatus?.needsPayment && !trialStatus?.isSubscribed) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }, [trialStatus]);
  const [location, setLocation] = useLocation();

  const handleSubscribe = () => {
    setIsOpen(false);
    setLocation('/billing');
  };

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-full">
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
            <DialogTitle className="text-xl">{t('trial.expired')}</DialogTitle>
          </div>
          <DialogDescription className="text-base">
            {t('trial.expiredDescription')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 my-6">
          <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
              {t('trial.coreTitle')}
            </h4>
            <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                {t('trial.features.unlimitedTracking')}
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                {t('trial.features.aiOptimization')}
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                {t('trial.features.documentGeneration')}
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                {t('trial.features.fleetManagement')}
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                {t('trial.features.customerSupport')}
              </li>
            </ul>
          </div>
        </div>

        <div className="flex gap-3">
          <Button onClick={handleSubscribe} className="flex-1">
            <CreditCard className="w-4 h-4 mr-2" />
            {t('trial.subscribeNow')}
          </Button>
          <Button variant="outline" onClick={handleLogout}>
            {t('auth.logout')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}