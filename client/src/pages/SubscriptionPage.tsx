import React, { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import StripeCheckout from '@/components/StripeCheckout';
import PayPalButton from '@/components/PayPalButton';
import { usePaymentState } from '@/hooks/usePaymentState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  CreditCard, Clock, CheckCircle, AlertTriangle, Truck, FileText, 
  BarChart, Users, Package, Globe, Zap, Shield, Phone, Star,
  Check, X
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import ErrorBoundary from '@/components/ErrorBoundary';

// PayPal global declaration
declare global { 
  interface Window { 
    paypal?: any; 
  } 
}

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

function CheckoutForm({ onSuccess, selectedPlan, billingCycle, onProcessingChange }: { 
  onSuccess: () => void; 
  selectedPlan: SubscriptionPlan | null;
  billingCycle: 'monthly' | 'yearly';
  onProcessingChange?: (isProcessing: boolean) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentElementReady, setPaymentElementReady] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements || !paymentElementReady) {
      toast({
        title: "Payment Not Ready",
        description: "Please wait for the payment form to fully load.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    onProcessingChange?.(true);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: (typeof window !== 'undefined' ? window.location.origin : '') + '/billing',
        },
        redirect: 'if_required',
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
        setIsProcessing(false);
        onProcessingChange?.(false);
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        toast({
          title: "Subscription Activated!",
          description: "Welcome to FreightMind Core! Your subscription is now active.",
        });
        setIsProcessing(false);
        onProcessingChange?.(false);
        onSuccess();
      } else {
        setIsProcessing(false);
        onProcessingChange?.(false);
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      toast({
        title: "Payment Error",
        description: error?.message || "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
      setIsProcessing(false);
      onProcessingChange?.(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement 
        onReady={() => setPaymentElementReady(true)}
        onLoadError={(e) => {
          console.error('PaymentElement load error:', e);
          toast({
            title: "Payment Form Error",
            description: "Failed to load payment form. Please refresh and try again.",
            variant: "destructive",
          });
        }}
      />
      <Button 
        type="submit" 
        className="w-full" 
        disabled={!stripe || !paymentElementReady || isProcessing}
      >
        {isProcessing ? 'Processing...' : !paymentElementReady ? 'Loading...' : selectedPlan
          ? `Subscribe to ${selectedPlan.name} — $${billingCycle === 'yearly' ? selectedPlan.price_annual : selectedPlan.price_monthly}/${billingCycle === 'yearly' ? 'year' : 'month'}`
          : 'Subscribe Now'
        }
      </Button>
    </form>
  );
}

interface SubscriptionPlan {
  id: string;
  name: string;
  subtitle: string;
  price_monthly: number;
  price_annual: number;
  features: string[];
  isEnterprise?: boolean;
  popular?: boolean;
  accent?: string;
}

const PLANS: SubscriptionPlan[] = [
  {
    id: "starter",
    name: "Starter",
    subtitle: "Perfect for independent drivers and small fleets",
    price_monthly: 49,
    price_annual: 490,
    popular: false,
    accent: "slate",
    features: [
      "Unlimited trucks & drivers",
      "Unlimited shipments",
      "Basic AI route optimization",
      "Export documents",
      "Email support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    subtitle: "Ideal for growing logistics companies",
    price_monthly: 99,
    price_annual: 990,
    popular: true,
    accent: "teal",
    features: [
      "Everything in Starter",
      "3D Elevation terrain analysis",
      "Live weather + smart rerouting",
      "Real-time traffic avoidance",
      "Fuel consumption prediction",
      "CRM up to 500 customers",
      "Priority email support",
    ],
  },
  {
    id: "business",
    name: "Business",
    subtitle: "For medium carriers and freight forwarders",
    price_monthly: 199,
    price_annual: 1990,
    popular: false,
    accent: "orange",
    features: [
      "Everything in Pro",
      "AI predictive engine",
      "Advanced analytics & benchmarking",
      "Full API access + webhooks",
      "8 languages supported",
      "Unlimited CRM customers",
      "Priority support + SLA",
      "Integration assistance",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    subtitle: "For large fleets and logistics operators",
    price_monthly: 499,
    price_annual: 4990,
    popular: false,
    accent: "gold",
    isEnterprise: true,
    features: [
      "Everything in Business",
      "White label (your domain + logo)",
      "99.9% uptime SLA (contract)",
      "Dedicated account manager",
      "WhatsApp support < 2h response",
      "Custom onboarding (2 sessions)",
      "Team training included",
      "AWS Marketplace billing available",
    ],
  },
];

export default function SubscriptionPage() {
  const [showPayment, setShowPayment] = useState(false);
  const [showPayPal, setShowPayPal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal'>('stripe');
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [sdkReady, setSdkReady] = useState(false);
  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { toast } = useToast();
  const paymentManager = usePaymentState();
  
  // Reset payment state when modal is closed (but not during processing)
  useEffect(() => {
    if (!showPayment && !showPayPal && !isPaymentProcessing) {
      paymentManager.resetPayment();
    }
  }, [showPayment, showPayPal, isPaymentProcessing]);
  const queryClient = useQueryClient();
  
  const isBrowser = typeof window !== "undefined";
  
  // Vite envs (must be defined at build time)
  const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID;
  const PAYPAL_PLAN_ID = import.meta.env.VITE_PAYPAL_PLAN_ID || "P-1234567890"; // fallback plan
  const CURRENCY = import.meta.env.VITE_PAYPAL_CURRENCY || "USD";

  const { data: trialStatus, isLoading } = useQuery<TrialStatus>({
    queryKey: ['/api/user/trial-status'],
    refetchInterval: 30000,
    retry: false,
  });

  const plans = PLANS;

  const createSubscription = useMutation({
    mutationFn: async () => {
      const endpoint = paymentMethod === 'stripe' 
        ? '/api/payments/create-subscription'
        : '/api/payments/create-paypal-subscription';
      
      // Include selected plan and billing period
      const payload = {
        planId: selectedPlan?.id,
        billingPeriod: billingCycle
      };
      
      const response = await apiRequest('POST', endpoint, payload);
      return response;
    },
    onSuccess: (response) => {
      try {
        console.log('Subscription created successfully:', response);
        
        // Response is already a JSON object from apiRequest
        const data = response;
      
        if (paymentMethod === 'stripe') {
          // Redirect to Stripe hosted checkout
          if (data && data.checkoutUrl) {
            window.location.href = data.checkoutUrl;
          } else if (data && data.clientSecret && stripePromise) {
            setClientSecret(data.clientSecret);
            setShowPayment(true);
          } else if (!stripePromise) {
            toast({
              title: "Payment Configuration Error",
              description: "Stripe is not properly configured. Please contact support.",
              variant: "destructive",
            });
          } else {
            console.error('Payment Setup Error: No checkout URL or client secret received', data);
            toast({
              title: "Payment Setup Error", 
              description: "Unable to initialize payment. Please try again or contact support.",
              variant: "destructive",
            });
          }
        } else if (paymentMethod === 'paypal') {
          setShowPayPal(true);
        }
      } catch (error) {
        console.error('Error in onSuccess callback:', error);
        toast({
          title: "Processing Error",
          description: "There was an issue processing your subscription. Please try again.",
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

  const handleSubscribe = (method: 'stripe' | 'paypal') => {
    // Don't allow new subscription if payment is processing
    if (isPaymentProcessing) {
      toast({
        title: "Payment In Progress",
        description: "Please wait for the current payment to complete.",
        variant: "destructive",
      });
      return;
    }
    
    // Reset previous states
    setShowPayment(false);
    setShowPayPal(false);
    setClientSecret(null);
    
    // Set the payment method and trigger subscription creation
    setPaymentMethod(method);
    createSubscription.mutate();
  };

  const handlePaymentSuccess = () => {
    setShowPayment(false);
    setShowPayPal(false);
    setClientSecret(null);
    queryClient.invalidateQueries({ queryKey: ['/api/user/trial-status'] });
    toast({
      title: "Welcome to FreightMind Core!",
      description: "Your subscription is now active. Enjoy unlimited access to all features.",
    });
  };

  // PayPal SDK Loading Effect
  useEffect(() => {
    if (!isBrowser) return;

    if (!PAYPAL_CLIENT_ID) {
      console.warn("PayPal not configured - VITE_PAYPAL_CLIENT_ID missing. PayPal payments will be unavailable.");
      return;
    }
    if (!PAYPAL_PLAN_ID) {
      console.error("Missing VITE_PAYPAL_PLAN_ID (build-time env).");
      return;
    }

    // If SDK already in DOM, reuse it
    const existing = document.querySelector<HTMLScriptElement>("#paypal-sdk");
    if (existing) {
      if (window.paypal) setSdkReady(true);
      else existing.addEventListener("load", () => setSdkReady(true), { once: true });
      return;
    }

    // Inject SDK (buttons + subscriptions)
    const script = document.createElement("script");
    script.id = "paypal-sdk";
    script.async = true;
    script.src =
      `https://www.paypal.com/sdk/js` +
      `?client-id=${encodeURIComponent(PAYPAL_CLIENT_ID)}` +
      `&components=buttons` +
      `&vault=true&intent=capture` +
      `&currency=${encodeURIComponent(CURRENCY)}` +
      `&disable-funding=paylater`; // keep behavior stable; remove if not needed
    script.onload = () => setSdkReady(true);
    script.onerror = (e) => console.error("Failed to load PayPal SDK", e);
    document.body.appendChild(script);

    return () => {
      if (containerRef.current) containerRef.current.innerHTML = "";
    };
  }, [isBrowser, PAYPAL_CLIENT_ID, PAYPAL_PLAN_ID, CURRENCY]);

  // PayPal Buttons Rendering Effect with retry for container availability
  const paypalButtonsRendered = useRef(false);
  
  useEffect(() => {
    if (!isBrowser || !sdkReady) return;
    if (!window.paypal) {
      console.error("PayPal SDK not available after load.");
      return;
    }
    if (!showPayPal || !selectedPlan) {
      paypalButtonsRendered.current = false;
      return;
    }

    // Prevent re-rendering if already rendered for the same plan
    if (paypalButtonsRendered.current) return;

    const renderButtons = () => {
      const container = containerRef.current;
      if (!container) {
        setTimeout(renderButtons, 100);
        return;
      }

      try {
        container.innerHTML = "";
        
        const amount = billingCycle === 'yearly'
          ? selectedPlan.price_annual
          : selectedPlan.price_monthly;

        const planInfo = { ...selectedPlan };
        const cycle = billingCycle;

        window.paypal
          .Buttons({
            style: { layout: "vertical" },
            createOrder: (_data: any, actions: any) => {
              return actions.order.create({
                purchase_units: [{
                  amount: {
                    value: amount.toString(),
                    currency_code: CURRENCY
                  },
                  description: `${planInfo.name} Plan - ${cycle === 'yearly' ? 'Yearly' : 'Monthly'}`
                }],
                intent: "CAPTURE"
              });
            },
            onApprove: async (data: any, actions: any) => {
              try {
                const details = await actions.order.capture();
                console.log("PayPal payment approved:", details);
                
                const response = await fetch('/api/payments/paypal-success', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify({
                    orderId: data.orderID,
                    payerId: data.payerID,
                    planId: planInfo.id,
                    billingPeriod: cycle,
                    amount: amount,
                    paymentDetails: details
                  })
                });
                
                if (response.ok) {
                  handlePaymentSuccess();
                  toast({
                    title: "Payment Successful!",
                    description: `Your ${planInfo.name} subscription has been activated successfully.`,
                  });
                } else {
                  const errorData = await response.json();
                  throw new Error(errorData.message || 'Failed to confirm payment');
                }
              } catch (error: any) {
                console.error("PayPal payment confirmation error:", error);
                toast({
                  title: "Payment Confirmation Error",
                  description: error.message || "Payment received but activation failed. Please contact support.",
                  variant: "destructive",
                });
              }
            },
            onError: (err: any) => {
              console.error("PayPal Buttons error:", err);
              paypalButtonsRendered.current = false;
              toast({
                title: "Payment Error",
                description: "A payment error occurred. Please try again.",
                variant: "destructive",
              });
            },
            onCancel: (_data: any) => {
              console.log("PayPal payment cancelled");
              toast({
                title: "Payment Cancelled",
                description: "Your payment was cancelled.",
                variant: "destructive",
              });
            }
          })
          .render(container)
          .then(() => {
            paypalButtonsRendered.current = true;
          });
      } catch (err) {
        console.error("Error rendering PayPal Buttons:", err);
        paypalButtonsRendered.current = false;
        toast({
          title: "PayPal Error",
          description: "Failed to initialize PayPal. Please try card payment instead.",
          variant: "destructive",
        });
      }
    };

    setTimeout(renderButtons, 50);
  }, [sdkReady, isBrowser, showPayPal, selectedPlan?.id, billingCycle]);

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
    <div className="container mx-auto p-4 sm:p-6 max-w-7xl">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold">Choose Your FreightMind Plan</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Select the perfect plan for your logistics needs
          </p>
          {/* Billing cycle toggle */}
          <div className="flex items-center justify-center gap-4 mt-4">
            <span className={billingCycle === 'monthly' ? 'font-semibold' : 'text-gray-500'}>Monthly</span>
            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
              className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <span className={billingCycle === 'yearly' ? 'font-semibold' : 'text-gray-500'}>
              Annual <Badge className="ml-2 bg-green-500 text-white">Save 2 months</Badge>
            </span>
          </div>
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
                  <Badge variant="default" className="ml-auto bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    Active
                  </Badge>
                )}
              </div>
            </CardHeader>
          </Card>
        )}

        {/* Subscription Plans Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
          {plans?.map((plan) => {
            const borderColor =
              plan.accent === 'teal' ? 'border-[#0EA5E9]' :
              plan.accent === 'orange' ? 'border-[#F97316]' :
              plan.accent === 'gold' ? 'border-[#F59E0B]' :
              'border-slate-300 dark:border-slate-600';
            const iconBg =
              plan.accent === 'teal' ? 'bg-blue-100 dark:bg-blue-900/30' :
              plan.accent === 'orange' ? 'bg-orange-100 dark:bg-orange-900/30' :
              plan.accent === 'gold' ? 'bg-yellow-100 dark:bg-yellow-900/30' :
              'bg-slate-100 dark:bg-slate-800';
            const IconComp =
              plan.name === 'Starter' ? Package :
              plan.name === 'Pro' ? Truck :
              plan.name === 'Business' ? BarChart :
              Globe;
            const iconColor =
              plan.accent === 'teal' ? 'text-blue-600' :
              plan.accent === 'orange' ? 'text-orange-600' :
              plan.accent === 'gold' ? 'text-yellow-600' :
              'text-slate-500';

            return (
              <Card
                key={plan.id}
                className={`relative flex flex-col border-2 ${plan.popular ? `${borderColor} shadow-xl` : borderColor}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-[#0EA5E9] text-white">Most Popular</Badge>
                  </div>
                )}
                {plan.isEnterprise && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-[#F59E0B] text-white">Custom Pricing Available</Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div className={`mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-3 ${iconBg}`}>
                    <IconComp className={`h-7 w-7 ${iconColor}`} />
                  </div>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription className="text-sm mt-1">{plan.subtitle}</CardDescription>
                  <div className="mt-4">
                    <div className="text-3xl font-bold">
                      ${(billingCycle === 'yearly' ? plan.price_annual : plan.price_monthly).toLocaleString()}
                      <span className="text-base font-normal text-gray-600 dark:text-gray-400">
                        /{billingCycle === 'yearly' ? 'year' : 'month'}
                      </span>
                    </div>
                    {billingCycle === 'yearly' && (
                      <p className="text-xs text-green-600 mt-1">
                        2 months free vs monthly
                      </p>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex flex-col flex-1 space-y-4">
                  {/* Features list */}
                  <div className="space-y-2 flex-1">
                    {plan.features?.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-[#0EA5E9] mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* CTA Buttons */}
                  {plan.isEnterprise ? (
                    <Button
                      className="w-full bg-gradient-to-r from-[#F59E0B] to-[#d97706] hover:from-[#d97706] hover:to-[#b45309] text-white"
                      onClick={() => window.location.href = '/contact'}
                    >
                      Contact Sales
                    </Button>
                  ) : (
                    <>
                      <div className="space-y-2">
                        <Button
                          className="w-full h-10 text-sm"
                          variant={plan.popular ? 'default' : 'outline'}
                          onClick={() => {
                            setSelectedPlan(plan);
                            handleSubscribe('stripe');
                          }}
                          disabled={isSubscribed}
                        >
                          <CreditCard className="h-4 w-4 mr-2" />
                          {isSubscribed ? 'Current Plan' : 'Pay with Card'}
                        </Button>
                        <Button
                          className="w-full h-10 text-sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedPlan(plan);
                            handleSubscribe('paypal');
                          }}
                          disabled={isSubscribed}
                        >
                          <span className="font-bold text-blue-600">Pay</span>
                          <span className="font-bold text-blue-400">Pal</span>
                        </Button>
                      </div>

                      {selectedPlan?.id === plan.id && showPayment && clientSecret && stripePromise && (
                        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border">
                          <h4 className="font-semibold mb-3">Complete Your Payment</h4>
                          <Elements
                            stripe={stripePromise}
                            options={{ clientSecret }}
                            key={clientSecret}
                          >
                            <CheckoutForm
                              onSuccess={handlePaymentSuccess}
                              selectedPlan={selectedPlan}
                              billingCycle={billingCycle}
                              onProcessingChange={setIsPaymentProcessing}
                            />
                          </Elements>
                        </div>
                      )}

                      {selectedPlan?.id === plan.id && showPayPal && (
                        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border">
                          <h4 className="font-semibold mb-3">Complete Your Payment</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                            Pay with PayPal or your credit/debit card
                          </p>
                          <ErrorBoundary fallback={
                            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 rounded">
                              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                                PayPal is temporarily unavailable. Please use the card payment option above.
                              </p>
                            </div>
                          }>
                            {!PAYPAL_CLIENT_ID ? (
                              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-300 rounded">
                                <p className="text-sm text-red-800 dark:text-red-200">
                                  PayPal configuration missing. Please contact support.
                                </p>
                              </div>
                            ) : !sdkReady ? (
                              <div className="p-4 text-center">
                                <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2" />
                                <p className="text-sm text-gray-600 dark:text-gray-400">Loading PayPal...</p>
                              </div>
                            ) : (
                              <div id="paypal-container" ref={containerRef} />
                            )}
                          </ErrorBoundary>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Features comparison */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Compare All Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto -mx-3 sm:-mx-4 lg:-mx-6">
              <table className="w-full min-w-[600px] text-xs sm:text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-3 sm:px-4">Feature</th>
                    <th className="text-center py-2 px-2 sm:px-3">Starter</th>
                    <th className="text-center py-2 px-2 sm:px-3">Pro</th>
                    <th className="text-center py-2 px-2 sm:px-3">Business</th>
                    <th className="text-center py-2 px-2 sm:px-3">Enterprise</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: "Unlimited trucks & drivers", s: true, p: true, b: true, e: true },
                    { label: "Unlimited shipments", s: true, p: true, b: true, e: true },
                    { label: "AI route optimization", s: "Basic", p: "Advanced", b: "Full", e: "Full" },
                    { label: "3D Elevation analysis", s: false, p: true, b: true, e: true },
                    { label: "Live weather & traffic", s: false, p: true, b: true, e: true },
                    { label: "CRM", s: false, p: "500 customers", b: "Unlimited", e: "Unlimited" },
                    { label: "AI predictive engine", s: false, p: false, b: true, e: true },
                    { label: "Advanced analytics", s: false, p: false, b: true, e: true },
                    { label: "API access + webhooks", s: false, p: false, b: true, e: true },
                    { label: "Multilingual (8 languages)", s: false, p: false, b: true, e: true },
                    { label: "White label", s: false, p: false, b: false, e: true },
                    { label: "99.9% uptime SLA", s: false, p: false, b: false, e: true },
                    { label: "Dedicated account manager", s: false, p: false, b: false, e: true },
                    { label: "Support", s: "Email", p: "Priority Email", b: "Priority + SLA", e: "WhatsApp < 2h" },
                  ].map((row, i) => {
                    const cell = (val: boolean | string) => {
                      if (val === true) return <Check className="h-4 w-4 text-[#0EA5E9] mx-auto" />;
                      if (val === false) return <X className="h-4 w-4 text-gray-300 dark:text-gray-600 mx-auto" />;
                      return <span className="text-[#0EA5E9] font-medium">{val}</span>;
                    };
                    return (
                      <tr key={row.label} className={`border-b ${i % 2 === 0 ? '' : 'bg-gray-50 dark:bg-gray-900/30'}`}>
                        <td className="py-2.5 px-3 sm:px-4 text-gray-700 dark:text-gray-300">{row.label}</td>
                        <td className="py-2.5 px-2 sm:px-3 text-center">{cell(row.s)}</td>
                        <td className="py-2.5 px-2 sm:px-3 text-center">{cell(row.p)}</td>
                        <td className="py-2.5 px-2 sm:px-3 text-center">{cell(row.b)}</td>
                        <td className="py-2.5 px-2 sm:px-3 text-center">{cell(row.e)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>


        {/* Additional Information */}
        <div className="text-center text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <p>• No setup fees • Cancel anytime • Secure payments</p>
          <p>• All plans include email support • SSL encrypted</p>
        </div>
      </div>
    </div>
  );
}