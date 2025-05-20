import { Configuration, PlaidApi, PlaidEnvironments, Products, CountryCode, LinkTokenCreateRequest } from 'plaid';
import { db } from '../../db';
import { users, userSubscriptions, paymentTransactions, subscriptionPlans } from '@shared/schema';
import { plaidAccounts } from '@shared/schema-plaid';
import { eq, and } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

// Initialize Plaid client
const configuration = new Configuration({
  basePath: process.env.PLAID_ENV === 'production' 
    ? PlaidEnvironments.production 
    : PlaidEnvironments.sandbox,
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
      'PLAID-SECRET': process.env.PLAID_SECRET,
    },
  },
});

const plaidClient = new PlaidApi(configuration);

/**
 * Check if Plaid is properly configured with required environment variables
 */
export async function isPlaidConfigured(): Promise<boolean> {
  // Check if required environment variables are set
  const hasSandboxEnv = process.env.PLAID_ENV && process.env.PLAID_CLIENT_ID && process.env.PLAID_SECRET;
  
  if (!hasSandboxEnv) {
    return false;
  }
  
  try {
    // Make a simple API call to verify credentials
    await plaidClient.institutionsGet({
      count: 1,
      offset: 0,
      country_codes: [CountryCode.Us],
    });
    return true;
  } catch (error) {
    console.error('Plaid configuration validation failed:', error);
    return false;
  }
}

/**
 * Create a link token for a user to connect their bank account
 */
export async function createLinkToken(userId: number): Promise<string> {
  try {
    // Get user information
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId)
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Define the request for creating a link token
    const request: LinkTokenCreateRequest = {
      user: {
        client_user_id: userId.toString(),
      },
      client_name: 'FreightMind Logistics',
      products: [Products.Auth, Products.Transactions],
      language: 'en',
      country_codes: [CountryCode.Us],
      webhook: `${process.env.APP_URL}/api/plaid/webhook`,
    };

    // Create the link token
    const response = await plaidClient.linkTokenCreate(request);
    return response.data.link_token;
  } catch (error) {
    console.error('Error creating Plaid link token:', error);
    throw error;
  }
}

/**
 * Exchange a public token for an access token and set up a bank account
 */
