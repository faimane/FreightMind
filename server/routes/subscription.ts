import type { Express } from "express";
import { 
  createStripeCustomer, 
  createSubscriptionWithTrial, 
  createCheckoutSession, 
  getUserSubscriptionStatus,
  activateSubscription,
  handleSubscriptionFailure,
  stripe 
} from "../services/stripe-subscription";
import { requireAiAccess, requireDocumentAccess } from "../middleware/subscription";
import { db } from '@db';
import { users, subscriptionPlans } from '@shared/schema';
import { eq, asc } from 'drizzle-orm';
import { sendPaymentConfirmation, sendSubscriptionWelcome } from '../services/postmark-email';

export function setupSubscriptionRoutes(app: Express): void {
  // Get user subscription status
  // Get all subscription plans
  app.get("/api/subscription/plans", async (req, res) => {
    try {
      const plans = await db.query.subscriptionPlans.findMany({
        where: eq(subscriptionPlans.isActive, true),
        orderBy: [asc(subscriptionPlans.monthlyPrice)]
      });
      res.json(plans);
    } catch (error: any) {
      console.error("Error fetching subscription plans:", error);
      res.status(500).json({ 
        message: "Error fetching subscription plans",
        error: error.message 
      });
    }
  });

  app.get("/api/subscription/status", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const status = await getUserSubscriptionStatus(req.session.user.id);
      res.json(status);
    } catch (error: any) {
      console.error("Error getting subscription status:", error);
      res.status(500).json({ 
        message: "Error retrieving subscription status",
        error: error.message 
      });
    }
  });

  // Create checkout session for subscription upgrade
  app.post("/api/subscription/create-checkout", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const { successUrl, cancelUrl, planId, period } = req.body;
      
      if (!successUrl || !cancelUrl) {
        return res.status(400).json({ 
          message: "Success URL and cancel URL are required" 
        });
      }

      const billingPeriod = period === 'yearly' ? 'yearly' : 'monthly';

      const checkoutUrl = await createCheckoutSession(
        req.session.user.id, 
        successUrl, 
        cancelUrl,
        planId ? parseInt(planId) : undefined,
        billingPeriod
      );

      res.json({ checkoutUrl });
    } catch (error: any) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({ 
        message: "Error creating checkout session",
        error: error.message,
        details: error.stack
      });
    }
  });

  // Start trial for new user (called during registration)
  app.post("/api/subscription/start-trial", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const user = req.session.user;

      // Check if user already has a customer ID
      if (user.stripeCustomerId) {
        return res.status(400).json({ 
          message: "User already has a subscription" 
        });
      }

      // Create Stripe customer
      const customerId = await createStripeCustomer({
        userId: user.id,
        email: user.email,
        fullName: user.fullName || user.username,
      });

      // Set trial end date (30 days from now)
      const trialDays = 30; // 30-day free trial for all plans
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + trialDays);

      // Update user with trial info
      await db.update(users)
        .set({
          isTrial: true,
          trialEndsAt: trialEndDate,
          subscriptionStatus: 'trial',
        })
        .where(eq(users.id, user.id));

      res.json({ 
        message: "Trial started successfully",
        trialEndsAt: trialEndDate,
        daysRemaining: trialDays
      });
    } catch (error: any) {
      console.error("Error starting trial:", error);
      res.status(500).json({ 
        message: "Error starting trial",
        error: error.message 
      });
    }
  });

  // Cancel subscription
  app.post("/api/subscription/cancel", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const userId = req.session.user.id;
      const { cancelImmediately = false, reason } = req.body;

      // Get user's subscription status
      const subscriptionStatus = await getUserSubscriptionStatus(userId);
      
      if (!subscriptionStatus.isSubscribed || !subscriptionStatus.stripeSubscriptionId) {
        return res.status(400).json({ 
          message: "No active subscription found to cancel" 
        });
      }

      // Cancel the Stripe subscription
      if (cancelImmediately) {
        // Cancel immediately
        await stripe.subscriptions.cancel(subscriptionStatus.stripeSubscriptionId);
        
        // Update user status
        await db.update(users)
          .set({
            isSubscribed: false,
            subscriptionStatus: 'cancelled',
            isTrial: false
          })
          .where(eq(users.id, userId));
      } else {
        // Cancel at period end (let them use the service until their billing period ends)
        await stripe.subscriptions.update(subscriptionStatus.stripeSubscriptionId, {
          cancel_at_period_end: true
        });
        
        // Update user status to show cancellation pending
        await db.update(users)
          .set({
            subscriptionStatus: 'cancel_pending'
          })
          .where(eq(users.id, userId));
      }

      // Log cancellation reason if provided
      if (reason) {
        console.log(`Subscription cancelled for user ${userId}. Reason: ${reason}`);
      }

      res.json({ 
        message: cancelImmediately 
          ? "Subscription cancelled successfully" 
          : "Subscription will be cancelled at the end of your current billing period",
        cancelImmediately,
        periodEnd: !cancelImmediately
      });

    } catch (error: any) {
      console.error("Error cancelling subscription:", error);
      res.status(500).json({ 
        message: "Error cancelling subscription",
        error: error.message 
      });
    }
  });

  // Get subscription billing history
  app.get("/api/subscription/billing", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const userId = req.session.user.id;
      
      // Get user's subscription details
      const user = await db.query.users.findFirst({
        where: eq(users.id, userId)
      });

      if (!user?.stripeCustomerId) {
        return res.json({ 
          invoices: [], 
          message: "No billing history available - subscription not set up yet" 
        });
      }

      // Check if user is in pending payment status (but allow active subscriptions even if in trial)
      if (user.subscriptionStatus === 'pending_payment') {
        return res.json({ 
          invoices: [], 
          message: "Your subscription is pending payment. Once payment is completed, your billing history will appear here."
        });
      }

      // For trial users with no active subscription
      if (user.subscriptionStatus === 'trial' && !user.isSubscribed) {
        return res.json({ 
          invoices: [], 
          message: "You're currently in your free trial period. Billing will begin after your trial ends."
        });
      }

      // Get subscription invoices from Stripe
      if (stripe) {
        const invoices = await stripe.invoices.list({
          customer: user.stripeCustomerId,
          limit: 50
          // Show all invoices (paid, open, void, etc.) for better transparency
        });

        const subscriptionInvoices = invoices.data
          .map(invoice => ({
            id: invoice.id,
            number: invoice.number,
            amount: (invoice.amount_paid || invoice.amount_due || 0) / 100, // Handle different amounts
            currency: invoice.currency.toUpperCase(),
            date: new Date(invoice.created * 1000).toISOString(),
            status: invoice.status, // Show actual status (paid, void, open, etc.)
            description: invoice.subscription ? `FreightMind Subscription` : `FreightMind Service`,
            pdfUrl: invoice.invoice_pdf
          }));

        res.json({ invoices: subscriptionInvoices });
      } else {
        res.json({ invoices: [] });
      }

    } catch (error: any) {
      console.error("Error fetching subscription billing:", error);
      res.status(500).json({ 
        message: "Error fetching subscription billing",
        error: error.message 
      });
    }
  });


  // Test endpoints for premium features (with middleware protection)
  app.get("/api/ai-recommendations/test", (req, res) => {
    res.json({ 
      message: "AI recommendations access granted",
      feature: "ai_recommendations"
    });
  });

  app.get("/api/documents/test", requireDocumentAccess, (req, res) => {
    res.json({ 
      message: "Document generation access granted",
      feature: "document_generation"
    });
  });
}