import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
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
    'Unlimited shipments tracking',
    'AI-powered route optimization', 
    'Document generation & management',
    'Real-time GPS tracking',
    'Advanced analytics dashboard',
    'Email & SMS notifications',
    'Multi-warehouse management',
    'Fleet management tools',
    'Priority customer support',
    'Mobile driver app access'
  ],
  popular: true,
  icon: Star,
  trialDays: 7
};

export default function BillingPage() {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const { toast } = useToast();

  // Fetch subscription status
  const { data: subscriptionStatus, isLoading: statusLoading } = useQuery({
    queryKey: ['/api/subscription/status'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/subscription/status');
      return response.json();
    }
  });

  // Fetch billing history
  const { data: billingHistory, isLoading: historyLoading } = useQuery({
    queryKey: ['/api/billing/history'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/billing/history');
      return response.json();
    }
  });

  const handleStartTrial = () => {
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = () => {
    toast({
      title: "Payment Successful",
      description: "Welcome to FreightMind Core! Your subscription is now active.",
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
        title: "Download Started",
        description: "Your invoice is being downloaded.",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Unable to download the invoice. Please try again.",
        variant: "destructive"
      });
    }
  };

  const closeModal = () => {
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
      <div className="container mx-auto px-6 py-12">
        {/* Header */}
        <GlassCard className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="p-4 bg-gradient-to-r from-neon-primary to-neon-accent rounded-lg">
              <CreditCard className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Billing & Subscription
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Manage your FreightMind subscription and download your invoices
          </p>
        </GlassCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Subscription Status */}
          <GlassCard className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-r from-neon-primary to-neon-accent rounded-lg">
                <Receipt className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Current Subscription
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  {isSubscribed ? 'Active' : isTrial ? `Trial (${daysRemaining} days left)` : 'No active subscription'}
                </p>
              </div>
            </div>

            {isSubscribed || isTrial ? (
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold text-gray-900 dark:text-white">FreightMind Core</span>
                    <Badge variant={isSubscribed ? "active" : "pending"}>
                      {isSubscribed ? 'Active' : 'Trial'}
                    </Badge>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    $29.00 <span className="text-sm font-normal text-gray-600 dark:text-gray-400">/month</span>
                  </div>
                  {isTrial && (
                    <div className="mt-2 text-sm text-orange-600 dark:text-orange-400">
                      <Clock className="w-4 h-4 inline mr-1" />
                      Trial expires in {daysRemaining} days
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Next billing date:</span>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {subscriptionStatus?.nextBillingDate ? 
                        new Date(subscriptionStatus.nextBillingDate).toLocaleDateString() : 
                        'N/A'
                      }
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Billing cycle:</span>
                    <div className="font-semibold text-gray-900 dark:text-white">Monthly</div>
                  </div>
                </div>

                {isTrial && (
                  <GradientButton 
                    onClick={handleStartTrial}
                    className="w-full py-3"
                  >
                    Upgrade to Full Subscription
                  </GradientButton>
                )}
              </div>
            ) : (
              <div className="text-center space-y-4">
                <p className="text-gray-600 dark:text-gray-400">
                  Start your FreightMind journey today with a 7-day free trial
                </p>
                <GradientButton 
                  onClick={handleStartTrial}
                  className="w-full py-3"
                >
                  Start Free Trial
                </GradientButton>
              </div>
            )}
          </GlassCard>

          {/* FreightMind Core Plan */}
          <GlassCard className="relative border-2 border-neon-primary shadow-lg">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <Badge variant="active" className="px-4 py-1 font-semibold">
                Complete Solution
              </Badge>
            </div>

            <div className="text-center pb-6">
              <div className="flex justify-center mb-6">
                <div className="p-4 rounded-full bg-gradient-to-r from-neon-primary to-neon-accent">
                  <Star className="w-8 h-8 text-white" />
                </div>
              </div>
              
              <h3 className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
                {freightMindPlan.name}
              </h3>
              
              <div className="mb-4">
                <span className="text-5xl font-bold text-gray-900 dark:text-white">${freightMindPlan.price}</span>
                <span className="text-lg text-gray-600 dark:text-gray-400 ml-1">/month</span>
              </div>
              
              <p className="text-gray-700 dark:text-gray-300 text-base">
                {freightMindPlan.description}
              </p>
            </div>

            <div className="pt-0">
              <ul className="space-y-3 mb-8">
                {freightMindPlan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-800 dark:text-gray-200 text-sm font-medium">{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="text-center text-sm text-gray-600 dark:text-gray-400 mb-4">
                <Calendar className="w-4 h-4 inline mr-1" />
                {freightMindPlan.trialDays}-day free trial included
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
                Billing History
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Download your invoices and view payment history
              </p>
            </div>
          </div>

          {historyLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              <p className="text-gray-600 dark:text-gray-400 mt-2">Loading billing history...</p>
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
                            Invoice #{invoice.number}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {new Date(invoice.date).toLocaleDateString()} • FreightMind Core
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="font-bold text-gray-900 dark:text-white">
                            ${invoice.amount.toFixed(2)}
                          </div>
                          <Badge variant={invoice.status === 'paid' ? 'active' : 'pending'}>
                            {invoice.status}
                          </Badge>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadBill(invoice.id)}
                          className="flex items-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">No billing history available</p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Your invoices will appear here once billing begins
              </p>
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
              <Tabs defaultValue="stripe" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="stripe">💳 Credit Card</TabsTrigger>
                  <TabsTrigger value="paypal">🅿️ PayPal</TabsTrigger>
                </TabsList>
                
                <TabsContent value="stripe" className="space-y-4">
                  <StripeCheckout
                    amount={freightMindPlan.price}
                    planName={freightMindPlan.name}
                    onSuccess={handlePaymentSuccess}
                  />
                </TabsContent>
                
                <TabsContent value="paypal" className="space-y-4">
                  <PayPalButton
                    amount={freightMindPlan.price.toString()}
                    currency="USD"
                    intent="CAPTURE"
                    onSuccess={handlePaymentSuccess}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}