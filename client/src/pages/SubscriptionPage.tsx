import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, Clock, CheckCircle, AlertTriangle, Truck, FileText, BarChart, Users } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
const stripePromise = stripePublicKey ? loadStripe(stripePublicKey) : null;

interface TrialStatus {
  isTrialActive: boolean;
  trialEndsAt: string | null;
  daysRemaining: number;
  isSubscribed: boolean;
  subscriptionStatus: string;
  needsPayment: boolean;
}

function CheckoutForm({ onSuccess }: { onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + '/billing',
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Subscription Activated!",
          description: "Welcome to FreightMind Core! Your subscription is now active.",
        });
        onSuccess();
      }
    } catch (error) {
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        className="w-full" 
        disabled={!stripe || isProcessing}
      >
        {isProcessing ? 'Processing...' : 'Subscribe to FreightMind Core - $29/month'}
      </Button>
    </form>
  );
}

export default function SubscriptionPage() {
  const [showPayment, setShowPayment] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: trialStatus, isLoading } = useQuery<TrialStatus>({
    queryKey: ['/api/user/trial-status'],
    queryFn: async () => {
      const response = await fetch('/api/user/trial-status');
      if (!response.ok) {
        throw new Error('Failed to fetch trial status');
      }
      return response.json();
    },
    refetchInterval: 30000,
    retry: false,
  });

  const createSubscription = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/payments/create-subscription');
      return response;
    },
    onSuccess: (data) => {
      console.log('Subscription created successfully:', data);
      if (data.clientSecret && stripePromise) {
        setClientSecret(data.clientSecret);
        setShowPayment(true);
      } else if (!stripePromise) {
        toast({
          title: "Payment Unavailable",
          description: "Payment processing is currently not available. Please contact support.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Payment Setup Error", 
          description: "Unable to initialize payment. Please try again or contact support.",
          variant: "destructive",
        });
      }
    },
    onError: (error: any) => {
      console.error('Subscription creation failed:', error);
      toast({
        title: "Subscription Error",
        description: error.message || "Failed to create subscription",
        variant: "destructive",
      });
    },
  });

  const handleSubscribe = () => {
    createSubscription.mutate();
  };

  const handlePaymentSuccess = () => {
    setShowPayment(false);
    setClientSecret(null);
    queryClient.invalidateQueries({ queryKey: ['/api/user/trial-status'] });
    toast({
      title: "Welcome to FreightMind Core!",
      description: "Your subscription is now active. Enjoy unlimited access to all features.",
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    );
  }

  const isSubscribed = trialStatus?.isSubscribed && trialStatus?.subscriptionStatus === 'active';

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">FreightMind Subscription</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Choose your plan to unlock the full power of logistics management
          </p>
        </div>

        {/* Trial Status Card */}
        {trialStatus && (
          <Card className={`border-2 ${
            trialStatus.needsPayment 
              ? 'border-red-500 bg-red-50 dark:bg-red-950/30' 
              : isSubscribed 
              ? 'border-green-500 bg-green-50 dark:bg-green-950/30'
              : trialStatus.daysRemaining <= 3
              ? 'border-orange-500 bg-orange-50 dark:bg-orange-950/30'
              : 'border-blue-500 bg-blue-50 dark:bg-blue-950/30'
          }`}>
            <CardHeader>
              <div className="flex items-center gap-3">
                {trialStatus.needsPayment ? (
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                ) : isSubscribed ? (
                  <CheckCircle className="h-8 w-8 text-green-600" />
                ) : (
                  <Clock className="h-8 w-8 text-blue-600" />
                )}
                <div>
                  <CardTitle className={
                    trialStatus.needsPayment ? 'text-red-800 dark:text-red-200' :
                    isSubscribed ? 'text-green-800 dark:text-green-200' :
                    'text-blue-800 dark:text-blue-200'
                  }>
                    {isSubscribed ? 'Active Subscription' : 
                     trialStatus.needsPayment ? 'Trial Expired' : 
                     'Free Trial Active'}
                  </CardTitle>
                  <CardDescription className={
                    trialStatus.needsPayment ? 'text-red-700 dark:text-red-300' :
                    isSubscribed ? 'text-green-700 dark:text-green-300' :
                    'text-blue-700 dark:text-blue-300'
                  }>
                    {isSubscribed ? 'FreightMind Core Plan - All features unlocked' :
                     trialStatus.needsPayment ? 'Subscribe now to continue using FreightMind' :
                     `${trialStatus.daysRemaining} days remaining`}
                  </CardDescription>
                </div>
                {isSubscribed && (
                  <Badge variant="secondary" className="ml-auto bg-green-100 text-green-800">
                    Active
                  </Badge>
                )}
              </div>
            </CardHeader>
          </Card>
        )}

        {/* Subscription Plan Card */}
        <Card className="border-2 border-blue-500">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">
              <Truck className="h-8 w-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl">FreightMind Core</CardTitle>
            <div className="text-3xl font-bold text-blue-600">
              $29<span className="text-lg font-normal text-gray-600">/month</span>
            </div>
            <CardDescription>
              Complete logistics management platform for growing businesses
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Features List */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Unlimited shipment tracking</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>AI-powered route optimization</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Real-time GPS fleet tracking</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Advanced warehouse management</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-green-600" />
                  <span>Document generation (BOL, Invoice, etc.)</span>
                </div>
                <div className="flex items-center gap-3">
                  <BarChart className="h-5 w-5 text-green-600" />
                  <span>Comprehensive analytics dashboard</span>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-green-600" />
                  <span>Customer relationship management</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>24/7 customer support</span>
                </div>
              </div>
            </div>

            {/* Action Button */}
            {!isSubscribed && (
              <div className="pt-4">
                {!showPayment ? (
                  <Button 
                    onClick={handleSubscribe} 
                    disabled={createSubscription.isPending}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white text-lg py-6"
                  >
                    <CreditCard className="w-5 h-5 mr-2" />
                    {createSubscription.isPending ? 'Setting up...' : 'Subscribe Now'}
                  </Button>
                ) : (
                  clientSecret && stripePromise ? (
                    <Elements stripe={stripePromise} options={{ clientSecret }}>
                      <CheckoutForm onSuccess={handlePaymentSuccess} />
                    </Elements>
                  ) : (
                    <div className="text-center p-4 space-y-4">
                      <p className="text-red-600">Payment system unavailable</p>
                      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                        <p className="text-sm text-yellow-800">
                          Payment processing is currently not available. Please contact support.
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            )}

            {isSubscribed && (
              <div className="pt-4 text-center">
                <Badge variant="secondary" className="bg-green-100 text-green-800 text-lg px-6 py-2">
                  ✓ You're subscribed to FreightMind Core
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Additional Information */}
        <div className="text-center text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <p>• No setup fees • Cancel anytime • 24/7 support included</p>
          <p>• Secure payments powered by Stripe • All data encrypted</p>
        </div>
      </div>
    </div>
  );
}