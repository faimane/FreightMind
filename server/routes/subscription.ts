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

      const { successUrl, cancelUrl, planId } = req.body;
      
      if (!successUrl || !cancelUrl) {
        return res.status(400).json({ 
          message: "Success URL and cancel URL are required" 
        });
      }

      const checkoutUrl = await createCheckoutSession(
        req.session.user.id, 
        successUrl, 
        cancelUrl,
        planId ? parseInt(planId) : undefined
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

      // Set trial end date (3 days from now for Starter plan)
      const trialDays = 3; // Default to 3 days for Starter plan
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
          const newSub = event.data.object;
          const newSubUserId = parseInt(newSub.metadata.userId);
          
          // Send subscription welcome email
          try {
            const user = await db.query.users.findFirst({
              where: eq(users.id, newSubUserId)
            });
            
            const plan = await db.query.subscriptionPlans.findFirst({
              where: eq(subscriptionPlans.stripePriceId, newSub.items.data[0]?.price.id)
            });
            
            if (user?.email && plan) {
              const features = [];
              if (plan.includesAiRecommendations) features.push('AI-Powered Route Recommendations');
              if (plan.includesAdminDashboard) features.push('Advanced Analytics Dashboard');
              if (plan.includesApiSyncing) features.push('API Integration & Syncing');
              if (plan.includesDeviceTracking) features.push('Real-time Device Tracking');
              if (plan.maxShipmentsPerMonth && plan.maxShipmentsPerMonth > 0) features.push(`Up to ${plan.maxShipmentsPerMonth} Shipments`);
              if (plan.maxDrivers && plan.maxDrivers > 0) features.push(`Up to ${plan.maxDrivers} Team Members`);
              
              await sendSubscriptionWelcome(user.email, {
                planName: plan.name,
                features: features,
                billingPeriod: newSub.items.data[0]?.price.recurring?.interval === 'month' ? 'Monthly' : 'Annual',
                trialEndsAt: newSub.trial_end ? new Date(newSub.trial_end * 1000).toLocaleDateString() : undefined
              });
            }
          } catch (emailError) {
            console.error('Failed to send subscription welcome email:', emailError);
          }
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
            
            // Send payment confirmation email
            try {
              const user = await db.query.users.findFirst({
                where: eq(users.id, invoiceUserId)
              });
              
              if (user?.email) {
                const plan = await db.query.subscriptionPlans.findFirst({
                  where: eq(subscriptionPlans.stripePriceId, sub.items.data[0]?.price.id)
                });
                
                await sendPaymentConfirmation(user.email, {
                  amount: invoice.amount_paid / 100, // Convert cents to dollars
                  currency: invoice.currency.toUpperCase(),
                  description: `FreightMind ${plan?.name || 'Subscription'} Payment`,
                  paymentMethod: invoice.charge ? 'Credit Card' : 'Other',
                  transactionId: invoice.id,
                  planName: plan?.name,
                  billingPeriod: sub.items.data[0]?.price.recurring?.interval === 'month' ? 'Monthly' : 'Annual',
                  nextBillingDate: new Date((sub as any).current_period_end * 1000).toLocaleDateString()
                });
              }
            } catch (emailError) {
              console.error('Failed to send payment confirmation email:', emailError);
            }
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
        console.log(`[DEBUG] Fetching invoices for customer: ${user.stripeCustomerId}`);
        const invoices = await stripe.invoices.list({
          customer: user.stripeCustomerId,
          limit: 50
          // Show all invoices (paid, open, void, etc.) for better transparency
        });

        console.log(`[DEBUG] Stripe returned ${invoices.data.length} invoices`);
        console.log(`[DEBUG] First invoice:`, invoices.data[0] ? {
          id: invoices.data[0].id,
          status: invoices.data[0].status,
          amount: invoices.data[0].amount_paid || invoices.data[0].amount_due
        } : 'No invoices');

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

        console.log(`[DEBUG] Processed ${subscriptionInvoices.length} invoices for response`);
        res.json({ invoices: subscriptionInvoices });
      } else {
        console.log('[DEBUG] Stripe not available, returning empty invoices');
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