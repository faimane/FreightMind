import { Express, Request, Response, NextFunction } from 'express';
import { HubSpotController } from '../services/integrations/hubspot-controller';

// Define User type for Express request
declare global {
  namespace Express {
    interface User {
      id: number;
      username: string;
      role: string;
      email: string;
      fullName: string;
      [key: string]: any;
    }
  }
}

/**
 * Register HubSpot integration routes
 * @param app Express application
 */
export function setupHubSpotRoutes(app: Express) {
  // Middleware to verify admin role
  const verifyAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }
    
    next();
  };
  
  const baseRoute = '/api/integrations/hubspot';

  // Connect to HubSpot
  app.post(`${baseRoute}/connect`, verifyAdmin, HubSpotController.connectHubSpot);
  
  // Test connection
  app.get(`${baseRoute}/test/:credentialId`, verifyAdmin, HubSpotController.testConnection);
  
  // Import data from HubSpot
  app.post(`${baseRoute}/import/contacts/:credentialId`, verifyAdmin, HubSpotController.importContacts);
  app.post(`${baseRoute}/import/companies/:credentialId`, verifyAdmin, HubSpotController.importCompanies);
  app.post(`${baseRoute}/import/deals/:credentialId`, verifyAdmin, HubSpotController.importDeals);
  app.post(`${baseRoute}/import/tickets/:credentialId`, verifyAdmin, HubSpotController.importTickets);
  
  // Export data to HubSpot
  app.post(`${baseRoute}/export/shipment/:credentialId/:shipmentId`, verifyAdmin, HubSpotController.exportShipment);
  app.post(`${baseRoute}/update/shipment-status/:credentialId/:shipmentId`, verifyAdmin, HubSpotController.updateShipmentStatus);
  
  console.log('[HubSpot] Routes registered');
}

export default setupHubSpotRoutes;