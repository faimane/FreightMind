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

  return (
    <Card className={`p-4 border-l-4 ${
      statusInfo.variant === 'success' ? 'border-l-green-500 bg-green-50' :
      statusInfo.variant === 'trial' ? 'border-l-blue-500 bg-blue-50' :
      'border-l-red-500 bg-red-50'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Crown className={`w-5 h-5 ${
            statusInfo.variant === 'success' ? 'text-green-600' :
            statusInfo.variant === 'trial' ? 'text-blue-600' :
            'text-red-600'
          }`} />
          <div>
            {statusInfo.badge}
            <p className="text-sm text-gray-600 mt-1">{statusInfo.message}</p>
          </div>
        </div>
        
        {statusInfo.showUpgrade && (
          <Button 
            onClick={handleUpgrade}
            className="inline-flex items-center justify-center rounded-xl text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-primary focus-visible:ring-offset-2 focus-visible:shadow-lg focus-visible:shadow-neon-primary/25 disabled:pointer-events-none disabled:opacity-50 hover:shadow-lg hover:transform hover:scale-105 bg-gradient-to-r from-neon-primary to-neon-accent hover:from-neon-accent hover:to-neon-primary px-4 py-2 font-medium shadow-md text-[#f0fdf4]"
          >
            <Crown className="w-4 h-4 mr-2" />
            Upgrade to Pro - $29/month
          </Button>
        )}
      </div>

      {/* Feature Access Summary */}
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className={`flex items-center ${status.hasAiAccess ? 'text-green-600' : 'text-gray-400'}`}>
          {status.hasAiAccess ? <CheckCircle className="w-3 h-3 mr-1" /> : <AlertCircle className="w-3 h-3 mr-1" />}
          AI Recommendations
        </div>
        <div className={`flex items-center ${status.hasDocumentAccess ? 'text-green-600' : 'text-gray-400'}`}>
          {status.hasDocumentAccess ? <CheckCircle className="w-3 h-3 mr-1" /> : <AlertCircle className="w-3 h-3 mr-1" />}
          Document Generation
        </div>
      </div>
    </Card>
  );
}