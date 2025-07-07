import { Express, Request, Response, NextFunction } from 'express';
import * as plaidService from '../services/plaid';

// Authentication middleware
const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ message: "Not authenticated" });
};

/**
 * Register Plaid API routes for bank account connections and ACH payments
 */
export function registerPlaidRoutes(app: Express) {
  // Check if Plaid is properly configured
  app.get('/api/plaid/status', async (req, res) => {
    try {
      const configured = await plaidService.isPlaidConfigured();
      res.json({ configured });
    } catch (error) {
      console.error('Error checking Plaid configuration status:', error);
      res.status(500).json({ 
        configured: false, 
        error: 'Error checking Plaid configuration'
      });
    }
  });

  // Create a Plaid link token for bank account connection
  app.get('/api/plaid/create-link-token', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const linkToken = await plaidService.createLinkToken(userId);
      res.json({ linkToken });
    } catch (error) {
      console.error('Error creating Plaid link token:', error);
      res.status(500).json({ 
        error: 'Failed to create Plaid link token'
      });
    }
  });

  // Exchange public token for access token and setup bank account
  app.post('/api/plaid/exchange-token', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { publicToken, planId, billingCycle } = req.body;
      
      if (!publicToken) {
        return res.status(400).json({ 
          success: false, 
          error: 'Public token is required'
        });
      }

      const result = await plaidService.exchangePublicToken(
        userId, 
        publicToken,
        planId,
        billingCycle
      );
      
      res.json({ success: true, accountInfo: result });
    } catch (error) {
      console.error('Error exchanging Plaid token:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to connect bank account'
      });
    }
  });

  // Get user's linked bank accounts
  app.get('/api/plaid/accounts', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const accounts = await plaidService.getUserBankAccounts(userId);
      
      res.json({ accounts });
    } catch (error) {
      console.error('Error fetching bank accounts:', error);
      res.status(500).json({ 
        error: 'Failed to retrieve bank accounts'
      });
    }
  });

  // Disconnect a bank account
  app.delete('/api/plaid/accounts/:accountId', isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const accountId = req.params.accountId;
      
      await plaidService.disconnectBankAccount(userId, accountId);
      
      res.json({ success: true });
    } catch (error) {
      console.error('Error disconnecting bank account:', error);
      res.status(500).json({ 
        error: 'Failed to disconnect bank account'
      });
    }
  });

  // Process Plaid webhook for account updates
  app.post('/api/plaid/webhook', async (req, res) => {
    try {
      const result = await plaidService.handlePlaidWebhook(req.body);
      res.json(result);
    } catch (error) {
      console.error('Error handling Plaid webhook:', error);
      res.status(400).json({ message: 'Webhook error' });
    }
  });

  console.log('Plaid bank account payment routes registered');
}