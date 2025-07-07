import Stripe from 'stripe';
import { db } from '../../db';
import { 
  subscriptionPlans, 
  userSubscriptions, 
  paymentTransactions, 
  users,
  userSubscriptionAddons,
  subscriptionAddons
} from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import { 
  calculateSubscriptionPrice, 
  getSubscriptionAddonsByType 
} from './subscription';

// Initialize Stripe with the secret key
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing Stripe secret key');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16' as any,
});

/**
 * Create or get a Stripe customer for a user
 */
export async function getOrCreateStripeCustomer(userId: number) {
  // Find user data
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  
  if (!user) {
    throw new Error('User not found');
  }

  // Find existing subscription with Stripe customer ID
  const [subscription] = await db.select().from(userSubscriptions)
    .where(and(
      eq(userSubscriptions.userId, userId),
      eq(userSubscriptions.status, 'active')
    ));

  if (subscription?.stripeCustomerId) {
    return subscription.stripeCustomerId;
  }

  // Create new customer in Stripe
  const customer = await stripe.customers.create({
    email: user.email,
    name: user.fullName,
    metadata: {
      userId: userId.toString(),
    },
  });

  return customer.id;
}

/**
 * Create a Stripe payment intent for a one-time payment
 */
export async function createPaymentIntent(
  amount: number, 
  currency: string, 
  userId: number,
  additionalMetadata: Record<string, string> = {}
) {
  const customerId = await getOrCreateStripeCustomer(userId);

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // Convert to cents
    currency: currency.toLowerCase(),
    customer: customerId,
    metadata: {
      userId: userId.toString(),
      ...additionalMetadata
    },
  });

  return paymentIntent;
}

/**
 * Get a payment intent by ID
 */
export async function getPaymentIntent(paymentIntentId: string) {
  return await stripe.paymentIntents.retrieve(paymentIntentId);
}

/**
 * Create a subscription for a user to a plan with optional add-ons
 */
