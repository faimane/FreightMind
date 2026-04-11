import { Router, Request, Response } from "express";
import { generateInvoiceAndEmail, getInvoiceDownloadUrl, checkInvoiceExists } from "../services/invoiceService";
import { sendPaymentConfirmation } from "../services/postmark-email";
import { db } from "@db";
import { invoices, users } from "@shared/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";
import fetch from "node-fetch";
import Stripe from "stripe";
import { recordAffiliateConversion, recordAffiliateCommission } from "./affiliate-routes";

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2025-08-27.basil' as any
});

export const billingRouter = Router();

// PayPal webhook endpoint for payment capture events
billingRouter.post("/paypal/webhook", async (req: Request, res: Response) => {
  try {
    // 1) Extract webhook event data
    const event = req.body;
    const eventType = event?.event_type;
    
    console.log(`[PayPal Webhook] Received event: ${eventType}`);

    // Only process payment capture events
    if (eventType !== "CHECKOUT.ORDER.APPROVED" && eventType !== "PAYMENT.CAPTURE.COMPLETED") {
      return res.json({ ignored: true, message: `Ignoring event type: ${eventType}` });
    }

    // 2) Extract payment data from webhook payload
    const resource = event.resource;
    const orderId = resource?.id || resource?.supplementary_data?.related_ids?.order_id;
    const amount = parseInt(Math.round(parseFloat(resource?.amount?.value || "0") * 100).toString());
    const currency = resource?.amount?.currency_code || process.env.VITE_PAYPAL_CURRENCY || "USD";
    const email = resource?.payer?.email_address || resource?.payment_source?.paypal?.email_address;
    const customerName = resource?.payer?.name?.given_name || resource?.payer?.name?.full_name;

    if (!orderId || !email || !amount) {
      console.error("[PayPal Webhook] Missing required fields:", { orderId, email, amount });
      return res.status(400).json({ error: "Incomplete webhook data" });
    }

    // 3) Check for idempotency - skip if we already processed this order
    const alreadyProcessed = await checkInvoiceExists(orderId);
    if (alreadyProcessed) {
      console.log(`[PayPal Webhook] Order ${orderId} already processed, skipping`);
      return res.json({ ok: true, duplicate: true });
    }

    // 4) Try to link to shipment if custom_id was provided
    const shipmentId = resource?.custom_id ? parseInt(resource.custom_id) : null;

    // 5) Generate invoice and send email
    console.log(`[PayPal Webhook] Generating invoice for order ${orderId}`);
    const result = await generateInvoiceAndEmail({
      shipmentId: shipmentId || undefined,
      paypalOrderId: orderId,
      amountCents: amount,
      currency,
      customerEmail: email,
      customerName,
      description: shipmentId ? `FreightMind Shipment #${shipmentId}` : "FreightMind Service"
    });

    console.log(`[PayPal Webhook] Invoice generated: ${result.invoiceNumber}`);
    
    // Send payment confirmation email using Postmark
    try {
      await sendPaymentConfirmation(email, {
        transactionId: orderId,
        amount: amount / 100,
        currency: currency,
        paymentMethod: 'PayPal',
        description: shipmentId ? `FreightMind Shipment #${shipmentId}` : "FreightMind Service"
      });
      
      console.log(`[PayPal Webhook] Payment confirmation email sent to ${email}`);
    } catch (emailError) {
      console.error('[PayPal Webhook] Failed to send payment confirmation email:', emailError);
      // Don't fail the webhook if email fails
    }

    res.json({ 
      ok: true, 
      invoiceNumber: result.invoiceNumber,
      invoiceUrl: result.url 
    });

  } catch (error) {
    console.error("[PayPal Webhook] Error processing webhook:", error);
    res.status(500).json({ error: "Failed to process webhook" });
  }
});

