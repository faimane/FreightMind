type PlanName = 'starter' | 'pro' | 'business' | 'enterprise';
type BillingPeriod = 'monthly' | 'annual';

const PAYPAL_PLAN_IDS: Record<PlanName, Record<BillingPeriod, string>> = {
  starter: {
    monthly: process.env.PAYPAL_PLAN_STARTER_MONTHLY || '',
    annual:  process.env.PAYPAL_PLAN_STARTER_ANNUAL  || '',
  },
  pro: {
    monthly: process.env.PAYPAL_PLAN_PRO_MONTHLY || '',
    annual:  process.env.PAYPAL_PLAN_PRO_ANNUAL  || '',
  },
  business: {
    monthly: process.env.PAYPAL_PLAN_BUSINESS_MONTHLY || '',
    annual:  process.env.PAYPAL_PLAN_BUSINESS_ANNUAL  || '',
  },
  enterprise: {
    monthly: process.env.PAYPAL_PLAN_ENTERPRISE_MONTHLY || '',
    annual:  process.env.PAYPAL_PLAN_ENTERPRISE_ANNUAL  || '',
  },
};

export function getPayPalPlanId(plan: string, period: string): string {
  const p = plan.toLowerCase() as PlanName;
  const b = period.toLowerCase() as BillingPeriod;
  const id = PAYPAL_PLAN_IDS[p]?.[b];
  if (!id) throw new Error(`Missing PayPal plan ID for ${plan} ${period}`);
  return id;
}
