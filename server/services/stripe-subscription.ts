import Stripe from 'stripe';
import { db } from '@db';
import { users, subscriptionPlans } from '@shared/schema';
import { eq } from 'drizzle-orm';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY environment variable is required');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_dummy');

export interface SubscriptionData {
  userId: number;
  email: string;
  fullName: string;
  planId?: number;
}

/**
 * Create a Stripe customer for a new user
 */
export async function createStripeCustomer(userData: SubscriptionData): Promise<string> {
  try {
    const customer = await stripe.customers.create({
      email: userData.email,
      name: userData.fullName,
      metadata: {
        userId: userData.userId.toString(),
      },
    });

    // Update user with Stripe customer ID
    await db.update(users)
      .set({ stripeCustomerId: customer.id })
      .where(eq(users.id, userData.userId));

    console.log(`Created Stripe customer ${customer.id} for user ${userData.userId}`);
    return customer.id;
  } catch (error) {
    console.error('Error creating Stripe customer:', error);
    throw error;
  }
}

/**
 * Create a subscription with 7-day free trial
 */
export async function createSubscriptionWithTrial(
  customerId: string,
  userId: number,
  planId?: number
): Promise<Stripe.Subscription> {
  try {
    // Get the specified plan or default to Starter plan
    let plan;
    if (planId) {
      plan = await db.query.subscriptionPlans.findFirst({
        where: eq(subscriptionPlans.id, planId)
      });
    } else {
      plan = await db.query.subscriptionPlans.findFirst({
        where: eq(subscriptionPlans.name, 'Starter')
      });
    }

    if (!plan) {
      throw new Error('Subscription plan not found');
    }

    // Create Stripe subscription with 3-day trial for Starter plan
    const trialDays = plan.name === 'Starter' ? 3 : 7;
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [
        {
          price_data: {
            currency: 'usd',
            product: plan.name,
            unit_amount: Math.round(plan.monthlyPrice * 100), // Convert to cents
            recurring: {
              interval: 'month',
            },
          },
        },
      ],
      trial_period_days: trialDays,
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        userId: userId.toString(),
        planId: plan.id.toString(),
      },
    });

    // Update user with subscription details
    const trialEndDate = new Date();
    trialEndDate.setDate(trialEndDate.getDate() + trialDays);

    await db.update(users)
      .set({
        stripeSubscriptionId: subscription.id,
        isTrial: true,
        trialEndsAt: trialEndDate,
        subscriptionStatus: 'trial',
      })
      .where(eq(users.id, userId));

    console.log(`Created subscription ${subscription.id} with ${trialDays}-day trial for user ${userId}`);
    return subscription;
  } catch (error) {
    console.error('Error creating subscription:', error);
    throw error;
  }
}

/**
 * Handle successful trial conversion to paid subscription
 */
export async function activateSubscription(userId: number): Promise<void> {
  try {
    await db.update(users)
      .set({
        isTrial: false,
        isSubscribed: true,
        subscriptionStatus: 'active',
      })
      .where(eq(users.id, userId));

    console.log(`Activated subscription for user ${userId}`);
  } catch (error) {
    console.error('Error activating subscription:', error);
    throw error;
  }
}

/**
 * Handle expired trial or failed payment
 */
export async function handleSubscriptionFailure(userId: number): Promise<void> {
  try {
    await db.update(users)
      .set({
        isTrial: false,
        isSubscribed: false,
        subscriptionStatus: 'past_due',
      })
      .where(eq(users.id, userId));

    console.log(`Marked subscription as past due for user ${userId}`);
  } catch (error) {
    console.error('Error handling subscription failure:', error);
    throw error;
  }
}

/**
 * Cancel subscription
 */
export async function cancelSubscription(userId: number): Promise<void> {
  try {
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId)
    });

    if (!user?.stripeSubscriptionId) {
      throw new Error('No subscription found for user');
    }

    // Cancel in Stripe
    await stripe.subscriptions.cancel(user.stripeSubscriptionId);

    // Update user status
    await db.update(users)
      .set({
        isTrial: false,
        isSubscribed: false,
        subscriptionStatus: 'canceled',
      })
      .where(eq(users.id, userId));

    console.log(`Canceled subscription for user ${userId}`);
  } catch (error) {
    console.error('Error canceling subscription:', error);
    throw error;
  }
}