// Stripe webhook endpoint for handling subscription payments
billingRouter.post("/stripe/webhook", async (req: Request, res: Response) => {
  try {
    const sig = req.headers['stripe-signature'] as string;
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!sig) {
      console.error('[Stripe Webhook] Missing stripe-signature header');
      return res.status(400).json({ error: 'Missing signature' });
    }

    let event: Stripe.Event;
    
    try {
      // Verify webhook signature if secret is provided
      if (endpointSecret) {
        event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
      } else {
        // For development, accept without signature verification
        event = req.body as Stripe.Event;
        console.log('[Stripe Webhook] Development mode: skipping signature verification');
      }
    } catch (err: any) {
      console.error('[Stripe Webhook] Signature verification failed:', err.message);
      return res.status(400).json({ error: 'Webhook signature verification failed' });
    }

    console.log(`[Stripe Webhook] Received event: ${event.type}`);

    // Handle the event
    switch (event.type) {

      // ── Affiliate: new subscription created ─────────────────────────────
      case 'customer.subscription.created': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = typeof subscription.customer === 'string'
          ? subscription.customer
          : (subscription.customer as Stripe.Customer)?.id;

        if (!customerId) break;

        const affiliateCode = subscription.metadata?.affiliate_code;
        if (affiliateCode) {
          const [subUser] = await db.select({ id: users.id })
            .from(users)
            .where(eq(users.stripeCustomerId, customerId));

          const mrrCents = subscription.items.data[0]?.price?.unit_amount ?? 0;
          const plan = subscription.metadata?.plan ?? 'starter';

          const billingInterval = subscription.items.data[0]?.price?.recurring?.interval ?? "month";

          await recordAffiliateConversion({
            stripeCustomerId: customerId,
            stripeSubscriptionId: subscription.id,
            userId: subUser?.id,
            plan,
            mrrCents,
            affiliateCode,
            interval: billingInterval,
          }).catch((e) =>
            console.error('[Stripe Webhook] Affiliate conversion error:', e)
          );
        }
        break;
      }

      case 'customer.subscription.updated':
      case 'invoice.payment_succeeded': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer?.id;
        
        if (!customerId) {
          console.error('[Stripe Webhook] No customer ID found in subscription');
          break;
        }

        // Find user by Stripe customer ID
        const [user] = await db.select()
          .from(users)
          .where(eq(users.stripeCustomerId, customerId));

        if (!user) {
          console.error(`[Stripe Webhook] No user found for Stripe customer ${customerId}`);
          break;
        }

        // Update subscription status based on Stripe subscription status
        let newStatus: string;
        let isSubscribed: boolean;
        
        if (subscription.status === 'active') {
          newStatus = 'active';
          isSubscribed = true;
        } else if (subscription.status === 'trialing') {
          newStatus = 'trial';
          isSubscribed = false;
        } else if (subscription.status === 'past_due') {
          newStatus = 'past_due';
          isSubscribed = false;
        } else {
          newStatus = 'inactive';
          isSubscribed = false;
        }

        // Update user subscription status
        await db.update(users)
          .set({
            subscriptionStatus: newStatus,
            isSubscribed: isSubscribed,
            isTrial: subscription.status === 'trialing',
            stripeSubscriptionId: subscription.id
          })
          .where(eq(users.id, user.id));

        console.log(`[Stripe Webhook] Updated user ${user.id} subscription status to ${newStatus}`);

        // Send billing email for successful payments
        const userEmail = user.email;
        if (event.type === 'invoice.payment_succeeded' && subscription.status === 'active' && userEmail) {
          const invoice = event.data.object as Stripe.Invoice;
          
          // ── Affiliate: record monthly commission ────────────────────────
          if (invoice.amount_paid && invoice.amount_paid > 0) {
            const rawInvoice = invoice as any;
            const invoiceSub: string =
              typeof rawInvoice.subscription === 'string'
                ? rawInvoice.subscription
                : (rawInvoice.subscription?.id ?? '');
            const invSubObj = rawInvoice.lines?.data?.[0];
            const invPlan: string = invSubObj?.price?.nickname ?? subscription.metadata?.plan ?? 'starter';

            await recordAffiliateCommission({
              stripeCustomerId: customerId,
              stripeSubscriptionId: invoiceSub,
              amountPaidCents: invoice.amount_paid,
              plan: invPlan,
            }).catch((e) =>
              console.error('[Stripe Webhook] Affiliate commission error:', e)
            );
          }

          try {
            await sendPaymentConfirmation(userEmail, {
              transactionId: invoice.id || `stripe-${Date.now()}`,
              amount: (invoice.amount_paid || 0) / 100,
              currency: (invoice.currency || 'USD').toUpperCase(),
              paymentMethod: 'Stripe',
              description: `FreightMind ${subscription.items.data[0]?.price?.nickname || 'Subscription'}`,
              planName: subscription.items.data[0]?.price?.nickname || 'Subscription'
            });
            
            console.log(`[Stripe Webhook] Payment confirmation email sent to ${userEmail}`);
          } catch (emailError) {
            console.error('[Stripe Webhook] Failed to send payment confirmation email:', emailError);
            // Don't fail the webhook if email fails
          }
        }
        
        break;
      }
      
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer?.id;
        
        if (!customerId) break;

        // Find user and update subscription status
        const [user] = await db.select()
          .from(users)
          .where(eq(users.stripeCustomerId, customerId));

        if (user) {
          await db.update(users)
            .set({
              subscriptionStatus: 'cancelled',
              isSubscribed: false,
              isTrial: false
            })
            .where(eq(users.id, user.id));
            
          console.log(`[Stripe Webhook] Cancelled subscription for user ${user.id}`);
        }
        
        break;
      }
      
      default:
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
    
  } catch (error) {
    console.error('[Stripe Webhook] Error processing webhook:', error);
    res.status(500).json({ error: 'Failed to process webhook' });
  }
});

