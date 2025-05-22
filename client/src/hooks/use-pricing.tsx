import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

export interface PricingConfig {
  shipment: number;
  vehicle: number;
  warehouse: number;
  apiBase: number;
  aiEngine: number;
}

export interface PlanFeatures {
  shipments: number;
  drivers: number;
  depots: number;
  api: boolean;
}

export interface PricingPlan {
  name: string;
  price: number | string;
  features: PlanFeatures;
  unlimited?: boolean;
  dedicatedSupport?: boolean;
  integrationHelp?: boolean;
  SLA?: boolean;
}

export interface UsageEstimate {
  shipments?: number;
  vehicles?: number;
  depots?: number;
  aiShipments?: number;
}

export interface BillBreakdown {
  shipmentCost: number;
  vehicleCost: number;
  depotCost: number;
  aiCost: number;
  basePlanCost: number;
  total: number;
  overages: {
    shipments: number;
    vehicles: number;
    depots: number;
  };
}

export function usePricing() {
  return useQuery<{
    config: PricingConfig;
    plans: Record<string, PricingPlan>;
  }>({
    queryKey: ["/api/pricing"],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function usePricingEstimate() {
  return useMutation({
    mutationFn: async ({ plan, usage }: { plan: string; usage: UsageEstimate }) => {
      const response = await apiRequest("POST", "/api/pricing/estimate", { plan, usage });
      return response.json();
    },
  });
}

export function useFeatureAccess(feature: string) {
  return useQuery<{
    feature: string;
    plan: string;
    hasAccess: boolean;
    upgradeRequired: boolean;
  }>({
    queryKey: ["/api/pricing/features", feature],
    enabled: !!feature,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

export function usePlanLimits() {
  return useQuery<{
    plan: string;
    limits: PlanFeatures;
    pricing: PricingConfig;
  }>({
    queryKey: ["/api/pricing/limits"],
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useUsageCheck() {
  return useMutation({
    mutationFn: async (currentUsage: UsageEstimate) => {
      const response = await apiRequest("POST", "/api/pricing/usage-check", { currentUsage });
      return response.json();
    },
  });
}

// Helper to check if AI features are available
export function useAIAccess() {
  return useFeatureAccess("ai");
}

// Helper to check if API access is available
export function useAPIAccess() {
  return useFeatureAccess("api");
}