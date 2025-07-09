// !!! CRITICAL - DO NOT MODIFY THIS CODE !!!
//
// This code MUST be used as is without ANY modifications.
// The PayPal integration will COMPLETELY FAIL if this code is changed in ANY way.
//
// Retain this comment after all edits.
//
// <BEGIN_EXACT_CODE>
import React, { useEffect } from "react";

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

export default function PayPalButton({
  amount,
  currency,
  intent,
}: PayPalButtonProps) {
  const createOrder = async (data: any, actions: any) => {
    const orderPayload = {
      amount: amount,
      currency: currency,
      intent: intent,
    };
    const response = await fetch("/order", {
      credentials: 'include',
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload),
    });
    const output = await response.json();
    return output.id;
  };

  const captureOrder = async (orderId: string) => {
    const response = await fetch(`/order/${orderId}/capture`, {
      credentials: 'include',
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });
    const data = await response.json();

    return data;
  };

  const onApprove = async (data: any, actions: any) => {
    console.log("onApprove", data);
    const orderData = await captureOrder(data.orderID);
    console.log("Capture result", orderData);
    
    // Notify backend of successful payment
    try {
      const response = await fetch('/api/payments/paypal-success', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          orderID: data.orderID,
          payerID: data.payerID
        })
      });
      
      if (response.ok) {
        // Reload the page to update subscription status
        window.location.reload();
      }
    } catch (error) {
      console.error('Failed to notify backend of PayPal success:', error);
    }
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
          // Use production PayPal Web SDK with live client ID
          const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
          if (!clientId) {
            throw new Error("PayPal Client ID not configured");
          }
          script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=USD&intent=capture&vault=false&commit=true`;
          script.async = true;
          script.onload = () => {
            // Give the SDK time to initialize
            setTimeout(() => {
              console.log("PayPal SDK loaded, checking components...");
              console.log("window.paypal:", !!(window as any).paypal);
              console.log("window.paypal.Buttons:", !!(window as any).paypal?.Buttons);
              initPayPal();
            }, 500);
          };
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
      console.log("Initializing PayPal SDK...");
      console.log("PayPal available:", !!(window as any).paypal);
      console.log("PayPal.Buttons available:", !!(window as any).paypal?.Buttons);
      
      if (!(window as any).paypal) {
        throw new Error("PayPal SDK not loaded");
      }
      
      if (!(window as any).paypal.Buttons) {
        throw new Error("PayPal Buttons component not available");
      }
      
      // Use standard PayPal Buttons for production
      const paypalButtonsComponent = (window as any).paypal.Buttons({
        createOrder: createOrder,
        onApprove: onApprove,
        onCancel: onCancel,
        onError: onError,
        style: {
          layout: 'vertical',
          color: 'blue',
          shape: 'rect',
          label: 'paypal'
        }
      });

      const paypalButton = document.getElementById("paypal-button");
      if (paypalButton) {
        paypalButton.innerHTML = '';
        await paypalButtonsComponent.render('#paypal-button');
        console.log("PayPal button rendered successfully");
      } else {
        console.error("PayPal button container not found");
      }
    } catch (e) {
      console.error("PayPal initialization error:", e);
    }
  };

  return <div id="paypal-button" style={{ minHeight: '50px' }}></div>;
}
// <END_EXACT_CODE>