import React, { useEffect, useState } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import { usePayPalPayment } from "@/hooks/use-subscription";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface PayPalButtonProps {
  amount: string;
  currency: string;
  intent: string;
  onApprove?: (data: any) => void;
}

// A simplified PayPal button component that uses a more direct approach
const PayPalButton: React.FC<PayPalButtonProps> = ({
  amount,
  currency,
  intent,
  onApprove
}) => {
  const { createOrder, captureOrder, clientToken, isPayPalEnabled, isLoadingClientToken } = usePayPalPayment();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Check for PayPal connection issues
  useEffect(() => {
    // Clear any previous errors when the token status changes
    setError(null);
    
    // If we're still loading the token, don't show an error yet
    if (isLoadingClientToken) return;
    
    // If PayPal is explicitly disabled, show that message
    if (isPayPalEnabled === false) {
      setError("PayPal payments are currently unavailable. Please choose a different payment method.");
      return;
    }
    
    // If we've finished loading but don't have a token, there's a connection issue
    if (!clientToken) {
      setError("Unable to connect to PayPal services. Please try again later or choose a different payment method.");
    }
  }, [clientToken, isPayPalEnabled, isLoadingClientToken]);

  const handlePayment = async () => {
    try {
      setIsLoading(true);
      console.log("Creating PayPal order...", { amount, currency });
      
      // Validate amount is a proper number
      const numericAmount = parseFloat(amount);
      if (isNaN(numericAmount) || numericAmount <= 0) {
        throw new Error("Invalid amount. Amount must be a positive number.");
      }
      
      // 1. Create order
      const orderPayload = {
        amount: numericAmount,
        currency: currency || "USD",
      };
      
      console.log("Sending order payload:", orderPayload);
      const orderResult = await createOrder(orderPayload);
      
      if (!orderResult || !orderResult.id) {
        console.error("Invalid order result:", orderResult);
        throw new Error("Failed to create PayPal order: Missing order ID");
      }
      
      console.log("PayPal order created successfully:", orderResult.id);
      
      // 2. Redirect to PayPal checkout
      if (orderResult.links && Array.isArray(orderResult.links)) {
        const approvalLink = orderResult.links.find((link: any) => link.rel === "approve");
        if (approvalLink && approvalLink.href) {
          console.log("Redirecting to PayPal approval page:", approvalLink.href);
          window.location.href = approvalLink.href;
          return;
        } else {
          console.warn("No approval link found in PayPal response:", orderResult.links);
        }
      } else {
        console.warn("No links array in PayPal response:", orderResult);
      }
      
      // 3. Fallback - direct to PayPal with the token
      const redirectUrl = `https://www.sandbox.paypal.com/checkoutnow?token=${orderResult.id}`;
      console.log("Fallback: Redirecting to PayPal sandbox directly:", redirectUrl);
      window.location.href = redirectUrl;
      
    } catch (error) {
      console.error("PayPal payment error:", error);
      toast({
        title: "Payment Error",
        description: error instanceof Error ? error.message : "Failed to process PayPal payment",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingClientToken) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
        <span>Connecting to PayPal...</span>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="mb-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Connection Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        
        <button
          onClick={() => window.location.reload()}
          className="mt-4 bg-secondary hover:bg-secondary/90 text-secondary-foreground py-2 px-6 rounded-md font-medium flex items-center justify-center w-full h-12">
          Try Again
        </button>
      </div>
    );
  }
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
        <span>Processing payment...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <button
        onClick={handlePayment}
        className="bg-[#0070ba] hover:bg-[#003087] text-white py-2 px-6 rounded-md font-medium flex items-center justify-center w-full h-12"
        disabled={isLoading || !clientToken}
      >
        Checkout with PayPal
      </button>
      <p className="text-sm text-muted-foreground mt-2 text-center">
        You'll be securely redirected to PayPal to complete your payment.
      </p>
    </div>
  );
};

export default PayPalButton;