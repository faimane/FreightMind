Update the FreightMind codebase to use the new Stripe Price IDs for all subscription plans. Do NOT create new Stripe products or prices — only reference the existing Price IDs provided below.

## New Stripe Price IDs

```
STRIPE_PRICE_STARTER_MONTHLY=price_1TDE3vBBj51CzP1BhWFB7gx6
STRIPE_PRICE_STARTER_YEARLY=price_1TDEB1BBj51CzP1BqwVY6M2n

STRIPE_PRICE_PRO_MONTHLY=price_1TDE5RBBj51CzP1BcFzCgO6t
STRIPE_PRICE_PRO_YEARLY=price_1TDEAJBBj51CzP1BqnCiTOGt

STRIPE_PRICE_BUSINESS_MONTHLY=price_1TDE69BBj51CzP1BbHbwcIxR
STRIPE_PRICE_BUSINESS_YEARLY=price_1TDE9tBBj51CzP1BbcUQVDif

STRIPE_PRICE_ENTERPRISE_MONTHLY=price_1TDE6oBBj51CzP1B4rWhMUMg
STRIPE_PRICE_ENTERPRISE_YEARLY=price_1TDE9FBBj51CzP1BBjkyfxhW
```

## Tasks

### 1. Create or update config file
Create `server/config/stripe-prices.ts` with this exact content:

```typescript
export const STRIPE_PRICES = {
  starter: {
    monthly: process.env.STRIPE_PRICE_STARTER_MONTHLY || 'price_1TDE3vBBj51CzP1BhWFB7gx6',
    yearly:  process.env.STRIPE_PRICE_STARTER_YEARLY  || 'price_1TDEB1BBj51CzP1BqwVY6M2n',
  },
  pro: {
    monthly: process.env.STRIPE_PRICE_PRO_MONTHLY || 'price_1TDE5RBBj51CzP1BcFzCgO6t',
    yearly:  process.env.STRIPE_PRICE_PRO_YEARLY  || 'price_1TDEAJBBj51CzP1BqnCiTOGt',
  },
  business: {
    monthly: process.env.STRIPE_PRICE_BUSINESS_MONTHLY || 'price_1TDE69BBj51CzP1BbHbwcIxR',
    yearly:  process.env.STRIPE_PRICE_BUSINESS_YEARLY  || 'price_1TDE9tBBj51CzP1BbcUQVDif',
  },
  enterprise: {
    monthly: process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY || 'price_1TDE6oBBj51CzP1B4rWhMUMg',
    yearly:  process.env.STRIPE_PRICE_ENTERPRISE_YEARLY  || 'price_1TDE9FBBj51CzP1BBjkyfxhW',
  },
} as const;

export type PlanName = keyof typeof STRIPE_PRICES;
export type BillingPeriod = 'monthly' | 'yearly';

export function getStripePrice(plan: PlanName, period: BillingPeriod): string {
  return STRIPE_PRICES[plan][period];
}
```

### 2. Update all Stripe checkout/subscription references
Search the entire codebase for any hardcoded price IDs or old plan references such as:
- `price_` followed by any characters (old hardcoded IDs)
- `stripe.products.create(` — REMOVE any product/price creation calls entirely
- `stripe.prices.create(` — REMOVE any price creation calls entirely
- Any reference to old plan names or old amounts ($25, $35, $65, $85, $89)

Replace all with imports from `server/config/stripe-prices.ts` using `getStripePrice(plan, period)`.

### 3. Update pricing page UI
Update the frontend pricing page (`client/src/pages/pricing.tsx` or equivalent) with these 4 plans and a monthly/yearly toggle:

Plans:
- **Starter** — $49/month or $499/year — Basic AI route optimization. Smart routing, real-time traffic, fleet dashboard. 7-day free trial.
- **Pro** — $99/month or $950/year — 3D terrain elevation analysis, live weather adaptation, advanced dispatch. 7-day free trial. (Mark as RECOMMENDED)
- **Business** — $199/month or $1,999/year — AI predictive engine, full API access, 8 languages, priority support. 7-day free trial.
- **Enterprise** — $499/month or $4,999/year — White label, dedicated account manager, 99.9% SLA, WhatsApp support. Contact Sales button instead of trial.

