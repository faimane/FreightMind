import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useMemo } from "react";

// Types for subscription data
export type SubscriptionPlan = {
  id: number;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number | null;
  features: string | string[];
  maxDrivers: number | null;
  maxWarehouses: number | null;
  maxShipmentsPerMonth: number | null;
  maxIntegrations: number | null;
  includesAiRecommendations: boolean;
  includesDeviceTracking: boolean;
  includesApiSyncing: boolean;
  includesAdminDashboard: boolean;
  isActive: boolean;
  stripeProductId?: string;
  stripePriceId?: string;
  stripeYearlyPriceId?: string;
  paypalPlanId?: string;
  createdAt: string;
  updatedAt: string;
};

export type SubscriptionAddon = {
  id: number;
  name: string;
  description: string;
  type: 'vehicle' | 'warehouse' | 'shipment';
  unitPrice: number;
  isActive: boolean;
  stripeProductId?: string;
  stripePriceId?: string;
  paypalPlanId?: string;
  createdAt: string;
  updatedAt: string;
};

export type UserSubscription = {
  id: number;
  userId: number;
  planId: number;
  status: 'active' | 'canceled' | 'pending_approval' | 'suspended';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  canceledAt: string | null;
  billingCycle: 'monthly' | 'yearly';
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  paypalSubscriptionId: string | null;
  usedDriverCount: number;
  usedWarehouseCount: number;
  usedShipmentCount: number;
  usedIntegrationCount: number;
  usedAiCallCount: number;
  createdAt: string;
  updatedAt: string;
  plan?: SubscriptionPlan;
};

export type ResourceUsage = {
  hasReachedLimit: boolean;
  currentUsage: number;
  limit: number | 'unlimited';
};

/**
 * Hook to fetch all available subscription plans and add-ons
 */
export function useSubscriptionPlans() {
  const { data: plansData, isLoading: plansLoading, error: plansError } = useQuery({
    queryKey: ['/api/subscription/plans'],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
  
  const { data: addonsData, isLoading: addonsLoading, error: addonsError } = useQuery({
    queryKey: ['/api/subscription/addons'],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  return {
    plans: plansData as SubscriptionPlan[] || [],
    addons: addonsData as SubscriptionAddon[] || [],
    isLoading: plansLoading || addonsLoading,
    error: plansError || addonsError,
  };
}

/**
 * Hook to fetch the current user's subscription
 */
export function useCurrentSubscription() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['/api/subscription/current'],
    staleTime: 1000 * 60, // 1 minute
  });

  return {
    subscription: data as UserSubscription,
    isLoading,
    error,
  };
}

/**
 * Hook to fetch the user's payment history
 */
export function usePaymentHistory() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['/api/subscription/payments'],
    staleTime: 1000 * 60, // 1 minute
  });

  return {
    payments: data,
    isLoading,
    error,
  };
}

/**
 * Hook to check if the user has reached resource limits
 */
