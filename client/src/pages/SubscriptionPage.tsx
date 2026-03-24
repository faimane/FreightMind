import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  CheckCircle, Clock, AlertTriangle, CreditCard, Zap, Shield, Star
} from 'lucide-react';

interface TrialStatus {
  isTrialActive: boolean;
  trialEndsAt: string | null;
  daysRemaining: number;
  isSubscribed: boolean;
  subscriptionStatus: string;
  needsPayment: boolean;
}

export default function SubscriptionPage() {
  const [, setLocation] = useLocation();

  const { data: trialStatus, isLoading } = useQuery<TrialStatus>({
    queryKey: ['/api/user/trial-status'],
    refetchInterval: 30000,
    retry: false,
  });

  const { data: user } = useQuery<{
    id: number;
    subscriptionPlan?: string;
    isSubscribed?: boolean;
    isTrial?: boolean;
  } | null>({
    queryKey: ['/api/user'],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
          <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      </div>
    );
  }

  const isSubscribed = trialStatus?.isSubscribed && trialStatus?.subscriptionStatus === 'active';
  const needsPayment = trialStatus?.needsPayment;
  const currentPlan = user?.subscriptionPlan
    ? user.subscriptionPlan.charAt(0).toUpperCase() + user.subscriptionPlan.slice(1)
    : 'Starter';

  const statusColor = needsPayment
    ? 'border-red-500 bg-red-50 dark:bg-red-950/30'
    : isSubscribed
    ? 'border-green-500 bg-green-50 dark:bg-green-950/30'
    : trialStatus && trialStatus.daysRemaining <= 3
    ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/30'
    : 'border-blue-500 bg-blue-50 dark:bg-blue-950/30';

  const StatusIcon = needsPayment
    ? AlertTriangle
    : isSubscribed
    ? CheckCircle
    : Clock;

  const iconColor = needsPayment
    ? 'text-red-600'
    : isSubscribed
    ? 'text-green-600'
    : trialStatus && trialStatus.daysRemaining <= 3
    ? 'text-orange-600'
    : 'text-blue-600';

  return (
    <div className="container mx-auto p-4 sm:p-6 max-w-3xl">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">My Subscription</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your FreightMind plan and billing
          </p>
        </div>

        {/* Status Card */}
        {trialStatus && (
          <Card className={`border-2 ${statusColor}`}>
            <CardHeader>
              <div className="flex items-start gap-4">
                <StatusIcon className={`h-8 w-8 flex-shrink-0 mt-0.5 ${iconColor}`} />
                <div className="flex-1 min-w-0">
                  <CardTitle className={
                    needsPayment ? 'text-red-800 dark:text-red-200' :
                    isSubscribed ? 'text-green-800 dark:text-green-200' :
                    'text-blue-800 dark:text-blue-200'
                  }>
                    {isSubscribed
                      ? `Active — ${currentPlan} Plan`
                      : needsPayment
                      ? 'Trial Expired'
                      : 'Free Trial Active'}
                  </CardTitle>
                  <CardDescription className={
                    needsPayment ? 'text-red-700 dark:text-red-300' :
                    isSubscribed ? 'text-green-700 dark:text-green-300' :
                    'text-blue-700 dark:text-blue-300'
                  }>
                    {isSubscribed
                      ? 'All features are unlocked. Thank you for subscribing!'
                      : needsPayment
                      ? 'Your trial has ended. Subscribe now to continue using FreightMind.'
                      : `${trialStatus.daysRemaining} day${trialStatus.daysRemaining !== 1 ? 's' : ''} remaining in your free trial`}
                  </CardDescription>
                </div>
                {isSubscribed && (
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 flex-shrink-0">
                    Active
                  </Badge>
                )}
              </div>
            </CardHeader>
            {trialStatus.trialEndsAt && !isSubscribed && (
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Trial {needsPayment ? 'ended' : 'ends'}:{' '}
                  <span className="font-medium">
                    {new Date(trialStatus.trialEndsAt).toLocaleDateString(undefined, {
                      year: 'numeric', month: 'long', day: 'numeric'
                    })}
                  </span>
                </p>
              </CardContent>
            )}
          </Card>
        )}

        {/* Plan Action Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#0EA5E9]" />
              {isSubscribed ? 'Change Plan' : 'Choose a Plan'}
            </CardTitle>
            <CardDescription>
              {isSubscribed
                ? 'View all available plans and upgrade or switch your subscription on the pricing page.'
                : 'Pick a plan that fits your fleet. All plans include a 30-day free trial.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => setLocation('/pricing')}
              className="bg-gradient-to-r from-[#0EA5E9] to-[#0284c7] hover:from-[#0284c7] hover:to-[#0369a1] text-white"
            >
              <Star className="h-4 w-4 mr-2" />
              {isSubscribed ? 'View All Plans' : 'Subscribe Now'}
            </Button>
          </CardContent>
        </Card>

        {/* Feature highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: Zap, label: 'Instant activation', desc: 'Your plan activates immediately after payment.' },
            { icon: Shield, label: 'Cancel anytime', desc: 'No long-term contracts. Cancel whenever you need.' },
            { icon: Star, label: '30-day free trial', desc: 'Try every feature free — no credit card required.' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700">
              <Icon className="h-5 w-5 text-[#0EA5E9] flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">{label}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-gray-500 dark:text-gray-400">
          Payments are processed securely via Stripe and PayPal · No setup fees · SSL encrypted
        </p>
      </div>
    </div>
  );
}
