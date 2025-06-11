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
  Brain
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
  const features = [
    `${plan.maxShipmentsPerMonth} shipments/month`,
    `Up to ${plan.maxDrivers} drivers`,
    `Up to ${plan.maxWarehouses} warehouses`,
    plan.includesAiRecommendations ? 'AI Recommendations' : 'Basic analytics',
    'Real-time tracking',
    'Document generation',
    'Customer management'
  ];

  return (
    <Card className={`relative ${isCurrentPlan ? 'ring-2 ring-blue-500' : ''}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl capitalize">{plan.name} Plan</CardTitle>
          {isCurrentPlan && (
            <Badge variant="default">Current Plan</Badge>
          )}
          {plan.name === 'plus' && (
            <Badge variant="secondary" className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              Most Popular
            </Badge>
          )}
        </div>
        <div className="flex items-baseline">
          <span className="text-3xl font-bold">${plan.monthlyPrice}</span>
          <span className="text-gray-500 ml-1">/month</span>
        </div>
        <p className="text-gray-600">{plan.description}</p>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3 mb-6">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center text-sm">
              <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
              {feature}
            </li>
          ))}
        </ul>
        
        {!isCurrentPlan && (
          <Button 
            onClick={() => onSubscribe(plan.name)}
            className="w-full"
            variant={plan.name === 'plus' ? 'default' : 'outline'}
          >
            Subscribe to {plan.name}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

const ExtraShipmentsCard = ({ onPurchase }: { onPurchase: () => void }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center">
        <Package className="w-5 h-5 mr-2" />
        Extra Shipments
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className="text-center">
        <div className="text-2xl font-bold mb-2">$5.00</div>
        <div className="text-gray-500 mb-4">for 10 additional shipments</div>
        <Button onClick={onPurchase} variant="outline" className="w-full">
          Purchase Extra Shipments
        </Button>
      </div>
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

  // Fetch subscription plans
  const { data: plans = [] } = useQuery<SubscriptionPlan[]>({
    queryKey: ['/api/billing/plans'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/billing/plans');
      return response.json();
    }
  });

  // Fetch current subscription usage
  const { data: usage, isLoading: usageLoading } = useQuery<SubscriptionUsage>({
    queryKey: ['/api/billing/subscription'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/billing/subscription');
      return response.json();
    }
  });

  // Subscribe to plan mutation
  const subscribeMutation = useMutation({
    mutationFn: async (planName: string) => {
      const response = await apiRequest('POST', '/api/billing/subscribe', { planName });
      return response.json();
    },
    onSuccess: (data) => {
      setPaymentClientSecret(data.clientSecret);
      setPaymentType('subscription');
      setShowPayment(true);
    },
    onError: (error: any) => {
      toast({
        title: "Subscription Error",
        description: error.message || "Failed to create subscription",
        variant: "destructive",
      });
    }
  });

  // Purchase extra shipments mutation
  const extraShipmentsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/billing/extra-shipments', { quantity: 10 });
      return response.json();
    },
    onSuccess: (data) => {
      setPaymentClientSecret(data.clientSecret);
      setPaymentType('extra-shipments');
      setShowPayment(true);
    },
    onError: (error: any) => {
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

  if (usageLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Billing & Subscriptions</h1>
          <p className="text-gray-600 mt-2">Manage your subscription and billing preferences</p>
        </div>
      </div>

      {/* Current Usage Section */}
      {usage && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2" />
              Current Usage - {usage.plan.name.charAt(0).toUpperCase() + usage.plan.name.slice(1)} Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Shipments Usage */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Shipments This Month</span>
                  <span className="text-sm text-gray-500">
                    {usage.totalUsed} / {usage.totalAvailable}
                  </span>
                </div>
                <Progress value={usage.usagePercentage} className="h-2" />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{usage.remaining} remaining</span>
                  <span>{usage.usagePercentage.toFixed(1)}% used</span>
                </div>
              </div>

              {/* Plan Features */}
              <div className="space-y-2">
                <h4 className="font-medium">Plan Features</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center">
                    <Brain className="w-4 h-4 mr-2" />
                    <span className={usage.plan.includesAiRecommendations ? 'text-green-600' : 'text-gray-400'}>
                      AI Recommendations {usage.plan.includesAiRecommendations ? '✓' : '✗'}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-2" />
                    <span>Up to {usage.plan.maxDrivers} drivers</span>
                  </div>
                  <div className="flex items-center">
                    <Warehouse className="w-4 h-4 mr-2" />
                    <span>Up to {usage.plan.maxWarehouses} warehouses</span>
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
          
          <ExtraShipmentsCard onPurchase={() => extraShipmentsMutation.mutate()} />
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
  );
}