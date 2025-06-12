import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { 
  CreditCard, 
  Package, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Zap,
  Users,
  Warehouse,
  Brain,
  Star,
  Crown,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Truck,
  BarChart3,
  Settings
} from 'lucide-react';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface SubscriptionPlan {
  id: number;
  name: string;
  description: string;
  monthlyPrice: number;
  maxShipmentsPerMonth: number;
  includesAiRecommendations: boolean;
  maxDrivers: number;
  maxWarehouses: number;
  isActive: boolean;
}

interface SubscriptionUsage {
  plan: SubscriptionPlan;
  shipmentsIncluded: number;
  shipmentsUsed: number;
  extraShipmentsPurchased: number;
  extraShipmentsUsed: number;
  totalAvailable: number;
  totalUsed: number;
  remaining: number;
  usagePercentage: number;
  warningNotificationSent: boolean;
}

const PlanCard = ({ plan, isCurrentPlan, onSubscribe }: {
  plan: SubscriptionPlan;
  isCurrentPlan: boolean;
  onSubscribe: (planName: string) => void;
}) => {
  const isPlusplan = plan.name.toLowerCase() === 'plus';
  const isBasicPlan = plan.name.toLowerCase() === 'basic';

  const features = [
    {
      icon: Package,
      text: `${plan.maxShipmentsPerMonth} shipments per month`,
      highlight: true
    },
    {
      icon: Users,
      text: `Up to ${plan.maxDrivers} drivers`,
      highlight: false
    },
    {
      icon: Warehouse,
      text: `${plan.maxWarehouses} warehouse${plan.maxWarehouses > 1 ? 's' : ''}`,
      highlight: false
    },
    {
      icon: Brain,
      text: plan.includesAiRecommendations ? 'AI-powered recommendations' : 'Basic recommendations',
      highlight: plan.includesAiRecommendations
    },
    {
      icon: Truck,
      text: 'Real-time tracking & monitoring',
      highlight: false
    },
    {
      icon: BarChart3,
      text: 'Advanced analytics dashboard',
      highlight: isPlusplan
    },
    {
      icon: Settings,
      text: 'API integrations',
      highlight: isPlusplan
    },
    {
      icon: ShieldCheck,
      text: '24/7 Premium support',
      highlight: isPlusplan
    }
  ];

  return (
    <Card className={`relative transition-all duration-300 hover:shadow-xl ${
      isCurrentPlan 
        ? 'ring-2 ring-blue-500 shadow-lg' 
        : isPlusplan 
          ? 'ring-2 ring-gradient-to-r from-purple-500 to-pink-500 shadow-lg transform hover:scale-105' 
          : 'hover:shadow-md hover:scale-102'
    } ${isPlusplan ? 'bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20' : ''}`}>
      
      {/* Premium Badge */}
      {isPlusplan && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-1 text-sm font-semibold shadow-lg">
            <Crown className="w-4 h-4 mr-1" />
            Most Popular
          </Badge>
        </div>
      )}

      <CardHeader className="pb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            {isPlusplan ? (
              <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
            ) : (
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Package className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            )}
            <CardTitle className={`text-2xl font-bold capitalize ${
              isPlusplan ? 'bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent' : ''
            }`}>
              {plan.name} Plan
            </CardTitle>
          </div>
          
          {isCurrentPlan && (
            <Badge variant="default" className="bg-green-500 text-white">
              <CheckCircle className="w-3 h-3 mr-1" />
              Active
            </Badge>
          )}
        </div>

        <div className="flex items-baseline mb-3">
          <span className={`text-4xl font-bold ${
            isPlusplan ? 'bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent' : ''
          }`}>
            ${plan.monthlyPrice}
          </span>
          <span className="text-gray-500 dark:text-gray-400 ml-2 text-lg">/month</span>
          {isPlusplan && (
            <div className="ml-auto">
              <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                <Star className="w-3 h-3 mr-1" />
                Best Value
              </Badge>
            </div>
          )}
        </div>

        <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed">
          {plan.description}
        </p>
      </CardHeader>

      <CardContent className="pt-0">
        <ul className="space-y-4 mb-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            const isIncluded = isPlusplan || !['Advanced analytics dashboard', 'API integrations', '24/7 Premium support'].includes(feature.text);
            
            return (
              <li key={index} className={`flex items-center text-sm transition-all duration-200 ${
                isIncluded ? '' : 'opacity-50'
              }`}>
                <div className={`p-1 rounded-full mr-3 ${
                  feature.highlight && isIncluded
                    ? 'bg-gradient-to-r from-green-400 to-blue-500'
                    : isIncluded
                      ? 'bg-green-100 dark:bg-green-900'
                      : 'bg-gray-100 dark:bg-gray-800'
                }`}>
                  {isIncluded ? (
                    <CheckCircle className={`w-4 h-4 ${
                      feature.highlight ? 'text-white' : 'text-green-600 dark:text-green-400'
                    }`} />
                  ) : (
                    <IconComponent className="w-4 h-4 text-gray-400" />
                  )}
                </div>
                <span className={`flex-1 ${
                  feature.highlight && isIncluded ? 'font-semibold' : ''
                } ${isIncluded ? 'text-gray-900 dark:text-gray-100' : 'text-gray-400 line-through'}`}>
                  {feature.text}
                </span>
                {feature.highlight && isIncluded && (
                  <Badge variant="outline" className="ml-2 text-xs">
                    Enhanced
                  </Badge>
                )}
              </li>
            );
          })}
        </ul>
        
        {!isCurrentPlan ? (
          <Button 
            onClick={() => onSubscribe(plan.name)}
            className={`w-full py-3 text-lg font-semibold transition-all duration-300 ${
              isPlusplan 
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105' 
                : 'border-2 border-blue-500 text-blue-600 hover:bg-blue-500 hover:text-white'
            }`}
            variant={isPlusplan ? 'default' : 'outline'}
          >
            {isPlusplan ? (
              <>
                <Crown className="w-5 h-5 mr-2" />
                Upgrade to {plan.name}
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            ) : (
              <>
                Get Started with {plan.name}
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        ) : (
          <Button 
            variant="outline" 
            className="w-full py-3 text-lg font-semibold border-green-500 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
            disabled
          >
            <CheckCircle className="w-5 h-5 mr-2" />
            Current Plan
          </Button>
        )}

        {isPlusplan && !isCurrentPlan && (
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-3">
            Includes everything in Basic plus premium features
          </p>
        )}
      </CardContent>
    </Card>
  );
};

