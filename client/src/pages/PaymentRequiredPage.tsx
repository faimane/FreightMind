import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CreditCard, Clock, ShieldCheck, Zap, Package, Users, BarChart } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import CheckoutForm from '@/components/CheckoutForm';
import PayPalButton from '@/components/PayPalButton';

const stripePromise = import.meta.env.VITE_STRIPE_PUBLIC_KEY 
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)
  : null;

export default function PaymentRequiredPage() {
  const [, setLocation] = useLocation();
  const [showPayment, setShowPayment] = useState(false);
  const [showPayPal, setShowPayPal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal'>('stripe');
  const [selectedPlan, setSelectedPlan] = useState<'starter' | 'pro' | 'business'>('starter');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const plans = [
    {
      id: "starter", name: "Starter",
      description: "Perfect for independent drivers and small fleets",
      price_monthly: 49, price_annual: 490,
      features: ["Unlimited trucks & drivers", "Unlimited shipments", "Basic AI route optimization", "Export documents", "Email support"],
    },
    {
      id: "pro", name: "Pro",
      description: "Ideal for growing logistics companies",
      price_monthly: 99, price_annual: 990,
      popular: true,
      features: ["Everything in Starter", "3D Elevation terrain analysis", "Live weather + smart rerouting", "Real-time traffic avoidance", "Fuel consumption prediction", "CRM up to 500 customers", "Priority email support"],
    },
    {
      id: "business", name: "Business",
      description: "For medium carriers and freight forwarders",
      price_monthly: 199, price_annual: 1990,
      features: ["Everything in Pro", "AI predictive engine", "Advanced analytics & benchmarking", "Full API access + webhooks", "8 languages supported", "Unlimited CRM customers", "Priority support + SLA"],
    },
  ];

  // Fetch user trial status
  const { data: trialStatus } = useQuery<{
    isTrialActive: boolean;
    trialExpired?: boolean;
    trialEndsAt?: string;
    daysRemaining?: number;
  }>({
    queryKey: ['/api/user/trial-status']
  });

  const getPrice = (plan: any) => {
    return billingCycle === 'yearly' ? plan.price_annual : plan.price_monthly;
  };

  const handleSelectPlan = async (planName: string, method: 'stripe' | 'paypal') => {
    setSelectedPlan(planName as any);
    setPaymentMethod(method);

    if (method === 'stripe') {
      // Create payment intent for selected plan
      try {
        const plan = plans.find((p: any) => p.name.toLowerCase() === planName);
        if (!plan) {
          console.error('Plan not found:', planName);
          return;
        }
        const amount = getPrice(plan);
        
        const response = await fetch('/api/create-payment-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            amount,
            planId: plan.id,
            billingCycle
          })
        });
        
        const data = await response.json();
        setClientSecret(data.clientSecret);
        setShowPayment(true);
      } catch (error) {
        console.error('Error creating payment intent:', error);
      }
    } else {
      setShowPayPal(true);
    }
  };

  const handlePaymentSuccess = () => {
    // Redirect to dashboard after successful payment
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Alert Banner */}
        <Card className="border-red-200 bg-red-50 dark:bg-red-950/20">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <AlertCircle className="h-6 w-6 text-red-600 mt-1" />
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-red-900 dark:text-red-100 mb-2">
                  {trialStatus?.trialExpired ? 'Trial Period Expired' : 'Subscription Required'}
                </h2>
                <p className="text-red-700 dark:text-red-200 mb-4">
                  {trialStatus?.trialExpired 
                    ? `Your 30-day free trial ended on ${trialStatus.trialEndsAt ? new Date(trialStatus.trialEndsAt).toLocaleDateString() : 'recently'}. Please select a subscription plan to continue using FreightMind.`
                    : 'You need an active subscription to access FreightMind. Choose the plan that best fits your needs.'}
                </p>
                <div className="flex items-center gap-4 text-sm text-red-600 dark:text-red-300">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>Immediate access after payment</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Secure payment processing</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Billing Toggle */}
        <div className="flex justify-center">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-1 shadow-md">
            <Button
              variant={billingCycle === 'monthly' ? 'default' : 'ghost'}
              onClick={() => setBillingCycle('monthly')}
              className="rounded-md"
            >
              Monthly Billing
            </Button>
            <Button
              variant={billingCycle === 'yearly' ? 'default' : 'ghost'}
              onClick={() => setBillingCycle('yearly')}
              className="rounded-md"
            >
              Annual <Badge className="ml-2 bg-green-500 text-white">Save 2 months</Badge>
            </Button>
          </div>
        </div>

        {/* Subscription Plans */}
        {!showPayment && !showPayPal ? (
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan: any) => (
              <Card key={plan.id} className={`relative ${plan.name === 'Pro' ? 'border-blue-500 shadow-xl' : ''}`}>
                {plan.name === 'Pro' && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-blue-500 text-white px-4 py-1">MOST POPULAR</Badge>
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-4xl font-bold">${getPrice(plan)}</span>
                    <span className="text-gray-600 dark:text-gray-400">/{billingCycle === 'yearly' ? 'year' : 'month'}</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {(() => {
                      try {
                        const featuresData = plan.features || '[]';
                        // Handle both regular JSON and double-escaped JSON
                        const features = typeof featuresData === 'string' 
                          ? JSON.parse(featuresData.replace(/""/g, '"'))  // Fix double quotes
                          : featuresData;
                        return Array.isArray(features) ? features.slice(0, 6).map((feature: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Zap className="h-4 w-4 text-green-500 mt-0.5" />
                            <span className="text-sm">{feature}</span>
                          </li>
                        )) : [];
                      } catch (error) {
                        console.error('Error parsing plan features:', error);
                        return [];
                      }
                    })()}
                  </ul>
                  
                  <div className="space-y-2 pt-4">
                    <Button 
                      onClick={() => handleSelectPlan(plan.name.toLowerCase(), 'stripe')}
                      className="w-full"
                      variant={plan.name === 'Pro' ? 'default' : 'outline'}
                    >
                      <CreditCard className="h-4 w-4 mr-2" />
                      Pay with Card
                    </Button>
                    <Button 
                      onClick={() => handleSelectPlan(plan.name.toLowerCase(), 'paypal')}
                      className="w-full"
                      variant="outline"
                    >
                      Pay with PayPal
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : showPayment && clientSecret && stripePromise ? (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Complete Your Payment</CardTitle>
              <CardDescription>
                Subscribing to {selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1)} Plan —
                ${getPrice(plans.find((p: any) => p.name.toLowerCase() === selectedPlan) ?? {})}/{billingCycle === 'yearly' ? 'year' : 'month'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckoutForm onSuccess={handlePaymentSuccess} />
              </Elements>
              <Button 
                onClick={() => {
                  setShowPayment(false);
                  setClientSecret(null);
                }}
                variant="outline"
                className="w-full mt-4"
              >
                Back to Plans
              </Button>
            </CardContent>
          </Card>
        ) : showPayPal ? (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Complete Payment with PayPal</CardTitle>
              <CardDescription>
                Subscribing to {selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1)} Plan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center py-8">
                <PayPalButton
                  amount={String(getPrice(plans.find((p: any) => p.name.toLowerCase() === selectedPlan) ?? {}))}
                  currency="USD"
                  intent="CAPTURE"
                />
              </div>
              <Button 
                onClick={() => setShowPayPal(false)}
                variant="outline"
                className="w-full mt-4"
              >
                Back to Plans
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {/* Benefits Section */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
          <CardContent className="p-8">
            <h3 className="text-2xl font-bold mb-6 text-center">Why Choose FreightMind?</h3>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center">
                <Package className="h-10 w-10 mx-auto mb-3 text-blue-600" />
                <h4 className="font-semibold mb-2">Smart Shipment Tracking</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Real-time GPS tracking and automated updates</p>
              </div>
              <div className="text-center">
                <Users className="h-10 w-10 mx-auto mb-3 text-purple-600" />
                <h4 className="font-semibold mb-2">Team Collaboration</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Multi-user access with role-based permissions</p>
              </div>
              <div className="text-center">
                <BarChart className="h-10 w-10 mx-auto mb-3 text-green-600" />
                <h4 className="font-semibold mb-2">Advanced Analytics</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">AI-powered insights and reporting</p>
              </div>
              <div className="text-center">
                <ShieldCheck className="h-10 w-10 mx-auto mb-3 text-orange-600" />
                <h4 className="font-semibold mb-2">Enterprise Security</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Bank-level encryption and compliance</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-gray-600 dark:text-gray-400 space-y-2">
          <p>Need help? Contact support@freightmind.com or call 1-800-FREIGHT</p>
          <p>• 30-day money-back guarantee • Cancel anytime • Secure payments by Stripe & PayPal</p>
        </div>
      </div>
    </div>
  );
}