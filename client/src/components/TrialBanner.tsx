import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Clock, CreditCard, AlertTriangle } from 'lucide-react';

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
    refetchInterval: 60000, // Check every minute
    retry: false,
  });

  if (isLoading || !trialStatus) return null;

  // Don't show banner if user has active subscription
  if (trialStatus.isSubscribed && trialStatus.subscriptionStatus === 'active') {
    return null;
  }

  // Trial expired - show critical banner
  if (trialStatus.needsPayment) {
    return (
      <Alert className="border-red-500 bg-red-50 dark:bg-red-950/30 mb-4">
        <AlertTriangle className="h-4 w-4 text-red-600" />
        <AlertDescription className="flex items-center justify-between w-full">
          <span className="text-red-800 dark:text-red-200 font-medium">
            Your 7-day free trial has expired. Subscribe now to continue using FreightMind.
          </span>
          <Link href="/billing">
            <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white ml-4">
              <CreditCard className="w-4 h-4 mr-1" />
              Subscribe Now
            </Button>
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  // Trial active but ending soon (3 days or less)
  if (trialStatus.daysRemaining <= 3) {
    return (
      <Alert className="border-orange-500 bg-orange-50 dark:bg-orange-950/30 mb-4">
        <Clock className="h-4 w-4 text-orange-600" />
        <AlertDescription className="flex items-center justify-between w-full">
          <span className="text-orange-800 dark:text-orange-200">
            {trialStatus.daysRemaining === 0 
              ? "Your trial expires today!"
              : `Your trial expires in ${trialStatus.daysRemaining} day${trialStatus.daysRemaining === 1 ? '' : 's'}.`
            } Subscribe to continue uninterrupted access.
          </span>
          <Link href="/billing">
            <Button size="sm" variant="outline" className="border-orange-500 text-orange-700 hover:bg-orange-100 ml-4">
              <CreditCard className="w-4 h-4 mr-1" />
              Subscribe
            </Button>
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  // Early trial period - subtle reminder
  if (trialStatus.daysRemaining > 3) {
    return (
      <Alert className="border-blue-500 bg-blue-50 dark:bg-blue-950/30 mb-4">
        <Clock className="h-4 w-4 text-blue-600" />
        <AlertDescription className="flex items-center justify-between w-full">
          <span className="text-blue-800 dark:text-blue-200">
            Free trial: {trialStatus.daysRemaining} days remaining
          </span>
          <Link href="/billing">
            <Button size="sm" variant="outline" className="border-blue-500 text-blue-700 hover:bg-blue-100 ml-4">
              View Plans
            </Button>
          </Link>
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}