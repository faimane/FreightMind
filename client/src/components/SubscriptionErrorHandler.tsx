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
      
      // Check if this is a subscription-related error
      if (error?.message?.includes('TRIAL_EXPIRED') || 
          error?.message?.includes('SUBSCRIPTION_REQUIRED') ||
          error?.message?.includes('PREMIUM_REQUIRED')) {
        
        // Show user-friendly notification
        toast({
          title: "Subscription Required",
          description: "Your trial has expired. Please subscribe to continue using FreightMind.",
          variant: "destructive",
        });
        
        // Redirect to subscription page
        setTimeout(() => {
          setLocation('/subscription');
        }, 2000);
        
        // Prevent the error from being logged to console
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