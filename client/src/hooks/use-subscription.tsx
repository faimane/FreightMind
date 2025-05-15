import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "./use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export type SubscriptionPlan = {
  id: number;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number | null;
  features: string;
  maxDrivers: number | null;
  maxWarehouses: number | null;
  maxShipmentsPerMonth: number | null;
  maxIntegrations: number | null;
  includesAiRecommendations: boolean;
  includesDeviceTracking: boolean;
  includesApiSyncing: boolean;
  includesAdminDashboard: boolean;
  isActive: boolean;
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

export type PaymentTransaction = {
  id: number;
  userId: number;
  subscriptionId: number | null;
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed';
  paymentMethod: 'stripe' | 'paypal';
  paymentIntentId: string | null;
  paypalOrderId: string | null;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type ResourceUsage = {
  hasReachedLimit: boolean;
  currentUsage: number;
  limit: number | 'unlimited';
};

export function useSubscriptionPlans() {
  return useQuery<SubscriptionPlan[]>({
    queryKey: ['/api/subscription/plans'],
  });
}

export function useCurrentSubscription() {
  return useQuery<UserSubscription>({
    queryKey: ['/api/subscription/current'],
  });
}

export function usePaymentHistory() {
  return useQuery<PaymentTransaction[]>({
    queryKey: ['/api/subscription/payment-history'],
  });
}

export function useResourceLimits() {
  const { toast } = useToast();
  
  const checkLimitsMutation = useMutation({
    mutationFn: async (resourceType: 'drivers' | 'warehouses' | 'shipments' | 'integrations') => {
      const response = await apiRequest('POST', '/api/subscription/check-limits', { resourceType });
      return response.json() as Promise<ResourceUsage>;
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Could not check resource limits. Please try again.",
        variant: "destructive",
      });
    }
  });
  
  const incrementUsageMutation = useMutation({
    mutationFn: async (resourceType: 'drivers' | 'warehouses' | 'shipments' | 'integrations' | 'ai_calls') => {
      const response = await apiRequest('POST', '/api/subscription/increment-usage', { resourceType });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/current'] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Could not update usage. Please try again.",
        variant: "destructive",
      });
    }
  });
  
  return {
    checkLimits: checkLimitsMutation.mutateAsync,
    incrementUsage: incrementUsageMutation.mutateAsync,
    isChecking: checkLimitsMutation.isPending,
    isIncrementing: incrementUsageMutation.isPending,
  };
}

export function useStripePayment() {
  const { toast } = useToast();
  
  const createPaymentIntentMutation = useMutation({
    mutationFn: async ({ amount, currency = "USD" }: { amount: number, currency?: string }) => {
      const response = await apiRequest('POST', '/api/payments/stripe/create-payment-intent', { 
        amount, 
        currency 
      });
      return response.json() as Promise<{ clientSecret: string }>;
    },
    onError: (error) => {
      toast({
        title: "Payment Error",
        description: "Could not initiate payment. Please try again.",
        variant: "destructive",
      });
    }
  });
  
  const createSubscriptionMutation = useMutation({
    mutationFn: async ({ 
      planId, 
      paymentMethodId, 
      billingCycle = "monthly" 
    }: { 
      planId: number, 
      paymentMethodId: string, 
      billingCycle?: 'monthly' | 'yearly' 
    }) => {
      const response = await apiRequest('POST', '/api/payments/stripe/create-subscription', { 
        planId, 
        paymentMethodId, 
        billingCycle 
      });
      return response.json() as Promise<{ 
        subscriptionId: string, 
        clientSecret: string 
      }>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/current'] });
      toast({
        title: "Success",
        description: "Your subscription has been created. Completing payment...",
      });
    },
    onError: (error) => {
      toast({
        title: "Subscription Error",
        description: "Could not create subscription. Please try again.",
        variant: "destructive",
      });
    }
  });
  
  const cancelSubscriptionMutation = useMutation({
    mutationFn: async ({ 
      subscriptionId, 
      cancelImmediately = false 
    }: { 
      subscriptionId: string, 
      cancelImmediately?: boolean 
    }) => {
      const response = await apiRequest('POST', '/api/payments/stripe/cancel-subscription', { 
        subscriptionId, 
        cancelImmediately 
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/current'] });
      toast({
        title: "Subscription Canceled",
        description: "Your subscription has been canceled.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Could not cancel subscription. Please try again.",
        variant: "destructive",
      });
    }
  });
  
  return {
    createPaymentIntent: createPaymentIntentMutation.mutateAsync,
    createSubscription: createSubscriptionMutation.mutateAsync,
    cancelSubscription: cancelSubscriptionMutation.mutateAsync,
    isCreatingPaymentIntent: createPaymentIntentMutation.isPending,
    isCreatingSubscription: createSubscriptionMutation.isPending,
    isCancelingSubscription: cancelSubscriptionMutation.isPending,
  };
}

export function usePayPalPayment() {
  const { toast } = useToast();
  
  const getClientTokenQuery = useQuery<{ clientToken: string }>({
    queryKey: ['/api/payments/paypal/client-token'],
  });
  
  const createOrderMutation = useMutation({
    mutationFn: async ({ amount, currency = "USD" }: { amount: number, currency?: string }) => {
      const response = await apiRequest('POST', '/api/payments/paypal/create-order', { 
        amount, 
        currency 
      });
      return response.json();
    },
    onError: (error) => {
      toast({
        title: "Payment Error",
        description: "Could not create PayPal order. Please try again.",
        variant: "destructive",
      });
    }
  });
  
  const captureOrderMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const response = await apiRequest('POST', `/api/payments/paypal/capture-order/${orderId}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Payment Successful",
        description: "Your PayPal payment has been completed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Payment Error",
        description: "Could not capture PayPal order. Please try again.",
        variant: "destructive",
      });
    }
  });
  
  const createSubscriptionMutation = useMutation({
    mutationFn: async (planId: number) => {
      const response = await apiRequest('POST', '/api/payments/paypal/create-subscription', { planId });
      return response.json() as Promise<{ 
        id: string, 
        approvalUrl: string 
      }>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/current'] });
    },
    onError: (error) => {
      toast({
        title: "Subscription Error",
        description: "Could not create PayPal subscription. Please try again.",
        variant: "destructive",
      });
    }
  });
  
  const cancelSubscriptionMutation = useMutation({
    mutationFn: async ({ 
      subscriptionId, 
      reason 
    }: { 
      subscriptionId: string, 
      reason?: string 
    }) => {
      const response = await apiRequest('POST', '/api/payments/paypal/cancel-subscription', { 
        subscriptionId, 
        reason 
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/current'] });
      toast({
        title: "Subscription Canceled",
        description: "Your PayPal subscription has been canceled.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Could not cancel PayPal subscription. Please try again.",
        variant: "destructive",
      });
    }
  });
  
  return {
    clientToken: getClientTokenQuery.data?.clientToken,
    isLoadingClientToken: getClientTokenQuery.isLoading,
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