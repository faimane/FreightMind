import axios from 'axios';
import { IntegrationCredential, IntegrationSystem } from '@shared/schema';
import { createSyncLog, upsertExternalShipment } from './index';

// Interface for system configuration
interface SystemConfig {
  customersEndpoint?: string;
  shipmentsEndpoint?: string;
  [key: string]: any; // Allow for other configuration properties
}

// Define a generic LMS adapter interface
interface LMSAdapter {
  fetchShipments(): Promise<any[]>;
  syncShipment(shipmentId: string): Promise<any>;
  createShipment(shipmentData: any): Promise<any>;
  updateShipment(shipmentId: string, shipmentData: any): Promise<any>;
}

// Base LMS adapter implementation
class BaseLMSAdapter implements LMSAdapter {
  protected credential: IntegrationCredential;
  protected system: IntegrationSystem;
  protected apiClient: any;

  constructor(credential: IntegrationCredential, system: IntegrationSystem) {
    this.credential = credential;
    this.system = system;
    this.apiClient = this.createApiClient();
  }

  protected createApiClient() {
    // Create a base API client with common configuration
    const baseURL = this.credential.customEndpoint || this.system.apiBaseUrl;
    const subdomain = this.credential.subdomain ? `${this.credential.subdomain}.` : '';
    const url = baseURL?.replace('{subdomain}', subdomain);

    return axios.create({
      baseURL: url,
      headers: {
        'Authorization': `Bearer ${this.credential.apiKey}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: 10000 // 10 seconds
    });
  }

  async fetchShipments(): Promise<any[]> {
    throw new Error('Method not implemented by base adapter');
  }

  async syncShipment(shipmentId: string): Promise<any> {
    throw new Error('Method not implemented by base adapter');
  }

  async createShipment(shipmentData: any): Promise<any> {
    throw new Error('Method not implemented by base adapter');
  }

  async updateShipment(shipmentId: string, shipmentData: any): Promise<any> {
    throw new Error('Method not implemented by base adapter');
  }

  // Helper to log sync operations
  protected async logSync(action: string, status: 'success' | 'failed', message: string, recordsProcessed?: number) {
    return await createSyncLog({
      credentialId: this.credential.id,
      action,
      status,
      message,
      recordsProcessed: recordsProcessed || 0,
    });
  }

  // Convert external shipment to internal format
  protected mapShipmentToInternalFormat(externalShipment: any): any {
    // Base implementation - should be overridden by specific adapters
    return {
      externalId: externalShipment.id?.toString() || '',
      systemId: this.system.id,
      shipmentId: null, // Will be linked later
      data: externalShipment,
      synced: false
    };
  }
}

// Generic LMS implementation
class GenericLMSAdapter extends BaseLMSAdapter {
  async fetchShipments(): Promise<any[]> {
    try {
      // Make a GET request to the shipments endpoint
      // Use a safe fallback approach to access system configuration
      const systemConfig = ((this.system as any).config || {}) as SystemConfig;
      const endpoint = systemConfig.shipmentsEndpoint || '/shipments';
      const response = await this.apiClient.get(endpoint);
      
      // Log successful sync
      await this.logSync(
        'import_shipments',
        'success',
        `Successfully fetched ${response.data?.length || 0} shipments`,
        response.data?.length || 0
      );

      // Process and save external shipments
      if (Array.isArray(response.data)) {
        const shipments = response.data;
        for (const shipment of shipments) {
          const mappedShipment = this.mapShipmentToInternalFormat(shipment);
          await upsertExternalShipment(mappedShipment);
        }
      }
      
      return response.data || [];
    } catch (error) {
      // Log failed sync
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      await this.logSync(
        'import_shipments',
        'failed',
        `Failed to fetch shipments: ${errorMessage}`,
        0
      );
      
      console.error('Error fetching shipments from LMS:', error);
      throw new Error(`Failed to fetch shipments: ${errorMessage}`);
    }
  }

  async syncShipment(shipmentId: string): Promise<any> {
    try {
      // Make a GET request to fetch a specific shipment
      const endpoint = `/shipments/${shipmentId}`;
      const response = await this.apiClient.get(endpoint);
      
      // Log successful sync
      await this.logSync(
        'sync_shipment',
        'success',
        `Successfully synced shipment ${shipmentId}`,
        1
      );

      // Process and save external shipment
      const mappedShipment = this.mapShipmentToInternalFormat(response.data);
      await upsertExternalShipment(mappedShipment);
      
      return response.data;
    } catch (error) {
      // Log failed sync
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      await this.logSync(
        'sync_shipment',
        'failed',
        `Failed to sync shipment ${shipmentId}: ${errorMessage}`,
        0
      );
      
      console.error(`Error syncing shipment ${shipmentId} from LMS:`, error);
      throw new Error(`Failed to sync shipment: ${errorMessage}`);
    }
  }

  async createShipment(shipmentData: any): Promise<any> {
    try {
      // Make a POST request to create a shipment
      const endpoint = '/shipments';
      const response = await this.apiClient.post(endpoint, shipmentData);
      
      // Log successful creation
      await this.logSync(
        'create_shipment',
        'success',
        `Successfully created shipment in external system`,
        1
      );
      
      // Process and save external shipment
      const mappedShipment = this.mapShipmentToInternalFormat(response.data);
      await upsertExternalShipment(mappedShipment);
      
      return response.data;
    } catch (error) {
      // Log failed creation
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      await this.logSync(
        'create_shipment',
        'failed',
        `Failed to create shipment: ${errorMessage}`,
        0
      );
      
      console.error('Error creating shipment in LMS:', error);
      throw new Error(`Failed to create shipment: ${errorMessage}`);
    }
  }

  async updateShipment(shipmentId: string, shipmentData: any): Promise<any> {
    try {
      // Make a PUT/PATCH request to update a shipment
      const endpoint = `/shipments/${shipmentId}`;
      const response = await this.apiClient.put(endpoint, shipmentData);
      
      // Log successful update
      await this.logSync(
        'update_shipment',
        'success',
        `Successfully updated shipment ${shipmentId} in external system`,
        1
      );
      
      // Process and save external shipment
      const mappedShipment = this.mapShipmentToInternalFormat(response.data);
      await upsertExternalShipment(mappedShipment);
      
      return response.data;
    } catch (error) {
      // Log failed update
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      await this.logSync(
        'update_shipment',
        'failed',
        `Failed to update shipment ${shipmentId}: ${errorMessage}`,
        0
      );
      
      console.error(`Error updating shipment ${shipmentId} in LMS:`, error);
      throw new Error(`Failed to update shipment: ${errorMessage}`);
    }
  }

  // Override the base method with a generic mapping
  protected mapShipmentToInternalFormat(externalShipment: any): any {
    const shipmentData = {
      externalId: externalShipment.id?.toString() || externalShipment.shipment_id?.toString() || '',
      systemId: this.system.id,
      shipmentId: null, // Will be linked later
      data: externalShipment,
      synced: false
    };
    
    return shipmentData;
  }
}

// Factory function to create the appropriate adapter based on the LMS type
export function createLMSAdapter(credential: IntegrationCredential, system: IntegrationSystem): LMSAdapter {
  // For now, we only have the generic adapter, but this allows us to add specific ones in the future
  return new GenericLMSAdapter(credential, system);
}

// Export the interface for type checking
export type { LMSAdapter };