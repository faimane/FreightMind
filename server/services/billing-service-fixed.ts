import Stripe from 'stripe';
import { db } from '@db';
import { subscriptionPlans, userSubscriptions } from '@shared/schema.ts';
import { eq, and } from 'drizzle-orm';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-06-20',
});

export class ReliableBillingService {
  /**
   * Get subscription plans with fallback handling
   */
  async getSubscriptionPlans() {
    try {
      const plans = await db.query.subscriptionPlans.findMany({
        where: eq(subscriptionPlans.isActive, true),
        orderBy: [subscriptionPlans.monthlyPrice]
      });

      // Return plans or default plans if database is empty
      if (!plans || plans.length === 0) {
        return this.getDefaultPlans();
      }

      return plans;
    } catch (error) {
      console.error('Error fetching subscription plans:', error);
      return this.getDefaultPlans();
    }
  }

  /**
   * Get default plans as fallback
   */
  private getDefaultPlans() {
    return [
      {
        id: 1,
        name: 'basic',
        description: 'Perfect for small businesses getting started',
        monthlyPrice: 39,
        maxShipmentsPerMonth: 150,
        includesAiRecommendations: false,
        maxDrivers: 5,
        maxWarehouses: 2,
        isActive: true,
        features: JSON.stringify(['Basic tracking', 'Email support', 'Up to 150 shipments'])
      },
      {
        id: 2,
        name: 'plus',
        description: 'Advanced features for growing businesses',
        monthlyPrice: 99,
        maxShipmentsPerMonth: 500,
        includesAiRecommendations: true,
        maxDrivers: 20,
        maxWarehouses: 5,
        isActive: true,
        features: JSON.stringify(['Advanced tracking', 'AI recommendations', 'Priority support', 'Up to 500 shipments'])
      }
    ];
  }

  /**
   * Get user subscription usage with robust error handling
   */
  async getUserSubscriptionUsage(userId: number) {
    try {
      // First try to get the user's subscription
      const subscription = await db.query.userSubscriptions.findFirst({
        where: eq(userSubscriptions.userId, userId),
        with: { plan: true }
      });

      if (!subscription || !subscription.plan) {
        // Return default usage data if no subscription exists
        return this.getDefaultUsageData();
      }

      // Calculate usage based on subscription
      const plan = subscription.plan;
      const shipmentsIncluded = plan.maxShipmentsPerMonth || 150;
      const shipmentsUsed = 0; // Will be calculated from actual shipments
      const extraShipmentsPurchased = subscription.additionalShipments || 0;
      const extraShipmentsUsed = 0;
      
      const totalAvailable = shipmentsIncluded + extraShipmentsPurchased;
      const totalUsed = shipmentsUsed + extraShipmentsUsed;
      const remaining = Math.max(0, totalAvailable - totalUsed);
      const usagePercentage = totalAvailable > 0 ? (totalUsed / totalAvailable) * 100 : 0;

      return {
        plan: plan,
        shipmentsIncluded,
        shipmentsUsed,
        extraShipmentsPurchased,
        extraShipmentsUsed,
        totalAvailable,
        totalUsed,
        remaining,
        usagePercentage,
        warningNotificationSent: false
      };
    } catch (error) {
      console.error('Error fetching subscription usage:', error);
      return this.getDefaultUsageData();
    }
  }

  /**
   * Get default usage data as fallback
   */
  private getDefaultUsageData() {
    const basicPlan = this.getDefaultPlans()[0];
    return {
      plan: basicPlan,
      shipmentsIncluded: 150,
      shipmentsUsed: 0,
      extraShipmentsPurchased: 0,
      extraShipmentsUsed: 0,
      totalAvailable: 150,
      totalUsed: 0,
      remaining: 150,
      usagePercentage: 0,
      warningNotificationSent: false
    };
  }

  /**
   * Check if user can access AI recommendations
   */
  async canAccessAIRecommendations(userId: number): Promise<boolean> {
    try {
      const subscription = await db.query.userSubscriptions.findFirst({
        where: eq(userSubscriptions.userId, userId),
        with: { plan: true }
      });

      return subscription?.plan?.includesAiRecommendations || false;
    } catch (error) {
      console.error('Error checking AI access:', error);
      return false;
    }
  }

