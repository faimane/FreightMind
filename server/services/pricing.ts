/**
 * FreightMind Pricing Service
 * Feature-based plan differentiation — no truck/shipment/depot limits.
 */

// ---------------------------------------------------------------------------
// LEGACY PLANS — DO NOT REMOVE
// These are grandfathered plans still active for existing subscribers.
// ---------------------------------------------------------------------------
export const LEGACY_PLANS: Record<string, { name: string; price: number }> = {
  starter_legacy: { name: "Starter (Legacy)", price: 25 },
  pro_legacy:     { name: "Pro (Legacy)",     price: 35 },
  business_legacy:{ name: "Business (Legacy)",price: 89 },
};

// ---------------------------------------------------------------------------
// Feature definitions
// ---------------------------------------------------------------------------
export interface PlanFeaturesMap {
  basic_routing:       boolean;
  elevation_3d:        boolean;
  weather_live:        boolean;
  traffic_live:        boolean;
  ai_predictive:       boolean;
  analytics_advanced:  boolean;
  api_access:          boolean;
  multilingual:        boolean;
  crm:                 boolean;
  crm_limit:           number;  // Infinity = unlimited
  white_label:         boolean;
  sla:                 boolean;
  dedicated_support:   boolean;
  onboarding:          boolean;
}

// ---------------------------------------------------------------------------
// Plan definitions
// ---------------------------------------------------------------------------
export interface Plan {
  name: string;
  price: number;
  billing: 'monthly';
  trucks: number;      // Infinity
  shipments: number;   // Infinity
  depots: number;      // Infinity
  features: PlanFeaturesMap;
}

export const PLANS: Record<string, Plan> = {
  starter: {
    name: "Starter",
    price: 49,
    billing: "monthly",
    trucks: Infinity,
    shipments: Infinity,
    depots: Infinity,
    features: {
      basic_routing:      true,
      elevation_3d:       false,
      weather_live:       false,
      traffic_live:       false,
      ai_predictive:      false,
      analytics_advanced: false,
      api_access:         false,
      multilingual:       false,
      crm:                false,
      crm_limit:          0,
      white_label:        false,
      sla:                false,
      dedicated_support:  false,
      onboarding:         false,
    },
  },

  pro: {
    name: "Pro",
    price: 99,
    billing: "monthly",
    trucks: Infinity,
    shipments: Infinity,
    depots: Infinity,
    features: {
      basic_routing:      true,
      elevation_3d:       true,
      weather_live:       true,
      traffic_live:       true,
      ai_predictive:      false,
      analytics_advanced: false,
      api_access:         false,
      multilingual:       false,
      crm:                true,
      crm_limit:          500,
      white_label:        false,
      sla:                false,
      dedicated_support:  false,
      onboarding:         false,
    },
  },

  business: {
    name: "Business",
    price: 199,
    billing: "monthly",
    trucks: Infinity,
    shipments: Infinity,
    depots: Infinity,
    features: {
      basic_routing:      true,
      elevation_3d:       true,
      weather_live:       true,
      traffic_live:       true,
      ai_predictive:      true,
      analytics_advanced: true,
      api_access:         true,
      multilingual:       true,
      crm:                true,
      crm_limit:          Infinity,
      white_label:        false,
      sla:                false,
      dedicated_support:  false,
      onboarding:         false,
    },
  },

  enterprise: {
    name: "Enterprise",
    price: 499,
    billing: "monthly",
    trucks: Infinity,
    shipments: Infinity,
    depots: Infinity,
    features: {
      basic_routing:      true,
      elevation_3d:       true,
      weather_live:       true,
      traffic_live:       true,
      ai_predictive:      true,
      analytics_advanced: true,
      api_access:         true,
      multilingual:       true,
      crm:                true,
      crm_limit:          Infinity,
      white_label:        true,
      sla:                true,
      dedicated_support:  true,
      onboarding:         true,
    },
  },
};

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

/**
 * Returns the features object for a given plan ID.
 * Falls back to starter features for unknown plans.
 */
export function getPlanFeatures(planId: string): PlanFeaturesMap {
  const key = planId?.toLowerCase() ?? "starter";
  return (PLANS[key] ?? PLANS.starter).features;
}

/**
 * Returns true if the given plan has the specified feature enabled.
 */
export function hasFeature(planId: string, feature: keyof PlanFeaturesMap): boolean {
  const features = getPlanFeatures(planId);
  return Boolean(features[feature]);
}

/**
 * Returns the price for a plan.
 * Annual billing = monthly × 10 (2 months free).
 */
export function getPlanPrice(planId: string, billing: 'monthly' | 'annual'): number {
  const key = planId?.toLowerCase() ?? "starter";
  const plan = PLANS[key] ?? PLANS.starter;
  return billing === 'annual' ? plan.price * 10 : plan.price;
}

