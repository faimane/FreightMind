/**
 * FreightMind Pricing Service
 * Implements the new flexible pay-per-use pricing structure
 */

export interface PricingConfig {
  shipment: number; // USD per shipment
  vehicle: number;  // USD per driver/vehicle
  warehouse: number; // USD per depot
  apiBase: number; // Base API access monthly
  aiEngine: number; // AI per shipment optional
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

// FreightMind Pricing Configuration
export const PRICING_CONFIG: PricingConfig = {
  shipment: 0.10, // USD per shipment
  vehicle: 4.99,  // USD per driver/vehicle
  warehouse: 29.00, // USD per depot
  apiBase: 49.00, // Base API access monthly
  aiEngine: 0.07, // AI per shipment optional
};

// FreightMind Plans
export const PRICING_PLANS: Record<string, PricingPlan> = {
  starter: {
    name: 'Starter',
    price: 49,
    features: {
      shipments: 50,
      drivers: 5,
      depots: 1,
      api: false,
    }
  },
  growth: {
    name: 'Growth',
    price: 129,
    features: {
      shipments: 200,
      drivers: 20,
      depots: 3,
      api: true,
    }
  },
  enterprise: {
    name: 'Enterprise',
    price: 'custom',
    features: {
      shipments: -1, // unlimited
      drivers: -1,   // unlimited
      depots: -1,    // unlimited
      api: true,
    },
    unlimited: true,
    dedicatedSupport: true,
    integrationHelp: true,
    SLA: true,
  }
};

/**
 * Calculate estimated bill based on usage
 */
export function calculateBill(
  planName: string,
  usage: UsageEstimate
): BillBreakdown {
  const plan = PRICING_PLANS[planName];
  if (!plan || typeof plan.price !== 'number') {
    throw new Error('Invalid plan or custom pricing required');
  }

  const {
    shipments = 0,
    vehicles = 0,
    depots = 0,
    aiShipments = 0
  } = usage;

  // Calculate overages beyond plan limits
  const shipmentOverage = Math.max(0, shipments - plan.features.shipments);
  const vehicleOverage = Math.max(0, vehicles - plan.features.drivers);
  const depotOverage = Math.max(0, depots - plan.features.depots);

  // Calculate costs
  const shipmentCost = shipmentOverage * PRICING_CONFIG.shipment;
  const vehicleCost = vehicleOverage * PRICING_CONFIG.vehicle;
  const depotCost = depotOverage * PRICING_CONFIG.warehouse;
  const aiCost = aiShipments * PRICING_CONFIG.aiEngine;
  const basePlanCost = plan.price;

  const total = basePlanCost + shipmentCost + vehicleCost + depotCost + aiCost;

  return {
    shipmentCost,
    vehicleCost,
    depotCost,
    aiCost,
    basePlanCost,
    total: Math.round(total * 100) / 100, // Round to 2 decimal places
    overages: {
      shipments: shipmentOverage,
      vehicles: vehicleOverage,
      depots: depotOverage,
    }
  };
}

/**
 * Check if a plan includes AI features
 */
export function planIncludesAI(planName: string): boolean {
  // Only Growth and Enterprise plans include AI recommendations
  return planName === 'growth' || planName === 'enterprise';
}

/**
 * Check if a plan includes API access
 */
export function planIncludesAPI(planName: string): boolean {
  const plan = PRICING_PLANS[planName];
  return plan?.features.api || false;
}

/**
 * Get feature limits for a plan
 */
export function getPlanLimits(planName: string): PlanFeatures | null {
  const plan = PRICING_PLANS[planName];
  return plan?.features || null;
}

/**
 * Check if usage exceeds plan limits
 */
export function checkUsageLimits(
  planName: string,
  usage: UsageEstimate
): { exceeded: boolean; overages: any } {
  const plan = PRICING_PLANS[planName];
  if (!plan) {
    return { exceeded: false, overages: {} };
  }

  const {
    shipments = 0,
    vehicles = 0,
    depots = 0
  } = usage;

  const overages = {
    shipments: Math.max(0, shipments - plan.features.shipments),
    vehicles: Math.max(0, vehicles - plan.features.drivers),
    depots: Math.max(0, depots - plan.features.depots),
  };

  const exceeded = overages.shipments > 0 || overages.vehicles > 0 || overages.depots > 0;

  return { exceeded, overages };
}