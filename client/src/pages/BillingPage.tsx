import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  CreditCard, 
  CheckCircle, 
  Star,
  Crown,
  Zap
} from 'lucide-react';

const plans = [
  {
    id: 'starter',
    name: 'Starter',
    price: 39,
    description: 'Perfect for small businesses',
    features: [
      'Up to 500 shipments/month',
      'Basic tracking',
      'Email support',
      'Standard dashboard'
    ],
    popular: false,
    icon: Star
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 69,
    description: 'Best for growing companies',
    features: [
      'Up to 2000 shipments/month',
      'Advanced tracking & analytics',
      'Priority support',
      'AI recommendations',
      'Custom reports'
    ],
    popular: true,
    icon: Crown
  },
  {
    id: 'unlimited',
    name: 'Unlimited',
    price: 299,
    description: 'For enterprise operations',
    features: [
      'Unlimited shipments',
      'Full analytics suite',
      'Dedicated support',
      'Advanced AI features',
      'Custom integrations',
      'White-label options'
    ],
    popular: false,
    icon: Zap
  }
];

export default function BillingPage() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const { toast } = useToast();

  const subscribeMutation = useMutation({
    mutationFn: async (planId: string) => {
      const response = await apiRequest('POST', '/api/billing/subscribe', { planId });
      if (!response.ok) {
        throw new Error('Failed to subscribe to plan');
      }
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Subscription Successful",
        description: "Your plan has been activated successfully!",
      });
      setSelectedPlan(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Subscription Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleSelectPlan = (planId: string) => {
    setSelectedPlan(planId);
    subscribeMutation.mutate(planId);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <div className="container mx-auto px-6 py-12">
        {/* Billing Dashboard Header */}
        <div className="mb-12">
          <div className="flex items-center mb-8">
            <div className="p-3 bg-blue-600 rounded-lg mr-4">
              <CreditCard className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Billing Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Manage your subscription and billing preferences
              </p>
            </div>
          </div>

          {/* Current Plan Status */}
          <Card className="mb-8 border-blue-200 dark:border-blue-800">
            <CardHeader className="bg-blue-50 dark:bg-blue-900/20">
              <CardTitle className="text-blue-900 dark:text-blue-100">Current Plan Status</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">Professional</div>
                  <div className="text-gray-600 dark:text-gray-400">Current Plan</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">$69</div>
                  <div className="text-gray-600 dark:text-gray-400">Monthly</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">1,753</div>
                  <div className="text-gray-600 dark:text-gray-400">Shipments Used</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Plans Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Available Plans
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Choose the perfect plan for your logistics needs and scale as you grow
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => {
            const IconComponent = plan.icon;
            const isPopular = plan.popular;
            const isSelected = selectedPlan === plan.id;
            const isLoading = subscribeMutation.isPending && selectedPlan === plan.id;

            return (
              <Card 
                key={plan.id} 
                className={`relative transition-all duration-300 hover:shadow-xl bg-white dark:bg-gray-800 ${
                  isPopular 
                    ? 'border-2 border-blue-500 shadow-lg scale-105' 
                    : 'border border-gray-300 dark:border-gray-600'
                } ${isSelected ? 'ring-2 ring-blue-400' : ''}`}
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-blue-600 text-white px-4 py-1 font-semibold">
                      Most Popular
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-6">
                  <div className="flex justify-center mb-6">
                    <div className={`p-4 rounded-full ${
                      isPopular 
                        ? 'bg-blue-600' 
                        : 'bg-gray-600'
                    }`}>
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  
                  <CardTitle className="text-2xl font-bold mb-3 text-gray-900 dark:text-white">
                    {plan.name}
                  </CardTitle>
                  
                  <div className="mb-4">
                    <span className="text-5xl font-bold text-gray-900 dark:text-white">${plan.price}</span>
                    <span className="text-lg text-gray-600 dark:text-gray-400 ml-1">/month</span>
                  </div>
                  
                  <p className="text-gray-700 dark:text-gray-300 text-base">
                    {plan.description}
                  </p>
                </CardHeader>

                <CardContent className="pt-0">
                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-800 dark:text-gray-200 text-sm font-medium">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button 
                    onClick={() => handleSelectPlan(plan.id)}
                    disabled={isLoading}
                    className={`w-full py-4 text-base font-semibold transition-all duration-300 ${
                      isPopular
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg'
                        : 'bg-gray-800 hover:bg-gray-900 text-white dark:bg-gray-700 dark:hover:bg-gray-600'
                    }`}
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Processing...
                      </div>
                    ) : (
                      `Select ${plan.name} Plan`
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Footer */}
        <div className="text-center mt-12 p-6 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <p className="text-gray-800 dark:text-gray-200 text-base font-medium">
            All plans include 30-day money-back guarantee • Cancel anytime • No setup fees
          </p>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">
            Questions? Contact our support team for personalized assistance
          </p>
        </div>
      </div>
    </div>
  );
}