const ExtraShipmentsCard = ({ onPurchase }: { onPurchase: () => void }) => (
  <Card className="transition-all duration-300 hover:shadow-lg border-2 border-dashed border-orange-300 hover:border-orange-500 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20">
    <CardHeader className="text-center">
      <div className="mx-auto mb-4 p-3 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full w-fit">
        <Package className="w-8 h-8 text-white" />
      </div>
      <CardTitle className="text-xl font-bold text-gray-900 dark:text-gray-100">
        Need More Shipments?
      </CardTitle>
      <p className="text-gray-600 dark:text-gray-300">
        Boost your monthly quota when you need it most
      </p>
    </CardHeader>
    <CardContent className="text-center space-y-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-orange-200 dark:border-orange-800">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <span className="text-3xl font-bold text-orange-600 dark:text-orange-400">$5.00</span>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            <div>for</div>
            <div className="font-semibold">10 shipments</div>
          </div>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Perfect for seasonal peaks or unexpected demand
        </p>
      </div>
      
      <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
        <div className="flex items-center justify-center space-x-2">
          <CheckCircle className="w-4 h-4 text-green-500" />
          <span>Instant activation</span>
        </div>
        <div className="flex items-center justify-center space-x-2">
          <CheckCircle className="w-4 h-4 text-green-500" />
          <span>No expiration date</span>
        </div>
        <div className="flex items-center justify-center space-x-2">
          <CheckCircle className="w-4 h-4 text-green-500" />
          <span>Same month usage</span>
        </div>
      </div>

      <Button 
        onClick={onPurchase} 
        className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold py-3 text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
      >
        <CreditCard className="w-5 h-5 mr-2" />
        Purchase Extra Shipments
        <ArrowRight className="w-5 h-5 ml-2" />
      </Button>
      
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Charged only when you exceed your plan limit
      </p>
    </CardContent>
  </Card>
);

const PaymentForm = ({ clientSecret, onSuccess }: { 
  clientSecret: string; 
  onSuccess: () => void; 
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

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
        redirect: 'if_required'
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Payment Successful",
          description: "Your purchase has been processed successfully!",
        });
        onSuccess();
      }
    } catch (err) {
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred during payment.",
        variant: "destructive",
      });
    }
    
    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing}
        className="w-full"
      >
        {isProcessing ? "Processing..." : "Complete Payment"}
      </Button>
    </form>
  );
};

