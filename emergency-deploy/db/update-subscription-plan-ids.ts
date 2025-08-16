import { db } from '.';
import { subscriptionPlans } from '@shared/schema';
import { eq } from 'drizzle-orm';

/**
 * This script updates existing subscription plans with Stripe and PayPal IDs
 */
async function updateSubscriptionPlans() {
  try {
    console.log('Updating subscription plans with payment provider IDs...');
    
    // Fetch existing plans
    const plans = await db.select().from(subscriptionPlans);
    
    for (const plan of plans) {
      // Generate placeholder IDs based on plan name
      // In a production environment, these would be real IDs from Stripe and PayPal
      // For testing/development purposes, we'll use predictable placeholders
      const planNameLower = plan.name.toLowerCase().replace(/\s+/g, '_');
      
      // Update the plan with payment provider IDs
      await db.update(subscriptionPlans)
        .set({
          stripeProductId: `prod_${planNameLower}_${Date.now()}`,
          stripePriceId: `price_${planNameLower}_monthly_${Date.now()}`,
          paypalPlanId: `PAYPAL_${planNameLower.toUpperCase()}_${Date.now()}`,
          updatedAt: new Date()
        })
        .where(eq(subscriptionPlans.id, plan.id));
      
      console.log(`Updated plan: ${plan.name}`);
    }
    
    console.log('All subscription plans updated successfully!');
    
    // Verify updates
    const updatedPlans = await db.select().from(subscriptionPlans);
    console.log('Updated plans:');
    console.table(updatedPlans.map(p => ({
      id: p.id,
      name: p.name,
      stripeProductId: p.stripeProductId,
      stripePriceId: p.stripePriceId,
      paypalPlanId: p.paypalPlanId
    })));

  } catch (error) {
    console.error('Error updating subscription plans:', error);
  }
}

// Run the script
updateSubscriptionPlans()
  .then(() => {
    console.log('Update script completed');
    process.exit(0);
  })
  .catch(error => {
    console.error('Script failed:', error);
    process.exit(1);
  });