export async function exchangePublicToken(
  userId: number, 
  publicToken: string,
  planId?: number,
  billingCycle?: string
): Promise<any> {
  try {
    // Exchange the public token for an access token
    const exchangeResponse = await plaidClient.itemPublicTokenExchange({
      public_token: publicToken,
    });

    const accessToken = exchangeResponse.data.access_token;
    const itemId = exchangeResponse.data.item_id;

    // Retrieve account and routing numbers
    const authResponse = await plaidClient.authGet({
      access_token: accessToken,
    });

    // Get the first account
    const account = authResponse.data.accounts[0];
    const accountNumbers = authResponse.data.numbers.ach?.find(
      (ach) => ach.account_id === account.account_id
    );

    if (!accountNumbers) {
      throw new Error('No account numbers found');
    }

    // Save the bank account information to the database
    const [bankAccount] = await db.insert(plaidAccounts).values({
      userId: userId,
      plaidItemId: itemId,
      plaidAccessToken: accessToken,
      accountId: account.account_id,
      accountName: account.name,
      accountMask: account.mask,
      accountType: account.type,
      accountSubtype: account.subtype,
      routingNumber: accountNumbers.routing,
      accountNumber: accountNumbers.account,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();

    // If a plan ID was provided, process a subscription
    if (planId) {
      // Get the plan information
      const plan = await db.query.subscriptionPlans.findFirst({
        where: eq(subscriptionPlans.id, planId)
      });

      if (!plan) {
        throw new Error('Subscription plan not found');
      }

      // Calculate the amount based on billing cycle
      const amount = billingCycle === 'yearly' 
        ? (plan.yearlyPrice || plan.monthlyPrice * 12) 
        : plan.monthlyPrice;

      // Create a payment transaction
      const [payment] = await db.insert(paymentTransactions).values({
        userId: userId,
        amount: amount,
        currency: 'USD',
        paymentMethod: 'bank_account',
        paymentMethodId: bankAccount.id.toString(),
        status: 'processing',
        description: `Subscription to ${plan.name} plan (${billingCycle})`,
        metadata: JSON.stringify({
          planId: plan.id,
          billingCycle: billingCycle || 'monthly',
          bankAccountId: bankAccount.id
        }),
        createdAt: new Date(),
        updatedAt: new Date(),
      }).returning();

      // Create or update the user's subscription
      const existingSubscription = await db.query.userSubscriptions.findFirst({
        where: eq(userSubscriptions.userId, userId)
      });

      const startDate = new Date();
      const endDate = new Date();
      if (billingCycle === 'yearly') {
        endDate.setFullYear(endDate.getFullYear() + 1);
      } else {
        endDate.setMonth(endDate.getMonth() + 1);
      }

      if (existingSubscription) {
        await db.update(userSubscriptions)
          .set({
            planId: planId,
            status: 'active',
            startDate: startDate,
            endDate: endDate,
            billingCycle: billingCycle || 'monthly',
            lastPaymentId: payment.id,
            paymentMethodType: 'bank_account',
            paymentMethodId: bankAccount.id.toString(),
            updatedAt: new Date()
          })
          .where(eq(userSubscriptions.id, existingSubscription.id));
      } else {
        await db.insert(userSubscriptions).values({
          userId: userId,
          planId: planId,
          status: 'active',
          startDate: startDate,
          endDate: endDate,
          billingCycle: billingCycle || 'monthly',
          lastPaymentId: payment.id,
          paymentMethodType: 'bank_account',
          paymentMethodId: bankAccount.id.toString(),
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      // Update the payment status to successful
      await db.update(paymentTransactions)
        .set({
          status: 'completed',
          updatedAt: new Date()
        })
        .where(eq(paymentTransactions.id, payment.id));
    }

    // Return the connected account information
    return {
      accountId: bankAccount.id,
      accountName: account.name,
      accountMask: account.mask,
      accountType: account.type,
      balances: account.balances,
    };
  } catch (error) {
    console.error('Error exchanging Plaid token:', error);
    throw error;
  }
}

/**
 * Get a user's connected bank accounts
 */
export async function getUserBankAccounts(userId: number) {
  try {
    const bankAccounts = await db.query.plaidAccounts.findMany({
      where: eq(plaidAccounts.userId, userId)
    });

    return bankAccounts.map(account => ({
      id: account.id,
      accountName: account.accountName,
      accountMask: account.accountMask,
      accountType: account.accountType,
      accountSubtype: account.accountSubtype,
      createdAt: account.createdAt
    }));
  } catch (error) {
    console.error('Error fetching user bank accounts:', error);
    throw error;
  }
}

/**
 * Disconnect a bank account
 */
export async function disconnectBankAccount(userId: number, accountId: number) {
  try {
    // Get the bank account to verify ownership
    const bankAccount = await db.query.plaidAccounts.findFirst({
      where: and(
        eq(plaidAccounts.id, accountId),
        eq(plaidAccounts.userId, userId)
      )
    });

    if (!bankAccount) {
      throw new Error('Bank account not found or not owned by user');
    }

    // Remove the Item from Plaid
    try {
      await plaidClient.itemRemove({
        access_token: bankAccount.plaidAccessToken
      });
    } catch (error) {
      console.warn('Error removing item from Plaid:', error);
      // Continue with database deletion even if Plaid API fails
    }

    // Delete the bank account from the database
    await db.delete(plaidAccounts)
      .where(eq(plaidAccounts.id, accountId));

    return true;
  } catch (error) {
    console.error('Error disconnecting bank account:', error);
    throw error;
  }
}

/**
 * Handle Plaid webhooks
 */
export async function handlePlaidWebhook(webhookData: any) {
  try {
    const { webhook_type, webhook_code, item_id } = webhookData;

    console.log(`Received Plaid webhook: ${webhook_type}/${webhook_code} for item ${item_id}`);

    // Handle different webhook types
    switch (webhook_type) {
      case 'TRANSACTIONS':
        // Handle transaction updates
        if (webhook_code === 'TRANSACTIONS_REMOVED') {
          // Handle removed transactions
        } else if (webhook_code === 'DEFAULT_UPDATE' || webhook_code === 'INITIAL_UPDATE') {
          // Update transactions
        }
        break;

      case 'ITEM':
        // Handle item-related updates
        if (webhook_code === 'ERROR') {
          // Handle item error
          const bankAccount = await db.query.plaidAccounts.findFirst({
            where: eq(plaidAccounts.plaidItemId, item_id)
          });

          if (bankAccount) {
            // Mark the account as having an error
            await db.update(plaidAccounts)
              .set({
                status: 'error',
                errorMessage: webhookData.error?.message || 'Unknown error',
                updatedAt: new Date()
              })
              .where(eq(plaidAccounts.id, bankAccount.id));
          }
        }
        break;

      default:
        console.log(`Unhandled webhook type: ${webhook_type}`);
    }

    return { received: true };
  } catch (error) {
    console.error('Error handling Plaid webhook:', error);
    throw error;
  }
}