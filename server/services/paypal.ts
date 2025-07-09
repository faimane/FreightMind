import { db } from '../../db';
import { subscriptionPlans, userSubscriptions, paymentTransactions } from '@shared/schema';
import { eq, and } from 'drizzle-orm';

// Initialize PayPal settings
const { PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, NODE_ENV } = process.env;

// Make PayPal optional - if credentials are missing, payment method will be disabled in UI
const isPayPalEnabled = !!(PAYPAL_CLIENT_ID && PAYPAL_CLIENT_SECRET);

// Determine if we're using sandbox or production
const isProduction = NODE_ENV === 'production';
const paypalBaseUrl = isProduction ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';

// Log PayPal configuration status
console.log(`PayPal integration is ${isPayPalEnabled ? 'ENABLED' : 'DISABLED'} (${isProduction ? 'PRODUCTION' : 'SANDBOX'})`);

// No errors thrown - we'll check in each function if PayPal is enabled

/**
 * Get access token for PayPal API calls
 */
async function getPayPalAccessToken() {
  // Return PAYPAL_DISABLED marker when PayPal integration is disabled
  if (!isPayPalEnabled) {
    console.log("PayPal integration is disabled, returning PAYPAL_DISABLED marker");
    return "PAYPAL_DISABLED";
  }
  
  try {
    const auth = Buffer.from(
      `${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`,
    ).toString("base64");
    
    // Use appropriate PayPal URL based on environment
    const response = await fetch(`${paypalBaseUrl}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${auth}`,
      },
      body: 'grant_type=client_credentials',
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`PayPal authentication failed (${response.status}):`, errorText);
      return "PAYPAL_AUTH_ERROR";
    }
    
    const data = await response.json();
    return data.access_token;
  } catch (error) {
    console.error('Error getting PayPal access token:', error);
    return "PAYPAL_ERROR";
  }
}

/**
 * Get client token for PayPal SDK initialization
 * 
 * This function tries multiple methods to get a client token:
 * 1. First it tries the identity/generate-token endpoint
 * 2. If that fails, it falls back to using the access token directly (which works for many use cases)
 */