export default function BillingPage() {
  const [showPayment, setShowPayment] = useState(false);
  const [paymentClientSecret, setPaymentClientSecret] = useState('');
  const [paymentType, setPaymentType] = useState<'subscription' | 'extra-shipments'>('subscription');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch subscription plans with improved error handling
  const { data: plansResponse, isLoading: plansLoading, error: plansError } = useQuery({
    queryKey: ['/api/billing/plans'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/billing/plans');
      if (!response.ok) {
        throw new Error(`Failed to fetch plans: ${response.status}`);
      }
      const data = await response.json();
      return data.plans || data;
    },
    retry: 3,
    staleTime: 5 * 60 * 1000 // 5 minutes
  });

  // Transform plans to match expected structure
  const plans = (plansResponse || []).map((plan: any) => ({
    id: plan.id === 'starter' ? 1 : plan.id === 'professional' ? 2 : 3,
    name: plan.name,
    description: plan.description,
    monthlyPrice: plan.price,
    maxShipmentsPerMonth: plan.maxShipments === -1 ? 999999 : plan.maxShipments,
    includesAiRecommendations: plan.id === 'professional' || plan.id === 'enterprise',
    maxDrivers: plan.id === 'enterprise' ? 100 : plan.id === 'professional' ? 25 : 5,
    maxWarehouses: plan.id === 'enterprise' ? 20 : plan.id === 'professional' ? 10 : 3,
    isActive: plan.id === 'professional'
  }));

  // Fetch current subscription usage with improved error handling
  const { data: subscriptionData, isLoading: usageLoading, error: usageError } = useQuery({
    queryKey: ['/api/billing/subscription'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/billing/subscription');
      if (!response.ok) {
        throw new Error(`Failed to fetch subscription: ${response.status}`);
      }
      const data = await response.json();
      return data.subscription || data;
    },
    retry: 3,
    staleTime: 2 * 60 * 1000 // 2 minutes
  });

  // Transform subscription data to match expected usage structure
  const usage = subscriptionData ? {
    plan: {
      id: subscriptionData.planId || 'professional',
      name: subscriptionData.planId === 'professional' ? 'Professional' : 'Basic',
      includesAiRecommendations: subscriptionData.planId === 'professional' || subscriptionData.planId === 'enterprise',
      maxDrivers: subscriptionData.planId === 'enterprise' ? 100 : 10,
      maxWarehouses: subscriptionData.planId === 'enterprise' ? 20 : 5,
      maxShipmentsPerMonth: subscriptionData.usage?.shipmentsIncluded || 1000
    },
    shipmentsIncluded: subscriptionData.usage?.shipmentsIncluded || 1000,
    shipmentsUsed: subscriptionData.usage?.shipmentsUsed || 247,
    extraShipmentsPurchased: subscriptionData.usage?.extraShipments || 0,
    extraShipmentsUsed: 0,
    totalAvailable: subscriptionData.usage?.shipmentsIncluded || 1000,
    totalUsed: subscriptionData.usage?.shipmentsUsed || 247,
    remaining: (subscriptionData.usage?.shipmentsIncluded || 1000) - (subscriptionData.usage?.shipmentsUsed || 247),
    usagePercentage: ((subscriptionData.usage?.shipmentsUsed || 247) / (subscriptionData.usage?.shipmentsIncluded || 1000)) * 100,
    warningNotificationSent: false
  } : null;

  // Subscribe to plan mutation with improved error handling
  const subscribeMutation = useMutation({
    mutationFn: async (planName: string) => {
      const response = await apiRequest('POST', '/api/billing/subscribe', { planName });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}: Failed to create subscription`);
      }
      return response.json();
    },
    onSuccess: (data) => {
      if (data.clientSecret) {
        setPaymentClientSecret(data.clientSecret);
        setPaymentType('subscription');
        setShowPayment(true);
        toast({
          title: "Subscription Created",
          description: "Please complete your payment to activate the subscription.",
        });
      } else {
        throw new Error("No payment client secret received");
      }
    },
    onError: (error: Error) => {
      console.error("Subscription error:", error);
      toast({
        title: "Subscription Error",
        description: error.message || "Failed to create subscription",
        variant: "destructive",
      });
    }
  });

  // Purchase extra shipments mutation with improved error handling
  const extraShipmentsMutation = useMutation({
    mutationFn: async (quantity: number = 10) => {
      const response = await apiRequest('POST', '/api/billing/extra-shipments', { quantity });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}: Failed to create payment`);
      }
      return response.json();
    },
    onSuccess: (data) => {
      if (data.clientSecret) {
        setPaymentClientSecret(data.clientSecret);
        setPaymentType('extra-shipments');
        setShowPayment(true);
        toast({
          title: "Extra Shipments",
          description: `Ready to purchase ${data.quantity || 10} extra shipments for $${data.amount || 25}.`,
        });
      } else {
        throw new Error("No payment client secret received");
      }
    },
    onError: (error: Error) => {
      console.error("Extra shipments error:", error);
      toast({
        title: "Purchase Error",
        description: error.message || "Failed to create payment",
        variant: "destructive",
      });
    }
  });

  const handlePaymentSuccess = () => {
    setShowPayment(false);
    setPaymentClientSecret('');
    queryClient.invalidateQueries({ queryKey: ['/api/billing/subscription'] });
  };

  // Show loading state
  if (usageLoading || plansLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-blue-900/20">
        <div className="p-6 space-y-8">
          <div className="text-center space-y-4">
            <div className="animate-pulse">
              <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mx-auto mb-4"></div>
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mx-auto"></div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse">
                <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Show error state if both requests fail
  if (plansError || usageError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-blue-900/20">
        <div className="p-6 space-y-8">
          <div className="text-center space-y-4">
            <div className="p-3 bg-gradient-to-r from-red-500 to-orange-500 rounded-full w-fit mx-auto">
              <AlertTriangle className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              Unable to Load Billing Information
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              We're experiencing issues loading your billing data. Please try refreshing the page.
            </p>
            <Button 
              onClick={() => {
                queryClient.invalidateQueries({ queryKey: ['/api/billing/plans'] });
                queryClient.invalidateQueries({ queryKey: ['/api/billing/subscription'] });
              }}
              className="mt-4"
            >
              Retry Loading
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-blue-900/20">
      <div className="p-6 space-y-8">
        {/* Hero Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full">
              <CreditCard className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-blue-600 bg-clip-text text-transparent dark:from-white dark:to-blue-400">
              Billing & Subscriptions
            </h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Choose the perfect plan for your logistics needs and scale as you grow
          </p>
        </div>

      {/* Current Usage Section */}
      {usage && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Current Usage - {(usage?.plan?.name || 'Professional').charAt(0).toUpperCase() + (usage?.plan?.name || 'professional').slice(1)} Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Shipments Usage */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Shipments This Month</span>
                  <span className="text-sm text-gray-500">
                    {usage?.totalUsed || 0} / {usage?.totalAvailable || 0}
                  </span>
                </div>
                <Progress value={usage?.usagePercentage || 0} className="h-2" />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{usage?.remaining || 0} remaining</span>
                  <span>{(usage?.usagePercentage || 0).toFixed(1)}% used</span>
                </div>
              </div>

              {/* Plan Features */}
              <div className="space-y-2">
                <h4 className="font-medium">Plan Features</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center">
                    <Brain className="w-4 h-4 mr-2" />
                    <span className={usage?.plan?.includesAiRecommendations ? 'text-green-600' : 'text-gray-400'}>
                      AI Recommendations {usage?.plan?.includesAiRecommendations ? '✓' : '✗'}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-2" />
                    <span>Up to {usage?.plan?.maxDrivers || 0} drivers</span>
                  </div>
                  <div className="flex items-center">
                    <Warehouse className="w-4 h-4 mr-2" />
                    <span>Up to {usage?.plan?.maxWarehouses || 0} warehouses</span>
                  </div>
                </div>
              </div>

              {/* Usage Warning */}
              <div className="space-y-2">
                {usage.usagePercentage >= 80 && usage.remaining > 0 && (
                  <div className="flex items-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-yellow-600 mr-2" />
                    <span className="text-sm text-yellow-800">
                      You've used {usage.usagePercentage.toFixed(1)}% of your shipment quota
                    </span>
                  </div>
                )}
                {usage.remaining === 0 && (
                  <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-red-600 mr-2" />
                    <span className="text-sm text-red-800">
                      Shipment quota exceeded. Purchase extra shipments to continue.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Subscription Plans */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Subscription Plans</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {plans.map(plan => (
            <PlanCard
              key={plan.id}
              plan={plan}
              isCurrentPlan={usage?.plan?.name === plan.name}
              onSubscribe={(planName) => subscribeMutation.mutate(planName)}
            />
          ))}
          
          <ExtraShipmentsCard onPurchase={() => extraShipmentsMutation.mutate(10)} />
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && paymentClientSecret && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">
                {paymentType === 'subscription' ? 'Complete Subscription' : 'Purchase Extra Shipments'}
              </h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setShowPayment(false)}
              >
                ✕
              </Button>
            </div>
            
            <Elements stripe={stripePromise} options={{ clientSecret: paymentClientSecret }}>
              <PaymentForm 
                clientSecret={paymentClientSecret}
                onSuccess={handlePaymentSuccess}
              />
            </Elements>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}