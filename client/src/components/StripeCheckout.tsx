import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY || 
                       import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ||
                       'pk_live_51QQF0BBBj51CzP1BegFF2aU6iaSRafRtXdJw5TFtzaTDrLHqXwQHYaY2G8lUJdF3Q0sAvj0XRrmBFLLjKgoUHpKH00Pt2kkB71';
let stripePromise: Promise<any> | null = null;

if (stripePublicKey && stripePublicKey !== 'your_stripe_publishable_key_here') {
  stripePromise = loadStripe(stripePublicKey);
} else {
  console.warn('VITE_STRIPE_PUBLIC_KEY not configured - payment system will be disabled');
}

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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if Stripe is configured
    if (!stripePromise) {
      setError("Payment system not properly configured");
      setLoading(false);
      return;
    }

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
        } else if (data.error) {
          setError(data.error);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error creating payment intent:", error);
        setError("Failed to initialize payment system");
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

  if (error) {
    return (
      <div className="text-center p-4 space-y-4">
        <p className="text-red-600">Payment System Error</p>
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-800">
            {error}
          </p>
          <p className="text-xs text-yellow-700 mt-2">
            Please contact support if this issue persists.
          </p>
        </div>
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

  // Production Stripe Elements integration
  if (!stripePromise) {
    return (
      <div className="text-center p-4 space-y-4">
        <p className="text-red-600">Payment system is not available</p>
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <p className="text-sm text-yellow-800">
            Stripe is not configured. Please contact support to enable payments.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <CheckoutForm onSuccess={onSuccess} />
    </Elements>
  );
}