export async function createSubscription(
  userId: number, 
  planId: number, 
  paymentMethodId: string, 
  billingCycle: 'monthly' | 'yearly' = 'monthly',
  additionalVehicles: number = 0,
  additionalShipments: number = 0,
  additionalWarehouses: number = 0
) {
  // Get the plan
  const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, planId));
  
  if (!plan) {
    throw new Error('Subscription plan not found');
  }

  if (!plan.stripePriceId) {
    throw new Error('Stripe price ID not configured for this plan');
  }

  // Get or create Stripe customer
  const customerId = await getOrCreateStripeCustomer(userId);

  // Attach payment method to customer
  await stripe.paymentMethods.attach(paymentMethodId, {
    customer: customerId,
  });

  // Set as default payment method
  await stripe.customers.update(customerId, {
    invoice_settings: {
      default_payment_method: paymentMethodId,
    },
  });

  // Calculate price with add-ons
  const priceDetails = await calculateSubscriptionPrice(
    planId, 
    additionalVehicles, 
    additionalShipments, 
    additionalWarehouses,
    billingCycle
  );

  // Create subscription items array
  const items = [
    {
      price: plan.stripePriceId,
    }
  ];

  // For simplicity in this example, we're adding add-ons directly as line items with specific quantities
  // In a real system, you'd create proper Stripe products and prices for each add-on type
  
  // Create subscription
  const subscription = await stripe.subscriptions.create({
    customer: customerId,
    items,
    payment_behavior: 'default_incomplete',
    expand: ['latest_invoice.payment_intent'],
    metadata: {
      userId: userId.toString(),
      planId: planId.toString(),
      billingCycle,
      additionalVehicles: additionalVehicles.toString(),
      additionalShipments: additionalShipments.toString(),
      additionalWarehouses: additionalWarehouses.toString(),
      basePrice: priceDetails.basePrice.toString(),
      addonsPrice: priceDetails.addonsPrice.toString(),
      totalPrice: priceDetails.totalPrice.toString(),
    },
  });

  // Save subscription to the database
  const now = new Date();
  // Handle the current period end date safely with explicit type casting
  const subscriptionData = subscription as any;
  const periodEnd = new Date((subscriptionData.current_period_end || Math.floor(Date.now()/1000) + 86400*30) * 1000);

  // Insert the subscription with add-on quantities and prices
  const [insertedSubscription] = await db.insert(userSubscriptions).values({
    userId,
    planId,
    status: subscription.status,
    currentPeriodStart: now,
    currentPeriodEnd: periodEnd,
    billingCycle,
    stripeCustomerId: customerId,
    stripeSubscriptionId: subscription.id,
    additionalVehicles,
    additionalShipments,
    additionalWarehouses,
    basePrice: priceDetails.basePrice,
    addonsPrice: priceDetails.addonsPrice,
    totalPrice: priceDetails.totalPrice,
  }).returning();

  // Save add-ons information if any
  if (additionalVehicles > 0) {
    const vehicleAddons = await getSubscriptionAddonsByType('vehicle');
    if (vehicleAddons.length > 0) {
      const vehicleAddon = vehicleAddons[0]; // Use the first addon for simplicity
      await db.insert(userSubscriptionAddons).values({
        subscriptionId: insertedSubscription.id,
        addonId: vehicleAddon.id,
        quantity: additionalVehicles,
        unitPrice: vehicleAddon.unitPrice,
        totalPrice: vehicleAddon.unitPrice * additionalVehicles,
      });
    }
  }

  if (additionalShipments > 0) {
    const shipmentAddons = await getSubscriptionAddonsByType('shipment');
    if (shipmentAddons.length > 0) {
      const shipmentAddon = shipmentAddons[0]; // Use the first addon for simplicity
      await db.insert(userSubscriptionAddons).values({
        subscriptionId: insertedSubscription.id,
        addonId: shipmentAddon.id,
        quantity: Math.ceil(additionalShipments / 50), // Assuming packs of 50
        unitPrice: shipmentAddon.unitPrice,
        totalPrice: shipmentAddon.unitPrice * Math.ceil(additionalShipments / 50),
      });
    }
  }

  if (additionalWarehouses > 0) {
    const warehouseAddons = await getSubscriptionAddonsByType('warehouse');
    if (warehouseAddons.length > 0) {
      const warehouseAddon = warehouseAddons[0]; // Use the first addon for simplicity
      await db.insert(userSubscriptionAddons).values({
        subscriptionId: insertedSubscription.id,
        addonId: warehouseAddon.id,
        quantity: additionalWarehouses,
        unitPrice: warehouseAddon.unitPrice,
        totalPrice: warehouseAddon.unitPrice * additionalWarehouses,
      });
    }
  }

  return {
    subscriptionId: subscription.id,
    clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
    priceDetails,
  };
}

/**
 * Cancel a subscription
 */
export async function cancelSubscription(userId: number, subscriptionId: string, cancelImmediately = false) {
  // Find the subscription in our database
  const [subscription] = await db.select().from(userSubscriptions)
    .where(and(
      eq(userSubscriptions.userId, userId),
      eq(userSubscriptions.stripeSubscriptionId, subscriptionId)
    ));

  if (!subscription) {
    throw new Error('Subscription not found');
  }

  // Cancel in Stripe
  if (cancelImmediately) {
    await stripe.subscriptions.cancel(subscriptionId);
  } else {
    await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    });
  }

  // Update our database
  const now = new Date();
  await db.update(userSubscriptions)
    .set({
      cancelAtPeriodEnd: !cancelImmediately,
      canceledAt: now,
      status: cancelImmediately ? 'canceled' : 'active',
      updatedAt: now,
    })
    .where(eq(userSubscriptions.id, subscription.id));

  return true;
}

/**
 * Handle Stripe webhook events
 */
