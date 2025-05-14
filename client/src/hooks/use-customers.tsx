import { useQuery } from "@tanstack/react-query";
import { Customer } from "@shared/schema";

/**
 * Hook for fetching customers from the API
 */
export function useCustomers() {
  return useQuery<Customer[]>({
    queryKey: ['/api/customers'],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook for fetching a single customer by ID
 */
export function useCustomer(id: number | undefined) {
  return useQuery<Customer>({
    queryKey: ['/api/customers', id],
    enabled: !!id, // Only fetch when ID is defined
  });
}