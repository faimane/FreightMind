import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface PaymentMethod {
  available: boolean;
  publicKey?: string | null;
  clientId?: string | null;
}

interface PaymentMethods {
  stripe: PaymentMethod;
  paypal: PaymentMethod;
}

export const usePaymentMethods = () => {
  return useQuery({
    queryKey: ['/api/payment/methods'],
    queryFn: async (): Promise<PaymentMethods> => {
      const response = await apiRequest('GET', '/api/payment/methods');
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
};

export const useAvailablePaymentMethods = () => {
  const { data, isLoading, error } = usePaymentMethods();

  const availableMethods = {
    stripe: data?.stripe?.available || false,
    paypal: data?.paypal?.available || false,
    any: (data?.stripe?.available || false) || (data?.paypal?.available || false)
  };

  return {
    ...availableMethods,
    isLoading,
    error,
    data
  };
};