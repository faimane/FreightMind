// PayPal Button Component with Runtime Error Protection
import React, { useEffect, useRef, useState } from "react";
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { usePaymentState } from '@/hooks/usePaymentState';

declare global {
  interface Window {
    paypal?: any;
  }
  namespace JSX {
    interface IntrinsicElements {
      "paypal-button": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
    }
  }
}

interface PayPalButtonProps {
  amount: string;
  currency: string;
  intent: string;
  planId?: number;
  billingPeriod?: string;
  onSuccess?: () => void;
}

export default function PayPalButton({
  amount,
  currency,
  intent,
  planId,
  billingPeriod,
  onSuccess,
}: PayPalButtonProps) {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const paypalButtonRef = useRef<HTMLElement | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const paymentManager = usePaymentState();
  
  // Reset payment state when component unmounts
  useEffect(() => {
    return () => {
      if (paymentManager.paymentMethod === 'paypal') {
        paymentManager.resetPayment();
      }
    };
  }, []);
  const createOrder = async () => {
    const orderPayload = {
      amount: amount,
      currency: currency,
      intent: intent,
    };
    const response = await fetch("/api/paypal/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to create PayPal order');
    }

    const output = await response.json();
    if (!output.id) {
      throw new Error('No order ID received from PayPal');
    }

    return { orderId: output.id };
  };

  const captureOrder = async (orderId: string) => {
    const response = await fetch(`/api/paypal/order/${orderId}/capture`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });
    const data = await response.json();

    return data;
  };

  const onApprove = async (data: any) => {
    console.log("onApprove", data);
    try {
      const orderData = await captureOrder(data.orderId);
      console.log("Capture result", orderData);
      
      if (orderData.status === 'COMPLETED') {
        paymentManager.completePayment();
        toast({
          title: "🎉 Payment Successful!",
          description: "Redirecting to welcome page...",
        });
        
        // Redirect to success page after a short delay
        setTimeout(() => {
          setLocation('/subscription/welcome');
          onSuccess?.();
        }, 1000);
      } else {
        throw new Error(`Payment capture failed with status: ${orderData.status}`);
      }
    } catch (error: any) {
      paymentManager.failPayment(error.message || 'Payment capture failed');
      toast({
        title: "Payment Failed",
        description: error.message || "Payment could not be completed. Please try again.",
        variant: "destructive",
      });
    }
  };

  const onCancel = async (data: any) => {
    console.log("onCancel", data);
    paymentManager.resetPayment();
    toast({
      title: "Payment Cancelled",
      description: "You can try again when you're ready.",
      variant: "default",
    });
  };

  const onError = async (data: any) => {
    console.log("onError", data);
    const errorMessage = data?.message || 'PayPal payment error occurred';
    paymentManager.failPayment(errorMessage);
    toast({
      title: "Payment Error",
      description: errorMessage,
      variant: "destructive",
    });
  };

  useEffect(() => {
    const isBrowser = typeof window !== 'undefined';
    if (!isBrowser) return;

    // Check for required environment variables  
    const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID || 'AWzWLh-gxUOKgNYBNKano-jJyVkC-9VEriC0Rns7FFXGBXR5y_gJWXIIzCqT9PAckC-D1lvp8_wqhLa_';
    if (!PAYPAL_CLIENT_ID) {
      setError("PayPal client ID not configured");
      return;
    }

    let mounted = true;
    let scriptElement: HTMLScriptElement | null = null;

    const loadPayPalSDK = async () => {
      try {
        // Check if SDK already exists
        if (window.paypal) {
          if (mounted) {
            setIsReady(true);
            initPayPal();
          }
          return;
        }

        // Check for existing script
        const existingScript = document.querySelector('script[src*="paypal.com/sdk"]') as HTMLScriptElement;
        if (existingScript) {
          existingScript.addEventListener('load', () => {
            if (mounted) {
              setIsReady(true);
              initPayPal();
            }
          });
          return;
        }

        // Create new script - Use proper PayPal SDK with client ID
        scriptElement = document.createElement("script");
        scriptElement.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(PAYPAL_CLIENT_ID)}&components=buttons&intent=capture`;
        scriptElement.async = true;

        scriptElement.onload = () => {
          if (mounted) {
            setIsReady(true);
            initPayPal();
          }
        };

        scriptElement.onerror = (e) => {
          console.error("Failed to load PayPal SDK script", e);
          if (mounted) {
            setError("Failed to load PayPal SDK");
          }
        };

        document.body.appendChild(scriptElement);
      } catch (e) {
        console.error("Failed to load PayPal SDK", e);
        if (mounted) {
          setError("Failed to initialize PayPal");
        }
      }
    };

    // Delay SDK loading to ensure DOM is ready
    const timer = setTimeout(() => {
      loadPayPalSDK();
    }, 100);

    return () => {
      mounted = false;
      clearTimeout(timer);
      // Don't remove script on unmount to avoid reload issues
    };
  }, []);
  const initPayPal = async () => {
    const isBrowser = typeof window !== 'undefined';
    if (!isBrowser || !isReady) return;

    try {
      const response = await fetch("/api/paypal/setup");
      if (!response.ok) {
        throw new Error(`Setup failed: ${response.status}`);
      }

      const data = await response.json();
      if (!data.clientToken) {
        throw new Error('No client token received');
      }

      const clientToken: string = data.clientToken;

      if (!window.paypal) {
        console.warn('PayPal SDK not yet available');
        return;
      }

      // Wrap in try-catch to prevent runtime errors
      try {
        const sdkInstance = await window.paypal.createInstance({
          clientToken,
          components: ["paypal-payments"],
        });

        const paypalCheckout = sdkInstance.createPayPalOneTimePaymentSession({
          onApprove,
          onCancel,
          onError,
        });

        const onClick = async () => {
          try {
            // Check if we can start payment
            if (!paymentManager.startPayment('paypal')) {
              toast({
                title: "Payment In Progress",
                description: `Another payment with ${paymentManager.paymentMethod} is already being processed.`,
                variant: "destructive",
              });
              return;
            }
            
            // Create order must return a promise for PayPal SDK
            const checkoutOptionsPromise = createOrder();
            await paypalCheckout.start(
              { paymentFlow: "auto" },
              checkoutOptionsPromise,
            );
          } catch (e: any) {
            console.error('PayPal checkout error:', e);
            paymentManager.failPayment(e.message || 'Failed to start PayPal checkout');
            setError('Failed to start PayPal checkout');
          }
        };

        if (typeof document !== 'undefined' && paypalButtonRef.current) {
          paypalButtonRef.current.addEventListener("click", onClick);

          // Store cleanup function
          return () => {
            if (paypalButtonRef.current) {
              paypalButtonRef.current.removeEventListener("click", onClick);
            }
          };
        }
      } catch (sdkError) {
        console.error('PayPal SDK instance error:', sdkError);
        setError('PayPal SDK initialization failed');
      }
    } catch (e) {
      console.error('PayPal initialization error:', e);
      setError('Failed to initialize PayPal');
    }
  };

  // Retry initialization when ready state changes
  useEffect(() => {
    if (isReady) {
      initPayPal();
    }
  }, [isReady]);

  if (error) {
    return (
      <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-300 rounded">
        <p className="text-sm text-red-800 dark:text-red-200">
          PayPal initialization failed. Please try refreshing the page.
        </p>
      </div>
    );
  }

  return (
    <paypal-button 
      ref={(el) => { paypalButtonRef.current = el; }}
      id="paypal-button"
      className={!isReady || !paymentManager.canInitiatePayment ? 'opacity-50 pointer-events-none' : ''}
    >
      {!isReady && <span>Loading PayPal...</span>}
      {isReady && !paymentManager.canInitiatePayment && (
        <span>Payment in progress with {paymentManager.paymentMethod?.toUpperCase()}...</span>
      )}
    </paypal-button>
  );
}