export async function getClientToken() {
  try {
    // Check if PayPal integration is enabled
    if (!isPayPalEnabled) {
      console.log("PayPal integration is disabled, returning PAYPAL_DISABLED marker");
      return "PAYPAL_DISABLED";
    }
    
    console.log("Starting PayPal client token generation process");
    
    // 1. First get an access token - we'll need this for all methods
    console.log("Getting PayPal access token...");
    const accessToken = await getPayPalAccessToken();
    
    // Handle error cases from access token
    if (accessToken === "PAYPAL_DISABLED") {
      console.log("PayPal is disabled according to access token response");
      return "PAYPAL_DISABLED";
    }
    
    if (accessToken === "PAYPAL_AUTH_ERROR" || accessToken === "PAYPAL_ERROR") {
      console.log("PayPal access token failed, returning error marker");
      return accessToken;
    }
    
    if (!accessToken || typeof accessToken !== 'string') {
      console.log("PayPal access token is invalid, returning error marker");
      return "PAYPAL_ERROR";
    }
    
    console.log("Successfully got PayPal access token");
    
    // 2. First attempt: Use the identity/generate-token endpoint with correct environment URL
    try {
      console.log("Requesting client token from PayPal identity API...");
      const response = await fetch(`${paypalBaseUrl}/v1/identity/generate-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
          'Accept-Language': 'en_US'
        }
      });
      
      // Log response details
      console.log(`Token API status: ${response.status} ${response.statusText}`);
      
      // Parse and validate the response
      if (response.ok) {
        const data = await response.json();
        
        if (data.client_token) {
          console.log("Successfully retrieved client token from identity API");
          return data.client_token;
        } else {
          console.warn("Missing client_token in otherwise successful response:", data);
          // Continue to fallback method
        }
      } else {
        // Log error details but continue to fallback
        let errorDetails = "";
        try {
          const errorResponse = await response.json();
          errorDetails = JSON.stringify(errorResponse);
          console.error("PayPal token API error response (JSON):", errorResponse);
        } catch (parseError) {
          errorDetails = await response.text();
          console.error("PayPal token API error response (text):", errorDetails);
        }
        console.error(`Failed to get client token (${response.status}): ${errorDetails || response.statusText}`);
        // Continue to fallback method
      }
    } catch (firstMethodError) {
      console.error("Error during first client token method:", firstMethodError);
      // Continue to fallback method 
    }
    
    // 3. Fallback method: Return the access token directly
    // This works for basic PayPal SDK initialization in many cases
    console.log("Using fallback method: returning access token as client token");
    return accessToken;
  } catch (error) {
    console.error("Error getting PayPal client token (all methods failed):", error);
    return "PAYPAL_ERROR";
  }
}

/**
 * Create a PayPal order for one-time payment
 */
export async function createPaypalOrder(amount: number, currency: string, userId: number) {
  try {
    // Validate parameters
    if (!amount || isNaN(parseFloat(amount.toString())) || parseFloat(amount.toString()) <= 0) {
      throw new Error("Invalid amount. Amount must be a positive number.");
    }

    if (!currency) {
      throw new Error("Invalid currency. Currency is required.");
    }

    // Get access token
    const accessToken = await getPayPalAccessToken();
    
    // Handle PayPal errors
    if (accessToken === "PAYPAL_DISABLED" || accessToken === "PAYPAL_AUTH_ERROR" || accessToken === "PAYPAL_ERROR") {
      throw new Error(`PayPal is not available: ${accessToken}`);
    }

    // Create order using the API directly with environment-specific URL
    const response = await fetch(`${paypalBaseUrl}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            amount: {
              currency_code: currency.toUpperCase(),
              value: amount.toString(),
            },
            custom_id: userId.toString(),
          },
        ],
      }),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`PayPal order creation failed (${response.status}):`, errorText);
      throw new Error(`Failed to create PayPal order: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Failed to create PayPal order:", error);
    throw new Error("Failed to create PayPal order.");
  }
}

/**
 * Capture a PayPal order after approval
 */
export async function capturePaypalOrder(orderId: string, userId: number) {
  try {
    if (!orderId) {
      throw new Error("Missing PayPal order ID for capture");
    }
    
    console.log(`Capturing PayPal order ${orderId} for user ${userId}`);
    
    // Get access token
    const accessToken = await getPayPalAccessToken();
    
    // Handle PayPal errors
    if (accessToken === "PAYPAL_DISABLED" || accessToken === "PAYPAL_AUTH_ERROR" || accessToken === "PAYPAL_ERROR") {
      throw new Error(`PayPal is not available: ${accessToken}`);
    }
    
    // Attempt to capture the order with environment-specific URL
    const response = await fetch(`${paypalBaseUrl}/v2/checkout/orders/${orderId}/capture`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
        'Prefer': 'return=representation'
      },
    });
    
    console.log(`PayPal capture response status: ${response.status} ${response.statusText}`);
    
    if (!response.ok) {
      // Try to parse error details
      let errorDetails = "";
      try {
        const errorResponse = await response.json();
        errorDetails = JSON.stringify(errorResponse);
        console.error("PayPal capture error details:", errorResponse);
      } catch (parseError) {
        console.error("Failed to parse PayPal error response:", parseError);
        // Fallback to response text if JSON parsing fails
        errorDetails = await response.text();
      }
      
      throw new Error(`Failed to capture PayPal order (${response.status}): ${errorDetails || response.statusText}`);
    }
    
    const result = await response.json();
    console.log(`PayPal order ${orderId} captured with status: ${result.status}`);

    // Record the transaction in our database
    if (result.status === "COMPLETED") {
      try {
        // Extract payment details
        const captureData = result.purchase_units[0]?.payments?.captures?.[0];
        
        if (!captureData) {
          console.warn("Missing payment capture data in PayPal response:", result);
        } else {
          const amount = parseFloat(captureData.amount.value);
          const currency = captureData.amount.currency_code;
          
          console.log(`Recording payment transaction: ${amount} ${currency}`);
          
          await db.insert(paymentTransactions).values({
            userId,
            amount,
            currency,
            status: 'succeeded',
            paymentMethod: 'paypal',
            paypalOrderId: orderId,
            description: 'PayPal payment captured successfully',
            createdAt: new Date(),
            updatedAt: new Date()
          });
          
          console.log("Payment transaction recorded successfully");
        }
      } catch (dbError) {
        console.error("Failed to record payment transaction:", dbError);
        // Don't reject the entire operation if just the DB recording fails
      }
    }

    return result;
  } catch (error) {
    console.error("Failed to capture PayPal order:", error);
    throw error instanceof Error ? error : new Error("Failed to capture PayPal order.");
  }
}

/**
 * Create a PayPal subscription plan for a product
 */
export async function createPaypalSubscriptionPlan(planId: number) {
  try {
    // Get plan details from database
    const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, planId));
    
    if (!plan) {
      throw new Error('Subscription plan not found');
    }

    // Create PayPal product if needed
    if (!plan.paypalPlanId) {
      // Get access token
      const accessToken = await getPayPalAccessToken();
      
      // First create a product
      const productResponse = await fetch('https://api-m.paypal.com/v1/catalogs/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: `FreightMind ${plan.name}`,
          description: plan.description || `FreightMind ${plan.name} Logistics Subscription`,
          type: 'SERVICE',
          category: 'SOFTWARE',
        }),
      });
      
      if (!productResponse.ok) {
        throw new Error(`Failed to create PayPal product: ${productResponse.statusText}`);
      }
      
      const productData = await productResponse.json();
      const productId = productData.id;
      
      // Create plan in PayPal
      const planName = `${plan.name} Plan`;
      const planDescription = plan.description || `FreightMind ${plan.name} Subscription`;
      
      const planResponse = await fetch('https://api-m.paypal.com/v1/billing/plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          product_id: productId,
          name: planName,
          description: planDescription,
          status: "ACTIVE",
          billing_cycles: [
            {
              frequency: {
                interval_unit: "MONTH",
                interval_count: 1,
              },
              tenure_type: "REGULAR",
              sequence: 1,
              total_cycles: 0, // Unlimited
              pricing_scheme: {
                fixed_price: {
                  value: plan.monthlyPrice.toString(),
                  currency_code: "USD",
                },
              },
            },
          ],
          payment_preferences: {
            auto_bill_outstanding: true,
            setup_fee: {
              value: "0",
              currency_code: "USD",
            },
            setup_fee_failure_action: "CONTINUE",
            payment_failure_threshold: 3,
          },
        }),
      });
      
      if (!planResponse.ok) {
        throw new Error(`Failed to create PayPal plan: ${planResponse.statusText}`);
      }
      
      const planData = await planResponse.json();
      
      // Save PayPal plan ID to our database
      await db.update(subscriptionPlans)
        .set({ 
          paypalPlanId: planData.id,
          updatedAt: new Date()
        })
        .where(eq(subscriptionPlans.id, planId));
      
      return planData.id;
    }
    
    return plan.paypalPlanId;
  } catch (error) {
    console.error("Failed to create PayPal subscription plan:", error);
    throw new Error("Failed to create PayPal subscription plan.");
  }
}

/**
 * Create a PayPal subscription for a user
 */
export async function createPaypalSubscription(userId: number, planId: number) {
  try {
    // Get PayPal plan ID (create if needed)
    const paypalPlanId = await createPaypalSubscriptionPlan(planId);
    
    // Get access token
    const accessToken = await getPayPalAccessToken();
    
    // Create subscription in PayPal
    const response = await fetch('https://api-m.paypal.com/v1/billing/subscriptions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        plan_id: paypalPlanId,
        application_context: {
          brand_name: "FreightMind",
          locale: "en-US",
          shipping_preference: "NO_SHIPPING",
          user_action: "SUBSCRIBE_NOW",
          payment_method: {
            payer_selected: "PAYPAL",
            payee_preferred: "IMMEDIATE_PAYMENT_REQUIRED",
          },
          return_url: `${process.env.APP_URL || 'https://freightmind.app'}/subscription/success`,
          cancel_url: `${process.env.APP_URL || 'https://freightmind.app'}/subscription/cancel`,
        },
        custom_id: `user_${userId}_plan_${planId}`,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Failed to create PayPal subscription: ${response.statusText}`);
    }
    
    const result = await response.json();
    
    // Save initial subscription record (will be updated after approval)
    const now = new Date();
    await db.insert(userSubscriptions).values({
      userId,
      planId,
      status: 'pending_approval',
      currentPeriodStart: now,
      currentPeriodEnd: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      billingCycle: 'monthly',
      paypalSubscriptionId: result.id,
    });
    
    return {
      id: result.id,
      approvalUrl: result.links.find((link: any) => link.rel === "approve")?.href,
    };
  } catch (error) {
    console.error("Failed to create PayPal subscription:", error);
    throw new Error("Failed to create PayPal subscription.");
  }
}

