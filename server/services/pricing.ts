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
  crmCustomers?: number; // CRM customer limit
  aiLevel?: 'basic' | 'advanced' | 'unlimited'; // AI optimization level
  multilingual?: boolean; // Multilingual support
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

// FreightMind Plans - Updated to match subscription system requirements
export const PRICING_PLANS: Record<string, PricingPlan> = {
  starter: {
    name: 'Starter',
    price: 25,
    features: {
      shipments: 5, // 5 shipments per month
      drivers: 1,
      depots: 1,
      api: false, // No API access
    }
  },
  pro: {
    name: 'Pro',
    price: 35,
    features: {
      shipments: 100, // 100 shipments per month
      drivers: 5,
      depots: 3,
      api: true, // Basic API access
    }
  },
  business: {
    name: 'Business',
    price: 89,
    features: {
      shipments: 500, // 500 shipments per month
      drivers: 50, // Unlimited in practice
      depots: 10, // Unlimited in practice
      api: true, // Full API access
    },
    dedicatedSupport: true,
    integrationHelp: true,
    SLA: true,
  }
};

// Enterprise overage rates (different from standard add-on rates)
export const ENTERPRISE_OVERAGE_RATES = {
  shipments: 0.10,
  drivers: 5.00,
  warehouses: 10.00,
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

  // Use Enterprise rates if it's Enterprise plan, otherwise use standard rates
  let shipmentRate, vehicleRate, depotRate;
  if (planName === 'enterprise') {
    shipmentRate = ENTERPRISE_OVERAGE_RATES.shipments;
    vehicleRate = ENTERPRISE_OVERAGE_RATES.drivers;
    depotRate = ENTERPRISE_OVERAGE_RATES.warehouses;
  } else {
    shipmentRate = PRICING_CONFIG.shipment;
    vehicleRate = PRICING_CONFIG.vehicle;
    depotRate = PRICING_CONFIG.warehouse;
  }

  // Calculate costs
  const shipmentCost = shipmentOverage * shipmentRate;
  const vehicleCost = vehicleOverage * vehicleRate;
  const depotCost = depotOverage * depotRate;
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
 * Calculate Enterprise overage breakdown (specialized function)
 */
export function calculateEnterpriseOverage(usage: UsageEstimate) {
  const { shipments = 0, vehicles: drivers = 0, depots: warehouses = 0 } = usage;
  const limits = PRICING_PLANS.enterprise.features;
  const rates = ENTERPRISE_OVERAGE_RATES;

  const extraShipments = Math.max(0, shipments - limits.shipments);
  const extraDrivers = Math.max(0, drivers - limits.drivers);
  const extraWarehouses = Math.max(0, warehouses - limits.depots);

  const shipmentCost = extraShipments * rates.shipments;
  const driverCost = extraDrivers * rates.drivers;
  const warehouseCost = extraWarehouses * rates.warehouses;

  const totalOverage = shipmentCost + driverCost + warehouseCost;

  return {
    overageBreakdown: {
      extraShipments,
      extraDrivers,
      extraWarehouses,
      shipmentCost: Number(shipmentCost.toFixed(2)),
      driverCost: Number(driverCost.toFixed(2)),
      warehouseCost: Number(warehouseCost.toFixed(2))
    },
    totalOverage: Number(totalOverage.toFixed(2))
  };
}

/**
 * Check if a plan includes AI features based on subscription requirements
 */
export function planIncludesAI(planName: string): boolean {
  // All plans include AI but different levels
  return true; // Basic AI for Starter, Advanced for Pro, Unlimited for Business
}

/**
 * Get AI level for a plan
 */
export function getAiLevel(planName: string): 'basic' | 'advanced' | 'unlimited' {
  switch(planName.toLowerCase()) {
    case 'starter': return 'basic';
    case 'pro': return 'advanced';
    case 'business': return 'unlimited';
    default: return 'basic';
  }
}

/**
 * Check if a user has AI access (includes admin override for development)
 * DEVELOPMENT MODE: All users have AI access
 */
export function userHasAiAccess(planName: string, userRole?: string): boolean {
  // DEVELOPMENT MODE: Grant all users full access to test all features
  return true;
}

/**
 * Check if a plan includes API access based on subscription requirements
 */
export function planIncludesAPI(planName: string): boolean {
  // Only Pro and Business plans include API access
  return planName.toLowerCase() !== 'starter';
}

/**
 * Check if a plan includes full API access
 */
export function planIncludesFullAPI(planName: string): boolean {
  // Only Business plan includes full API access
  return planName.toLowerCase() === 'business';
}

/**
 * Check if a plan includes multilingual support
 */
export function planIncludesMultilingual(planName: string): boolean {
  // Only Business plan includes multilingual (8 languages)
  return planName.toLowerCase() === 'business';
}

/**
 * Get CRM customer limit for a plan
 */
export function getCrmCustomerLimit(planName: string): number | null {
  switch(planName.toLowerCase()) {
    case 'starter': return null; // No CRM access
    case 'pro': return 100;
    case 'business': return 1000;
    default: return null;
  }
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