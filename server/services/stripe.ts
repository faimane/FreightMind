import Stripe from 'stripe';
import { db } from '../../db';
import { subscriptionPlans, userSubscriptions, paymentTransactions, users } from '@shared/schema';
import { eq, and } from 'drizzle-orm';

// Initialize Stripe with the secret key
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing Stripe secret key');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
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
export async function createPaymentIntent(amount: number, currency: string, userId: number) {
  const customerId = await getOrCreateStripeCustomer(userId);

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // Convert to cents
    currency: currency.toLowerCase(),
    customer: customerId,
    metadata: {
      userId: userId.toString(),
    },
  });

  return paymentIntent;
}

/**
 * Create a subscription for a user to a plan
 */
export async function createSubscription(userId: number, planId: number, paymentMethodId: string, billingCycle: 'monthly' | 'yearly' = 'monthly') {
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

  // Create subscription
  const subscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [
      {
        price: plan.stripePriceId,
      },
    ],
    payment_behavior: 'default_incomplete',
    expand: ['latest_invoice.payment_intent'],
    metadata: {
      userId: userId.toString(),
      planId: planId.toString(),
      billingCycle,
    },
  });

  // Save subscription to the database
  const now = new Date();
  const periodEnd = new Date(subscription.current_period_end * 1000);

  await db.insert(userSubscriptions).values({
    userId,
    planId,
    status: subscription.status,
    currentPeriodStart: now,
    currentPeriodEnd: periodEnd,
    billingCycle,
    stripeCustomerId: customerId,
    stripeSubscriptionId: subscription.id,
  });

  return {
    subscriptionId: subscription.id,
    clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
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
  try {
    const event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    );

    // Handle specific event types
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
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
        
        break;
      }
      
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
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
        const subscription = event.data.object as Stripe.Subscription;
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
        const subscription = event.data.object as Stripe.Subscription;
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
  } catch (err) {
    console.error('Error handling Stripe webhook:', err);
    throw new Error(`Webhook Error: ${err.message}`);
  }
}