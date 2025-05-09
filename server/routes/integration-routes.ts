import { Express, Request, Response, NextFunction } from 'express';
import { IntegrationManager } from '../services/integrations/integration-manager';
import { integrationCredentialsInsertSchema } from '@shared/schema';
import { z } from 'zod';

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

export function setupIntegrationRoutes(app: Express) {
  // Helper function to safely handle errors
  const handleError = (res: Response, error: unknown, message: string) => {
    console.error(message, error);
    
    let errorMessage = 'Unknown error occurred';
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === 'string') {
      errorMessage = error;
    } else if (error && typeof error === 'object' && 'message' in error) {
      errorMessage = (error as { message: string }).message;
    }
    
    res.status(500).json({ message: `${message}: ${errorMessage}` });
  };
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

  // Get all integration systems
  app.get('/api/integrations/systems', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const manager = new IntegrationManager(req.user.id);
      const systems = await manager.getAvailableSystems();
      
      res.status(200).json(systems);
    } catch (error: any) {
      console.error('Error fetching integration systems:', error);
      res.status(500).json({ message: `Failed to fetch integration systems: ${error?.message || 'Unknown error'}` });
    }
  });

  // Get user's integration credentials
  app.get('/api/integrations/credentials', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const manager = new IntegrationManager(req.user.id);
      const credentials = await manager.getUserCredentials();
      
      res.status(200).json(credentials);
    } catch (error) {
      handleError(res, error, 'Failed to fetch integration credentials');
    }
  });

  // Get a specific integration credential
  app.get('/api/integrations/credentials/:id', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const credentialId = parseInt(req.params.id);
      if (isNaN(credentialId)) {
        return res.status(400).json({ message: 'Invalid credential ID' });
      }
      
      const manager = new IntegrationManager(req.user.id);
      const credential = await manager.getCredential(credentialId);
      
      if (!credential) {
        return res.status(404).json({ message: 'Integration credential not found' });
      }
      
      res.status(200).json(credential);
    } catch (error) {
      handleError(res, error, 'Failed to fetch integration credential');
    }
  });

  // Create a new integration credential
  app.post('/api/integrations/credentials', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      // Validate request body
      const validatedData = integrationCredentialsInsertSchema.parse(req.body);
      
      const manager = new IntegrationManager(req.user.id);
      const credential = await manager.createCredential(validatedData);
      
      res.status(201).json(credential);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      
      handleError(res, error, 'Failed to create integration credential');
    }
  });

  // Update an integration credential
  app.put('/api/integrations/credentials/:id', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const credentialId = parseInt(req.params.id);
      if (isNaN(credentialId)) {
        return res.status(400).json({ message: 'Invalid credential ID' });
      }
      
      // Validate request body (partial update allowed)
      const updateSchema = integrationCredentialsInsertSchema.partial();
      const validatedData = updateSchema.parse(req.body);
      
      const manager = new IntegrationManager(req.user.id);
      const credential = await manager.updateCredential(credentialId, validatedData);
      
      res.status(200).json(credential);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      
      handleError(res, error, 'Failed to update integration credential');
    }
  });

  // Delete an integration credential
  app.delete('/api/integrations/credentials/:id', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const credentialId = parseInt(req.params.id);
      if (isNaN(credentialId)) {
        return res.status(400).json({ message: 'Invalid credential ID' });
      }
      
      const manager = new IntegrationManager(req.user.id);
      await manager.deleteCredential(credentialId);
      
      res.status(204).end();
    } catch (error) {
      handleError(res, error, 'Failed to delete integration credential');
    }
  });

  // Get sync logs for a credential
  app.get('/api/integrations/credentials/:id/logs', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const credentialId = parseInt(req.params.id);
      if (isNaN(credentialId)) {
        return res.status(400).json({ message: 'Invalid credential ID' });
      }
      
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      
      const manager = new IntegrationManager(req.user.id);
      const logs = await manager.getSyncLogs(credentialId, limit);
      
      res.status(200).json(logs);
    } catch (error) {
      handleError(res, error, 'Failed to fetch sync logs');
    }
  });

  // Sync shipments from external LMS
  app.post('/api/integrations/credentials/:id/sync-shipments', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const credentialId = parseInt(req.params.id);
      if (isNaN(credentialId)) {
        return res.status(400).json({ message: 'Invalid credential ID' });
      }
      
      const manager = new IntegrationManager(req.user.id);
      const result = await manager.syncLMSShipments(credentialId);
      
      res.status(200).json({
        message: `Successfully synced ${result.length} shipments`,
        shipments: result
      });
    } catch (error) {
      handleError(res, error, 'Failed to sync shipments');
    }
  });

  // Sync a specific shipment from external LMS
  app.post('/api/integrations/credentials/:id/sync-shipment/:shipmentId', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const credentialId = parseInt(req.params.id);
      if (isNaN(credentialId)) {
        return res.status(400).json({ message: 'Invalid credential ID' });
      }
      
      const externalShipmentId = req.params.shipmentId;
      
      const manager = new IntegrationManager(req.user.id);
      const result = await manager.syncLMSShipment(credentialId, externalShipmentId);
      
      res.status(200).json({
        message: 'Successfully synced shipment',
        shipment: result
      });
    } catch (error) {
      handleError(res, error, 'Failed to sync shipment');
    }
  });

  // Get external shipments from a specific integration system
  app.get('/api/integrations/systems/:id/shipments', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const systemId = parseInt(req.params.id);
      if (isNaN(systemId)) {
        return res.status(400).json({ message: 'Invalid system ID' });
      }
      
      const manager = new IntegrationManager(req.user.id);
      const shipments = await manager.getExternalShipments(systemId);
      
      res.status(200).json(shipments);
    } catch (error) {
      handleError(res, error, 'Failed to fetch external shipments');
    }
  });

  // Create a shipment in external LMS
  app.post('/api/integrations/credentials/:id/shipments', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const credentialId = parseInt(req.params.id);
      if (isNaN(credentialId)) {
        return res.status(400).json({ message: 'Invalid credential ID' });
      }
      
      const manager = new IntegrationManager(req.user.id);
      const result = await manager.createLMSShipment(credentialId, req.body);
      
      res.status(201).json({
        message: 'Successfully created shipment in external system',
        shipment: result
      });
    } catch (error) {
      handleError(res, error, 'Failed to create shipment in external system');
    }
  });

  // Update a shipment in external LMS
  app.put('/api/integrations/credentials/:id/shipments/:shipmentId', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const credentialId = parseInt(req.params.id);
      if (isNaN(credentialId)) {
        return res.status(400).json({ message: 'Invalid credential ID' });
      }
      
      const externalShipmentId = req.params.shipmentId;
      
      const manager = new IntegrationManager(req.user.id);
      const result = await manager.updateLMSShipment(credentialId, externalShipmentId, req.body);
      
      res.status(200).json({
        message: 'Successfully updated shipment in external system',
        shipment: result
      });
    } catch (error) {
      handleError(res, error, 'Failed to update shipment in external system');
    }
  });

  // Sync customers from external CRM
  app.post('/api/integrations/credentials/:id/sync-customers', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const credentialId = parseInt(req.params.id);
      if (isNaN(credentialId)) {
        return res.status(400).json({ message: 'Invalid credential ID' });
      }
      
      const manager = new IntegrationManager(req.user.id);
      const result = await manager.syncCRMCustomers(credentialId);
      
      res.status(200).json({
        message: `Successfully synced ${result.length} customers`,
        customers: result
      });
    } catch (error) {
      handleError(res, error, 'Failed to sync customers');
    }
  });

  // Link a shipment to a customer in external CRM
  app.post('/api/integrations/credentials/:id/link-shipment', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const credentialId = parseInt(req.params.id);
      if (isNaN(credentialId)) {
        return res.status(400).json({ message: 'Invalid credential ID' });
      }
      
      const { shipmentId, externalCustomerId } = req.body;
      
      if (!shipmentId || !externalCustomerId) {
        return res.status(400).json({ message: 'Missing required fields: shipmentId and externalCustomerId' });
      }
      
      const manager = new IntegrationManager(req.user.id);
      await manager.linkShipmentToCustomer(credentialId, shipmentId, externalCustomerId);
      
      res.status(200).json({
        message: 'Successfully linked shipment to customer in external system'
      });
    } catch (error) {
      handleError(res, error, 'Failed to link shipment to customer');
    }
  });
}