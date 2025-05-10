import { IntegrationCredential, IntegrationSystem } from '@shared/schema';
import { createLMSAdapter, LMSAdapter } from './lms-adapter';
import { createCRMAdapter, CRMAdapter } from './crm-adapter';
import * as integrationService from './index';

/**
 * Integration Manager handles integration operations with external systems
 */
export class IntegrationManager {
  private userId: number;

  constructor(userId: number) {
    this.userId = userId;
  }

  /**
   * Get all integration systems available for the user
   */
  async getAvailableSystems(): Promise<IntegrationSystem[]> {
    return await integrationService.getIntegrationSystems();
  }
  
  /**
   * Get a specific integration system by ID
   */
  async getSystemById(systemId: number): Promise<IntegrationSystem | null> {
    const system = await integrationService.getIntegrationSystem(systemId);
    return system || null;
  }

  /**
   * Get user's integration credentials
   */
  async getUserCredentials(): Promise<IntegrationCredential[]> {
    return await integrationService.getUserIntegrationCredentials(this.userId);
  }

  /**
   * Get a specific integration credential
   */
  async getCredential(credentialId: number): Promise<IntegrationCredential | null> {
    const credential = await integrationService.getIntegrationCredential(credentialId, this.userId);
    return credential || null;
  }

  /**
   * Create a new integration credential
   */
  async createCredential(data: any): Promise<IntegrationCredential> {
    // Add the user ID to the data
    const credentialData = {
      ...data,
      userId: this.userId
    };
    
    return await integrationService.createIntegrationCredential(credentialData);
  }

  /**
   * Update an integration credential
   */
  async updateCredential(credentialId: number, data: any): Promise<IntegrationCredential> {
    return await integrationService.updateIntegrationCredential(credentialId, this.userId, data);
  }

  /**
   * Delete an integration credential
   */
  async deleteCredential(credentialId: number): Promise<boolean> {
    return await integrationService.deleteIntegrationCredential(credentialId, this.userId);
  }

  /**
   * Get sync logs for a credential
   */
  async getSyncLogs(credentialId: number, limit = 10): Promise<any[]> {
    return await integrationService.getSyncLogs(credentialId, this.userId, limit);
  }

  /**
   * Get external shipments from a specific integration system
   */
  async getExternalShipments(systemId: number): Promise<any[]> {
    return await integrationService.getExternalShipments(systemId, this.userId);
  }

  /**
   * Sync shipments from external LMS
   */
  async syncLMSShipments(credentialId: number): Promise<any[]> {
    const credential = await this.getCredential(credentialId);
    if (!credential) {
      throw new Error('Integration credential not found');
    }
    
    const system = await integrationService.getIntegrationSystem(credential.systemId);
    if (!system) {
      throw new Error('Integration system not found');
    }
    
    if (system.type !== 'LMS') {
      throw new Error('Not an LMS integration system');
    }
    
    const adapter = createLMSAdapter(credential, system);
    return await adapter.fetchShipments();
  }

  /**
   * Sync a specific shipment from external LMS
   */
  async syncLMSShipment(credentialId: number, externalShipmentId: string): Promise<any> {
    const credential = await this.getCredential(credentialId);
    if (!credential) {
      throw new Error('Integration credential not found');
    }
    
    const system = await integrationService.getIntegrationSystem(credential.systemId);
    if (!system) {
      throw new Error('Integration system not found');
    }
    
    if (system.type !== 'LMS') {
      throw new Error('Not an LMS integration system');
    }
    
    const adapter = createLMSAdapter(credential, system);
    return await adapter.syncShipment(externalShipmentId);
  }

  /**
   * Create a shipment in external LMS
   */
  async createLMSShipment(credentialId: number, shipmentData: any): Promise<any> {
    const credential = await this.getCredential(credentialId);
    if (!credential) {
      throw new Error('Integration credential not found');
    }
    
    const system = await integrationService.getIntegrationSystem(credential.systemId);
    if (!system) {
      throw new Error('Integration system not found');
    }
    
    if (system.type !== 'LMS') {
      throw new Error('Not an LMS integration system');
    }
    
    const adapter = createLMSAdapter(credential, system);
    return await adapter.createShipment(shipmentData);
  }

  /**
   * Update a shipment in external LMS
   */
  async updateLMSShipment(credentialId: number, externalShipmentId: string, shipmentData: any): Promise<any> {
    const credential = await this.getCredential(credentialId);
    if (!credential) {
      throw new Error('Integration credential not found');
    }
    
    const system = await integrationService.getIntegrationSystem(credential.systemId);
    if (!system) {
      throw new Error('Integration system not found');
    }
    
    if (system.type !== 'LMS') {
      throw new Error('Not an LMS integration system');
    }
    
    const adapter = createLMSAdapter(credential, system);
    return await adapter.updateShipment(externalShipmentId, shipmentData);
  }

  /**
   * Sync customers from external CRM
   */
  async syncCRMCustomers(credentialId: number): Promise<any[]> {
    const credential = await this.getCredential(credentialId);
    if (!credential) {
      throw new Error('Integration credential not found');
    }
    
    const system = await integrationService.getIntegrationSystem(credential.systemId);
    if (!system) {
      throw new Error('Integration system not found');
    }
    
    if (system.type !== 'CRM') {
      throw new Error('Not a CRM integration system');
    }
    
    const adapter = createCRMAdapter(credential, system);
    return await adapter.fetchCustomers();
  }

