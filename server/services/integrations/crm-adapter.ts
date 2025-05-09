import axios from 'axios';
import { IntegrationCredential, IntegrationSystem } from '@shared/schema';
import { createSyncLog } from './index';

// Interface for system configuration
interface SystemConfig {
  customersEndpoint?: string;
  shipmentsEndpoint?: string;
  [key: string]: any; // Allow for other configuration properties
}

// Define a generic CRM adapter interface
interface CRMAdapter {
  fetchCustomers(): Promise<any[]>;
  syncCustomer(customerId: string): Promise<any>;
  createCustomer(customerData: any): Promise<any>;
  updateCustomer(customerId: string, customerData: any): Promise<any>;
  linkShipmentToCustomer(shipmentId: number, customerId: string): Promise<boolean>;
}

// Base CRM adapter implementation
class BaseCRMAdapter implements CRMAdapter {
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

  async fetchCustomers(): Promise<any[]> {
    throw new Error('Method not implemented by base adapter');
  }

  async syncCustomer(customerId: string): Promise<any> {
    throw new Error('Method not implemented by base adapter');
  }

  async createCustomer(customerData: any): Promise<any> {
    throw new Error('Method not implemented by base adapter');
  }

  async updateCustomer(customerId: string, customerData: any): Promise<any> {
    throw new Error('Method not implemented by base adapter');
  }

  async linkShipmentToCustomer(shipmentId: number, customerId: string): Promise<boolean> {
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
}

// Generic CRM implementation
class GenericCRMAdapter extends BaseCRMAdapter {
  async fetchCustomers(): Promise<any[]> {
    try {
      // Make a GET request to the customers endpoint
      // Use a safe fallback approach to access system configuration
      const systemConfig = ((this.system as any).config || {}) as SystemConfig;
      const endpoint = systemConfig.customersEndpoint || '/customers';
      const response = await this.apiClient.get(endpoint);
      
      // Log successful sync
      await this.logSync(
        'import_customers',
        'success',
        `Successfully fetched ${response.data?.length || 0} customers`,
        response.data?.length || 0
      );
      
      return response.data || [];
    } catch (error) {
      // Log failed sync
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      await this.logSync(
        'import_customers',
        'failed',
        `Failed to fetch customers: ${errorMessage}`,
        0
      );
      
      console.error('Error fetching customers from CRM:', error);
      throw new Error(`Failed to fetch customers: ${errorMessage}`);
    }
  }

  async syncCustomer(customerId: string): Promise<any> {
    try {
      // Make a GET request to fetch a specific customer
      const endpoint = `/customers/${customerId}`;
      const response = await this.apiClient.get(endpoint);
      
      // Log successful sync
      await this.logSync(
        'sync_customer',
        'success',
        `Successfully synced customer ${customerId}`,
        1
      );
      
      return response.data;
    } catch (error) {
      // Log failed sync
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      await this.logSync(
        'sync_customer',
        'failed',
        `Failed to sync customer ${customerId}: ${errorMessage}`,
        0
      );
      
      console.error(`Error syncing customer ${customerId} from CRM:`, error);
      throw new Error(`Failed to sync customer: ${errorMessage}`);
    }
  }

  async createCustomer(customerData: any): Promise<any> {
    try {
      // Make a POST request to create a customer
      const endpoint = '/customers';
      const response = await this.apiClient.post(endpoint, customerData);
      
      // Log successful creation
      await this.logSync(
        'create_customer',
        'success',
        `Successfully created customer in external system`,
        1
      );
      
      return response.data;
    } catch (error) {
      // Log failed creation
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      await this.logSync(
        'create_customer',
        'failed',
        `Failed to create customer: ${errorMessage}`,
        0
      );
      
      console.error('Error creating customer in CRM:', error);
      throw new Error(`Failed to create customer: ${errorMessage}`);
    }
  }

  async updateCustomer(customerId: string, customerData: any): Promise<any> {
    try {
      // Make a PUT/PATCH request to update a customer
      const endpoint = `/customers/${customerId}`;
      const response = await this.apiClient.put(endpoint, customerData);
      
      // Log successful update
      await this.logSync(
        'update_customer',
        'success',
        `Successfully updated customer ${customerId} in external system`,
        1
      );
      
      return response.data;
    } catch (error) {
      // Log failed update
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      await this.logSync(
        'update_customer',
        'failed',
        `Failed to update customer ${customerId}: ${errorMessage}`,
        0
      );
      
      console.error(`Error updating customer ${customerId} in CRM:`, error);
      throw new Error(`Failed to update customer: ${errorMessage}`);
    }
  }

  async linkShipmentToCustomer(shipmentId: number, customerId: string): Promise<boolean> {
    try {
      // This implementation is generic and would vary by CRM
      // Some CRMs may use a different endpoint structure
      const endpoint = `/customers/${customerId}/shipments`;
      await this.apiClient.post(endpoint, { shipment_id: shipmentId });
      
      // Log successful linking
      await this.logSync(
        'link_shipment_customer',
        'success',
        `Successfully linked shipment ${shipmentId} to customer ${customerId}`,
        1
      );
      
      return true;
    } catch (error) {
      // Log failed linking
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      await this.logSync(
        'link_shipment_customer',
        'failed',
        `Failed to link shipment ${shipmentId} to customer ${customerId}: ${errorMessage}`,
        0
      );
      
      console.error(`Error linking shipment to customer in CRM:`, error);
      throw new Error(`Failed to link shipment to customer: ${errorMessage}`);
    }
  }
}

// Factory function to create the appropriate adapter based on the CRM type
export function createCRMAdapter(credential: IntegrationCredential, system: IntegrationSystem): CRMAdapter {
  // For now, we only have the generic adapter, but this allows us to add specific ones in the future
  return new GenericCRMAdapter(credential, system);
}

// Export the interface for type checking
export type { CRMAdapter };