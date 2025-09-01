import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { GlassCard } from '@/components/ui/glass-card';
import { GradientButton } from '@/components/ui/gradient-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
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
  Calendar,
  DollarSign,
  X,
  FileText,
  Clock
} from 'lucide-react';

// Single FreightMind Core plan at $29/month
const freightMindPlan = {
  id: 'freightmind-core',
  name: 'FreightMind Core',
  price: 29,
  description: 'Complete logistics management solution',
  features: [
    'billing.features.unlimitedShipments',
    'billing.features.aiOptimization', 
    'billing.features.documentGeneration',
    'billing.features.realtimeTracking',
    'billing.features.analytics',
    'billing.features.notifications',
    'billing.features.warehouseManagement',
    'billing.features.fleetTools',
    'billing.features.prioritySupport',
    'billing.features.mobileApp'
  ],
  popular: true,
  icon: Star,
  trialDays: 7
};

export default function BillingPage() {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();
  const paymentManager = usePaymentState();
  const { stripe: stripeAvailable, paypal: paypalAvailable, any: anyPaymentMethod } = useAvailablePaymentMethods();
  
  // Reset payment state when modal is closed
  useEffect(() => {
    if (!showPaymentModal) {
      paymentManager.resetPayment();
    }
  }, [showPaymentModal]);

  // Fetch subscription status
  const { data: subscriptionStatus, isLoading: statusLoading } = useQuery({
    queryKey: ['/api/subscription/status'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/subscription/status');
      return response.json();
    }
  });

  // Fetch subscription billing history only
  const { data: billingHistory, isLoading: historyLoading, error: billingError } = useQuery({
    queryKey: ['/api/subscription/billing'],
    queryFn: async () => {
      try {
        console.log('[BILLING] Starting fetch...');
        
        // Use fetch directly instead of apiRequest to avoid any wrapper issues
        const response = await fetch('/api/subscription/billing', {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        console.log('[BILLING] Response status:', response.status);
        console.log('[BILLING] Response ok:', response.ok);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const text = await response.text();
        console.log('[BILLING] Raw response text:', text);
        
        const data = JSON.parse(text);
        console.log('[BILLING SUCCESS] Parsed data:', data);
        console.log('[BILLING SUCCESS] Invoices:', data?.invoices);
        
        return data;
      } catch (error) {
        console.error('[BILLING ERROR] Query failed:', error);
        console.error('[BILLING ERROR] Error message:', error.message);
        console.error('[BILLING ERROR] Error stack:', error.stack);
        throw error;
      }
    },
    retry: 1,
    staleTime: 30000
  });

  const handleStartTrial = () => {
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
      const response = await apiRequest('GET', `/api/billing/download/${billId}`);
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `FreightMind-Invoice-${billId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast({
        title: t('billing.billingHistory.downloadStarted'),
        description: t('billing.billingHistory.downloadStartedDesc'),
      });
    } catch (error) {
      toast({
        title: t('billing.billingHistory.downloadFailed'),
        description: t('billing.billingHistory.downloadFailedDesc'),
        variant: "destructive"
      });
    }
  };

  const closeModal = () => {
    paymentManager.resetPayment();
    setShowPaymentModal(false);
  };

  if (statusLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const isSubscribed = subscriptionStatus?.isSubscribed;
  const isTrial = subscriptionStatus?.isTrial;
  const daysRemaining = subscriptionStatus?.daysRemaining;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-12">
        {/* Header */}
        <GlassCard className="text-center mb-8 sm:mb-12">
          <div className="flex items-center justify-center mb-4 sm:mb-6">
            <div className="p-3 sm:p-4 bg-gradient-to-r from-neon-primary to-neon-accent rounded-lg">
              <CreditCard className="w-8 sm:w-10 h-8 sm:h-10 text-white" />
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">
            {t('billing.title')}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto px-4">
            {t('billing.subtitle')}
          </p>
        </GlassCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 max-w-6xl mx-auto">
          {/* Subscription Status */}
          <GlassCard className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-r from-neon-primary to-neon-accent rounded-lg">
                <Receipt className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {t('billing.subscription.currentPlan')}
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  {isSubscribed ? t('billing.subscription.active') : isTrial ? t('billing.subscription.daysRemaining', { days: daysRemaining }) : t('billing.subscription.expired')}
                </p>
              </div>
            </div>

            {isSubscribed || isTrial ? (
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-gray-900 dark:text-white">{t('billing.planName')}</span>
                    <Badge variant={isSubscribed ? "active" : "pending"}>
                      {isSubscribed ? t('billing.subscription.active') : t('billing.subscription.trial')}
                    </Badge>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {t('billing.price', { price: 29 })}
                  </div>
                  {isTrial && (
                    <div className="mt-2 text-sm text-orange-600 dark:text-orange-400">
                      <Clock className="w-4 h-4 inline mr-1" />
                      {t('billing.subscription.daysRemaining', { days: daysRemaining })}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">{t('billing.subscription.nextBilling')}</span>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {subscriptionStatus?.nextBillingDate ? 
                        new Date(subscriptionStatus.nextBillingDate).toLocaleDateString() : 
                        'N/A'
                      }
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">{t('billing.subscription.billingCycle')}</span>
                    <div className="font-semibold text-gray-900 dark:text-white">{t('billing.subscription.monthly')}</div>
                  </div>
                </div>

                {isTrial && (
                  <GradientButton 
                    onClick={handleStartTrial}
                    className="w-full py-3"
                  >
                    {t('billing.subscription.upgradeNow')}
                  </GradientButton>
                )}
              </div>
            ) : (
              <div className="text-center space-y-4">
                <p className="text-gray-600 dark:text-gray-400">
                  {t('billing.trialDays', { days: 7 })}
                </p>
                <GradientButton 
                  onClick={handleStartTrial}
                  className="w-full py-3"
                >
                  {t('billing.subscription.startTrial')}
                </GradientButton>
              </div>
            )}
          </GlassCard>

          {/* FreightMind Core Plan */}
          <GlassCard className="relative border-2 border-neon-primary shadow-lg">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <Badge variant="active" className="px-4 py-1 font-semibold">
                {t('billing.planDescription')}
              </Badge>
            </div>

            <div className="text-center pb-6">
              <div className="flex justify-center mb-6">
                <div className="p-4 rounded-full bg-gradient-to-r from-neon-primary to-neon-accent">
                  <Star className="w-8 h-8 text-white" />
                </div>
              </div>
              
              <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
                {t('billing.planName')}
              </h3>
              
              <div className="mb-4">
                {t('billing.price', { price: freightMindPlan.price })}
              </div>
              
              <p className="text-gray-700 dark:text-gray-300 text-base">
                {t('billing.planDescription')}
              </p>
            </div>

            <div className="pt-0">
              <ul className="space-y-3 mb-8">
                {freightMindPlan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-800 dark:text-gray-200 text-sm font-medium">{t(feature)}</span>
                  </li>
                ))}
              </ul>

              <div className="text-center text-sm text-gray-600 dark:text-gray-400 mb-4">
                <Calendar className="w-4 h-4 inline mr-1" />
                {t('billing.trialDays', { days: freightMindPlan.trialDays })}
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Billing History */}
        <GlassCard className="mt-8 max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-gradient-to-r from-neon-primary to-neon-accent rounded-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {t('billing.subscriptionBilling.title', 'Subscription Billing')}
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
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
            <div className="space-y-4">
              {billingHistory.invoices.map((invoice: any) => (
                <Card key={invoice.id} className="border border-gray-200 dark:border-gray-700">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                          <Receipt className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900 dark:text-white">
                            {t('billing.billingHistory.invoiceNumber', { number: invoice.number })}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {t('billing.billingHistory.date', { date: new Date(invoice.date).toLocaleDateString() })}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="font-bold text-gray-900 dark:text-white">
                            ${invoice.amount.toFixed(2)} {invoice.currency}
                          </div>
                          <Badge variant={
                            invoice.status === 'paid' ? 'default' : 
                            invoice.status === 'open' ? 'secondary' : 
                            invoice.status === 'draft' ? 'outline' : 'destructive'
                          } className={
                            invoice.status === 'paid' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                            invoice.status === 'open' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                            invoice.status === 'draft' ? 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200' :
                            'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          }>
                            {invoice.status === 'paid' ? 'Paid' :
                             invoice.status === 'open' ? 'Pending' :
                             invoice.status === 'draft' ? 'Draft' :
                             invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                          </Badge>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadBill(invoice.id)}
                          className="flex items-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          {t('billing.billingHistory.download')}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-blue-500 mx-auto mb-4" />
              <p className="text-gray-900 dark:text-white font-medium mb-2">
                {subscriptionStatus?.subscriptionStatus === 'trial' 
                  ? 'Free Trial Active' 
                  : subscriptionStatus?.subscriptionStatus === 'pending_payment'
                  ? 'Payment Pending'
                  : t('billing.billingHistory.noInvoices')}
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
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>Start Your Subscription</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={closeModal}
                >
                  <X className="h-4 w-4" />
                </Button>
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Plan Summary */}
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                <h3 className="font-semibold text-lg">{freightMindPlan.name}</h3>
                <p className="text-gray-600 dark:text-gray-400">{freightMindPlan.description}</p>
                <div className="mt-2">
                  <span className="text-2xl font-bold">${freightMindPlan.price}</span>
                  <span className="text-gray-600 dark:text-gray-400">/month</span>
                </div>
                <div className="mt-2 text-sm text-green-600 dark:text-green-400">
                  <CheckCircle className="w-4 h-4 inline mr-1" />
                  {freightMindPlan.trialDays}-day free trial included
                </div>
              </div>

              {/* Payment Options */}
              {anyPaymentMethod ? (
                <Tabs defaultValue={stripeAvailable ? "stripe" : "paypal"} className="w-full">
                  <TabsList className={`grid w-full ${stripeAvailable && paypalAvailable ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {stripeAvailable && <TabsTrigger value="stripe">💳 Credit Card</TabsTrigger>}
                    {paypalAvailable && <TabsTrigger value="paypal">🅿️ PayPal</TabsTrigger>}
                  </TabsList>
                
                  {stripeAvailable && (
                    <TabsContent value="stripe" className="space-y-4">
                      <StripeCheckout
                        amount={freightMindPlan.price}
                        planName={freightMindPlan.name}
                        onSuccess={handlePaymentSuccess}
                      />
                    </TabsContent>
                  )}
                  
                  {paypalAvailable && (
                    <TabsContent value="paypal" className="space-y-4">
                      <PayPalButton
                        amount={freightMindPlan.price.toString()}
                        currency="USD"
                        intent="CAPTURE"
                        onSuccess={handlePaymentSuccess}
                      />
                    </TabsContent>
                  )}
                </Tabs>
              ) : (
                <div className="text-center p-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                    Payment Methods Unavailable
                  </h3>
                  <p className="text-yellow-700 dark:text-yellow-300">
                    No payment methods are currently configured. Please contact support to enable payments.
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