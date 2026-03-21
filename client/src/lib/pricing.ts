/**
 * Client-side pricing feature helpers.
 * Mirrors server/services/pricing.ts — keep in sync.
 */

export interface PlanFeaturesMap {
  basic_routing:      boolean;
  elevation_3d:       boolean;
  weather_live:       boolean;
  traffic_live:       boolean;
  ai_predictive:      boolean;
  analytics_advanced: boolean;
  api_access:         boolean;
  multilingual:       boolean;
  crm:                boolean;
  crm_limit:          number;
  white_label:        boolean;
  sla:                boolean;
  dedicated_support:  boolean;
  onboarding:         boolean;
  export_documents:   boolean;
}

const PLAN_FEATURES: Record<string, PlanFeaturesMap> = {
  starter: {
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
  pro: {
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
  business: {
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
  enterprise: {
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
};

const PLAN_ORDER = ['starter', 'pro', 'business', 'enterprise'] as const;

export function getPlanFeatures(planId: string): PlanFeaturesMap {
  const key = planId?.toLowerCase() ?? 'starter';
  return PLAN_FEATURES[key] ?? PLAN_FEATURES.starter;
}

export function hasFeature(planId: string, feature: keyof PlanFeaturesMap): boolean {
  return Boolean(getPlanFeatures(planId)[feature]);
}

export function getRequiredPlan(feature: keyof PlanFeaturesMap): string {
  for (const plan of PLAN_ORDER) {
    if (hasFeature(plan, feature)) return plan;
  }
  return 'enterprise';
}

export const PLAN_DISPLAY: Record<string, string> = {
  starter:    'Starter',
  pro:        'Pro',
  business:   'Business',
  enterprise: 'Enterprise',
};
