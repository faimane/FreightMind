import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Clock, CreditCard, AlertTriangle, Zap } from 'lucide-react';

interface TrialStatus {
  isTrialActive: boolean;
  trialEndsAt: string | null;
  daysRemaining: number;
  isSubscribed: boolean;
  subscriptionStatus: string;
  needsPayment: boolean;
}

export default function TrialBanner() {
  const { data: trialStatus, isLoading } = useQuery<TrialStatus>({
    queryKey: ['/api/user/trial-status'],
    queryFn: async () => {
      const response = await fetch('/api/user/trial-status');
      if (!response.ok) {
        throw new Error('Failed to fetch trial status');
      }
      return response.json();
    },
    refetchInterval: 60000,
    retry: false,
  });

  if (isLoading || !trialStatus) return null;

  if (trialStatus.isSubscribed && trialStatus.subscriptionStatus === 'active') {
    return null;
  }

  if (trialStatus.needsPayment || trialStatus.subscriptionStatus === 'expired') {
    return (
      <Alert className="border-red-500 bg-red-50 dark:bg-red-950/30 mb-4 rounded-lg">
        <AlertTriangle className="h-4 w-4 text-red-600 flex-shrink-0" />
        <AlertDescription className="flex items-center justify-between w-full gap-4">
          <span className="text-red-800 dark:text-red-200 font-medium">
            Your 30-day free trial has ended. Subscribe now to continue using FreightMind.
          </span>
          <Link href="/pricing">
            <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white whitespace-nowrap">
              <CreditCard className="w-4 h-4 mr-1" />
              Subscribe Now
            </Button>
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  if (trialStatus.isTrialActive && trialStatus.daysRemaining <= 1) {
    return (
      <Alert className="border-red-400 bg-red-50 dark:bg-red-950/20 mb-4 rounded-lg">
        <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />
        <AlertDescription className="flex items-center justify-between w-full gap-4">
          <span className="text-red-800 dark:text-red-200 font-semibold">
            {trialStatus.daysRemaining === 0
              ? 'Your trial expires today!'
              : 'Your trial expires tomorrow!'}
            {' '}Subscribe now to keep uninterrupted access.
          </span>
          <Link href="/pricing">
            <Button size="sm" className="bg-red-500 hover:bg-red-600 text-white whitespace-nowrap">
              <CreditCard className="w-4 h-4 mr-1" />
              Subscribe Now
            </Button>
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  if (trialStatus.isTrialActive && trialStatus.daysRemaining <= 5) {
    return (
      <Alert className="border-orange-500 bg-orange-50 dark:bg-orange-950/30 mb-4 rounded-lg">
        <Clock className="h-4 w-4 text-orange-600 flex-shrink-0" />
        <AlertDescription className="flex items-center justify-between w-full gap-4">
          <span className="text-orange-800 dark:text-orange-200">
            Your trial ends in{' '}
            <strong>{trialStatus.daysRemaining} day{trialStatus.daysRemaining === 1 ? '' : 's'}</strong>.
            {' '}Choose a plan to continue without interruption.
          </span>
          <Link href="/pricing">
            <Button size="sm" variant="outline" className="border-orange-500 text-orange-700 hover:bg-orange-100 whitespace-nowrap">
              <Zap className="w-4 h-4 mr-1" />
              Upgrade Now
            </Button>
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  if (trialStatus.isTrialActive && trialStatus.daysRemaining > 5) {
    return (
      <Alert className="border-blue-400 bg-blue-50 dark:bg-blue-950/20 mb-4 rounded-lg">
        <Clock className="h-4 w-4 text-blue-600 flex-shrink-0" />
        <AlertDescription className="flex items-center justify-between w-full gap-4">
          <span className="text-blue-800 dark:text-blue-200">
            Free trial — <strong>{trialStatus.daysRemaining} days</strong> remaining. No credit card required.
          </span>
          <Link href="/pricing">
            <Button size="sm" variant="outline" className="border-blue-400 text-blue-700 hover:bg-blue-100 whitespace-nowrap">
              View Plans
            </Button>
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}