When billing toggle is set to yearly, display:
- The yearly price (e.g. $499/year)
- Monthly equivalent in smaller text (e.g. ~$42/mo)
- A "Save 20%" badge on each card

### 4. Update Stripe checkout session creation
In the checkout/payment route (likely `server/routes/payments.ts` or `server/routes/stripe.ts`):

```typescript
import { getStripePrice, PlanName, BillingPeriod } from '../config/stripe-prices';

// In the checkout session creation:
const priceId = getStripePrice(plan as PlanName, period as BillingPeriod);

const session = await stripe.checkout.sessions.create({
  mode: 'subscription',
  payment_method_types: ['card'],
  line_items: [{ price: priceId, quantity: 1 }],
  success_url: `${process.env.FRONTEND_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
  cancel_url: `${process.env.FRONTEND_URL}/pricing`,
  subscription_data: {
    trial_period_days: 7,
    metadata: { plan, period },
  },
});
```

### 5. Add env variables to .env.example
Add these lines to `.env.example` (do NOT add to .env — those stay on EC2):

```
STRIPE_PRICE_STARTER_MONTHLY=price_1TDE3vBBj51CzP1BhWFB7gx6
STRIPE_PRICE_STARTER_YEARLY=price_1TDEB1BBj51CzP1BqwVY6M2n
STRIPE_PRICE_PRO_MONTHLY=price_1TDE5RBBj51CzP1BcFzCgO6t
STRIPE_PRICE_PRO_YEARLY=price_1TDEAJBBj51CzP1BqnCiTOGt
STRIPE_PRICE_BUSINESS_MONTHLY=price_1TDE69BBj51CzP1BbHbwcIxR
STRIPE_PRICE_BUSINESS_YEARLY=price_1TDE9tBBj51CzP1BbcUQVDif
STRIPE_PRICE_ENTERPRISE_MONTHLY=price_1TDE6oBBj51CzP1B4rWhMUMg
STRIPE_PRICE_ENTERPRISE_YEARLY=price_1TDE9FBBj51CzP1BBjkyfxhW
```

### 6. Archive old Stripe products via API (one-time cleanup)
Add a one-time script `scripts/cleanup-stripe.ts`:

```typescript
import Stripe from 'stripe';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const KEEP_PRICE_IDS = [
  'price_1TDE3vBBj51CzP1BhWFB7gx6',
  'price_1TDEB1BBj51CzP1BqwVY6M2n',
  'price_1TDE5RBBj51CzP1BcFzCgO6t',
  'price_1TDEAJBBj51CzP1BqnCiTOGt',
  'price_1TDE69BBj51CzP1BbHbwcIxR',
  'price_1TDE9tBBj51CzP1BbcUQVDif',
  'price_1TDE6oBBj51CzP1B4rWhMUMg',
  'price_1TDE9FBBj51CzP1BBjkyfxhW',
];

async function cleanup() {
  const products = await stripe.products.list({ limit: 100, active: true });
  for (const product of products.data) {
    const prices = await stripe.prices.list({ product: product.id, limit: 10 });
    const hasKeeperPrice = prices.data.some(p => KEEP_PRICE_IDS.includes(p.id));
    if (!hasKeeperPrice) {
      await stripe.products.update(product.id, { active: false });
      console.log(`Archived: ${product.name} (${product.id})`);
    }
  }
  console.log('Cleanup done.');
}

cleanup();
```

Run it once with: `npx ts-node scripts/cleanup-stripe.ts`

### 7. Build and verify
After all changes:
1. Run `npm run build` — fix any TypeScript errors
2. Confirm no `stripe.products.create` or `stripe.prices.create` calls remain in the codebase
3. Confirm the pricing page renders correctly with all 4 plans and the monthly/yearly toggle
4. Confirm checkout sessions use the correct Price IDs from the config file
