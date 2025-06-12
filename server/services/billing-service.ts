import Stripe from 'stripe';
import { db } from '@db';
import { subscriptionPlans, userSubscriptions, userUsage, extraShipmentPurchases } from '@shared/schema.ts';
import { eq, and } from 'drizzle-orm';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

export class BillingService {
  /**
   * Get or create Stripe customer for user
   */
  async getOrCreateStripeCustomer(userId: number, email: string, name?: string) {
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
  }

  /**
   * Create subscription for user
   */
  async createSubscription(userId: number, planName: 'basic' | 'plus', email: string, name?: string) {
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

      // Update plan with Stripe IDs
      await db.update(subscriptionPlans)
        .set({ 
          stripeProductId: product.id,
          stripePriceId: price.id 
        })
        .where(eq(subscriptionPlans.id, plan.id));
    }

    // Create Stripe subscription
    const subscription = await stripe.subscriptions.create({
      customer: stripeCustomerId,
      items: [{ price: stripePriceId }],
      payment_behavior: 'default_incomplete',
      expand: ['latest_invoice.payment_intent'],
    });

    // Create user subscription record
    const [userSub] = await db.insert(userSubscriptions).values({
      userId,
      planId: plan.id,
      status: 'trialing',
      stripeCustomerId,
      stripeSubscriptionId: subscription.id,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      basePrice: plan.monthlyPrice,
      totalPrice: plan.monthlyPrice,
    }).returning();

    // Initialize current month usage
    const now = new Date();
    await db.insert(userUsage).values({
      userId,
      subscriptionId: userSub.id,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      shipmentsIncluded: plan.maxShipmentsPerMonth || 0,
    });

