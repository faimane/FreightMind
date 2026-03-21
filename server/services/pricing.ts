/**
 * FreightMind Pricing Service
 * Feature-based plan differentiation — no truck/shipment/depot limits.
 * Zero existing customers — clean implementation only.
 */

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
  crm_limit:           number;  // Infinity = unlimited, 0 = no CRM
  white_label:         boolean;
  sla:                 boolean;
  dedicated_support:   boolean;
  onboarding:          boolean;
  export_documents:    boolean;
}

// ---------------------------------------------------------------------------
// Plan definitions
// ---------------------------------------------------------------------------
export interface Plan {
  name:           string;
  price_monthly:  number;
  price_annual:   number;
  trucks:         number;    // Infinity — all plans unlimited
  shipments:      number;    // Infinity — all plans unlimited
  depots:         number;    // Infinity — all plans unlimited
  users:          number;    // Infinity — all plans unlimited
  features:       PlanFeaturesMap;
}

export const PLANS: Record<string, Plan> = {
  starter: {
    name:          "Starter",
    price_monthly: 49,
    price_annual:  490,
    trucks:        Infinity,
    shipments:     Infinity,
    depots:        Infinity,
    users:         Infinity,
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
      export_documents:   true,
    },
  },

  pro: {
    name:          "Pro",
    price_monthly: 99,
    price_annual:  990,
    trucks:        Infinity,
    shipments:     Infinity,
    depots:        Infinity,
    users:         Infinity,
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
      export_documents:   true,
    },
  },

  business: {
    name:          "Business",
    price_monthly: 199,
    price_annual:  1990,
    trucks:        Infinity,
    shipments:     Infinity,
    depots:        Infinity,
    users:         Infinity,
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
      export_documents:   true,
    },
  },

  enterprise: {
    name:          "Enterprise",
    price_monthly: 499,
    price_annual:  4990,
    trucks:        Infinity,
    shipments:     Infinity,
    depots:        Infinity,
    users:         Infinity,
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
      export_documents:   true,
    },
  },
};

// ---------------------------------------------------------------------------
// Core helpers
// ---------------------------------------------------------------------------

/**
 * Returns the features object for a given plan ID.
 * Falls back to starter features for unknown plans.
 */
export function getPlanFeatures(planId: string): PlanFeaturesMap {
  const key = planId?.toLowerCase() ?? 'starter';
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
 * Returns the price for a plan by billing cycle.
 */
export function getPlanPrice(planId: string, billing: 'monthly' | 'annual'): number {
  const key = planId?.toLowerCase() ?? 'starter';
  const plan = PLANS[key] ?? PLANS.starter;
  return billing === 'annual' ? plan.price_annual : plan.price_monthly;
}

// ---------------------------------------------------------------------------
// Backwards-compat shims (used by existing routes — safe to keep)
// ---------------------------------------------------------------------------

/** @deprecated Use hasFeature(planId, 'ai_predictive') instead */
export function planIncludesAI(planName: string): boolean {
  return hasFeature(planName, 'ai_predictive');
}

/** @deprecated Use hasFeature(planId, 'api_access') instead */
export function planIncludesAPI(planName: string): boolean {
  return hasFeature(planName, 'api_access');
}

/** @deprecated Use hasFeature(planId, 'api_access') instead */
export function planIncludesFullAPI(planName: string): boolean {
  return hasFeature(planName, 'api_access');
}

/** @deprecated Use hasFeature(planId, 'multilingual') instead */
export function planIncludesMultilingual(planName: string): boolean {
  return hasFeature(planName, 'multilingual');
}

/** Returns AI tier label for display purposes. */
export function getAiLevel(planName: string): 'basic' | 'advanced' | 'unlimited' {
  const key = planName?.toLowerCase() ?? 'starter';
  switch (key) {
    case 'business':
    case 'enterprise': return 'unlimited';
    case 'pro':        return 'advanced';
    default:           return 'basic';
  }
}

/** All users have AI access (development mode). */
export function userHasAiAccess(_planName: string, _userRole?: string): boolean {
  return true;
}

/** Returns CRM limit or null if CRM not available. */
export function getCrmCustomerLimit(planName: string): number | null {
  const features = getPlanFeatures(planName);
  if (!features.crm) return null;
  return features.crm_limit === Infinity ? null : features.crm_limit;
}

/**
 * Usage limits — all plans are unlimited, so this always returns not exceeded.
 * @deprecated No usage limits exist. Kept for backwards compatibility.
 */
export function checkUsageLimits(
  _planName: string,
  _usage: { shipments?: number; vehicles?: number; depots?: number },
): { exceeded: boolean; overages: Record<string, number> } {
  return { exceeded: false, overages: {} };
}

/**
 * Returns the minimum plan name that includes a given feature.
 * Iterates in order: starter → pro → business → enterprise.
 */
export function getRequiredPlan(feature: string): string {
  const planOrder = ['starter', 'pro', 'business', 'enterprise'] as const;
  for (const plan of planOrder) {
    if (hasFeature(plan, feature as keyof PlanFeaturesMap)) {
      return plan;
    }
  }
  return 'enterprise';
}

/**
 * Flat plan config used by some billing display routes.
 * price reflects monthly price.
 */
export const PRICING_PLANS: Record<string, { name: string; price: number }> = {
  starter:   { name: PLANS.starter.name,    price: PLANS.starter.price_monthly },
  pro:       { name: PLANS.pro.name,        price: PLANS.pro.price_monthly },
  business:  { name: PLANS.business.name,   price: PLANS.business.price_monthly },
  enterprise:{ name: PLANS.enterprise.name, price: PLANS.enterprise.price_monthly },
};
