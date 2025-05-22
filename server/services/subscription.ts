import { db } from '../../db';
import { 
  subscriptionPlans, 
  userSubscriptions, 
  paymentTransactions, 
  users, 
  subscriptionAddons,
  userSubscriptionAddons
} from '@shared/schema';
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
          description: 'Abonnement de base idéal pour les petites entreprises',
          monthlyPrice: 29,
          yearlyPrice: 290, // 10 months price (2 months free)
          features: JSON.stringify([
            'Tableau de bord principal',
            'Suivi des expéditions avec cartes',
            'Notifications par email',
            'Prise en charge multilingue (8 langues)',
            'Rapports de base',
          ]),
          // Utiliser les champs existants plutôt que les nouveaux champs
          // baseDrivers: 2,
          // baseWarehouses: 1,
          // baseShipmentsPerMonth: 50,
          maxDrivers: 10, // Peut ajouter jusqu'à 8 de plus avec des modules complémentaires
          maxWarehouses: 5, // Peut ajouter jusqu'à 4 de plus avec des modules complémentaires
          maxShipmentsPerMonth: 200, // Peut ajouter jusqu'à 150 de plus avec des modules complémentaires
          maxIntegrations: 1,
          includesAiRecommendations: false,
          includesDeviceTracking: false,
          includesApiSyncing: false,
          includesAdminDashboard: false,
        },
        {
          name: 'Pro',
          description: 'Abonnement avancé pour les entreprises en croissance',
          monthlyPrice: 79,
          yearlyPrice: 790, // 10 months price (2 months free)
          features: JSON.stringify([
            'Suivi illimité des expéditions',
            'Gestion des véhicules et conducteurs avancée',
            'Gestion multi-entrepôts',
            'Prise en charge multilingue (8 langues)',
            'Suivi mobile avec données de mouvement/réseau',
            'Recommandations IA pour routes et emballages',
            'Tableau de bord analytique avancé',
            'Intégration API avec systèmes externes',
          ]),
          // Utiliser les champs existants plutôt que les nouveaux champs
          // baseDrivers: 5,
          // baseWarehouses: 2,
          // baseShipmentsPerMonth: 100,
          maxDrivers: 50, // Peut ajouter jusqu'à 45 de plus avec des modules complémentaires
          maxWarehouses: 10, // Peut ajouter jusqu'à 8 de plus avec des modules complémentaires
          maxShipmentsPerMonth: 1000, // Peut ajouter jusqu'à 900 de plus avec des modules complémentaires
          maxIntegrations: 3,
          includesAiRecommendations: true,
          includesDeviceTracking: true,
          includesApiSyncing: true,
          includesAdminDashboard: true,
        },
        {
          name: 'Enterprise',
          description: 'Solution sur mesure pour les opérations logistiques à grande échelle',
          monthlyPrice: 199,
          yearlyPrice: 1990, // Custom pricing
          features: JSON.stringify([
            'Suivi et gestion illimités des expéditions',
            'Gestion illimitée des conducteurs et véhicules',
            'Gestion illimitée des entrepôts',
            'Prise en charge multilingue (8 langues)',
            'Capacités de suivi des appareils premium',
            'Recommandations IA illimitées',
            'Analyse avancée avec rapports personnalisés',
            'Intégrations API illimitées',
            'Support compte dédié',
            'Développement de fonctionnalités personnalisées',
          ]),
          // Utiliser les champs existants plutôt que les nouveaux champs
          // baseDrivers: 20,
          // baseWarehouses: 5,
          // baseShipmentsPerMonth: 500,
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
        // Ne garder que les propriétés qui existent dans la base de données
        const planToInsert = {
          name: plan.name,
          description: plan.description,
          monthlyPrice: plan.monthlyPrice,
          yearlyPrice: plan.yearlyPrice,
          features: plan.features,
          maxDrivers: plan.maxDrivers,
          maxWarehouses: plan.maxWarehouses,
          maxShipmentsPerMonth: plan.maxShipmentsPerMonth,
          maxIntegrations: plan.maxIntegrations,
          includesAiRecommendations: plan.includesAiRecommendations,
          includesDeviceTracking: plan.includesDeviceTracking,
          includesApiSyncing: plan.includesApiSyncing,
          includesAdminDashboard: plan.includesAdminDashboard,
          is_active: true
        };
        await db.insert(subscriptionPlans).values(planToInsert);
      }
      
      console.log('Default subscription plans initialized');
    }
    
    // Vérifier si la table subscription_addons existe avant d'essayer de l'utiliser
    try {
      // Cette partie du code est désactivée car la table n'existe pas encore
      // Lorsque nous aurons implémenté la migration pour créer cette table, 
      // nous pourrons réactiver ce code
      /*
      const existingAddons = await db.select().from(subscriptionAddons);
      
      if (existingAddons.length === 0) {
        // Define add-ons for additional resources
        const addons = [
          {
            name: 'Véhicule supplémentaire',
            description: 'Ajoutez un véhicule supplémentaire à votre abonnement',
            type: 'vehicle',
            unitPrice: 9.99,
            isActive: true
          },
          {
            name: 'Pack de 10 véhicules',
            description: 'Ajoutez 10 véhicules supplémentaires à votre abonnement (économisez 15%)',
            type: 'vehicle',
            unitPrice: 84.99,
            isActive: true
          },
          {
            name: 'Entrepôt supplémentaire',
            description: 'Ajoutez un entrepôt supplémentaire à votre abonnement',
            type: 'warehouse',
            unitPrice: 19.99,
            isActive: true
          },
          {
            name: 'Pack de 50 expéditions',
            description: 'Ajoutez 50 expéditions supplémentaires par mois à votre abonnement',
            type: 'shipment',
            unitPrice: 24.99,
            isActive: true
          },
          {
            name: 'Pack de 100 expéditions',
            description: 'Ajoutez 100 expéditions supplémentaires par mois à votre abonnement (économisez 10%)',
            type: 'shipment',
            unitPrice: 44.99,
            isActive: true
          }
        ];
        
        // Insert the default add-ons
        for (const addon of addons) {
          await db.insert(subscriptionAddons).values(addon);
        }
        
        console.log('Default subscription add-ons initialized');
      }
      */
      console.log('Skipping subscription add-ons initialization (table not yet available)');
    } catch (error) {
      console.warn('Unable to initialize subscription add-ons:', error.message);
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
 * Get all available subscription add-ons
 */
export async function getSubscriptionAddons() {
  try {
    // Essaie d'obtenir les add-ons depuis la base de données
    return await db.select().from(subscriptionAddons).where(eq(subscriptionAddons.isActive, true));
  } catch (error) {
    console.warn('Impossible d\'accéder à la table subscription_addons, utilisation des valeurs par défaut:', error.message);
    
    // Si la table n'existe pas, renvoie des add-ons par défaut
    return [
      {
        id: 1,
        name: 'Véhicule supplémentaire',
        description: 'Ajoutez un véhicule supplémentaire à votre abonnement',
        type: 'vehicle',
        unitPrice: 9.99,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 2,
        name: 'Pack de 10 véhicules',
        description: 'Ajoutez 10 véhicules supplémentaires à votre abonnement (économisez 15%)',
        type: 'vehicle',
        unitPrice: 84.99,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 3,
        name: 'Entrepôt supplémentaire',
        description: 'Ajoutez un entrepôt supplémentaire à votre abonnement',
        type: 'warehouse',
        unitPrice: 19.99,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 4,
        name: 'Pack de 50 expéditions',
        description: 'Ajoutez 50 expéditions supplémentaires par mois à votre abonnement',
        type: 'shipment',
        unitPrice: 24.99,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 5,
        name: 'Pack de 100 expéditions',
        description: 'Ajoutez 100 expéditions supplémentaires par mois à votre abonnement (économisez 10%)',
        type: 'shipment',
        unitPrice: 44.99,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
  }
}

/**
 * Get subscription add-ons by type
 */
export async function getSubscriptionAddonsByType(type: 'vehicle' | 'shipment' | 'warehouse') {
  return db.select().from(subscriptionAddons)
    .where(and(
      eq(subscriptionAddons.isActive, true),
      eq(subscriptionAddons.type, type)
    ));
}

/**
 * Get a specific subscription add-on by ID
 */
export async function getSubscriptionAddon(addonId: number) {
  const [addon] = await db.select().from(subscriptionAddons).where(eq(subscriptionAddons.id, addonId));
  return addon;
}

/**
 * Get active subscription for a user with all add-ons
 */
export async function getUserSubscription(userId: number) {
  try {
    // First, check if the user exists
    const userResult = await db.execute(sql`
      SELECT id FROM users WHERE id = ${userId} LIMIT 1
    `);
    
    if (userResult.rows.length === 0) {
      return null;
    }
    
    // Now try to get the user subscription safely
    // We'll inspect the schema first to avoid column errors
    const schemaResult = await db.execute(sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'user_subscriptions'
    `);
    
    // Extract available column names
    const availableColumns = schemaResult.rows.map(row => row.column_name);
    
    // Check if table exists and has data
    const hasTable = schemaResult.rows.length > 0;
    
    if (!hasTable) {
      console.log("The user_subscriptions table doesn't exist or is empty");
      return null;
    }
    
    // Now get the subscription safely
    const result = await db.execute(sql`
      SELECT * FROM user_subscriptions 
      WHERE user_id = ${userId} AND status = 'active'
      LIMIT 1
    `);
    
    const subscription = result.rows.length > 0 ? result.rows[0] : null;
    
    if (!subscription) {
      return null;
    }
    
    // Get plan details
    const [plan] = await db.select().from(subscriptionPlans)
      .where(eq(subscriptionPlans.id, subscription.plan_id));
    
    // Format the subscription to match expected structure
    // Only include fields that exist in the schema
    const formattedSubscription: any = {
      id: subscription.id,
      userId: subscription.user_id,
      planId: subscription.plan_id,
      status: subscription.status,
      plan,
      
      // Calculate total resources based on plan limits
      totalDrivers: plan ? plan.maxDrivers : 0,
      totalWarehouses: plan ? plan.maxWarehouses : 0,
      totalShipments: plan ? plan.maxShipmentsPerMonth : 0,
    };
    
    // Conditionally add fields only if they exist in the schema
    if (availableColumns.includes('current_period_start')) {
      formattedSubscription.currentPeriodStart = subscription.current_period_start;
    }
    
    if (availableColumns.includes('current_period_end')) {
      formattedSubscription.currentPeriodEnd = subscription.current_period_end;
    }
    
    if (availableColumns.includes('cancel_at_period_end')) {
      formattedSubscription.cancelAtPeriodEnd = subscription.cancel_at_period_end || false;
    }
    
    if (availableColumns.includes('canceled_at')) {
      formattedSubscription.canceledAt = subscription.canceled_at || null;
    }
    
    if (availableColumns.includes('billing_cycle')) {
      formattedSubscription.billingCycle = subscription.billing_cycle || 'monthly';
    }
    
    if (availableColumns.includes('payment_method')) {
      formattedSubscription.paymentMethod = subscription.payment_method || 'stripe';
    }
    
    // Payment provider IDs
    if (availableColumns.includes('stripe_customer_id')) {
      formattedSubscription.stripeCustomerId = subscription.stripe_customer_id || null;
    }
    
    if (availableColumns.includes('stripe_subscription_id')) {
      formattedSubscription.stripeSubscriptionId = subscription.stripe_subscription_id || null;
    }
    
    if (availableColumns.includes('paypal_subscription_id')) {
      formattedSubscription.paypalSubscriptionId = subscription.paypal_subscription_id || null;
    }
    
    // Usage counters
    if (availableColumns.includes('used_driver_count')) {
      formattedSubscription.usedDriverCount = subscription.used_driver_count || 0;
    }
    
    if (availableColumns.includes('used_warehouse_count')) {
      formattedSubscription.usedWarehouseCount = subscription.used_warehouse_count || 0;
    }
    
    if (availableColumns.includes('used_shipment_count')) {
      formattedSubscription.usedShipmentCount = subscription.used_shipment_count || 0;
    }
    
    if (availableColumns.includes('used_integration_count')) {
      formattedSubscription.usedIntegrationCount = subscription.used_integration_count || 0;
    }
    
    if (availableColumns.includes('used_ai_call_count')) {
      formattedSubscription.usedAiCallCount = subscription.used_ai_call_count || 0;
    }
    
    // Dates
    if (availableColumns.includes('created_at')) {
      formattedSubscription.createdAt = subscription.created_at;
    }
    
    if (availableColumns.includes('updated_at')) {
      formattedSubscription.updatedAt = subscription.updated_at;
    }
    
    return formattedSubscription;
  } catch (error) {
    console.error("Error getting user subscription:", error);
    return null;
  }
}

/**
 * Calculate total price for a subscription with add-ons
 */
export async function calculateSubscriptionPrice(
  planId: number, 
  additionalVehicles: number = 0, 
  additionalShipments: number = 0,
  additionalWarehouses: number = 0,
  billingCycle: 'monthly' | 'yearly' = 'monthly'
) {
  // Get plan details
  const plan = await getSubscriptionPlan(planId);
  if (!plan) {
    throw new Error('Subscription plan not found');
  }
  
  // Calculate base price
  const basePrice = billingCycle === 'yearly' ? 
    (plan.yearlyPrice || plan.monthlyPrice * 12) : 
    plan.monthlyPrice;
  
  // Calculate add-ons price
  // For simplicity, we'll use a fixed price per additional resource
  // In a real system, you might want to look up actual add-on prices or use tiered pricing
  const vehicleAddons = await getSubscriptionAddonsByType('vehicle');
  const shipmentAddons = await getSubscriptionAddonsByType('shipment');
  const warehouseAddons = await getSubscriptionAddonsByType('warehouse');
  
  // Use the cheapest single-unit price for each type
  const vehicleUnitPrice = vehicleAddons.length > 0 ? 
    Math.min(...vehicleAddons.map(a => a.unitPrice)) : 9.99;
  
  const shipmentPackPrice = shipmentAddons.length > 0 ?
    Math.min(...shipmentAddons.map(a => a.unitPrice)) : 24.99;
  
  const warehouseUnitPrice = warehouseAddons.length > 0 ?
    Math.min(...warehouseAddons.map(a => a.unitPrice)) : 19.99;
  
  // Calculate add-on prices
  const vehiclesPrice = vehicleUnitPrice * additionalVehicles;
  const shipmentsPrice = (shipmentPackPrice / 50) * additionalShipments; // Assuming 50 shipments per pack
  const warehousesPrice = warehouseUnitPrice * additionalWarehouses;
  
  // Total add-ons price
  const addonsPrice = vehiclesPrice + shipmentsPrice + warehousesPrice;
  
  // Total price
  const totalPrice = basePrice + addonsPrice;
  
  return {
    basePrice,
    addonsPrice,
    totalPrice,
    breakdown: {
      plan: {
        name: plan.name,
        price: basePrice
      },
      additionalVehicles: {
        count: additionalVehicles,
        unitPrice: vehicleUnitPrice,
        totalPrice: vehiclesPrice
      },
      additionalShipments: {
        count: additionalShipments,
        unitPrice: shipmentPackPrice / 50, // Per shipment price
        totalPrice: shipmentsPrice
      },
      additionalWarehouses: {
        count: additionalWarehouses,
        unitPrice: warehouseUnitPrice,
        totalPrice: warehousesPrice
      }
    }
  };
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
      currentUsage = subscription.usedDriverCount || 0;
      limit = plan.maxDrivers === null ? Infinity : (plan.maxDrivers || 0);
      break;
    case 'warehouses':
      currentUsage = subscription.usedWarehouseCount || 0;
      limit = plan.maxWarehouses === null ? Infinity : (plan.maxWarehouses || 0);
      break;
    case 'shipments':
      currentUsage = subscription.usedShipmentCount || 0;
      limit = plan.maxShipmentsPerMonth === null ? Infinity : (plan.maxShipmentsPerMonth || 0);
      break;
    case 'integrations':
      currentUsage = subscription.usedIntegrationCount || 0;
      limit = plan.maxIntegrations === null ? Infinity : (plan.maxIntegrations || 0);
      break;
  }
  
  // Check if we've reached the limit
  const hasReachedLimit = currentUsage >= limit && limit !== Infinity;
  
  return {
    hasReachedLimit,
    currentUsage,
    limit: limit === Infinity ? 'unlimited' : limit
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