import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Crown, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface SubscriptionStatus {
  isTrial: boolean;
  isSubscribed: boolean;
  trialEndsAt: string | null;
  daysRemaining: number | null;
  subscriptionStatus: string;
  hasAiAccess: boolean;
  hasDocumentAccess: boolean;
}

export function SubscriptionStatus() {
  const { data: status, isLoading } = useQuery<SubscriptionStatus>({
    queryKey: ['/api/subscription/status'],
    queryFn: async () => {
      const response = await fetch('/api/subscription/status', { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch subscription status');
      return response.json();
    },
  });

  const handleUpgrade = async () => {
    try {
      const response = await apiRequest('POST', '/api/subscription/create-checkout', {
        successUrl: `${window.location.origin}/dashboard?upgraded=true`,
        cancelUrl: `${window.location.origin}/dashboard?upgrade=cancelled`,
      });

      const data = await response.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
    }
  };

  if (isLoading) {
    return (
      <Card className="p-4">
        <div className="animate-pulse space-y-2">
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
      </Card>
    );
  }

  if (!status) {
    return null;
  }

  const getStatusInfo = () => {
    if (status.isSubscribed && status.subscriptionStatus === 'active') {
      return {
        badge: <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Active Subscription</Badge>,
        message: 'You have full access to all FreightMind features',
        showUpgrade: false,
        variant: 'success' as const
      };
    }

    if (status.isTrial && status.daysRemaining && status.daysRemaining > 0) {
      return {
        badge: <Badge className="bg-blue-100 text-blue-800"><Clock className="w-3 h-3 mr-1" />Free Trial</Badge>,
        message: `${status.daysRemaining} day${status.daysRemaining !== 1 ? 's' : ''} remaining`,
        showUpgrade: true,
        variant: 'trial' as const
      };
    }

    return {
      badge: <Badge className="bg-red-100 text-red-800"><AlertCircle className="w-3 h-3 mr-1" />Trial Expired</Badge>,
      message: 'Your trial has ended. Subscribe to continue using premium features.',
      showUpgrade: true,
      variant: 'expired' as const
    };
  };

  const statusInfo = getStatusInfo();

  return null;
}