/**
 * Cancel a PayPal subscription
 */
export async function cancelPaypalSubscription(userId: number, subscriptionId: string, reason: string = 'Customer requested cancellation') {
  try {
    // Find the subscription in our database
    const [subscription] = await db.select().from(userSubscriptions)
      .where(and(
        eq(userSubscriptions.userId, userId),
        eq(userSubscriptions.paypalSubscriptionId, subscriptionId)
      ));

    if (!subscription) {
      throw new Error('Subscription not found');
    }

    // Get access token
    const accessToken = await getPayPalAccessToken();
    
    // Cancel in PayPal
    const response = await fetch(`https://api-m.paypal.com/v1/billing/subscriptions/${subscriptionId}/cancel`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        reason,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Failed to cancel PayPal subscription: ${response.statusText}`);
    }

    // Update our database
    const now = new Date();
    await db.update(userSubscriptions)
      .set({
        status: 'canceled',
        canceledAt: now,
        updatedAt: now,
      })
      .where(eq(userSubscriptions.id, subscription.id));

    return true;
  } catch (error) {
    console.error("Failed to cancel PayPal subscription:", error);
    throw new Error("Failed to cancel PayPal subscription.");
  }
}

/**
 * Handle PayPal webhook events
 */
export async function handlePaypalWebhook(event: any) {
  try {
    // Validate webhook signature if needed
    
    const eventType = event.event_type;
    const resourceId = event.resource.id;
    
    switch (eventType) {
      case 'PAYMENT.SALE.COMPLETED': {
        // Handle completed payment
        const paymentAmount = parseFloat(event.resource.amount.total);
        const currency = event.resource.amount.currency;
        const subscriptionId = event.resource.billing_agreement_id;
        
        if (subscriptionId) {
          // Find subscription in our database
          const [subscription] = await db.select().from(userSubscriptions)
            .where(eq(userSubscriptions.paypalSubscriptionId, subscriptionId));
          
          if (subscription) {
            // Record the payment
            await db.insert(paymentTransactions).values({
              userId: subscription.userId,
              subscriptionId: subscription.id,
              amount: paymentAmount,
              currency,
              status: 'succeeded',
              paymentMethod: 'paypal',
              description: 'PayPal subscription payment completed',
            });
            
            // Update subscription status if needed
            if (subscription.status !== 'active') {
              await db.update(userSubscriptions)
                .set({
                  status: 'active',
                  updatedAt: new Date(),
                })
                .where(eq(userSubscriptions.id, subscription.id));
            }
          }
        }
        break;
      }
      
      case 'BILLING.SUBSCRIPTION.ACTIVATED': {
        // Update subscription status to active
        const [subscription] = await db.select().from(userSubscriptions)
          .where(eq(userSubscriptions.paypalSubscriptionId, resourceId));
        
        if (subscription) {
          await db.update(userSubscriptions)
            .set({
              status: 'active',
              updatedAt: new Date(),
            })
            .where(eq(userSubscriptions.id, subscription.id));
        }
        break;
      }
      
      case 'BILLING.SUBSCRIPTION.CANCELLED': {
        // Update subscription status to canceled
        const [subscription] = await db.select().from(userSubscriptions)
          .where(eq(userSubscriptions.paypalSubscriptionId, resourceId));
        
        if (subscription) {
          await db.update(userSubscriptions)
            .set({
              status: 'canceled',
              canceledAt: new Date(),
              updatedAt: new Date(),
            })
            .where(eq(userSubscriptions.id, subscription.id));
        }
        break;
      }
      
      case 'BILLING.SUBSCRIPTION.SUSPENDED': {
        // Update subscription status to suspended
        const [subscription] = await db.select().from(userSubscriptions)
          .where(eq(userSubscriptions.paypalSubscriptionId, resourceId));
        
        if (subscription) {
          await db.update(userSubscriptions)
            .set({
              status: 'suspended',
              updatedAt: new Date(),
            })
            .where(eq(userSubscriptions.id, subscription.id));
        }
        break;
      }
    }
    
    return { success: true };
  } catch (error) {
    console.error("Error handling PayPal webhook:", error);
    throw new Error(`Webhook Error: ${error instanceof Error ? error.message : String(error)}`);
  }
}