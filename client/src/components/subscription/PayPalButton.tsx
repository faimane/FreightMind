import React, { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { usePayPalPayment } from "@/hooks/use-subscription";
import { useToast } from "@/hooks/use-toast";

interface PayPalButtonProps {
  amount: string;
  currency: string;
  intent: string;
  onApprove?: (data: any) => void;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      "paypal-button": React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
    }
  }
}

const PayPalButton: React.FC<PayPalButtonProps> = ({
  amount,
  currency,
  intent,
  onApprove
}) => {
  const { clientToken, isLoadingClientToken, createOrder, captureOrder } = usePayPalPayment();
  const { toast } = useToast();

  const handleCreateOrder = async () => {
    try {
      const orderPayload = {
        amount: parseFloat(amount),
        currency,
      };
      
      const result = await createOrder(orderPayload);
      
      if (!result || !result.id) {
        throw new Error("Failed to create order");
      }
      
      return { orderId: result.id };
    } catch (error) {
      console.error("Error creating order:", error);
      toast({
        title: "Error",
        description: "Failed to create PayPal order. Please try again.",
        variant: "destructive"
      });
      throw error;
    }
  };

  const handleCaptureOrder = async (orderId: string) => {
    try {
      const result = await captureOrder(orderId);
      return result;
    } catch (error) {
      console.error("Error capturing order:", error);
      toast({
        title: "Error",
        description: "Failed to process your payment. Please try again.",
        variant: "destructive"
      });
      throw error;
    }
  };

  const handleOnApprove = async (data: any) => {
    try {
      console.log("PayPal payment approved", data);
      
      if (data.orderId) {
        const orderData = await handleCaptureOrder(data.orderId);
        
        toast({
          title: "Payment Successful",
          description: "Your subscription has been processed successfully.",
          variant: "default"
        });
        
        // Call the custom onApprove handler if provided
        if (onApprove) {
          onApprove(orderData);
        }
        
        // Redirect to success page
        window.location.href = "/subscription/success";
      }
    } catch (error) {
      console.error("Error processing approval:", error);
    }
  };

  const handleOnCancel = (data: any) => {
    console.log("Payment cancelled", data);
    toast({
      title: "Payment Cancelled",
      description: "Your payment was cancelled.",
      variant: "default"
    });
  };

  const handleOnError = (error: any) => {
    console.error("PayPal error", error);
    toast({
      title: "Payment Error",
      description: "An error occurred with your PayPal payment. Please try again.",
      variant: "destructive"
    });
  };

  useEffect(() => {
    if (!clientToken) return;
    
    const loadPayPalSDK = async () => {
      try {
        if (!(window as any).paypal) {
          const script = document.createElement("script");
          script.src = import.meta.env.PROD
            ? "https://www.paypal.com/web-sdk/v6/core"
            : "https://www.sandbox.paypal.com/web-sdk/v6/core";
          script.async = true;
          script.onload = () => initPayPal();
          document.body.appendChild(script);
        } else {
          await initPayPal();
        }
      } catch (e) {
        console.error("Failed to load PayPal SDK", e);
        toast({
          title: "Error",
          description: "Failed to load PayPal. Please try again.",
          variant: "destructive"
        });
      }
    };

    const initPayPal = async () => {
      try {
        if (!clientToken) return;
        
        const sdkInstance = await (window as any).paypal.createInstance({
          clientToken,
          components: ["paypal-payments"],
        });

        const paypalCheckout = sdkInstance.createPayPalOneTimePaymentSession({
          onApprove: handleOnApprove,
          onCancel: handleOnCancel,
          onError: handleOnError,
        });

        const onClick = async () => {
          try {
            const checkoutOptionsPromise = handleCreateOrder();
            await paypalCheckout.start(
              { paymentFlow: "auto" },
              checkoutOptionsPromise,
            );
          } catch (e) {
            console.error("PayPal checkout error:", e);
            toast({
              title: "Error",
              description: "Failed to start PayPal checkout. Please try again.",
              variant: "destructive"
            });
          }
        };

        const paypalButton = document.getElementById("paypal-button");

        if (paypalButton) {
          paypalButton.addEventListener("click", onClick);
        }

        return () => {
          if (paypalButton) {
            paypalButton.removeEventListener("click", onClick);
          }
        };
      } catch (e) {
        console.error("PayPal initialization error:", e);
        toast({
          title: "Error",
          description: "Failed to initialize PayPal. Please try again.",
          variant: "destructive"
        });
      }
    };

    loadPayPalSDK();
  }, [clientToken]);

  if (isLoadingClientToken) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
        <span>Loading PayPal...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <button
        id="paypal-button"
        className="bg-[#0070ba] hover:bg-[#003087] text-white py-2 px-6 rounded-md font-medium flex items-center justify-center w-full h-12"
      >
        Checkout with PayPal
      </button>
    </div>
  );
};

export default PayPalButton;