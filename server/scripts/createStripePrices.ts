/**
 * Stripe Price Setup Script
 * Run once manually: npx tsx server/scripts/createStripePrices.ts
 *
 * Creates 8 recurring prices (monthly + annual) for the 4 FreightMind plans.
 * Copy the output price IDs into your .env file.
 */

import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

const PLANS = [
  { id: 'starter',    name: 'Starter',    monthly: 4900,  annual: 49000  },
  { id: 'pro',        name: 'Pro',        monthly: 9900,  annual: 99000  },
  { id: 'business',   name: 'Business',   monthly: 19900, annual: 199000 },
  { id: 'enterprise', name: 'Enterprise', monthly: 49900, annual: 499000 },
];

async function main() {
  console.log('Creating FreightMind Stripe products & prices...\n');

  const output: Record<string, string> = {};

  for (const plan of PLANS) {
    // Create or retrieve product
    const product = await stripe.products.create({
      name: `FreightMind ${plan.name}`,
      metadata: { plan_id: plan.id },
    });
    console.log(`✓ Product: ${product.name} (${product.id})`);

    // Monthly price
    const monthly = await stripe.prices.create({
      product: product.id,
      unit_amount: plan.monthly,
      currency: 'usd',
      recurring: { interval: 'month' },
      nickname: `${plan.name} Monthly`,
      metadata: { plan_id: plan.id, billing: 'monthly' },
    });
    const monthlyKey = `STRIPE_PRICE_${plan.id.toUpperCase()}_MONTHLY`;
    output[monthlyKey] = monthly.id;
    console.log(`  ↳ Monthly  $${plan.monthly / 100}/mo → ${monthly.id}`);

    // Annual price
    const annual = await stripe.prices.create({
      product: product.id,
      unit_amount: plan.annual,
      currency: 'usd',
      recurring: { interval: 'year' },
      nickname: `${plan.name} Annual`,
      metadata: { plan_id: plan.id, billing: 'annual' },
    });
    const annualKey = `STRIPE_PRICE_${plan.id.toUpperCase()}_ANNUAL`;
    output[annualKey] = annual.id;
    console.log(`  ↳ Annual   $${plan.annual / 100}/yr  → ${annual.id}`);
  }

  console.log('\n═══════════════════════════════════════════');
  console.log('Add these to your .env file:');
  console.log('═══════════════════════════════════════════');
  for (const [key, value] of Object.entries(output)) {
    console.log(`${key}=${value}`);
  }
}

main().catch((err) => {
  console.error('Failed to create Stripe prices:', err);
  process.exit(1);
});
