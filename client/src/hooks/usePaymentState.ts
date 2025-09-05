import { useState, useCallback, useRef, useEffect } from 'react';

export type PaymentMethod = 'stripe' | 'paypal' | null;
export type PaymentState = 'idle' | 'processing' | 'success' | 'error';

interface PaymentStateManager {
  paymentMethod: PaymentMethod;
  paymentState: PaymentState;
  errorMessage: string | null;
  canInitiatePayment: boolean;
  startPayment: (method: PaymentMethod) => boolean;
  completePayment: () => void;
  failPayment: (error: string) => void;
  resetPayment: () => void;
}

export const usePaymentState = (): PaymentStateManager => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(null);
  const [paymentState, setPaymentState] = useState<PaymentState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const resetTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Clear any existing timeout on unmount
  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
      }
    };
  }, []);

  const canInitiatePayment = paymentState === 'idle';

  const startPayment = useCallback((method: PaymentMethod): boolean => {
    if (!canInitiatePayment) {
      console.warn(`Cannot start ${method} payment: already processing ${paymentMethod}`);
      return false;
    }

    setPaymentMethod(method);
    setPaymentState('processing');
    setErrorMessage(null);
    
    // Clear any existing timeout
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }

    console.log(`Payment started with ${method}`);
    return true;
  }, [canInitiatePayment, paymentMethod]);

  const completePayment = useCallback(() => {
    console.log(`Payment completed with ${paymentMethod}`);
    setPaymentState('success');
    setErrorMessage(null);
    
    // Auto-reset after success (longer timeout for success state)
    resetTimeoutRef.current = setTimeout(() => {
      setPaymentMethod(null);
      setPaymentState('idle');
      setErrorMessage(null);
    }, 5000);
  }, [paymentMethod]);

  const failPayment = useCallback((error: string) => {
    console.error(`Payment failed with ${paymentMethod}:`, error);
    setPaymentState('error');
    setErrorMessage(error);
    
    // Auto-reset after error (shorter timeout for error state)
    resetTimeoutRef.current = setTimeout(() => {
      setPaymentMethod(null);
      setPaymentState('idle');
      setErrorMessage(null);
    }, 3000);
  }, [paymentMethod]);

  const resetPayment = useCallback(() => {
    console.log('Payment state reset');
    setPaymentMethod(null);
    setPaymentState('idle');
    setErrorMessage(null);
    
    // Clear any existing timeout
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }
  }, []);

  return {
    paymentMethod,
    paymentState,
    errorMessage,
    canInitiatePayment,
    startPayment,
    completePayment,
    failPayment,
    resetPayment,
  };
};