  /**
   * Sync a specific customer from external CRM
   */
  async syncCRMCustomer(credentialId: number, externalCustomerId: string): Promise<any> {
    const credential = await this.getCredential(credentialId);
    if (!credential) {
      throw new Error('Integration credential not found');
    }
    
    const system = await integrationService.getIntegrationSystem(credential.systemId);
    if (!system) {
      throw new Error('Integration system not found');
    }
    
    if (system.type !== 'CRM') {
      throw new Error('Not a CRM integration system');
    }
    
    const adapter = createCRMAdapter(credential, system);
    return await adapter.syncCustomer(externalCustomerId);
  }

  /**
   * Create a customer in external CRM
   */
  async createCRMCustomer(credentialId: number, customerData: any): Promise<any> {
    const credential = await this.getCredential(credentialId);
    if (!credential) {
      throw new Error('Integration credential not found');
    }
    
    const system = await integrationService.getIntegrationSystem(credential.systemId);
    if (!system) {
      throw new Error('Integration system not found');
    }
    
    if (system.type !== 'CRM') {
      throw new Error('Not a CRM integration system');
    }
    
    const adapter = createCRMAdapter(credential, system);
    return await adapter.createCustomer(customerData);
  }

  /**
   * Update a customer in external CRM
   */
  async updateCRMCustomer(credentialId: number, externalCustomerId: string, customerData: any): Promise<any> {
    const credential = await this.getCredential(credentialId);
    if (!credential) {
      throw new Error('Integration credential not found');
    }
    
    const system = await integrationService.getIntegrationSystem(credential.systemId);
    if (!system) {
      throw new Error('Integration system not found');
    }
    
    if (system.type !== 'CRM') {
      throw new Error('Not a CRM integration system');
    }
    
    const adapter = createCRMAdapter(credential, system);
    return await adapter.updateCustomer(externalCustomerId, customerData);
  }

  /**
   * Link a shipment to a customer in external CRM
   */
  async linkShipmentToCustomer(credentialId: number, shipmentId: number, externalCustomerId: string): Promise<boolean> {
    const credential = await this.getCredential(credentialId);
    if (!credential) {
      throw new Error('Integration credential not found');
    }
    
    const system = await integrationService.getIntegrationSystem(credential.systemId);
    if (!system) {
      throw new Error('Integration system not found');
    }
    
    if (system.type !== 'CRM') {
      throw new Error('Not a CRM integration system');
    }
    
    const adapter = createCRMAdapter(credential, system);
    return await adapter.linkShipmentToCustomer(shipmentId, externalCustomerId);
  }

  /**
   * Import customer data from external sources
   */
  async importCustomers(items: any[]): Promise<any[]> {
    console.log(`Importing ${items.length} customers`);
    
    try {
      // In a real implementation, this would insert the data into your customers table
      // Here we're just returning success with the items that would be imported
      
      // For each customer, we would:
      // 1. Transform the external data to match our schema
      // 2. Check if the customer already exists (by email or external ID)
      // 3. Insert or update accordingly
      
      // For demo purposes, we'll just simulate success
      const results = items.map(item => ({
        success: true,
        externalId: item.id,
        localId: Math.floor(Math.random() * 10000) + 1000, // Simulate a new DB ID
        message: 'Successfully imported customer'
      }));
      
      return results;
    } catch (error: any) {
      console.error('Error importing customers:', error);
      throw new Error(`Failed to import customers: ${error?.message || 'Unknown error'}`);
    }
  }

  /**
   * Import shipment data from external sources
   */
  async importShipments(items: any[]): Promise<any[]> {
    console.log(`Importing ${items.length} shipments`);
    
    try {
      // In a real implementation, this would insert the data into your shipments table
      // For demo purposes, we'll just simulate success
      const results = items.map(item => ({
        success: true,
        externalId: item.id,
        localId: Math.floor(Math.random() * 10000) + 1000, // Simulate a new DB ID
        message: 'Successfully imported shipment'
      }));
      
      return results;
    } catch (error: any) {
      console.error('Error importing shipments:', error);
      throw new Error(`Failed to import shipments: ${error?.message || 'Unknown error'}`);
    }
  }

  /**
   * Import vehicle data from external sources
   */
  async importVehicles(items: any[]): Promise<any[]> {
    console.log(`Importing ${items.length} vehicles`);
    
    try {
      // In a real implementation, this would insert the data into your vehicles table
      // For demo purposes, we'll just simulate success
      const results = items.map(item => ({
        success: true,
        externalId: item.id,
        localId: Math.floor(Math.random() * 10000) + 1000, // Simulate a new DB ID
        message: 'Successfully imported vehicle'
      }));
      
      return results;
    } catch (error: any) {
      console.error('Error importing vehicles:', error);
      throw new Error(`Failed to import vehicles: ${error?.message || 'Unknown error'}`);
    }
  }

  /**
   * Import route data from external sources
   */
  async importRoutes(items: any[]): Promise<any[]> {
    console.log(`Importing ${items.length} routes`);
    
    try {
      // In a real implementation, this would insert the data into your routes table
      // For demo purposes, we'll just simulate success
      const results = items.map(item => ({
        success: true,
        externalId: item.id,
        localId: Math.floor(Math.random() * 10000) + 1000, // Simulate a new DB ID
        message: 'Successfully imported route'
      }));
      
      return results;
    } catch (error: any) {
      console.error('Error importing routes:', error);
      throw new Error(`Failed to import routes: ${error?.message || 'Unknown error'}`);
    }
  }
}