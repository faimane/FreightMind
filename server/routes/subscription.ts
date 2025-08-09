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
      if (!req.session.user) {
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
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const { successUrl, cancelUrl } = req.body;
      
      if (!successUrl || !cancelUrl) {
        return res.status(400).json({ 
          message: "Success URL and cancel URL are required" 
        });
      }

      const checkoutUrl = await createCheckoutSession(
        req.session.user.id, 
        successUrl, 
        cancelUrl
      );

      res.json({ checkoutUrl });
    } catch (error: any) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({ 
        message: "Error creating checkout session",
        error: error.message 
      });
    }
  });

  // Start trial for new user (called during registration)
  app.post("/api/subscription/start-trial", async (req, res) => {
    try {
      if (!req.session.user) {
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

      // Set trial end date (7 days from now)
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 7);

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
        daysRemaining: 7
      });
    } catch (error: any) {
      console.error("Error starting trial:", error);
      res.status(500).json({ 
        message: "Error starting trial",
        error: error.message 
      });
    }
  });

  // Stripe webhook handler
  app.post("/api/subscription/webhook", async (req, res) => {
    const sig = req.headers['stripe-signature'] as string;
    let event: any;

    try {
      // For webhook verification, you'll need to set STRIPE_WEBHOOK_SECRET
      if (process.env.STRIPE_WEBHOOK_SECRET) {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
      } else {
        // For development, accept the event without verification
        event = req.body;
      }
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
      // Handle the event
      switch (event.type) {
        case 'customer.subscription.created':
          console.log('Subscription created:', event.data.object.id);
          break;

        case 'customer.subscription.updated':
          const subscription = event.data.object;
          const userId = parseInt(subscription.metadata.userId);
          
          if (subscription.status === 'active') {
            await activateSubscription(userId);
            console.log(`Subscription activated for user ${userId}`);
          } else if (subscription.status === 'past_due' || subscription.status === 'canceled') {
            await handleSubscriptionFailure(userId);
            console.log(`Subscription failed for user ${userId}: ${subscription.status}`);
          }
          break;

        case 'customer.subscription.deleted':
          const deletedSub = event.data.object;
          const deletedUserId = parseInt(deletedSub.metadata.userId);
          await handleSubscriptionFailure(deletedUserId);
          console.log(`Subscription deleted for user ${deletedUserId}`);
          break;

        case 'invoice.payment_succeeded':
          const invoice = event.data.object;
          if (invoice.subscription) {
            const sub = await stripe.subscriptions.retrieve(invoice.subscription);
            const invoiceUserId = parseInt(sub.metadata.userId);
            await activateSubscription(invoiceUserId);
            console.log(`Payment succeeded for user ${invoiceUserId}`);
          }
          break;

        case 'invoice.payment_failed':
          const failedInvoice = event.data.object;
          if (failedInvoice.subscription) {
            const failedSub = await stripe.subscriptions.retrieve(failedInvoice.subscription);
            const failedUserId = parseInt(failedSub.metadata.userId);
            await handleSubscriptionFailure(failedUserId);
            console.log(`Payment failed for user ${failedUserId}`);
          }
          break;

        default:
          console.log(`Unhandled event type ${event.type}`);
      }

      res.json({ received: true });
    } catch (error: any) {
      console.error('Error handling webhook:', error);
      res.status(500).json({ error: 'Webhook handler failed' });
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