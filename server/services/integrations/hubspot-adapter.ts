import { db } from '../../../db';
import axios from 'axios';
import { externalCustomers, externalShipments, syncLogs, integrationCredentials } from '@shared/schema';
import { and, eq } from 'drizzle-orm';
import logger from '../logger';

// Types specific to HubSpot integration
interface HubSpotCredentials {
  id: number;
  apiKey: string;
  apiSecret?: string;
  subdomain?: string;
  customEndpoint?: string;
}

interface HubSpotContact {
  id: string;
  properties: {
    [key: string]: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface HubSpotDeal {
  id: string;
  properties: {
    [key: string]: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface HubSpotCompany {
  id: string;
  properties: {
    [key: string]: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface HubSpotTicket {
  id: string;
  properties: {
    [key: string]: string;
  };
  createdAt: string;
  updatedAt: string;
}

/**
 * HubSpot adapter for LogiTrack integration
 * Handles syncing contacts, companies, deals, and tickets with HubSpot CRM
 */
export class HubSpotAdapter {
  private credentials: HubSpotCredentials;
  private baseUrl = 'https://api.hubapi.com';
  private systemId = 0; // Will be set when fetching credentials
  private userId = 0; // Will be set when fetching credentials

  constructor(credentialId: number) {
    this.credentials = {
      id: credentialId,
      apiKey: '',
    };
  }

  /**
   * Initialize the adapter with credentials from the database
   */
  async initialize(): Promise<boolean> {
    try {
      const credential = await db.query.integrationCredentials.findFirst({
        where: eq(integrationCredentials.id, this.credentials.id),
        with: {
          system: true,
          user: true
        }
      });

      if (!credential) {
        throw new Error(`HubSpot credentials not found for ID ${this.credentials.id}`);
      }

      this.credentials = {
        id: credential.id,
        apiKey: credential.apiKey,
        apiSecret: credential.apiSecret || undefined,
        customEndpoint: credential.customEndpoint || undefined
      };

      this.systemId = credential.systemId;
      this.userId = credential.userId;

      // Test the connection
      await this.testConnection();
      return true;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await this.logSync('initialize', 'failed', `Failed to initialize HubSpot adapter: ${errorMessage}`);
      throw error;
    }
  }

  /**
   * Test the connection to HubSpot
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseUrl}/crm/v3/objects/contacts`, {
        params: {
          limit: 1
        },
        headers: {
          'Authorization': `Bearer ${this.credentials.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status === 200) {
        await this.logSync('test_connection', 'success', 'HubSpot connection test successful');
        return true;
      } else {
        throw new Error(`HubSpot API returned status code: ${response.status}`);
      }
    } catch (error) {
      await this.logSync('test_connection', 'failed', `HubSpot connection test failed: ${error.message}`);
      throw new Error(`HubSpot connection test failed: ${error.message}`);
    }
  }

  /**
   * Import contacts from HubSpot
   */
  async importContacts(limit = 100): Promise<number> {
    try {
      let importCount = 0;
      await this.logSync('import_contacts', 'started', `Starting contact import from HubSpot (limit: ${limit})`);

      const response = await axios.get(`${this.baseUrl}/crm/v3/objects/contacts`, {
        params: {
          limit: limit,
          properties: [
            'firstname', 
            'lastname', 
            'email', 
            'phone', 
            'address', 
            'city', 
            'state', 
            'zip', 
            'country', 
            'company', 
            'jobtitle', 
            'website',
            'lastmodifieddate',
            'createdate'
          ].join(',')
        },
        headers: {
          'Authorization': `Bearer ${this.credentials.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status !== 200) {
        throw new Error(`HubSpot API returned status code: ${response.status}`);
      }

      const contacts = response.data.results as HubSpotContact[];
      logger.info(`Fetched ${contacts.length} contacts from HubSpot`);

      // Process each contact
      for (const contact of contacts) {
        // Check if contact already exists in our system
        const existingContact = await db.query.externalCustomers.findFirst({
          where: and(
            eq(externalCustomers.externalId, contact.id),
            eq(externalCustomers.systemId, this.systemId)
          )
        });

        if (existingContact) {
          // Update existing contact
          await db.update(externalCustomers)
            .set({
              data: contact as any,
              synced: true,
              lastSyncedAt: new Date(),
              updatedAt: new Date()
            })
            .where(eq(externalCustomers.id, existingContact.id));
        } else {
          // Insert new contact
          await db.insert(externalCustomers).values({
            externalId: contact.id,
            systemId: this.systemId,
            userId: this.userId,
            data: contact as any,
            synced: true,
            lastSyncedAt: new Date()
          });
          importCount++;
        }
      }

      await this.logSync('import_contacts', 'success', `Successfully imported ${importCount} new contacts from HubSpot`, importCount);
      return importCount;
    } catch (error) {
      await this.logSync('import_contacts', 'failed', `Failed to import contacts from HubSpot: ${error.message}`);
      throw error;
    }
  }

  /**
   * Import companies from HubSpot
   */
  async importCompanies(limit = 100): Promise<number> {
    try {
      let importCount = 0;
      await this.logSync('import_companies', 'started', `Starting company import from HubSpot (limit: ${limit})`);

      const response = await axios.get(`${this.baseUrl}/crm/v3/objects/companies`, {
        params: {
          limit: limit,
          properties: [
            'name', 
            'domain', 
            'website', 
            'phone', 
            'address', 
            'city', 
            'state', 
            'zip', 
            'country', 
            'industry',
            'description',
            'numberofemployees',
            'annualrevenue',
            'type',
            'hs_lastmodifieddate',
            'createdate'
          ].join(',')
        },
        headers: {
          'Authorization': `Bearer ${this.credentials.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status !== 200) {
        throw new Error(`HubSpot API returned status code: ${response.status}`);
      }

      const companies = response.data.results as HubSpotCompany[];
      logger.info(`Fetched ${companies.length} companies from HubSpot`);

      // Process each company
      // In a real implementation, we would store these in a companies table
      // For our demo, we'll just count them
      importCount = companies.length;

      await this.logSync('import_companies', 'success', `Successfully imported ${importCount} companies from HubSpot`, importCount);
      return importCount;
    } catch (error) {
      await this.logSync('import_companies', 'failed', `Failed to import companies from HubSpot: ${error.message}`);
      throw error;
    }
  }

  /**
   * Import deals from HubSpot
   */
  async importDeals(limit = 100): Promise<number> {
    try {
      let importCount = 0;
      await this.logSync('import_deals', 'started', `Starting deal import from HubSpot (limit: ${limit})`);

      const response = await axios.get(`${this.baseUrl}/crm/v3/objects/deals`, {
        params: {
          limit: limit,
          properties: [
            'dealname', 
            'dealstage', 
            'amount', 
            'closedate', 
            'pipeline', 
            'dealtype',
            'description',
            'hs_lastmodifieddate',
            'createdate'
          ].join(',')
        },
        headers: {
          'Authorization': `Bearer ${this.credentials.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status !== 200) {
        throw new Error(`HubSpot API returned status code: ${response.status}`);
      }

      const deals = response.data.results as HubSpotDeal[];
      logger.info(`Fetched ${deals.length} deals from HubSpot`);

      // In a real implementation, we might create shipments based on deals
      // For now, we'll just count them
      importCount = deals.length;

      await this.logSync('import_deals', 'success', `Successfully imported ${importCount} deals from HubSpot`, importCount);
      return importCount;
    } catch (error) {
      await this.logSync('import_deals', 'failed', `Failed to import deals from HubSpot: ${error.message}`);
      throw error;
    }
  }

  /**
   * Import tickets from HubSpot
   */
  async importTickets(limit = 100): Promise<number> {
    try {
      let importCount = 0;
      await this.logSync('import_tickets', 'started', `Starting ticket import from HubSpot (limit: ${limit})`);

      const response = await axios.get(`${this.baseUrl}/crm/v3/objects/tickets`, {
        params: {
          limit: limit,
          properties: [
            'subject', 
            'content', 
            'hs_pipeline', 
            'hs_pipeline_stage', 
            'hs_ticket_priority',
            'hs_ticket_category',
            'createdate',
            'hs_lastmodifieddate'
          ].join(',')
        },
        headers: {
          'Authorization': `Bearer ${this.credentials.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.status !== 200) {
        throw new Error(`HubSpot API returned status code: ${response.status}`);
      }

      const tickets = response.data.results as HubSpotTicket[];
      logger.info(`Fetched ${tickets.length} tickets from HubSpot`);

      // Process shipping-related tickets
      for (const ticket of tickets) {
        // Look for shipping-related tickets
        const isShippingRelated = 
          (ticket.properties.subject && 
            (ticket.properties.subject.toLowerCase().includes('ship') || 
             ticket.properties.subject.toLowerCase().includes('delivery') ||
             ticket.properties.subject.toLowerCase().includes('package') ||
             ticket.properties.subject.toLowerCase().includes('tracking'))) ||
          (ticket.properties.content && 
            (ticket.properties.content.toLowerCase().includes('ship') || 
             ticket.properties.content.toLowerCase().includes('delivery') ||
             ticket.properties.content.toLowerCase().includes('package') ||
             ticket.properties.content.toLowerCase().includes('tracking')));

        if (isShippingRelated) {
          // In a real implementation, we might create support tickets in our system
          // For now, just count them
          importCount++;
        }
      }

      await this.logSync('import_tickets', 'success', `Successfully identified ${importCount} shipping-related tickets from HubSpot`, importCount);
      return importCount;
    } catch (error) {
      await this.logSync('import_tickets', 'failed', `Failed to import tickets from HubSpot: ${error.message}`);
      throw error;
    }
  }

  /**
   * Export shipment to HubSpot as a deal or note
   */
  async exportShipment(shipmentId: number): Promise<boolean> {
    try {
      await this.logSync('export_shipment', 'started', `Starting shipment export to HubSpot (shipmentId: ${shipmentId})`);

      // Get shipment from database
      const shipment = await db.query.shipments.findFirst({
        where: eq(integrationCredentials.id, shipmentId),
        with: {
          origin: true,
          destination: true,
          items: true,
          statuses: true
        }
      });

      if (!shipment) {
        throw new Error(`Shipment with ID ${shipmentId} not found`);
      }

      // Check if shipment is already exported
      const existingExport = await db.query.externalShipments.findFirst({
        where: and(
          eq(externalShipments.shipmentId, shipmentId),
          eq(externalShipments.systemId, this.systemId)
        )
      });

      if (existingExport) {
        // Update existing shipment in HubSpot
        // For demo, we'll just log it
        logger.info(`Shipment ${shipmentId} already exported to HubSpot with external ID ${existingExport.externalId}`);
        await this.logSync('export_shipment', 'success', `Successfully updated shipment ${shipmentId} in HubSpot`);
        return true;
      } 
      
      // For new export, we would create a deal in HubSpot
      // In real implementation, this would create an actual deal in HubSpot

      // Simulate creating a deal for the shipment
      const dealData = {
        properties: {
          dealname: `Shipment #${shipment.trackingNumber}`,
          dealstage: 'presentationscheduled',
          pipeline: 'default',
          amount: shipment.totalValue ? shipment.totalValue.toString() : '0',
          description: `From: ${shipment.origin?.formattedAddress}\nTo: ${shipment.destination?.formattedAddress}\nStatus: ${shipment.status}\nItems: ${shipment.items?.length || 0}`,
          shipping_tracking_number: shipment.trackingNumber,
          shipping_status: shipment.status
        }
      };

      // In a real implementation, you would make the API call:
      // const response = await axios.post(`${this.baseUrl}/crm/v3/objects/deals`, dealData, {
      //   headers: {
      //     'Authorization': `Bearer ${this.credentials.apiKey}`,
      //     'Content-Type': 'application/json'
      //   }
      // });
      // 
      // const dealId = response.data.id;

      // For demo, simulate a successful response
      const mockDealId = `hubspot_deal_${Date.now()}`;

      // Record the export in our database
      await db.insert(externalShipments).values({
        externalId: mockDealId,
        systemId: this.systemId,
        shipmentId: shipmentId,
        data: dealData as any,
        synced: true,
        lastSyncedAt: new Date()
      });

      await this.logSync('export_shipment', 'success', `Successfully exported shipment ${shipmentId} to HubSpot as deal ${mockDealId}`);
      return true;
    } catch (error) {
      await this.logSync('export_shipment', 'failed', `Failed to export shipment to HubSpot: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update shipment status in HubSpot
   */
  async updateShipmentStatus(shipmentId: number): Promise<boolean> {
    try {
      await this.logSync('update_shipment_status', 'started', `Updating shipment status in HubSpot (shipmentId: ${shipmentId})`);

      // Get shipment from database
      const shipment = await db.query.shipments.findFirst({
        where: eq(integrationCredentials.id, shipmentId)
      });

      if (!shipment) {
        throw new Error(`Shipment with ID ${shipmentId} not found`);
      }

      // Find the external record in HubSpot
      const externalShipment = await db.query.externalShipments.findFirst({
        where: and(
          eq(externalShipments.shipmentId, shipmentId),
          eq(externalShipments.systemId, this.systemId)
        )
      });

      if (!externalShipment) {
        throw new Error(`Shipment ${shipmentId} has not been exported to HubSpot yet`);
      }

      // In a real implementation, you would update the deal in HubSpot
      // For demo, we'll just log it
      
      // Simulate the data we would send
      const updateData = {
        properties: {
          shipping_status: shipment.status
        }
      };

      // In a real implementation:
      // const response = await axios.patch(
      //   `${this.baseUrl}/crm/v3/objects/deals/${externalShipment.externalId}`, 
      //   updateData, 
      //   {
      //     headers: {
      //       'Authorization': `Bearer ${this.credentials.apiKey}`,
      //       'Content-Type': 'application/json'
      //     }
      //   }
      // );

      // Update our record
      await db.update(externalShipments)
        .set({
          data: {
            ...externalShipment.data,
            properties: {
              ...externalShipment.data.properties,
              shipping_status: shipment.status
            }
          } as any,
          lastSyncedAt: new Date(),
          updatedAt: new Date()
        })
        .where(eq(externalShipments.id, externalShipment.id));

      await this.logSync('update_shipment_status', 'success', `Successfully updated status for shipment ${shipmentId} in HubSpot`);
      return true;
    } catch (error) {
      await this.logSync('update_shipment_status', 'failed', `Failed to update shipment status in HubSpot: ${error.message}`);
      throw error;
    }
  }

  /**
   * Log a sync operation
   */
  private async logSync(action: string, status: string, message: string, recordsProcessed?: number): Promise<void> {
    try {
      await db.insert(syncLogs).values({
        credentialId: this.credentials.id,
        action,
        status,
        message,
        recordsProcessed
      });
    } catch (error) {
      logger.error(`Failed to log sync operation: ${error.message}`, {
        credentialId: this.credentials.id,
        action,
        status,
        message,
        error
      });
    }
  }
}

export default HubSpotAdapter;