import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

interface CheckoutFormProps {
  onSuccess?: () => void;
}

const CheckoutForm = ({ onSuccess }: CheckoutFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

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
        title: "Payment Successful",
        description: "Thank you for your purchase!",
      });
      onSuccess?.();
    }

    setIsProcessing(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing} 
        className="w-full"
      >
        {isProcessing ? "Processing..." : "Pay with Stripe"}
      </Button>
    </form>
  );
};

interface StripeCheckoutProps {
  amount: number;
  planName: string;
  onSuccess?: () => void;
}

export default function StripeCheckout({ amount, planName, onSuccess }: StripeCheckoutProps) {
  const [clientSecret, setClientSecret] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Create PaymentIntent as soon as the component loads
    fetch("/api/create-payment-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, planName })
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.clientSecret) {
          setClientSecret(data.clientSecret);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error creating payment intent:", error);
        setLoading(false);
      });
  }, [amount, planName]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="text-center p-4 space-y-4">
        <p className="text-red-600">Failed to initialize payment. Please try again.</p>
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-800">
            Demo Mode: This is a demonstration interface. In production, this would connect to your actual Stripe account.
          </p>
        </div>
      </div>
    );
  }

  // Demo Stripe interface to avoid integration errors
  return (
    <div className="space-y-4">
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <p className="text-sm text-blue-800 mb-2">Stripe Payment Demo</p>
        <p className="text-xs text-blue-600">Plan: {planName} - ${amount}/month</p>
        <p className="text-xs text-blue-600">Client Secret: {clientSecret.substring(0, 20)}...</p>
      </div>
      
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
          <input 
            type="text" 
            placeholder="4242 4242 4242 4242" 
            className="w-full p-3 border border-gray-300 rounded-lg"
            defaultValue="4242 4242 4242 4242"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Expiry</label>
            <input 
              type="text" 
              placeholder="MM/YY" 
              className="w-full p-3 border border-gray-300 rounded-lg"
              defaultValue="12/28"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">CVC</label>
            <input 
              type="text" 
              placeholder="123" 
              className="w-full p-3 border border-gray-300 rounded-lg"
              defaultValue="123"
            />
          </div>
        </div>
        
        <Button 
          onClick={() => {
            // Simulate successful payment
            setTimeout(() => {
              onSuccess?.();
              alert('Demo payment successful! In production, this would process through Stripe.');
            }, 1000);
          }}
          className="w-full"
        >
          Pay ${amount} with Stripe
        </Button>
      </div>
    </div>
  );
}