/**
 * Check if a plan includes AI features.
 * Only business and enterprise have ai_predictive.
 */
export function planIncludesAI(planName: string): boolean {
  return hasFeature(planName, 'ai_predictive');
}

/**
 * Get AI level for a plan (kept for backwards compatibility).
 */
export function getAiLevel(planName: string): 'basic' | 'advanced' | 'unlimited' {
  const key = planName?.toLowerCase() ?? 'starter';
  switch (key) {
    case 'business':
    case 'enterprise': return 'unlimited';
    case 'pro':        return 'advanced';
    default:           return 'basic';
  }
}

/**
 * Check if a user has AI access.
 * DEVELOPMENT MODE: All users have AI access.
 */
export function userHasAiAccess(_planName: string, _userRole?: string): boolean {
  return true;
}

/**
 * Check if a plan includes API access.
 */
export function planIncludesAPI(planName: string): boolean {
  return hasFeature(planName, 'api_access');
}

/**
 * Check if a plan includes full API access (alias of planIncludesAPI).
 */
export function planIncludesFullAPI(planName: string): boolean {
  return hasFeature(planName, 'api_access');
}

/**
 * Check if a plan includes multilingual support.
 */
export function planIncludesMultilingual(planName: string): boolean {
  return hasFeature(planName, 'multilingual');
}

/**
 * Get CRM customer limit for a plan.
 * Returns null if CRM is not available.
 */
export function getCrmCustomerLimit(planName: string): number | null {
  const features = getPlanFeatures(planName);
  if (!features.crm) return null;
  return features.crm_limit === Infinity ? null : features.crm_limit;
}

/**
 * Get feature limits for a plan (backwards compat).
 */
export interface PlanFeatures {
  shipments: number;
  drivers: number;
  depots: number;
  api: boolean;
  crmCustomers?: number;
  aiLevel?: 'basic' | 'advanced' | 'unlimited';
  multilingual?: boolean;
}

export function getPlanLimits(planName: string): PlanFeatures {
  const features = getPlanFeatures(planName);
  return {
    shipments: Infinity,
    drivers: Infinity,
    depots: Infinity,
    api: features.api_access,
    crmCustomers: features.crm ? (features.crm_limit === Infinity ? undefined : features.crm_limit) : undefined,
    aiLevel: getAiLevel(planName),
    multilingual: features.multilingual,
  };
}

/**
 * Check if usage exceeds plan limits.
 * Since all plans are now unlimited, this always returns not exceeded.
 */
export function checkUsageLimits(
  _planName: string,
  _usage: { shipments?: number; vehicles?: number; depots?: number }
): { exceeded: boolean; overages: Record<string, number> } {
  return { exceeded: false, overages: {} };
}

// ---------------------------------------------------------------------------
// Backwards-compat aliases (used by billing routes)
// ---------------------------------------------------------------------------
export const PRICING_PLANS: Record<string, { name: string; price: number; features: PlanFeatures }> = {
  starter:  { name: PLANS.starter.name,  price: PLANS.starter.price,  features: getPlanLimits('starter') },
  pro:      { name: PLANS.pro.name,      price: PLANS.pro.price,      features: getPlanLimits('pro') },
  business: { name: PLANS.business.name, price: PLANS.business.price, features: getPlanLimits('business') },
  enterprise:{ name: PLANS.enterprise.name, price: PLANS.enterprise.price, features: getPlanLimits('enterprise') },
};

export interface PricingConfig {
  shipment: number;
  vehicle: number;
  warehouse: number;
  apiBase: number;
  aiEngine: number;
}

export const PRICING_CONFIG: PricingConfig = {
  shipment: 0,
  vehicle: 0,
  warehouse: 0,
  apiBase: 0,
  aiEngine: 0,
};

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
  overages: { shipments: number; vehicles: number; depots: number };
}

export function calculateBill(planName: string, _usage: UsageEstimate): BillBreakdown {
  const plan = PLANS[planName?.toLowerCase()] ?? PLANS.starter;
  return {
    shipmentCost: 0,
    vehicleCost: 0,
    depotCost: 0,
    aiCost: 0,
    basePlanCost: plan.price,
    total: plan.price,
    overages: { shipments: 0, vehicles: 0, depots: 0 },
  };
}

export const ENTERPRISE_OVERAGE_RATES = { shipments: 0, drivers: 0, warehouses: 0 };

export function calculateEnterpriseOverage(_usage: UsageEstimate) {
  return {
    overageBreakdown: {
      extraShipments: 0, extraDrivers: 0, extraWarehouses: 0,
      shipmentCost: 0,   driverCost: 0,   warehouseCost: 0,
    },
    totalOverage: 0,
  };
}
