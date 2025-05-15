import { db } from '../../db';
import { subscriptionPlans, userSubscriptions, paymentTransactions, users } from '@shared/schema';
import { eq, and, sql } from 'drizzle-orm';

/**
 * Initialize default subscription plans if they don't exist
 */
export async function initializeSubscriptionPlans() {
  try {
    // Check if plans already exist
    const existingPlans = await db.select().from(subscriptionPlans);
    
    if (existingPlans.length === 0) {
      // Define the three plan tiers based on the feature matrix
      const plans = [
        {
          name: 'Basic',
          description: 'Ideal for small businesses just starting with logistics tracking',
          monthlyPrice: 39,
          yearlyPrice: 390, // 10 months price (2 months free)
          features: JSON.stringify([
            'Shipment tracking with maps and events',
            'Limited vehicle management (up to 5 vehicles)',
            'Single warehouse management',
            'Multilingual UI support (8 languages)',
            'Basic reporting',
          ]),
          maxDrivers: 5,
          maxWarehouses: 1,
          maxShipmentsPerMonth: 100,
          maxIntegrations: 0,
          includesAiRecommendations: false,
          includesDeviceTracking: false,
          includesApiSyncing: false,
          includesAdminDashboard: false,
        },
        {
          name: 'Pro',
          description: 'Perfect for growing businesses with advanced logistics needs',
          monthlyPrice: 99,
          yearlyPrice: 990, // 10 months price (2 months free)
          features: JSON.stringify([
            'Unlimited shipment tracking',
            'Advanced vehicle & driver management (up to 50 vehicles)',
            'Multiple warehouse management (up to 5)',
            'Multilingual UI support (8 languages)',
            'Mobile tracking with device motion/network',
            'AI-powered route & packaging recommendations',
            'Advanced analytics dashboard',
            'API integration with 3 external systems',
          ]),
          maxDrivers: 50,
          maxWarehouses: 5,
          maxShipmentsPerMonth: 1000,
          maxIntegrations: 3,
          includesAiRecommendations: true,
          includesDeviceTracking: true,
          includesApiSyncing: true,
          includesAdminDashboard: true,
        },
        {
          name: 'Enterprise',
          description: 'Custom solution for large-scale logistics operations',
          monthlyPrice: 499,
          yearlyPrice: null, // Custom pricing
          features: JSON.stringify([
            'Unlimited shipment tracking & management',
            'Unlimited driver & vehicle management',
            'Unlimited warehouse management',
            'Multilingual UI support (8 languages)',
            'Premium device tracking capabilities',
            'Unlimited AI-powered recommendations',
            'Advanced analytics with custom reporting',
            'Unlimited API integrations',
            'Dedicated account support',
            'Custom feature development',
          ]),
          maxDrivers: null, // Unlimited
          maxWarehouses: null, // Unlimited
          maxShipmentsPerMonth: null, // Unlimited
          maxIntegrations: null, // Unlimited
          includesAiRecommendations: true,
          includesDeviceTracking: true,
          includesApiSyncing: true,
          includesAdminDashboard: true,
        }
      ];
      
      // Insert the default plans
      for (const plan of plans) {
        await db.insert(subscriptionPlans).values(plan);
      }
      
      console.log('Default subscription plans initialized');
    }
    
    return await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.isActive, true));
  } catch (error) {
    console.error('Error initializing subscription plans:', error);
    throw error;
  }
}

/**
 * Get all available subscription plans
 */
export async function getSubscriptionPlans() {
  return db.select().from(subscriptionPlans).where(eq(subscriptionPlans.isActive, true));
}

/**
 * Get a specific subscription plan by ID
 */
export async function getSubscriptionPlan(planId: number) {
  const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, planId));
  return plan;
}

/**
 * Get active subscription for a user
 */
export async function getUserSubscription(userId: number) {
  const [subscription] = await db.select().from(userSubscriptions)
    .where(and(
      eq(userSubscriptions.userId, userId),
      eq(userSubscriptions.status, 'active')
    ));
  
  if (subscription) {
    // Get plan details
    const [plan] = await db.select().from(subscriptionPlans)
      .where(eq(subscriptionPlans.id, subscription.planId));
    
    return {
      ...subscription,
      plan
    };
  }
  
  return null;
}

