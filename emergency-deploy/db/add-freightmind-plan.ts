import { db } from './index';
import { subscriptionPlans } from '@shared/schema';
import { eq } from 'drizzle-orm';

/**
 * Add the FreightMind Core plan ($29/month with 7-day trial)
 */
async function addFreightMindPlan() {
  try {
    console.log('Adding FreightMind Core subscription plan...');

    // Check if the plan already exists
    const existingPlan = await db.query.subscriptionPlans.findFirst({
      where: eq(subscriptionPlans.name, 'FreightMind Core')
    });

    if (existingPlan) {
      console.log('✓ FreightMind Core plan already exists');
      return;
    }

    // Create the new plan
    const newPlan = {
      name: 'FreightMind Core',
      description: 'Complete logistics management platform with AI-powered insights and document generation',
      monthlyPrice: 29,
      yearlyPrice: 290, // 10 months price (2 months free)
      features: JSON.stringify([
        'Unlimited shipments',
        'Unlimited drivers/vehicles',
        'Unlimited warehouses',
        'Advanced shipment tracking',
        'AI-powered route optimization',
        'Intelligent shipping recommendations',
        'Automated document generation',
        'Multi-language support',
        'Real-time GPS tracking',
        'Email & SMS notifications',
        'Advanced reporting & analytics',
        '7-day free trial'
      ]),
      maxDrivers: null, // Unlimited
      maxWarehouses: null, // Unlimited
      maxShipmentsPerMonth: null, // Unlimited
      maxIntegrations: null, // Unlimited
      includesAiRecommendations: true,
      includesDeviceTracking: true,
      includesApiSyncing: true,
      includesAdminDashboard: true,
      isActive: true
    };

    await db.insert(subscriptionPlans).values(newPlan);
    console.log('✓ FreightMind Core plan created successfully');
    console.log('  - Monthly price: $29');
    console.log('  - 7-day free trial included');
    console.log('  - AI recommendations enabled');
    console.log('  - Document generation enabled');
  } catch (error) {
    console.error('Error adding FreightMind plan:', error);
    throw error;
  }
}

// Run the script if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  addFreightMindPlan()
    .then(() => {
      console.log('Plan creation completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Plan creation failed:', error);
      process.exit(1);
    });
}

export { addFreightMindPlan };