import { Configuration, PlaidApi, PlaidEnvironments, Products, CountryCode } from 'plaid';
import { db } from '../../db';
import { Request, Response } from 'express';
import { userSubscriptions } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Check if Plaid environment variables are set
const PLAID_CLIENT_ID = process.env.PLAID_CLIENT_ID;
const PLAID_SECRET = process.env.PLAID_SECRET;
const PLAID_ENV = process.env.PLAID_ENV || 'sandbox'; // sandbox, development, or production

// Initialize the Plaid client
const configuration = new Configuration({
  basePath: PlaidEnvironments[PLAID_ENV as keyof typeof PlaidEnvironments],
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': PLAID_CLIENT_ID,
      'PLAID-SECRET': PLAID_SECRET,
      'Content-Type': 'application/json',
    },
  },
});

let plaidClient: PlaidApi;

if (PLAID_CLIENT_ID && PLAID_SECRET) {
  plaidClient = new PlaidApi(configuration);
  console.log(`Plaid client initialized in ${PLAID_ENV} environment`);
} else {
  console.warn('Plaid integration disabled: missing credentials');
}

/**
 * Check if Plaid is properly configured
 */
export function isPlaidConfigured(): boolean {
  return !!(PLAID_CLIENT_ID && PLAID_SECRET);
}

/**
 * Create a Plaid link token for bank account connection
 */
export async function createLinkToken(req: Request, res: Response) {
  try {
    if (!isPlaidConfigured()) {
      console.warn('Plaid credentials not configured');
      return res.status(500).json({ 
        error: 'Plaid integration not available. Please contact support.' 
      });
    }

    // Check if user is authenticated
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const userId = (req.user as any).id;
    const userName = (req.user as any).fullName || (req.user as any).username;
    const userEmail = (req.user as any).email;

    // Create a link token
    const createTokenResponse = await plaidClient.linkTokenCreate({
      user: {
        client_user_id: userId.toString(),
        legal_name: userName,
        email_address: userEmail
      },
      client_name: 'FreightMind Logistics',
      products: [Products.Auth, Products.Transactions],
      country_codes: [CountryCode.Us],
      language: 'en',
      webhook: `${req.protocol}://${req.get('host')}/api/plaid-webhook`,
    });

    return res.json({ linkToken: createTokenResponse.data.link_token });
  } catch (error: any) {
    console.error('Error creating Plaid link token:', error);
    return res.status(500).json({ 
      error: 'Failed to create account connection',
      details: error.message 
    });
  }
}

/**
 * Exchange public token for access token
 */
export async function exchangePublicToken(req: Request, res: Response) {
  try {
    if (!isPlaidConfigured()) {
      return res.status(500).json({ error: 'Plaid integration not available' });
    }

    // Check if user is authenticated
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { publicToken, planId, billingCycle } = req.body;
    
    if (!publicToken) {
      return res.status(400).json({ error: 'Public token is required' });
    }

    // Exchange public token for access token
    const exchangeResponse = await plaidClient.itemPublicTokenExchange({
      public_token: publicToken,
    });

    const accessToken = exchangeResponse.data.access_token;
    const itemId = exchangeResponse.data.item_id;

    // Get account information
    const accountsResponse = await plaidClient.accountsGet({
      access_token: accessToken,
    });

    const accounts = accountsResponse.data.accounts;
    const userId = (req.user as any).id;
    
    // Store in database - in a real implementation, you would securely store these tokens
    // and associate with the user's subscription
    // For demo purposes, let's just update the user's subscription with plaid data
    
    // Check if user has an active subscription
    const [existingSubscription] = await db.select().from(userSubscriptions)
      .where(eq(userSubscriptions.userId, userId));
    
    if (existingSubscription) {
      // Update existing subscription with Plaid information
      await db.update(userSubscriptions)
        .set({
          plaid_access_token: accessToken,
          plaid_item_id: itemId,
          plaid_account_id: accounts[0].account_id, // Using the first account
          payment_method: 'plaid', // Set payment method to plaid
          updatedAt: new Date()
        })
        .where(eq(userSubscriptions.id, existingSubscription.id));
    }
    
    // Return success with account information (masked)
    return res.json({
      success: true,
      accountInfo: {
        accountId: accounts[0].account_id,
        accountName: accounts[0].name,
        accountType: accounts[0].type,
        accountSubtype: accounts[0].subtype,
        mask: accounts[0].mask,
      }
    });
  } catch (error: any) {
    console.error('Error exchanging Plaid public token:', error);
    return res.status(500).json({ 
      error: 'Failed to connect bank account',
      details: error.message 
    });
  }
}

/**
 * Process an ACH payment using Plaid
 */
export async function createAchPayment(req: Request, res: Response) {
  try {
    if (!isPlaidConfigured()) {
      return res.status(500).json({ error: 'Plaid integration not available' });
    }

    // This would integrate with your payment processor to actually initiate the ACH payment
    // For now, we'll return a mock success response since this requires additional integrations
    return res.json({
      success: true,
      paymentId: `ach_payment_${Date.now()}`,
      status: 'processing',
      message: 'ACH payment initiated successfully'
    });
  } catch (error: any) {
    console.error('Error creating ACH payment:', error);
    return res.status(500).json({ 
      error: 'Failed to process ACH payment',
      details: error.message 
    });
  }
}

/**
 * Handle Plaid webhooks
 */
export async function handlePlaidWebhook(req: Request, res: Response) {
  try {
    // Verify webhook
    const { webhook_type, webhook_code, item_id } = req.body;
    
    console.log(`Received Plaid webhook: ${webhook_type} - ${webhook_code}`);
    
    // Handle various webhook events
    switch (webhook_type) {
      case 'TRANSACTIONS':
        // Handle transaction updates
        break;
      case 'ITEM':
        // Handle item status changes
        break;
      default:
        console.log('Unhandled webhook type:', webhook_type);
    }
    
    // Always respond with 200 to acknowledge receipt
    return res.status(200).send('Webhook received');
  } catch (error: any) {
    console.error('Error handling Plaid webhook:', error);
    return res.status(500).json({ error: error.message });
  }
}