// Download invoice endpoint
billingRouter.get("/invoices/:invoiceNumber/download", async (req: Request, res: Response) => {
  try {
    const { invoiceNumber } = req.params;
    
    // Get signed S3 URL or regenerate PDF
    const downloadUrl = await getInvoiceDownloadUrl(invoiceNumber);
    
    // Redirect to the signed URL
    res.redirect(downloadUrl);
  } catch (error) {
    console.error("Error downloading invoice:", error);
    
    if ((error as Error).message === "Invoice not found") {
      res.status(404).json({ error: "Invoice not found" });
    } else if ((error as Error).message === "Invoice download not available") {
      res.status(503).json({ error: "Invoice download service temporarily unavailable" });
    } else {
      res.status(500).json({ error: "Failed to generate invoice download" });
    }
  }
});

// Get invoice details endpoint
billingRouter.get("/invoices/:invoiceNumber", async (req: Request, res: Response) => {
  try {
    const { invoiceNumber } = req.params;
    
    const invoice = await db.query.invoices.findFirst({
      where: (invoices, { eq }) => eq(invoices.invoiceNumber, invoiceNumber)
    });
    
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found" });
    }
    
    res.json({
      invoiceNumber: invoice.invoiceNumber,
      amount: (invoice.amountCents / 100).toFixed(2),
      currency: invoice.currency,
      tax: ((invoice.taxCents || 0) / 100).toFixed(2),
      total: (invoice.totalCents / 100).toFixed(2),
      status: invoice.status,
      issuedAt: invoice.issuedAt,
      customerEmail: invoice.customerEmail,
      customerName: invoice.customerName
    });
  } catch (error) {
    console.error("Error fetching invoice:", error);
    res.status(500).json({ error: "Failed to fetch invoice" });
  }
});

// List invoices for a customer
billingRouter.get("/invoices", async (req: Request, res: Response) => {
  try {
    const { email } = req.query;
    
    if (!email || typeof email !== "string") {
      return res.status(400).json({ error: "Email parameter is required" });
    }
    
    const customerInvoices = await db.query.invoices.findMany({
      where: (invoices, { eq }) => eq(invoices.customerEmail, email),
      orderBy: (invoices, { desc }) => [desc(invoices.issuedAt)]
    });
    
    res.json({
      invoices: customerInvoices.map(inv => ({
        invoiceNumber: inv.invoiceNumber,
        amount: (inv.totalCents / 100).toFixed(2),
        currency: inv.currency,
        status: inv.status,
        issuedAt: inv.issuedAt,
        downloadUrl: `/api/billing/invoices/${inv.invoiceNumber}/download`
      }))
    });
  } catch (error) {
    console.error("Error listing invoices:", error);
    res.status(500).json({ error: "Failed to list invoices" });
  }
});