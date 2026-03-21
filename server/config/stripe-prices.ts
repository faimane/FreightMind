export type PlanName = 'starter' | 'pro' | 'business' | 'enterprise';
export type BillingPeriod = 'monthly' | 'yearly';

const PLAN_ALIASES: Record<string, PlanName> = {
  starter: 'starter',
  basic: 'starter',
  pro: 'pro',
  plus: 'pro',
  business: 'business',
  premium: 'business',
  enterprise: 'enterprise',
};

export function normalizePlanName(name: string): PlanName {
  const normalized = PLAN_ALIASES[name.toLowerCase()];
  if (!normalized) throw new Error(`Unknown plan name: "${name}"`);
  return normalized;
}

export function getStripePrice(plan: string, period: BillingPeriod): string {
  const planName = normalizePlanName(plan);
  const suffix = period === 'yearly' ? 'ANNUAL' : 'MONTHLY';
  const key = `STRIPE_PRICE_${planName.toUpperCase()}_${suffix}`;
  const priceId = process.env[key];
  if (!priceId) {
    throw new Error(`Missing Stripe price ID: ${key}. Add it to your .env file.`);
  }
  return priceId;
}

export const PLAN_AMOUNTS: Record<PlanName, { monthly: number; annual: number }> = {
  starter:    { monthly: 49,  annual: 490  },
  pro:        { monthly: 99,  annual: 990  },
  business:   { monthly: 199, annual: 1990 },
  enterprise: { monthly: 499, annual: 4990 },
};
