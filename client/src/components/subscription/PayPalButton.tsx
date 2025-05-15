import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { usePayPalPayment } from "@/hooks/use-subscription";
import { useToast } from "@/hooks/use-toast";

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
  const { createOrder, captureOrder } = usePayPalPayment();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handlePayment = async () => {
    try {
      setIsLoading(true);
      console.log("Creating PayPal order...");
      
      // 1. Create order
      const orderPayload = {
        amount: parseFloat(amount),
        currency,
      };
      
      const orderResult = await createOrder(orderPayload);
      
      if (!orderResult || !orderResult.id) {
        throw new Error("Failed to create PayPal order");
      }
      
      console.log("PayPal order created:", orderResult.id);
      
      // 2. Redirect to PayPal checkout
      if (orderResult.links) {
        const approvalLink = orderResult.links.find((link: any) => link.rel === "approve");
        if (approvalLink && approvalLink.href) {
          console.log("Redirecting to PayPal approval page:", approvalLink.href);
          window.location.href = approvalLink.href;
          return;
        }
      }
      
      // 3. If no redirect link, open in new window
      window.open(`https://www.sandbox.paypal.com/checkoutnow?token=${orderResult.id}`, '_blank');
      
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
        disabled={isLoading}
      >
        Checkout with PayPal
      </button>
    </div>
  );
};

export default PayPalButton;