    return {
      subscriptionId: subscription.id,
      clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
    };
  }

  /**
   * Get current usage for user
   */
  async getCurrentUsage(userId: number) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const usage = await db.query.userUsage.findFirst({
      where: and(
        eq(userUsage.userId, userId),
        eq(userUsage.month, month),
        eq(userUsage.year, year)
      )
    });

    const subscription = await db.query.userSubscriptions.findFirst({
      where: eq(userSubscriptions.userId, userId),
      with: {
        plan: true
      }
    });

    if (!usage || !subscription) {
      return null;
    }

    const totalAvailable = usage.shipmentsIncluded + usage.extraShipmentsPurchased;
    const totalUsed = usage.shipmentsUsed + usage.extraShipmentsUsed;
    const remaining = Math.max(0, totalAvailable - totalUsed);
    const usagePercentage = totalAvailable > 0 ? (totalUsed / totalAvailable) * 100 : 0;

    return {
      plan: subscription.plan,
      shipmentsIncluded: usage.shipmentsIncluded,
      shipmentsUsed: usage.shipmentsUsed,
      extraShipmentsPurchased: usage.extraShipmentsPurchased,
      extraShipmentsUsed: usage.extraShipmentsUsed,
      totalAvailable,
      totalUsed,
      remaining,
      usagePercentage,
      warningNotificationSent: usage.warningNotificationSent,
    };
  }

  /**
   * Track shipment usage
   */
  async trackShipmentUsage(userId: number) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    // Get or create usage record
    let usage = await db.query.userUsage.findFirst({
      where: and(
        eq(userUsage.userId, userId),
        eq(userUsage.month, month),
        eq(userUsage.year, year)
      )
    });

    if (!usage) {
      const subscription = await db.query.userSubscriptions.findFirst({
        where: eq(userSubscriptions.userId, userId),
        with: { plan: true }
      });

      if (!subscription) {
        throw new Error('No active subscription found');
      }

      [usage] = await db.insert(userUsage).values({
        userId,
        subscriptionId: subscription.id,
        month,
        year,
        shipmentsIncluded: subscription.plan?.maxShipmentsPerMonth || 0,
        shipmentsUsed: 1,
      }).returning();
    } else {
      // Update usage
      const totalAvailable = usage.shipmentsIncluded + usage.extraShipmentsPurchased;
      const totalUsed = usage.shipmentsUsed + usage.extraShipmentsUsed;

      if (totalUsed < usage.shipmentsIncluded) {
        // Use included shipments first
        await db.update(userUsage)
          .set({ shipmentsUsed: usage.shipmentsUsed + 1 })
          .where(eq(userUsage.id, usage.id));
      } else if (totalUsed < totalAvailable) {
        // Use extra shipments
        await db.update(userUsage)
          .set({ extraShipmentsUsed: usage.extraShipmentsUsed + 1 })
          .where(eq(userUsage.id, usage.id));
      } else {
        throw new Error('Shipment quota exceeded. Please purchase additional shipments.');
      }

      // Check if we need to send 80% warning
      const newTotalUsed = totalUsed + 1;
      const usagePercentage = (newTotalUsed / totalAvailable) * 100;
      
      if (usagePercentage >= 80 && !usage.warningNotificationSent) {
        await db.update(userUsage)
          .set({ warningNotificationSent: true })
          .where(eq(userUsage.id, usage.id));
        
        // TODO: Send notification to user
        console.log(`User ${userId} has reached 80% of shipment quota`);
      }
    }
  }

  /**
   * Purchase extra shipments
   */
  async purchaseExtraShipments(userId: number, quantity: number = 10) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    // Get current usage
    const usage = await db.query.userUsage.findFirst({
      where: and(
        eq(userUsage.userId, userId),
        eq(userUsage.month, month),
        eq(userUsage.year, year)
      )
    });

    if (!usage) {
      throw new Error('No usage record found for current month');
    }

    const subscription = await db.query.userSubscriptions.findFirst({
      where: eq(userSubscriptions.userId, userId)
    });

    if (!subscription) {
      throw new Error('No active subscription found');
    }

    // Calculate cost ($5 for 10 shipments = $0.50 per shipment)
    const pricePerShipment = 0.50;
    const totalAmount = quantity * pricePerShipment;

    // Create Stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalAmount * 100), // Convert to cents
      currency: 'usd',
      customer: subscription.stripeCustomerId || undefined,
      metadata: {
        userId: userId.toString(),
        subscriptionId: subscription.id.toString(),
        quantity: quantity.toString(),
        month: month.toString(),
        year: year.toString(),
      },
      description: `Extra shipments pack (${quantity} shipments)`,
    });

    // Record the purchase
    await db.insert(extraShipmentPurchases).values({
      userId,
      subscriptionId: subscription.id,
      quantity,
      pricePerShipment,
      totalAmount,
      stripePaymentIntentId: paymentIntent.id,
      status: 'pending',
      month,
      year,
    });

    return {
      clientSecret: paymentIntent.client_secret,
      amount: totalAmount,
    };
  }

  /**
   * Handle successful extra shipment purchase
   */
  async handleExtraShipmentPurchaseSuccess(paymentIntentId: string) {
    // Update purchase status
    await db.update(extraShipmentPurchases)
      .set({ status: 'completed' })
      .where(eq(extraShipmentPurchases.stripePaymentIntentId, paymentIntentId));

    // Get purchase details
    const purchase = await db.query.extraShipmentPurchases.findFirst({
      where: eq(extraShipmentPurchases.stripePaymentIntentId, paymentIntentId)
    });

    if (purchase) {
      // Update user usage to add extra shipments
      const usage = await db.query.userUsage.findFirst({
        where: and(
          eq(userUsage.userId, purchase.userId),
          eq(userUsage.month, purchase.month),
          eq(userUsage.year, purchase.year)
        )
      });

      if (usage) {
        await db.update(userUsage)
          .set({ 
            extraShipmentsPurchased: usage.extraShipmentsPurchased + purchase.quantity 
          })
          .where(eq(userUsage.id, usage.id));
      }
    }
  }

  /**
   * Get user subscription usage data
   */
  async getUserSubscriptionUsage(userId: number) {
    const subscription = await db.query.userSubscriptions.findFirst({
      where: eq(userSubscriptions.userId, userId),
      with: { plan: true }
    });

    if (!subscription) {
      // Return default basic plan data if no subscription exists
      const basicPlan = await db.query.subscriptionPlans.findFirst({
        where: eq(subscriptionPlans.name, 'basic')
      });

      return {
        plan: basicPlan || {
          id: 1,
          name: 'basic',
          description: 'Perfect for small businesses getting started',
          monthlyPrice: 39,
          maxShipmentsPerMonth: 150,
          includesAiRecommendations: false,
          maxDrivers: 5,
          maxWarehouses: 2,
          isActive: true
        },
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

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const usage = await db.query.userUsage.findFirst({
      where: and(
        eq(userUsage.userId, userId),
        eq(userUsage.month, currentMonth),
        eq(userUsage.year, currentYear)
      )
    });

    const shipmentsIncluded = subscription.plan?.maxShipmentsPerMonth || 0;
    const shipmentsUsed = usage?.shipmentsUsed || 0;
    const extraShipmentsPurchased = usage?.extraShipmentsPurchased || 0;
    const extraShipmentsUsed = usage?.extraShipmentsUsed || 0;
    const totalAvailable = shipmentsIncluded + extraShipmentsPurchased;
    const totalUsed = shipmentsUsed + extraShipmentsUsed;
    const remaining = Math.max(0, totalAvailable - totalUsed);
    const usagePercentage = totalAvailable > 0 ? (totalUsed / totalAvailable) * 100 : 0;

    return {
      plan: subscription.plan,
      shipmentsIncluded,
      shipmentsUsed,
      extraShipmentsPurchased,
      extraShipmentsUsed,
      totalAvailable,
      totalUsed,
      remaining,
      usagePercentage,
      warningNotificationSent: usage?.warningNotificationSent || false
    };
  }

  /**
   * Get subscription plans
   */
  async getSubscriptionPlans() {
    return await db.query.subscriptionPlans.findMany({
      where: eq(subscriptionPlans.isActive, true),
      orderBy: subscriptionPlans.monthlyPrice
    });
  }

  /**
   * Check if user can access AI recommendations
   */
  async canAccessAIRecommendations(userId: number): Promise<boolean> {
    const subscription = await db.query.userSubscriptions.findFirst({
      where: eq(userSubscriptions.userId, userId),
      with: { plan: true }
    });

    return subscription?.plan?.includesAiRecommendations || false;
  }
}

export const billingService = new BillingService();