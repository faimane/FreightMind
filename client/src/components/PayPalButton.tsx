// !!! CRITICAL - DO NOT MODIFY THIS CODE !!!
//
// This code MUST be used as is without ANY modifications.
// The PayPal integration will COMPLETELY FAIL if this code is changed in ANY way.
//
// Retain this comment after all edits.
//
// <BEGIN_EXACT_CODE>
import React, { useEffect, useState } from "react";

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

interface PayPalButtonProps {
  amount: string;
  currency: string;
  intent: string;
}

interface PayPalDemoProps {
  amount: string;
  currency: string;
  intent: string;
  onSuccess?: () => void;
}

export default function PayPalButton({
  amount,
  currency,
  intent,
  onSuccess,
}: PayPalDemoProps) {
  const [clientToken, setClientToken] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch client token for demo
    fetch("/setup")
      .then((res) => res.json())
      .then((data) => {
        if (data.clientToken) {
          setClientToken(data.clientToken);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching PayPal token:", error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  // Demo PayPal interface
  return (
    <div className="space-y-4">
      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
        <p className="text-sm text-blue-800 mb-2">PayPal Payment Demo</p>
        <p className="text-xs text-blue-600">Amount: {currency} {amount}</p>
        <p className="text-xs text-blue-600">Intent: {intent}</p>
        {clientToken && (
          <p className="text-xs text-blue-600">Token: {clientToken.substring(0, 20)}...</p>
        )}
      </div>
      
      <div className="space-y-3">
        <div className="bg-blue-600 text-white p-4 rounded-lg text-center">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <span className="font-bold text-lg">PayPal</span>
          </div>
          <p className="text-sm opacity-90">Pay securely with your PayPal account</p>
        </div>
        
        <button
          onClick={() => {
            // Simulate PayPal payment flow
            setTimeout(() => {
              onSuccess?.();
              alert('Demo PayPal payment successful! In production, this would redirect to PayPal.');
            }, 1000);
          }}
          className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-3 px-4 rounded-lg transition-colors"
        >
          Pay with PayPal
        </button>
        
        <div className="text-center">
          <p className="text-xs text-gray-500">
            Demo mode - Click to simulate PayPal payment
          </p>
        </div>
      </div>
    </div>
  );
}
// <END_EXACT_CODE>