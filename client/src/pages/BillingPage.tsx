import React, { useState, useEffect } from 'react';
import { downloadFile } from '@/lib/mobileDownload';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import StripeCheckout from '@/components/StripeCheckout';
import PayPalButton from '@/components/PayPalButton';
import { usePaymentState } from '@/hooks/usePaymentState';
import { useAvailablePaymentMethods } from '@/hooks/usePaymentMethods';
import { apiRequest } from '@/lib/queryClient';
import {
  CreditCard,
  CheckCircle,
  Star,
  Download,
  Receipt,
  X,
  FileText,
  Clock,
  Zap,
  Building2,
  Crown,
  Sparkles,
  CalendarCheck,
} from 'lucide-react';

// ─── Correct plan pricing ─────────────────────────────────────────────────────
const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: 49,
    annualPrice: 490,
    description: 'For independent drivers & small fleets',
    icon: Zap,
    accent: '#64748b',
    popular: false,
    features: [
      'Fleet management & real-time tracking',
      'Basic route optimization',
      'BOL / POD document generation',
      'PWA driver mobile app',
      'Up to 3 depots',
      'Up to 10 users',
      'Unlimited trucks & shipments',
      '30-day free trial',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 99,
    annualPrice: 990,
    description: 'For growing logistics teams',
    icon: Star,
    accent: '#00C9B1',
    popular: true,
    features: [
      'Everything in Starter',
      '3D Elevation routing',
      'Weather intelligence & rerouting',
      'AI fuel consumption predictions',
      'CRM (up to 500 customers)',
      'Up to 10 depots',
      'Up to 25 users',
      'Priority email support',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: 199,
    annualPrice: 1990,
    description: 'For established freight operations',
    icon: Building2,
    accent: '#FF6B35',
    popular: false,
    features: [
      'Everything in Pro',
      'Advanced AI analytics',
      'White-label driver app',
      'Full API access + webhooks',
      'Unlimited CRM customers',
      'Unlimited depots & users',
      'SLA guarantee',
      '8 languages supported',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 499,
    annualPrice: 4990,
    description: 'For large-scale logistics providers',
    icon: Crown,
    accent: '#F59E0B',
    popular: false,
    features: [
      'Everything in Business',
      'White-label platform',
      'Dedicated account manager',
      'WhatsApp priority support',
      'AWS Marketplace billing',
      'Custom integrations',
      'Training & onboarding',
      '99.9% SLA guarantee',
    ],
  },
];

export default function BillingPage() {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(PLANS[1]);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const { toast } = useToast();
  const { t } = useTranslation();
  const paymentManager = usePaymentState();
  const { stripe: stripeAvailable, paypal: paypalAvailable, any: anyPaymentMethod } = useAvailablePaymentMethods();

  // Get the current user to check acquisition source
  const { data: currentUser } = useQuery<any>({ queryKey: ['/api/user'] });
  const isAffiliate = currentUser?.acquisitionSource === 'affiliate';

  // Default affiliate users to annual billing (2 months free)
  useEffect(() => {
    if (isAffiliate) setBillingCycle('annual');
  }, [isAffiliate]);

  useEffect(() => {
    if (!showPaymentModal) {
      paymentManager.resetPayment();
    }
  }, [showPaymentModal]);

  const { data: subscriptionStatus, isLoading: statusLoading } = useQuery({
    queryKey: ['/api/subscription/status'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/subscription/status');
      return response.json();
    },
  });

  const { data: billingHistory, isLoading: historyLoading } = useQuery({
    queryKey: ['/api/subscription/billing'],
    queryFn: async () => {
      const response = await fetch('/api/subscription/billing', {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    },
    retry: 1,
    staleTime: 30000,
  });

  const handleSelectPlan = (plan: typeof PLANS[0]) => {
    setSelectedPlan(plan);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = () => {
    toast({
      title: t('billing.payment.paymentSuccessful'),
      description: t('billing.payment.paymentSuccessDesc'),
    });
    setShowPaymentModal(false);
  };

  const handleDownloadBill = async (billId: string) => {
    try {
      const response = await fetch(`/api/billing/download/${billId}`, {
        credentials: 'include',
        headers: { 'Accept': 'application/pdf' },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      await downloadFile(blob, `FreightMind-Invoice-${billId}.pdf`);
      toast({ title: t('billing.billingHistory.downloadStarted'), description: t('billing.billingHistory.downloadStartedDesc') });
    } catch (error) {
      toast({ title: t('billing.billingHistory.downloadFailed'), description: t('billing.billingHistory.downloadFailedDesc'), variant: 'destructive' });
    }
  };

  const closeModal = () => {
    paymentManager.resetPayment();
    setShowPaymentModal(false);
  };

  if (statusLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--theme-bg)' }}>
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const isSubscribed = subscriptionStatus?.isSubscribed;
  const isTrial = subscriptionStatus?.isTrial;
  const daysRemaining = subscriptionStatus?.daysRemaining;
  const currentPlanId = subscriptionStatus?.subscriptionPlan || 'starter';

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--theme-bg)" }}>
      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-10 max-w-7xl">

        {/* Affiliate welcome banner */}
        {isAffiliate && !isSubscribed && (
          <div className="mb-8 rounded-2xl bg-gradient-to-r from-[#0B1629] to-[#1a2d50] p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 border border-[#00C9B1]/30 shadow-lg">
            <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-[#00C9B1]/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#00C9B1]" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-white text-base">Partner Referral</p>
              <p className="text-sm text-gray-300 mt-0.5">
                Welcome! Your partner has arranged direct access — choose a plan to get started.
                The annual plan gives you 2 months free.
              </p>
            </div>
            <div className="flex-shrink-0">
              <span className="inline-flex items-center gap-1.5 bg-[#00C9B1]/20 text-[#00C9B1] text-xs font-bold px-3 py-1.5 rounded-full border border-[#00C9B1]/40">
                <CalendarCheck className="w-3.5 h-3.5" />
                Annual — 2 months free
              </span>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#00C9B1]/10 mb-4">
            <CreditCard className="w-6 h-6 text-[#00C9B1]" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {isAffiliate ? 'Choose Your Plan' : t('billing.title', 'Billing & Plans')}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base max-w-xl mx-auto">
            {isAffiliate
              ? 'All plans include unlimited trucks, unlimited shipments, and access to every feature.'
              : 'All plans include unlimited trucks, unlimited shipments, and a 30-day free trial. No credit card required.'}
          </p>
        </div>

        {/* Billing cycle toggle */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors ${
              billingCycle === 'monthly'
                ? 'bg-[#0B1629] text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('annual')}
            className={`relative px-5 py-2 rounded-full text-sm font-semibold transition-colors ${
              billingCycle === 'annual'
                ? 'bg-[#00C9B1] text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Annual
            <span className={`absolute -top-2 -right-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
              billingCycle === 'annual' ? 'bg-white text-[#00C9B1]' : 'bg-[#00C9B1] text-white'
            }`}>
              −17%
            </span>
          </button>
        </div>

        {/* Current Subscription Status — only shown if subscribed or on a real trial (never for affiliate-required-payment) */}
        {(isSubscribed || (isTrial && !isAffiliate)) && (
          <Card className="mb-8 border-[#00C9B1]/30 bg-[#00C9B1]/5 dark:bg-[#00C9B1]/10">
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-[#00C9B1] flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white capitalize">
                      {currentPlanId} Plan
                      {' '}
                      <Badge variant={isSubscribed ? 'active' : 'pending'} className="ml-2 text-xs">
                        {isSubscribed ? 'Active' : 'Trial'}
                      </Badge>
                    </p>
                    {isTrial && !isAffiliate && (
                      <p className="text-sm text-orange-600 dark:text-orange-400">
                        <Clock className="w-3.5 h-3.5 inline mr-1" />
                        {daysRemaining} days remaining in trial
                      </p>
                    )}
                    {subscriptionStatus?.nextBillingDate && isSubscribed && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Next billing: {new Date(subscriptionStatus.nextBillingDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
                {isTrial && !isAffiliate && (
                  <Button
                    size="sm"
                    className="bg-[#00C9B1] hover:bg-[#00b09b] text-white w-full sm:w-auto"
                    onClick={() => handleSelectPlan(PLANS.find(p => p.id === currentPlanId) || PLANS[1])}
                  >
                    Upgrade Now
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 4-Plan Pricing Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 mb-10">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const isCurrent = currentPlanId === plan.id;
            const displayPrice = billingCycle === 'annual' ? Math.round(plan.annualPrice / 12) : plan.price;
            const displayAnnual = billingCycle === 'annual';
            // Filter out "30-day free trial" feature for affiliate users
            const planFeatures = isAffiliate
              ? plan.features.filter(f => !f.toLowerCase().includes('free trial'))
              : plan.features;
            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl p-5 border-2 flex flex-col transition-shadow hover:shadow-lg ${
                  plan.popular
                    ? 'border-[#00C9B1] shadow-[0_0_24px_rgba(0,201,177,0.15)]'
                    : isCurrent
                    ? 'border-blue-400'
                    : 'border-gray-200 dark:border-gray-700'
                } bg-white dark:bg-gray-800`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-[#00C9B1] text-white text-xs font-bold px-3 py-1 rounded-full">
                      Most Popular
                    </span>
                  </div>
                )}
                {isCurrent && !plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                      Current Plan
                    </span>
                  </div>
                )}

                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${plan.accent}20` }}>
                      <Icon className="w-4 h-4" style={{ color: plan.accent }} />
                    </div>
                    <p className="text-xs font-bold uppercase tracking-wider" style={{ color: plan.accent }}>
                      {plan.name}
                    </p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">${displayPrice}</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">/mo</span>
                  </div>
                  {displayAnnual ? (
                    <p className="text-xs text-[#00C9B1] font-semibold mt-0.5">
                      ${plan.annualPrice}/yr · 2 months free
                    </p>
                  ) : (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      ${plan.annualPrice}/yr · Save 17%
                    </p>
                  )}
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">{plan.description}</p>
                </div>

                <ul className="space-y-2 mb-5 flex-1">
                  {planFeatures.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: plan.accent }} />
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSelectPlan(plan)}
                  className={`w-full min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
                    isCurrent
                      ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-default'
                      : plan.popular
                      ? 'bg-[#00C9B1] hover:bg-[#00b09b] text-white'
                      : 'border-2 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                  style={!isCurrent && !plan.popular ? { borderColor: plan.accent, color: plan.accent } : {}}
                  disabled={isCurrent}
                >
                  {isCurrent ? 'Current Plan' : isAffiliate ? 'Choose Plan' : 'Select Plan'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Billing History */}
        <GlassCard className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-gradient-to-r from-neon-primary to-neon-accent rounded-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                {t('billing.subscriptionBilling.title', 'Subscription Billing')}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('billing.subscriptionBilling.subtitle', 'View and download your FreightMind subscription invoices')}
              </p>
            </div>
          </div>

          {historyLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              <p className="text-gray-600 dark:text-gray-400 mt-2">{t('billing.billingHistory.loading')}</p>
            </div>
          ) : billingHistory?.invoices?.length > 0 ? (
            <div className="space-y-3">
              {billingHistory.invoices.map((invoice: any) => (
                <Card key={invoice.id} className="border border-gray-200 dark:border-gray-700">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg flex-shrink-0">
                          <Receipt className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                            {t('billing.billingHistory.invoiceNumber', { number: invoice.number })}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {t('billing.billingHistory.date', { date: new Date(invoice.date).toLocaleDateString() })}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3">
                        <div className="text-right">
                          <div className="font-bold text-sm text-gray-900 dark:text-white">
                            ${invoice.amount.toFixed(2)} {invoice.currency}
                          </div>
                          <Badge
                            variant={invoice.status === 'paid' ? 'default' : invoice.status === 'open' ? 'secondary' : 'outline'}
                            className={`text-xs ${
                              invoice.status === 'paid' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                              invoice.status === 'open' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                              'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                            }`}
                          >
                            {invoice.status === 'paid' ? 'Paid' : invoice.status === 'open' ? 'Pending' : invoice.status}
                          </Badge>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadBill(invoice.id)}
                          className="flex items-center gap-2 min-h-[40px]"
                        >
                          <Download className="w-4 h-4" />
                          <span className="hidden xs:inline">{t('billing.billingHistory.download')}</span>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <Clock className="w-10 h-10 text-[#00C9B1] mx-auto mb-3" />
              <p className="text-gray-900 dark:text-white font-medium mb-1">
                {subscriptionStatus?.subscriptionStatus === 'trial' ? 'Free Trial Active' :
                 subscriptionStatus?.subscriptionStatus === 'pending_payment' ? 'Payment Pending' :
                 t('billing.billingHistory.noInvoices')}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {billingHistory?.message || t('billing.billingHistory.noInvoicesDesc')}
              </p>
              {subscriptionStatus?.subscriptionStatus === 'trial' && subscriptionStatus?.trialEndsAt && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 max-w-sm mx-auto">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Your trial ends on {format(new Date(subscriptionStatus.trialEndsAt), 'MMM dd, yyyy')}
                  </p>
                </div>
              )}
            </div>
          )}
        </GlassCard>

        {/* Payment Modal */}
        <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
          <DialogContent className="w-[calc(100%-2rem)] sm:max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between pr-6">
                <span>Subscribe to {selectedPlan.name}</span>
              </DialogTitle>
              <DialogDescription className="sr-only">
                Complete your subscription payment for the selected plan.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5">
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-bold text-gray-900 dark:text-white">{selectedPlan.name} Plan</p>
                  {selectedPlan.popular && <Badge className="bg-[#00C9B1] text-white text-xs">Popular</Badge>}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{selectedPlan.description}</p>
                {billingCycle === 'annual' ? (
                  <>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">${selectedPlan.annualPrice}</span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">/year</span>
                    </div>
                    <p className="text-xs text-[#00C9B1] font-semibold mt-1">
                      <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                      2 months free vs monthly billing
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">${selectedPlan.price}</span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">/month</span>
                    </div>
                    {!isAffiliate && (
                      <p className="text-xs text-[#00C9B1] mt-1">
                        <CheckCircle className="w-3.5 h-3.5 inline mr-1" />
                        30-day free trial included
                      </p>
                    )}
                  </>
                )}
              </div>

              {anyPaymentMethod ? (
                <Tabs defaultValue={stripeAvailable ? 'stripe' : 'paypal'} className="w-full">
                  <TabsList className={`grid w-full ${stripeAvailable && paypalAvailable ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {stripeAvailable && <TabsTrigger value="stripe">💳 Credit Card</TabsTrigger>}
                    {paypalAvailable && <TabsTrigger value="paypal">🅿️ PayPal</TabsTrigger>}
                  </TabsList>
                  {stripeAvailable && (
                    <TabsContent value="stripe" className="space-y-4">
                      <StripeCheckout
                        amount={selectedPlan.price}
                        planName={selectedPlan.name}
                        onSuccess={handlePaymentSuccess}
                      />
                    </TabsContent>
                  )}
                  {paypalAvailable && (
                    <TabsContent value="paypal" className="space-y-4">
                      <PayPalButton
                        amount={selectedPlan.price.toString()}
                        currency="USD"
                        intent="CAPTURE"
                        onSuccess={handlePaymentSuccess}
                      />
                    </TabsContent>
                  )}
                </Tabs>
              ) : (
                <div className="text-center p-5 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
                  <p className="font-semibold text-yellow-800 dark:text-yellow-200 mb-1">Payment Methods Unavailable</p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    No payment methods are currently configured. Please contact support.
                  </p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