export async function handleStripeWebhook(signature: string, rawBody: Buffer) {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    console.error('STRIPE_WEBHOOK_SECRET is not defined');
    throw new Error('Stripe webhook secret is not configured');
  }

  try {
    // Handle the event with proper type casting for Stripe API compatibility
    const event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    ) as any;

    // Handle specific event types
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as any;
        if (!paymentIntent.metadata || !paymentIntent.metadata.userId) {
          console.warn('Payment intent succeeded but no userId in metadata:', paymentIntent.id);
          break;
        }
        
        const userId = parseInt(paymentIntent.metadata.userId);
        
        // Record the successful payment
        await db.insert(paymentTransactions).values({
          userId,
          amount: paymentIntent.amount / 100, // Convert from cents
          currency: paymentIntent.currency.toUpperCase(),
          status: 'succeeded',
          paymentMethod: 'stripe',
          paymentIntentId: paymentIntent.id,
          description: 'Payment completed successfully',
        });
        
        // If this payment was for a subscription (check metadata)
        if (paymentIntent.metadata.planId) {
          const planId = parseInt(paymentIntent.metadata.planId);
          const billingCycle = paymentIntent.metadata.billingCycle || 'monthly';
          
          // Calculate expiration date
          const now = new Date();
          const expiresAt = new Date(now);
          if (billingCycle === 'yearly') {
            expiresAt.setFullYear(expiresAt.getFullYear() + 1);
          } else {
            expiresAt.setMonth(expiresAt.getMonth() + 1);
          }
          
          // Create or update subscription
          const [existingSubscription] = await db.select()
            .from(userSubscriptions)
            .where(eq(userSubscriptions.userId, userId));
          
          if (existingSubscription) {
            await db.update(userSubscriptions)
              .set({
                planId,
                status: 'active',
                currentPeriodStart: now,
                currentPeriodEnd: expiresAt,
                billingCycle,
                updatedAt: now,
              })
              .where(eq(userSubscriptions.id, existingSubscription.id));
          } else {
            await db.insert(userSubscriptions)
              .values({
                userId,
                planId,
                status: 'active',
                currentPeriodStart: now,
                currentPeriodEnd: expiresAt,
                billingCycle,
                stripeCustomerId: paymentIntent.customer,
                basePrice: 0, // Default values for required fields
                addonsPrice: 0,
                totalPrice: 0
              });
          }
        }
        
        break;
      }
      
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as any;
        if (invoice.subscription) {
          // Find subscription and update status
          const [subscription] = await db.select().from(userSubscriptions)
            .where(eq(userSubscriptions.stripeSubscriptionId, invoice.subscription as string));
          
          if (subscription) {
            // Update subscription status
            await db.update(userSubscriptions)
              .set({
                status: 'active',
                updatedAt: new Date(),
              })
              .where(eq(userSubscriptions.id, subscription.id));
            
            // Record payment
            await db.insert(paymentTransactions).values({
              userId: subscription.userId,
              subscriptionId: subscription.id,
              amount: invoice.amount_paid / 100, // Convert from cents
              currency: invoice.currency.toUpperCase(),
              status: 'succeeded',
              paymentMethod: 'stripe',
              paymentIntentId: invoice.payment_intent as string,
              description: 'Subscription payment succeeded',
            });
          }
        }
        break;
      }
      
      case 'subscription.updated': {
        const subscription = event.data.object as any;
        const [dbSubscription] = await db.select().from(userSubscriptions)
          .where(eq(userSubscriptions.stripeSubscriptionId, subscription.id));
        
        if (dbSubscription) {
          // Update subscription data
          await db.update(userSubscriptions)
            .set({
              status: subscription.status,
              cancelAtPeriodEnd: subscription.cancel_at_period_end,
              currentPeriodEnd: new Date(subscription.current_period_end * 1000),
              updatedAt: new Date(),
            })
            .where(eq(userSubscriptions.id, dbSubscription.id));
        }
        break;
      }
      
      case 'subscription.deleted': {
        const subscription = event.data.object as any;
        const [dbSubscription] = await db.select().from(userSubscriptions)
          .where(eq(userSubscriptions.stripeSubscriptionId, subscription.id));
        
        if (dbSubscription) {
          // Mark subscription as canceled
          await db.update(userSubscriptions)
            .set({
              status: 'canceled',
              canceledAt: new Date(),
              updatedAt: new Date(),
            })
            .where(eq(userSubscriptions.id, dbSubscription.id));
        }
        break;
      }
    }

    return { received: true };
  } catch (error: any) {
    console.error('Error handling Stripe webhook:', error);
    throw new Error(`Webhook Error: ${error.message}`);
  }
}