/**
 * Create a Stripe checkout session for subscription upgrade
 */
export async function createCheckoutSession(
  userId: number,
  successUrl: string,
  cancelUrl: string,
  planId?: number
): Promise<string> {
  try {
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId)
    });

    if (!user) {
      throw new Error('User not found');
    }

    let customerId = user.stripeCustomerId;

    // Create customer if doesn't exist
    if (!customerId) {
      customerId = await createStripeCustomer({
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
      });
    }

    // Get specified plan or default to Starter plan
    let plan;
    if (planId) {
      plan = await db.query.subscriptionPlans.findFirst({
        where: eq(subscriptionPlans.id, planId)
      });
    } else {
      plan = await db.query.subscriptionPlans.findFirst({
        where: eq(subscriptionPlans.name, 'Starter')
      });
    }

    if (!plan) {
      throw new Error(`Plan not found (ID: ${planId || 'Starter'})`);
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: plan.name,
              description: plan.description,
            },
            unit_amount: Math.round(plan.monthlyPrice * 100),
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        },
      ],
      subscription_data: {
        trial_period_days: user.isTrial ? 0 : 7, // No trial if already had one
        metadata: {
          userId: userId.toString(),
          planId: plan.id.toString(),
        },
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        userId: userId.toString(),
      },
    });

    return session.url || '';
  } catch (error) {
    console.error('Error creating checkout session:', error);
    throw error;
  }
}

/**
 * Check if user has access to premium features
 * DEVELOPMENT MODE: All authenticated users have full access
 */
export async function hasFeatureAccess(userId: number, feature: 'ai_recommendations' | 'document_generation'): Promise<boolean> {
  try {
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId)
    });

    if (!user) {
      return false;
    }

    // DEVELOPMENT MODE: Grant all authenticated users full access to all features
    return true;
  } catch (error) {
    console.error('Error checking feature access:', error);
    return true; // Default to allowing access during development
  }
}

/**
 * Get user subscription status
 */
export async function getUserSubscriptionStatus(userId: number): Promise<{
  isTrial: boolean;
  isSubscribed: boolean;
  trialEndsAt: Date | null;
  daysRemaining: number | null;
  subscriptionStatus: string;
  hasAiAccess: boolean;
  hasDocumentAccess: boolean;
  nextBillingDate: Date | null;
  monthlyPrice: number;
  planName: string;
}> {
  try {
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId)
    });

    if (!user) {
      throw new Error('User not found');
    }

    let daysRemaining = null;
    let nextBillingDate = null;

    if (user.isTrial && user.trialEndsAt) {
      const now = new Date();
      const trialEnd = new Date(user.trialEndsAt);
      const diffTime = trialEnd.getTime() - now.getTime();
      daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      daysRemaining = Math.max(0, daysRemaining); // Don't show negative days
      
      // Next billing date is when trial ends
      nextBillingDate = trialEnd;
    } else if (user.isSubscribed) {
      // For active subscriptions, next billing date is 30 days from now
      nextBillingDate = new Date();
      nextBillingDate.setDate(nextBillingDate.getDate() + 30);
    }

    // DEVELOPMENT MODE: All users have full access to all features
    const hasAiAccess = true;
    const hasDocumentAccess = true;

    return {
      isTrial: user.isTrial || false,
      isSubscribed: user.isSubscribed || false,
      trialEndsAt: user.trialEndsAt ? new Date(user.trialEndsAt) : null,
      daysRemaining,
      subscriptionStatus: user.subscriptionStatus || 'trial',
      hasAiAccess,
      hasDocumentAccess,
      nextBillingDate,
      monthlyPrice: 25.00, // Starter plan pricing
      planName: 'Starter Plan',
    };
  } catch (error) {
    console.error('Error getting subscription status:', error);
    throw error;
  }
}

export { stripe };