export function useResourceLimits() {
  const { toast } = useToast();
  
  const checkResourceLimit = async (resourceType: 'drivers' | 'warehouses' | 'shipments' | 'integrations') => {
    try {
      const response = await apiRequest('GET', `/api/subscription/limits/${resourceType}`);
      if (!response.ok) {
        throw new Error('Failed to check resource limits');
      }
      return await response.json();
    } catch (error) {
      toast({
        title: 'Error checking resource limits',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
      return {
        hasReachedLimit: false,
        currentUsage: 0,
        limit: 'unlimited',
      };
    }
  };

  return {
    checkDriverLimit: () => checkResourceLimit('drivers'),
    checkWarehouseLimit: () => checkResourceLimit('warehouses'),
    checkShipmentLimit: () => checkResourceLimit('shipments'),
    checkIntegrationLimit: () => checkResourceLimit('integrations'),
  };
}

/**
 * Hook for Stripe payment operations
 */
export function useStripePayment() {
  const { toast } = useToast();
  
  // Create a payment intent
  const createPaymentIntentMutation = useMutation({
    mutationFn: async (data: { 
      planId: number, 
      billingCycle: 'monthly' | 'yearly', 
      amount: number,
      additionalVehicles?: number,
      additionalWarehouses?: number,
      additionalShipments?: number
    }) => {
      const response = await apiRequest('POST', '/api/payments/stripe/create-payment-intent', data);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create payment intent');
      }
      return await response.json();
    },
    onError: (error) => {
      toast({
        title: 'Payment setup failed',
        description: error instanceof Error ? error.message : 'Failed to set up payment method',
        variant: 'destructive',
      });
    },
  });

  // Create a subscription
  const createSubscriptionMutation = useMutation({
    mutationFn: async (data: { 
      planId: number;
      billingCycle: 'monthly' | 'yearly';
      paymentMethodId: string;
    }) => {
      const response = await apiRequest('POST', '/api/subscription/create', data);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create subscription');
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/current'] });
    },
    onError: (error) => {
      toast({
        title: 'Subscription creation failed',
        description: error instanceof Error ? error.message : 'Failed to create subscription',
        variant: 'destructive',
      });
    },
  });

  // Cancel subscription
  const cancelSubscriptionMutation = useMutation({
    mutationFn: async (data: { subscriptionId: string; cancelImmediately?: boolean }) => {
      const response = await apiRequest('POST', '/api/subscription/cancel', data);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to cancel subscription');
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/current'] });
      toast({
        title: 'Subscription canceled',
        description: 'Your subscription has been successfully canceled.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Cancellation failed',
        description: error instanceof Error ? error.message : 'Failed to cancel subscription',
        variant: 'destructive',
      });
    },
  });

  // Activate subscription after successful payment
  const activateSubscriptionMutation = useMutation({
    mutationFn: async (data: { 
      paymentIntentId: string;
      planId: number;
      billingCycle: 'monthly' | 'yearly';
    }) => {
      const response = await apiRequest('POST', '/api/subscription/activate', data);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to activate subscription');
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/current'] });
      toast({
        title: 'Subscription activated',
        description: 'Your subscription has been successfully activated.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Subscription activation failed',
        description: error instanceof Error ? error.message : 'Failed to activate subscription',
        variant: 'destructive',
      });
    },
  });

  return {
    createPaymentIntent: createPaymentIntentMutation.mutateAsync,
    createSubscription: createSubscriptionMutation.mutateAsync,
    cancelSubscription: cancelSubscriptionMutation.mutateAsync,
    activateSubscription: activateSubscriptionMutation.mutateAsync,
    isCreatingPaymentIntent: createPaymentIntentMutation.isPending,
    isCreatingSubscription: createSubscriptionMutation.isPending,
    isCancelingSubscription: cancelSubscriptionMutation.isPending,
    isActivatingSubscription: activateSubscriptionMutation.isPending,
  };
}

/**
 * Hook for PayPal payment operations
 */
export function usePayPalPayment() {
  const { toast } = useToast();
  
  // Get client token for PayPal SDK
  const { 
    data: clientTokenResponse, 
    isLoading: isLoadingClientToken 
  } = useQuery({
    queryKey: ['/api/payments/paypal/client-token'],
    staleTime: 1000 * 60 * 10, // 10 minutes
    retry: 2
  });
  
  // Extract information about PayPal availability and client token
  const { clientToken, isPayPalEnabled } = useMemo(() => {
    if (!clientTokenResponse) return { clientToken: undefined, isPayPalEnabled: false };
    
    try {
      // Check if it's an object with PayPal status information
      if (typeof clientTokenResponse === 'object') {
        // Use type assertion to help TypeScript understand the structure
        const tokenResponse = clientTokenResponse as { 
          clientToken?: string;
          paypalEnabled?: boolean;
        };
        
        const paypalEnabled = 'paypalEnabled' in tokenResponse 
          ? !!tokenResponse.paypalEnabled
          : true;
          
        // Special handling for disabled/error tokens
        if (tokenResponse.clientToken === 'DISABLED' || 
            tokenResponse.clientToken === 'ERROR' || 
            tokenResponse.clientToken === 'UNAVAILABLE') {
          return { 
            clientToken: undefined, 
            isPayPalEnabled: false 
          };
        }
        
        return { 
          clientToken: tokenResponse.clientToken,
          isPayPalEnabled: paypalEnabled
        };
      }
      
      // Special handling for string-based disabled markers
      if (clientTokenResponse === 'DISABLED' || 
          clientTokenResponse === 'ERROR' || 
          clientTokenResponse === 'UNAVAILABLE') {
        return { 
          clientToken: undefined, 
          isPayPalEnabled: false 
        };
      }
      
      // Otherwise, use the response directly (should be a string token)
      return {
        clientToken: clientTokenResponse,
        isPayPalEnabled: true
      };
    } catch (e) {
      console.error("Error processing client token:", e);
      return { 
        clientToken: undefined, 
        isPayPalEnabled: false 
      };
    }
  }, [clientTokenResponse]);

  // Create order
  const createOrderMutation = useMutation({
    mutationFn: async (data: { amount: number; currency?: string }) => {
      console.log("Creating PayPal order with data:", data);
      try {
        const response = await apiRequest('POST', '/api/payments/paypal/create-order', {
          ...data,
          currency: data.currency || 'USD',
        });
        
        if (!response.ok) {
          console.error("PayPal order creation failed with status:", response.status);
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `Failed to create PayPal order: ${response.statusText}`);
        }
        
        const responseData = await response.json();
        console.log("PayPal order created successfully:", responseData);
        return responseData;
      } catch (error) {
        console.error("Error in PayPal order creation:", error);
        throw error;
      }
    },
    onError: (error) => {
      console.error("PayPal order mutation error:", error);
      toast({
        title: 'PayPal order creation failed',
        description: error instanceof Error ? error.message : 'Failed to create PayPal order',
        variant: 'destructive',
      });
    },
  });

  // Capture order
  const captureOrderMutation = useMutation({
    mutationFn: async (orderId: string) => {
      console.log("Capturing PayPal order:", orderId);
      try {
        const response = await apiRequest('POST', `/api/payments/paypal/capture-order/${orderId}`);
        
        if (!response.ok) {
          console.error("PayPal order capture failed with status:", response.status);
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `Failed to capture PayPal order: ${response.statusText}`);
        }
        
        const responseData = await response.json();
        console.log("PayPal order captured successfully:", responseData);
        return responseData;
      } catch (error) {
        console.error("Error in PayPal order capture:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log("PayPal capture successful, updating subscription data");
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/current'] });
      toast({
        title: 'Payment Successful',
        description: 'Your PayPal payment has been processed successfully.',
      });
    },
    onError: (error) => {
      console.error("PayPal capture mutation error:", error);
      toast({
        title: 'PayPal payment failed',
        description: error instanceof Error ? error.message : 'Failed to complete PayPal payment',
        variant: 'destructive',
      });
    },
  });

  // Create PayPal subscription
  const createSubscriptionMutation = useMutation({
    mutationFn: async (data: { 
      planId: number;
      billingCycle: 'monthly' | 'yearly';
    }) => {
      const response = await apiRequest('POST', '/api/payments/paypal/create-subscription', data);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create PayPal subscription');
      }
      return await response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/current'] });
      // Redirect to PayPal approval URL
      if (data.approvalUrl) {
        window.location.href = data.approvalUrl;
      }
    },
    onError: (error) => {
      toast({
        title: 'PayPal subscription failed',
        description: error instanceof Error ? error.message : 'Failed to create PayPal subscription',
        variant: 'destructive',
      });
    },
  });

  // Cancel PayPal subscription
  const cancelSubscriptionMutation = useMutation({
    mutationFn: async (data: { subscriptionId: string; reason?: string }) => {
      const response = await apiRequest('POST', '/api/payments/paypal/cancel-subscription', data);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to cancel PayPal subscription');
      }
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/current'] });
      toast({
        title: 'Subscription canceled',
        description: 'Your PayPal subscription has been successfully canceled.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Cancellation failed',
        description: error instanceof Error ? error.message : 'Failed to cancel PayPal subscription',
        variant: 'destructive',
      });
    },
  });

  return {
    clientToken,
    isPayPalEnabled,
    isLoadingClientToken,
    createOrder: createOrderMutation.mutateAsync,
    captureOrder: captureOrderMutation.mutateAsync,
    createSubscription: createSubscriptionMutation.mutateAsync,
    cancelSubscription: cancelSubscriptionMutation.mutateAsync,
    isCreatingOrder: createOrderMutation.isPending,
    isCapturingOrder: captureOrderMutation.isPending,
    isCreatingSubscription: createSubscriptionMutation.isPending,
    isCancelingSubscription: cancelSubscriptionMutation.isPending,
  };
}