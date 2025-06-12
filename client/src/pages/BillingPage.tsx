import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import StripeCheckout from '@/components/StripeCheckout';
import PayPalButton from '@/components/PayPalButton';
import { 
  CreditCard, 
  CheckCircle, 
  Star,
  Crown,
  Zap,
  X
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
  const [selectedPlan, setSelectedPlan] = useState<typeof plans[0] | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const { toast } = useToast();

  const handleSelectPlan = (plan: typeof plans[0]) => {
    console.log('Plan selected:', plan);
    console.log('Setting modal to true');
    setSelectedPlan(plan);
    setShowPaymentModal(true);
    console.log('Modal state should be:', true);
  };

  const handlePaymentSuccess = () => {
    toast({
      title: "Payment Successful",
      description: `You have successfully subscribed to the ${selectedPlan?.name} plan!`,
    });
    setShowPaymentModal(false);
    setSelectedPlan(null);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <div className="container mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="p-4 bg-blue-600 rounded-lg">
              <CreditCard className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Select the perfect plan for your logistics needs and start optimizing your operations today
          </p>
          
          {/* Test Button */}
          <Button 
            onClick={() => {
              console.log('Test button clicked');
              setShowPaymentModal(true);
              setSelectedPlan(plans[0]);
            }}
            className="mt-4 bg-red-500 hover:bg-red-600"
          >
            Test Modal (Debug)
          </Button>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => {
            const IconComponent = plan.icon;
            const isPopular = plan.popular;
            const isSelected = selectedPlan?.id === plan.id;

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
                    onClick={() => handleSelectPlan(plan)}
                    className={`w-full py-4 text-base font-semibold transition-all duration-300 ${
                      isPopular
                        ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg'
                        : 'bg-gray-800 hover:bg-gray-900 text-white dark:bg-gray-700 dark:hover:bg-gray-600'
                    }`}
                  >
                    Select {plan.name} Plan
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Payment Modal */}
        <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>Complete Your Purchase</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPaymentModal(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </DialogTitle>
            </DialogHeader>
            
            {selectedPlan && (
              <div className="space-y-6">
                {/* Plan Summary */}
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <h3 className="font-semibold text-lg">{selectedPlan.name} Plan</h3>
                  <p className="text-gray-600 dark:text-gray-400">{selectedPlan.description}</p>
                  <div className="mt-2">
                    <span className="text-2xl font-bold">${selectedPlan.price}</span>
                    <span className="text-gray-600 dark:text-gray-400">/month</span>
                  </div>
                </div>

                {/* Payment Options */}
                <Tabs defaultValue="stripe" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="stripe">Credit Card</TabsTrigger>
                    <TabsTrigger value="paypal">PayPal</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="stripe" className="space-y-4">
                    <StripeCheckout
                      amount={selectedPlan.price}
                      planName={selectedPlan.name}
                      onSuccess={handlePaymentSuccess}
                    />
                  </TabsContent>
                  
                  <TabsContent value="paypal" className="space-y-4">
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                      <PayPalButton
                        amount={selectedPlan.price.toString()}
                        currency="USD"
                        intent="CAPTURE"
                      />
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}