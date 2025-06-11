import { db } from './index.js';
import { subscriptionPlans } from '@shared/schema.ts';
import { eq } from 'drizzle-orm';

/**
 * Initialize subscription plans in the database
 */
async function initializeSubscriptionPlans() {
  console.log('Initializing subscription plans...');

  try {
    // Basic Plan - $39/month, 150 shipments, no AI
    const basicPlan = {
      name: 'basic',
      description: 'Perfect for small businesses getting started with logistics management',
      monthlyPrice: 39.00,
      isActive: true,
      maxShipmentsPerMonth: 150,
      includesAiRecommendations: false,
      includesDeviceTracking: true,
      includesApiSyncing: true,
      includesAdminDashboard: false,
      maxDrivers: 5,
      maxWarehouses: 2,
      maxIntegrations: 3
    };

    // Plus Plan - $69/month, 350 shipments, includes AI
    const plusPlan = {
      name: 'plus',
      description: 'Advanced features for growing businesses with AI-powered recommendations',
      monthlyPrice: 69.00,
      isActive: true,
      maxShipmentsPerMonth: 350,
      includesAiRecommendations: true,
      includesDeviceTracking: true,
      includesApiSyncing: true,
      includesAdminDashboard: true,
      maxDrivers: 15,
      maxWarehouses: 5,
      maxIntegrations: 10
    };

    // Check if plans already exist
    const existingBasic = await db.query.subscriptionPlans.findFirst({
      where: eq(subscriptionPlans.name, 'basic')
    });

    const existingPlus = await db.query.subscriptionPlans.findFirst({
      where: eq(subscriptionPlans.name, 'plus')
    });

    // Insert Basic plan if it doesn't exist
    if (!existingBasic) {
      await db.insert(subscriptionPlans).values(basicPlan);
      console.log('✓ Basic plan created');
    } else {
      console.log('✓ Basic plan already exists');
    }

    // Insert Plus plan if it doesn't exist
    if (!existingPlus) {
      await db.insert(subscriptionPlans).values(plusPlan);
      console.log('✓ Plus plan created');
    } else {
      console.log('✓ Plus plan already exists');
    }

    console.log('Subscription plans initialization completed!');
  } catch (error) {
    console.error('Error initializing subscription plans:', error);
    throw error;
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  initializeSubscriptionPlans()
    .then(() => {
      console.log('Done');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Failed:', error);
      process.exit(1);
    });
}

export { initializeSubscriptionPlans };