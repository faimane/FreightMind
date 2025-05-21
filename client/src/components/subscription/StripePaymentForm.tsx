import React, { useState } from 'react';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { useStripePayment } from '@/hooks/use-subscription';

interface StripePaymentFormProps {
  planId: number;
  billingCycle: 'monthly' | 'yearly';
  additionalVehicles?: number;
  additionalWarehouses?: number;
  additionalShipments?: number;
}

const StripePaymentForm: React.FC<StripePaymentFormProps> = ({ 
  planId, 
  billingCycle,
  additionalVehicles = 0,
  additionalWarehouses = 0,
  additionalShipments = 0
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const { activateSubscription, isActivatingSubscription } = useStripePayment();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      // Confirm the payment
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/subscription/success`,
        },
        redirect: 'if_required',
      });

      if (error) {
        setErrorMessage(error.message || 'An error occurred during payment processing.');
        toast({
          title: 'Payment Failed',
          description: error.message || 'An error occurred during payment processing.',
          variant: 'destructive',
        });
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Payment succeeded - activate the subscription
        try {
          await activateSubscription({
            paymentIntentId: paymentIntent.id,
            planId,
            billingCycle,
            additionalVehicles,
            additionalWarehouses,
            additionalShipments
          });
          
          // Show success message
          toast({
            title: 'Payment Successful',
            description: 'Your subscription has been activated successfully.',
          });
          
          // Redirect to success page
          navigate('/subscription/success');
        } catch (activationError) {
          console.error('Subscription activation error:', activationError);
          setErrorMessage('Payment was successful, but there was an issue activating your subscription. Please contact support.');
          
          // Still redirect to success since payment went through
          setTimeout(() => {
            navigate('/subscription/success');
          }, 3000);
        }
      } else {
        // Handle other payment intent statuses
        if (paymentIntent) {
          if (paymentIntent.status === 'processing') {
            toast({
              title: 'Payment Processing',
              description: 'Your payment is being processed. We will notify you when it completes.',
            });
            navigate('/subscription/processing');
          } else {
            setErrorMessage(`Unexpected payment status: ${paymentIntent.status}`);
          }
        } else {
          // This shouldn't happen with redirect: 'if_required'
          setErrorMessage('Payment confirmation returned an unexpected result.');
        }
      }
    } catch (err) {
      setErrorMessage('An unexpected error occurred. Please try again.');
      console.error('Payment error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      
      {errorMessage && (
        <div className="text-red-500 text-sm mt-2">{errorMessage}</div>
      )}
      
      <Button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full mt-4"
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          `Subscribe now`
        )}
      </Button>
    </form>
  );
};

export default StripePaymentForm;