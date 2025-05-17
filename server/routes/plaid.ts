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
  // Create a link token for connecting bank accounts
  app.get('/api/plaid/create-link-token', isAuthenticated, plaidService.createLinkToken);
  
  // Exchange public token for access token after linking account
  app.post('/api/plaid/exchange-token', isAuthenticated, plaidService.exchangePublicToken);
  
  // Process ACH payment
  app.post('/api/plaid/process-payment', isAuthenticated, plaidService.createAchPayment);
  
  // Plaid webhook handler
  app.post('/api/plaid-webhook', plaidService.handlePlaidWebhook);
  
  // Check if Plaid is configured
  app.get('/api/plaid/status', (req, res) => {
    res.json({ configured: plaidService.isPlaidConfigured() });
  });
}