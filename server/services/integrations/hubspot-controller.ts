import { Request, Response } from 'express';
import { HubSpotAdapter } from './hubspot-adapter';
import { db } from '../../../db';
import { integrationCredentials, integrationSystems } from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import logger from '../logger';

/**
 * HubSpot Integration Controller
 * Handles API endpoints for HubSpot integration
 */
export class HubSpotController {
  /**
   * Connect to HubSpot with API credentials
   */
  static async connectHubSpot(req: Request, res: Response) {
    try {
      const { name, apiKey, apiSecret } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ message: 'Unauthorized' });
      }

      if (!name || !apiKey) {
        return res.status(400).json({ message: 'Missing required fields: name, apiKey' });
      }

      // Get HubSpot system ID
      const hubspotSystem = await db.query.integrationSystems.findFirst({
        where: and(
          eq(integrationSystems.name, 'HubSpot CRM'),
          eq(integrationSystems.type, 'CRM')
        )
      });

      if (!hubspotSystem) {
        return res.status(404).json({ message: 'HubSpot integration system not found' });
      }

      // Check if credentials already exist
      const existingCredentials = await db.query.integrationCredentials.findFirst({
        where: and(
          eq(integrationCredentials.userId, userId),
          eq(integrationCredentials.systemId, hubspotSystem.id)
        )
      });

      if (existingCredentials) {
        return res.status(409).json({ 
          message: 'HubSpot credentials already exist for this user',
          credentialId: existingCredentials.id
        });
      }

      // Create new credentials
      const [newCredential] = await db.insert(integrationCredentials)
        .values({
          userId,
          systemId: hubspotSystem.id,
          apiKey,
          apiSecret,
          active: true
        })
        .returning();

      if (!newCredential) {
        return res.status(500).json({ message: 'Failed to create HubSpot credentials' });
      }

      // Test the connection
      const adapter = new HubSpotAdapter(newCredential.id);
      await adapter.initialize();
      await adapter.testConnection();

      return res.status(201).json({
        message: 'HubSpot connected successfully',
        credentialId: newCredential.id
      });
    } catch (error) {
      logger.error('Error connecting to HubSpot:', error);
      return res.status(500).json({ 
        message: `Failed to connect to HubSpot: ${error.message}`,
        details: error.response?.data || error.message
      });
    }
  }

  /**
   * Test connection to HubSpot
   */
  static async testConnection(req: Request, res: Response) {
    try {
      const { credentialId } = req.params;
      
      if (!credentialId) {
        return res.status(400).json({ message: 'Missing credential ID' });
      }

      const adapter = new HubSpotAdapter(parseInt(credentialId));
      await adapter.initialize();
      const success = await adapter.testConnection();

      return res.status(200).json({
        success,
        message: success ? 'HubSpot connection successful' : 'HubSpot connection failed'
      });
    } catch (error) {
      logger.error('Error testing HubSpot connection:', error);
      return res.status(500).json({ 
        success: false,
        message: `HubSpot connection test failed: ${error.message}`,
        details: error.response?.data || error.message
      });
    }
  }

  /**
   * Import contacts from HubSpot
   */
  static async importContacts(req: Request, res: Response) {
    try {
      const { credentialId } = req.params;
      const { limit } = req.query;
      
      if (!credentialId) {
        return res.status(400).json({ message: 'Missing credential ID' });
      }

      const adapter = new HubSpotAdapter(parseInt(credentialId));
      await adapter.initialize();
      
      const importCount = await adapter.importContacts(parseInt(limit as string) || 100);

      return res.status(200).json({
        success: true,
        message: `Successfully imported ${importCount} contacts from HubSpot`,
        count: importCount
      });
    } catch (error) {
      logger.error('Error importing contacts from HubSpot:', error);
      return res.status(500).json({ 
        success: false,
        message: `Failed to import contacts: ${error.message}`,
        details: error.response?.data || error.message
      });
    }
  }

  /**
   * Import companies from HubSpot
   */
  static async importCompanies(req: Request, res: Response) {
    try {
      const { credentialId } = req.params;
      const { limit } = req.query;
      
      if (!credentialId) {
        return res.status(400).json({ message: 'Missing credential ID' });
      }

      const adapter = new HubSpotAdapter(parseInt(credentialId));
      await adapter.initialize();
      
      const importCount = await adapter.importCompanies(parseInt(limit as string) || 100);

      return res.status(200).json({
        success: true,
        message: `Successfully imported ${importCount} companies from HubSpot`,
        count: importCount
      });
    } catch (error) {
      logger.error('Error importing companies from HubSpot:', error);
      return res.status(500).json({ 
        success: false,
        message: `Failed to import companies: ${error.message}`,
        details: error.response?.data || error.message
      });
    }
  }

  /**
   * Import deals from HubSpot
   */
  static async importDeals(req: Request, res: Response) {
    try {
      const { credentialId } = req.params;
      const { limit } = req.query;
      
      if (!credentialId) {
        return res.status(400).json({ message: 'Missing credential ID' });
      }

      const adapter = new HubSpotAdapter(parseInt(credentialId));
      await adapter.initialize();
      
      const importCount = await adapter.importDeals(parseInt(limit as string) || 100);

      return res.status(200).json({
        success: true,
        message: `Successfully imported ${importCount} deals from HubSpot`,
        count: importCount
      });
    } catch (error) {
      logger.error('Error importing deals from HubSpot:', error);
      return res.status(500).json({ 
        success: false,
        message: `Failed to import deals: ${error.message}`,
        details: error.response?.data || error.message
      });
    }
  }

  /**
   * Import tickets from HubSpot
   */
  static async importTickets(req: Request, res: Response) {
    try {
      const { credentialId } = req.params;
      const { limit } = req.query;
      
      if (!credentialId) {
        return res.status(400).json({ message: 'Missing credential ID' });
      }

      const adapter = new HubSpotAdapter(parseInt(credentialId));
      await adapter.initialize();
      
      const importCount = await adapter.importTickets(parseInt(limit as string) || 100);

      return res.status(200).json({
        success: true,
        message: `Successfully identified ${importCount} shipping-related tickets from HubSpot`,
        count: importCount
      });
    } catch (error) {
      logger.error('Error importing tickets from HubSpot:', error);
      return res.status(500).json({ 
        success: false,
        message: `Failed to import tickets: ${error.message}`,
        details: error.response?.data || error.message
      });
    }
  }

  /**
   * Export shipment to HubSpot
   */
  static async exportShipment(req: Request, res: Response) {
    try {
      const { credentialId, shipmentId } = req.params;
      
      if (!credentialId || !shipmentId) {
        return res.status(400).json({ message: 'Missing credential ID or shipment ID' });
      }

      const adapter = new HubSpotAdapter(parseInt(credentialId));
      await adapter.initialize();
      
      const success = await adapter.exportShipment(parseInt(shipmentId));

      return res.status(200).json({
        success,
        message: success ? `Successfully exported shipment ${shipmentId} to HubSpot` : `Failed to export shipment ${shipmentId} to HubSpot`
      });
    } catch (error) {
      logger.error('Error exporting shipment to HubSpot:', error);
      return res.status(500).json({ 
        success: false,
        message: `Failed to export shipment: ${error.message}`,
        details: error.response?.data || error.message
      });
    }
  }

  /**
   * Update shipment status in HubSpot
   */
  static async updateShipmentStatus(req: Request, res: Response) {
    try {
      const { credentialId, shipmentId } = req.params;
      
      if (!credentialId || !shipmentId) {
        return res.status(400).json({ message: 'Missing credential ID or shipment ID' });
      }

      const adapter = new HubSpotAdapter(parseInt(credentialId));
      await adapter.initialize();
      
      const success = await adapter.updateShipmentStatus(parseInt(shipmentId));

      return res.status(200).json({
        success,
        message: success ? `Successfully updated shipment ${shipmentId} status in HubSpot` : `Failed to update shipment ${shipmentId} status in HubSpot`
      });
    } catch (error) {
      logger.error('Error updating shipment status in HubSpot:', error);
      return res.status(500).json({ 
        success: false,
        message: `Failed to update shipment status: ${error.message}`,
        details: error.response?.data || error.message
      });
    }
  }
}

export default HubSpotController;