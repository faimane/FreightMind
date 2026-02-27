import React, { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';

// Global subscription error handler that listens for API errors
export function SubscriptionErrorHandler() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const error = event.reason;

      const isSubscriptionError =
        error?.subscriptionRequired === true ||
        error?.code === 'TRIAL_EXPIRED' ||
        error?.code === 'SUBSCRIPTION_REQUIRED' ||
        error?.code === 'PREMIUM_REQUIRED';

      if (isSubscriptionError) {
        toast({
          title: "Subscription Required",
          description: "Your trial has expired. Please subscribe to continue using FreightMind.",
          variant: "destructive",
        });

        setTimeout(() => {
          setLocation('/subscription');
        }, 2000);

        event.preventDefault();
      }
    };

    // Listen for unhandled promise rejections (API errors)
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    
    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [setLocation, toast]);

  return null; // This component doesn't render anything
}