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
    const response = await fetch("/api/paypal/order", {
      credentials: 'include',
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload),
    });
    const output = await response.json();
    return output.id;
  };

  const captureOrder = async (orderId: string) => {
    const response = await fetch(`/api/paypal/order/${orderId}/capture`, {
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
        // Get PayPal config from backend - use setup endpoint
        const response = await fetch('/api/paypal/setup');
        const config = await response.json();
        
        if (!config.clientId) {
          console.error('PayPal Client ID not configured');
          return;
        }
        
        console.log("Loading PayPal SDK with client ID:", config.clientId.substring(0, 10) + "...");
        
        // Remove existing PayPal script if present
        const existingScript = document.querySelector('script[src*="paypal.com/sdk/js"]');
        if (existingScript) {
          existingScript.remove();
        }
        
        if (!(window as any).paypal) {
          const script = document.createElement("script");
          script.src = `https://www.paypal.com/sdk/js?client-id=${config.clientId}&currency=USD&intent=capture`;
          script.async = true;
          script.onload = () => {
            console.log("PayPal SDK loaded successfully");
            setTimeout(initPayPal, 1000);
          };
          script.onerror = () => {
            console.error("Failed to load PayPal SDK script");
          };
          document.head.appendChild(script);
        } else {
          console.log("PayPal SDK already loaded");
          initPayPal();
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
        console.error("PayPal SDK not loaded");
        return;
      }
      
      if (!(window as any).paypal.Buttons) {
        console.error("PayPal Buttons component not available");
        return;
      }
      
      const paypalButton = document.getElementById("paypal-button");
      if (!paypalButton) {
        console.error("PayPal button container not found");
        return;
      }
      
      // Clear any existing content
      paypalButton.innerHTML = '';
      
      // Use standard PayPal Buttons for production
      const paypalButtonsComponent = (window as any).paypal.Buttons({
        createOrder: async (data: any, actions: any) => {
          console.log("Creating PayPal order...");
          return createOrder(data, actions);
        },
        onApprove: async (data: any, actions: any) => {
          console.log("PayPal payment approved");
          return onApprove(data, actions);
        },
        onCancel: (data: any) => {
          console.log("PayPal payment cancelled");
          onCancel(data);
        },
        onError: (err: any) => {
          console.error("PayPal payment error:", err);
          onError(err);
        },
        style: {
          layout: 'vertical',
          color: 'blue',
          shape: 'rect',
          label: 'paypal',
          height: 50
        }
      });

      // Render the PayPal button
      paypalButtonsComponent.render('#paypal-button').then(() => {
        console.log("PayPal button rendered successfully");
      }).catch((error: any) => {
        console.error("PayPal button render error:", error);
      });
      
    } catch (e) {
      console.error("PayPal initialization error:", e);
    }
  };

  return <div id="paypal-button" style={{ minHeight: '50px' }}></div>;
}
// <END_EXACT_CODE>