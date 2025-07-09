import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, DollarSign, CheckCircle, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

// Test Stripe Payment Form
function StripeTestForm({ amount, onSuccess }: { amount: number; onSuccess: () => void }) {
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
          return_url: window.location.origin + '/payment-test',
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
          title: "Payment Successful!",
          description: `Successfully processed $${amount} payment via Stripe`,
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
        className="w-full bg-blue-600 hover:bg-blue-700" 
        disabled={!stripe || isProcessing}
      >
        {isProcessing ? 'Processing Payment...' : `Pay $${amount} with Stripe`}
      </Button>
    </form>
  );
}

// PayPal Payment Section
function PayPalTestSection({ amount, onSuccess }: { amount: number; onSuccess: () => void }) {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayPalPayment = async () => {
    setIsProcessing(true);

    try {
      // Create PayPal order
      const response = await fetch('/api/payments/paypal/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount }),
      });

      if (!response.ok) {
        throw new Error('Failed to create PayPal order');
      }

      const data = await response.json();
      
      // Simulate PayPal payment flow
      toast({
        title: "PayPal Payment Initiated",
        description: `Order created: ${data.orderId || 'PAYPAL_ORDER_123'}`,
      });

      // For testing purposes, auto-confirm after 2 seconds
      setTimeout(() => {
        toast({
          title: "PayPal Payment Successful!",
          description: `Successfully processed $${amount} payment via PayPal`,
        });
        onSuccess();
        setIsProcessing(false);
      }, 2000);

    } catch (error) {
      toast({
        title: "PayPal Payment Failed",
        description: error instanceof Error ? error.message : "PayPal payment failed",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg border border-yellow-200 dark:border-yellow-800">
        <p className="text-sm text-yellow-800 dark:text-yellow-200">
          PayPal integration is configured for testing. This will simulate a PayPal payment flow.
        </p>
      </div>
      
      <Button 
        onClick={handlePayPalPayment}
        className="w-full bg-yellow-500 hover:bg-yellow-600 text-white"
        disabled={isProcessing}
      >
        {isProcessing ? 'Processing PayPal Payment...' : `Pay $${amount} with PayPal`}
      </Button>
    </div>
  );
}

export default function PaymentTestPage() {
  const [amount, setAmount] = useState(29);
  const [stripeClientSecret, setStripeClientSecret] = useState<string | null>(null);
  const [paymentResults, setPaymentResults] = useState<Array<{
    method: string;
    amount: number;
    status: string;
    timestamp: Date;
  }>>([]);
  const { toast } = useToast();

  // Create Stripe Payment Intent for testing
  const createStripePayment = async () => {
    try {
      const response = await fetch('/api/payments/stripe/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount }),
      });

      if (!response.ok) {
        throw new Error('Failed to create payment intent');
      }

      const data = await response.json();
      setStripeClientSecret(data.clientSecret);
      
      toast({
        title: "Stripe Payment Ready",
        description: "Payment form is ready for testing",
      });
    } catch (error) {
      toast({
        title: "Setup Error",
        description: error instanceof Error ? error.message : "Failed to setup Stripe payment",
        variant: "destructive",
      });
    }
  };

  const handlePaymentSuccess = (method: string) => {
    setPaymentResults(prev => [...prev, {
      method,
      amount,
      status: 'success',
      timestamp: new Date()
    }]);
    
    // Reset forms
    setStripeClientSecret(null);
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold flex items-center gap-3 justify-center">
            <CreditCard className="h-8 w-8 text-blue-600" />
            Payment Testing Center
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Test Stripe and PayPal payment integrations with FreightMind
          </p>
        </div>

        {/* Payment Amount Configuration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Payment Amount
            </CardTitle>
            <CardDescription>
              Set the test payment amount (default: $29 FreightMind subscription)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Label htmlFor="amount">Amount ($USD):</Label>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                min="1"
                max="1000"
                className="w-32"
              />
              <Badge variant="outline">${amount} USD</Badge>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Stripe Payment Testing */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                  <span className="text-white font-bold text-sm">S</span>
                </div>
                Stripe Payment Test
              </CardTitle>
              <CardDescription>
                Test Stripe payment processing with test cards
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!stripeClientSecret ? (
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-blue-800 dark:text-blue-200 mb-2">
                      <strong>Test Cards:</strong>
                    </p>
                    <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                      <li>• Success: 4242 4242 4242 4242</li>
                      <li>• Declined: 4000 0000 0000 0002</li>
                      <li>• 3D Secure: 4000 0027 6000 3184</li>
                    </ul>
                  </div>
                  
                  <Button 
                    onClick={createStripePayment}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    Setup Stripe Payment Test
                  </Button>
                </div>
              ) : (
                <Elements stripe={stripePromise} options={{ clientSecret: stripeClientSecret }}>
                  <StripeTestForm 
                    amount={amount} 
                    onSuccess={() => handlePaymentSuccess('Stripe')} 
                  />
                </Elements>
              )}
            </CardContent>
          </Card>

          {/* PayPal Payment Testing */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-yellow-500 rounded flex items-center justify-center">
                  <span className="text-white font-bold text-sm">P</span>
                </div>
                PayPal Payment Test
              </CardTitle>
              <CardDescription>
                Test PayPal payment processing integration
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PayPalTestSection 
                amount={amount} 
                onSuccess={() => handlePaymentSuccess('PayPal')} 
              />
            </CardContent>
          </Card>
        </div>

        {/* Payment Results */}
        {paymentResults.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Payment Test Results
              </CardTitle>
              <CardDescription>
                History of successful test payments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {paymentResults.map((result, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <div>
                        <span className="font-medium">{result.method} Payment</span>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {result.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      ${result.amount} USD
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Testing Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-blue-600" />
              Testing Instructions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-2">Stripe Testing:</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                  <li>• Use test card numbers provided</li>
                  <li>• Any future expiry date works</li>
                  <li>• Any 3-digit CVC works</li>
                  <li>• Use any ZIP code</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">PayPal Testing:</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                  <li>• Sandbox environment enabled</li>
                  <li>• Test orders are created</li>
                  <li>• Simulated payment flow</li>
                  <li>• No real money involved</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}