/**
 * Check if a user's subscription includes a specific feature
 */
export async function checkFeatureAccess(userId: number, feature: string) {
  const subscription = await getUserSubscription(userId);
  
  if (!subscription) {
    return false;
  }
  
  // Map feature string to the appropriate column in the plan
  switch (feature) {
    case 'ai_recommendations':
      return subscription.plan.includesAiRecommendations;
    case 'device_tracking':
      return subscription.plan.includesDeviceTracking;
    case 'api_syncing':
      return subscription.plan.includesApiSyncing;
    case 'admin_dashboard':
      return subscription.plan.includesAdminDashboard;
    default:
      return false;
  }
}

/**
 * Check if user has reached usage limits
 */
export async function checkUsageLimits(userId: number, resourceType: 'drivers' | 'warehouses' | 'shipments' | 'integrations') {
  const subscription = await getUserSubscription(userId);
  
  if (!subscription) {
    return { hasReachedLimit: true, currentUsage: 0, limit: 0 };
  }
  
  const plan = subscription.plan;
  let currentUsage = 0;
  let limit = 0;
  
  switch (resourceType) {
    case 'drivers':
      currentUsage = subscription.usedDriverCount;
      limit = plan.maxDrivers;
      break;
    case 'warehouses':
      currentUsage = subscription.usedWarehouseCount;
      limit = plan.maxWarehouses;
      break;
    case 'shipments':
      currentUsage = subscription.usedShipmentCount;
      limit = plan.maxShipmentsPerMonth;
      break;
    case 'integrations':
      currentUsage = subscription.usedIntegrationCount;
      limit = plan.maxIntegrations;
      break;
  }
  
  // If limit is null, it means unlimited
  const hasReachedLimit = limit !== null && currentUsage >= limit;
  
  return {
    hasReachedLimit,
    currentUsage,
    limit: limit || 'unlimited'
  };
}

/**
 * Increment usage counter for a resource type
 */
export async function incrementUsageCounter(userId: number, resourceType: 'drivers' | 'warehouses' | 'shipments' | 'integrations' | 'ai_calls') {
  const [subscription] = await db.select().from(userSubscriptions)
    .where(and(
      eq(userSubscriptions.userId, userId),
      eq(userSubscriptions.status, 'active')
    ));
  
  if (!subscription) {
    return;
  }
  
  const columnName = resourceType === 'drivers' ? 'usedDriverCount' :
                     resourceType === 'warehouses' ? 'usedWarehouseCount' :
                     resourceType === 'shipments' ? 'usedShipmentCount' :
                     resourceType === 'integrations' ? 'usedIntegrationCount' :
                     'usedAiCallCount';
  
  // Update the specific counter
  await db.update(userSubscriptions)
    .set({
      [columnName]: sql`${userSubscriptions[columnName]} + 1`,
      updatedAt: new Date()
    })
    .where(eq(userSubscriptions.id, subscription.id));
}

/**
 * Reset usage counters at the beginning of each billing cycle
 * This should be called by a scheduled job
 */
export async function resetUsageCounters() {
  // Get all active subscriptions
  const activeSubscriptions = await db.select().from(userSubscriptions)
    .where(eq(userSubscriptions.status, 'active'));
  
  const now = new Date();
  
  for (const subscription of activeSubscriptions) {
    // Check if it's time to reset (current period end has passed)
    if (now > subscription.currentPeriodEnd) {
      // Reset counters
      await db.update(userSubscriptions)
        .set({
          usedShipmentCount: 0,
          usedAiCallCount: 0,
          currentPeriodStart: now,
          currentPeriodEnd: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          updatedAt: now
        })
        .where(eq(userSubscriptions.id, subscription.id));
    }
  }
}

/**
 * Get user's payment history
 */
export async function getUserPaymentHistory(userId: number) {
  return db.select().from(paymentTransactions)
    .where(eq(paymentTransactions.userId, userId))
    .orderBy(sql`${paymentTransactions.createdAt} DESC`);
}