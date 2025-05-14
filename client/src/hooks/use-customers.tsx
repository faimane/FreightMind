import { useQuery } from "@tanstack/react-query";

export interface Customer {
  id: number;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  address?: string;
  notes?: string;
  externalId?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Hook to fetch customers from the API
 */
export function useCustomers() {
  return useQuery<Customer[]>({
    queryKey: ['/api/customers'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}