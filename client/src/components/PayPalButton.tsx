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
  const createOrder = async () => {
    const orderPayload = {
      amount: amount,
      currency: currency,
      intent: intent,
    };
    const response = await fetch("/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload),
    });
    const output = await response.json();
    return { orderId: output.id };
  };

  const captureOrder = async (orderId: string) => {
    const response = await fetch(`/order/${orderId}/capture`, {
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
    const orderData = await captureOrder(data.orderId);
    console.log("Capture result", orderData);
    onSuccess?.();
  };

  const onCancel = async (data: any) => {
    console.log("onCancel", data);
  };

  const onError = async (data: any) => {
    console.log("onError", data);
  };

  useEffect(() => {
    const loadPayPalSDK = async () => {
      try {
        if (!(window as any).paypal) {
          const script = document.createElement("script");
          script.src = "https://www.paypal.com/sdk/js?client-id=" + 
            (import.meta.env.VITE_PAYPAL_CLIENT_ID || "demo") + 
            "&currency=USD";
          script.async = true;
          script.onload = () => initPayPal();
          document.body.appendChild(script);
        } else {
          await initPayPal();
        }
      } catch (e) {
        console.error("Failed to load PayPal SDK", e);
      }
    };

    loadPayPalSDK();
  }, []);

  const initPayPal = async () => {
    try {
      if ((window as any).paypal) {
        (window as any).paypal.Buttons({
          createOrder: async () => {
            const orderData = await createOrder();
            return orderData.orderId;
          },
          onApprove: async (data: any) => {
            return await onApprove(data);
          },
          onCancel: onCancel,
          onError: onError,
          style: {
            layout: 'vertical',
            color: 'blue',
            shape: 'rect',
            label: 'paypal'
          }
        }).render('#paypal-button');
      }
    } catch (e) {
      console.error("PayPal initialization error:", e);
    }
  };

  return (
    <div className="space-y-4">
      <div id="paypal-button" className="min-h-[50px]"></div>
      <div className="text-sm text-gray-600 text-center">
        Secure PayPal checkout
      </div>
    </div>
  );
}
// <END_EXACT_CODE>