  /**
   * Create subscription with improved error handling
   */
  async createSubscription(userId: number, planName: 'basic' | 'plus', email: string, name?: string) {
    try {
      // Get plan details
      const plan = await db.query.subscriptionPlans.findFirst({
        where: eq(subscriptionPlans.name, planName)
      });

      if (!plan) {
        throw new Error(`Plan ${planName} not found`);
      }

      // Get or create Stripe customer
      const stripeCustomerId = await this.getOrCreateStripeCustomer(userId, email, name);

      // Create Stripe price if not exists
      let stripePriceId = plan.stripePriceId;
      if (!stripePriceId) {
        const product = await stripe.products.create({
          name: `FreightMind ${planName.charAt(0).toUpperCase() + planName.slice(1)} Plan`,
          description: plan.description || undefined,
        });

        const price = await stripe.prices.create({
          unit_amount: Math.round(plan.monthlyPrice * 100), // Convert to cents
          currency: 'usd',
          recurring: { interval: 'month' },
          product: product.id,
        });

        stripePriceId = price.id;
      }

      // Create Stripe subscription
      const subscription = await stripe.subscriptions.create({
        customer: stripeCustomerId,
        items: [{ price: stripePriceId }],
        payment_behavior: 'default_incomplete',
        expand: ['latest_invoice.payment_intent'],
      });

      // Create user subscription record
      const now = new Date();
      const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      const [userSub] = await db.insert(userSubscriptions).values({
        userId,
        planId: plan.id,
        status: 'trialing',
        stripeCustomerId,
        stripeSubscriptionId: subscription.id,
        currentPeriodStart: now,
        currentPeriodEnd: nextMonth,
        basePrice: plan.monthlyPrice,
        totalPrice: plan.monthlyPrice,
        additionalVehicles: 0,
        additionalShipments: 0,
        additionalWarehouses: 0,
        addonsPrice: 0
      }).returning();

      return {
        subscriptionId: subscription.id,
        clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
      };
    } catch (error) {
      console.error('Error creating subscription:', error);
      throw error;
    }
  }

  /**
   * Get or create Stripe customer for user
   */
  private async getOrCreateStripeCustomer(userId: number, email: string, name?: string) {
    try {
      // Check if user already has a subscription with Stripe customer ID
      const existingSubscription = await db.query.userSubscriptions.findFirst({
        where: eq(userSubscriptions.userId, userId)
      });

      if (existingSubscription?.stripeCustomerId) {
        return existingSubscription.stripeCustomerId;
      }

      // Create new Stripe customer
      const customer = await stripe.customers.create({
        email,
        name: name || undefined,
        metadata: { userId: userId.toString() }
      });

      return customer.id;
    } catch (error) {
      console.error('Error creating Stripe customer:', error);
      throw error;
    }
  }

  /**
   * Purchase extra shipments
   */
  async purchaseExtraShipments(userId: number, quantity: number = 10) {
    try {
      const pricePerShipment = 2.50; // $2.50 per extra shipment
      const totalAmount = quantity * pricePerShipment;

      // Get user's Stripe customer ID
      const subscription = await db.query.userSubscriptions.findFirst({
        where: eq(userSubscriptions.userId, userId)
      });

      if (!subscription?.stripeCustomerId) {
        throw new Error('No customer found for user');
      }

      // Create payment intent for extra shipments
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(totalAmount * 100), // Convert to cents
        currency: 'usd',
        customer: subscription.stripeCustomerId,
        metadata: {
          userId: userId.toString(),
          type: 'extra_shipments',
          quantity: quantity.toString()
        }
      });

      return {
        clientSecret: paymentIntent.client_secret,
        amount: totalAmount,
        quantity
      };
    } catch (error) {
      console.error('Error purchasing extra shipments:', error);
      throw error;
    }
  }
}

export const reliableBillingService = new ReliableBillingService();