import { Express, Request, Response, NextFunction } from 'express';
import { IntegrationManager } from '../services/integrations/integration-manager';
import { integrationCredentialsInsertSchema } from '@shared/schema';
import { z } from 'zod';
import * as integrationService from '../services/integrations/index';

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
  
  // Trigger data sync for a credential (demo for flow demonstration)
  app.post('/api/integrations/sync/:id', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const credentialId = parseInt(req.params.id);
      if (isNaN(credentialId)) {
        return res.status(400).json({ message: 'Invalid credential ID' });
      }
      
      // For demo purposes, we'll create a mock sync log
      const manager = new IntegrationManager(req.user.id);
      const credential = await manager.getCredential(credentialId);
      
      if (!credential) {
        return res.status(404).json({ message: 'Integration credential not found' });
      }
      
      // Get the system information
      const system = await manager.getSystemById(credential.systemId);
      
      if (!system) {
        return res.status(404).json({ message: 'Integration system not found' });
      }
      
      // Simulate a data sync
      const syncStartTime = new Date();
      const syncResults = {
        status: 'completed',
        recordsProcessed: Math.floor(Math.random() * 50) + 10,
        recordsCreated: Math.floor(Math.random() * 20),
        recordsUpdated: Math.floor(Math.random() * 20),
        recordsFailed: Math.floor(Math.random() * 5),
        startedAt: syncStartTime,
        completedAt: new Date(syncStartTime.getTime() + 5000),
        duration: 5000,
        credentialId
      };
      
      // Determine system type
      let dataType = 'unknown';
      if (system.type === 'CRM') {
        dataType = 'customers';
      } else if (system.type === 'LMS') {
        dataType = 'shipments';
      }
      
      res.status(200).json({
        message: `Successfully synced ${syncResults.recordsProcessed} ${dataType} from ${system.name}`,
        syncResults
      });
    } catch (error) {
      handleError(res, error, 'Failed to sync data');
    }
  });
  
  // Create a shipment directly from an external system
  app.post('/api/integrations/shipments', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      // Add the user ID to the data
      const shipmentData = {
        ...req.body,
        userId: req.user.id
      };
      
      // Create the shipment
      const shipment = await integrationService.createShipment(shipmentData);
      
      res.status(201).json(shipment);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error creating shipment:', error);
      res.status(500).json({ message: `Failed to create shipment: ${errorMessage}` });
    }
  });
  
  // Find a shipment by its external ID
  app.get('/api/integrations/shipments/external/:externalId', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const externalId = req.params.externalId;
      const shipment = await integrationService.findShipmentByExternalId(externalId);
      
      if (!shipment) {
        return res.status(404).json({ message: 'Shipment not found' });
      }
      
      res.status(200).json(shipment);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error finding shipment:', error);
      res.status(500).json({ message: `Failed to find shipment: ${errorMessage}` });
    }
  });

  // Get external data that was synced (demo for flow demonstration)
  app.get('/api/integrations/external-data/:systemId', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const systemId = parseInt(req.params.systemId);
      if (isNaN(systemId)) {
        return res.status(400).json({ message: 'Invalid system ID' });
      }
      
      const manager = new IntegrationManager(req.user.id);
      const system = await manager.getSystemById(systemId);
      
      if (!system) {
        return res.status(404).json({ message: 'Integration system not found' });
      }
      
      // Generate mock external data based on the system type
      let externalData: any[] = [];
      
      if (system.type === 'CRM') {
        // Generate sample CRM customer data
        externalData = Array.from({ length: 10 }, (_, i) => ({
          externalId: `crm-${system.name.toLowerCase()}-customer-${i + 1}`,
          systemId,
          data: {
            name: `Sample Customer ${i + 1}`,
            email: `customer${i + 1}@example.com`,
            phone: `+1-555-${100 + i}-${1000 + i}`,
            company: `Company ${String.fromCharCode(65 + i)}`,
            type: i % 3 === 0 ? 'lead' : i % 3 === 1 ? 'prospect' : 'customer',
            status: i % 4 === 0 ? 'active' : i % 4 === 1 ? 'inactive' : i % 4 === 2 ? 'pending' : 'archived',
            address: {
              street: `${1000 + i} Main St`,
              city: i % 3 === 0 ? 'New York' : i % 3 === 1 ? 'Los Angeles' : 'Chicago',
              state: i % 3 === 0 ? 'NY' : i % 3 === 1 ? 'CA' : 'IL',
              zip: `${10000 + i}`,
              country: 'USA'
            },
            lastActivity: new Date(Date.now() - i * 86400000).toISOString(),
            salesRep: `rep-${i % 5 + 1}`,
            totalPurchases: (i + 1) * 1000,
            notes: `Sample notes for customer ${i + 1}`
          }
        }));
      } else if (system.type === 'LMS') {
        // Generate sample LMS shipment data
        externalData = Array.from({ length: 10 }, (_, i) => ({
          externalId: `lms-${system.name.toLowerCase()}-shipment-${i + 1}`,
          systemId,
          data: {
            reference: `REF-${1000 + i}`,
            status: i % 5 === 0 ? 'pending' : i % 5 === 1 ? 'in_transit' : i % 5 === 2 ? 'delivered' : i % 5 === 3 ? 'cancelled' : 'delayed',
            origin: {
              name: `Origin Warehouse ${i % 3 + 1}`,
              address: `${1000 + i} Industrial Blvd`,
              city: i % 3 === 0 ? 'Dallas' : i % 3 === 1 ? 'Atlanta' : 'Denver',
              state: i % 3 === 0 ? 'TX' : i % 3 === 1 ? 'GA' : 'CO',
              country: 'USA',
              coordinates: {
                lat: 32 + (i % 10) * 0.1,
                lng: -96 - (i % 10) * 0.1
              }
            },
            destination: {
              name: `Customer Location ${i + 1}`,
              address: `${2000 + i} Commerce St`,
              city: i % 4 === 0 ? 'Miami' : i % 4 === 1 ? 'Seattle' : i % 4 === 2 ? 'Boston' : 'Phoenix',
              state: i % 4 === 0 ? 'FL' : i % 4 === 1 ? 'WA' : i % 4 === 2 ? 'MA' : 'AZ',
              country: 'USA',
              coordinates: {
                lat: 34 + (i % 10) * 0.1,
                lng: -118 - (i % 10) * 0.1
              }
            },
            carrier: {
              name: i % 3 === 0 ? 'FastShip' : i % 3 === 1 ? 'GlobalExpress' : 'SecureFreight',
              trackingNumber: `TRK${10000 + i}`,
              service: i % 4 === 0 ? 'standard' : i % 4 === 1 ? 'express' : i % 4 === 2 ? 'priority' : 'economy'
            },
            dates: {
              created: new Date(Date.now() - i * 86400000 * 3).toISOString(),
              estimated: new Date(Date.now() + (10 - i) * 86400000).toISOString(),
              actual: i % 3 === 0 ? new Date(Date.now() - i * 43200000).toISOString() : null
            },
            dimensions: {
              weight: 10.5 + i,
              length: 20 + i,
              width: 15 + i,
              height: 10 + i,
              unit: 'cm'
            },
            items: Array.from({ length: i % 3 + 1 }, (_, j) => ({
              sku: `SKU-${1000 + i}-${j}`,
              description: `Product ${i}-${j}`,
              quantity: j + 1,
              value: (j + 1) * 25.99
            })),
            customer: {
              id: `customer-${i % 5 + 1}`,
              name: `Customer ${i % 5 + 1}`,
              reference: `CUS-${1000 + i % 5}`
            },
            totalValue: ((i % 3 + 1) * (i % 3 + 2) / 2) * 25.99,
            currency: 'USD',
            notes: i % 2 === 0 ? `Handle with care, fragile items` : ''
          }
        }));
      }
      
      res.status(200).json(externalData);
    } catch (error) {
      handleError(res, error, 'Failed to fetch external data');
    }
  });
  
  // Import selected external data into the database
  app.post('/api/integrations/import/:dataType', verifyAdmin, async (req: Request, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }
      
      const { dataType } = req.params;
      const { items } = req.body;
      
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'No items to import' });
      }
      
      const manager = new IntegrationManager(req.user.id);
      let result;
      
      // Process different data types
      switch(dataType) {
        case 'customers':
          result = await manager.importCustomers(items);
          break;
        case 'shipments':
          result = await manager.importShipments(items);
          break;
        case 'vehicles':
          result = await manager.importVehicles(items);
          break;
        case 'routes':
          result = await manager.importRoutes(items);
          break;
        default:
          return res.status(400).json({ message: `Unsupported data type: ${dataType}` });
      }
      
      // Log the import action
      console.log(`User ${req.user.id} imported ${items.length} ${dataType} from external data`);
      
      res.status(200).json({
        message: `Successfully imported ${items.length} ${dataType}`,
        result
      });
    } catch (error) {
      handleError(res, error, 'Failed to import external data');
    }
  });
}