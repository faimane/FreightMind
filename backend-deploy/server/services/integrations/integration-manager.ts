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
   * Import customer data from external sources (using users table)
   */
  async importCustomers(items: any[]): Promise<any[]> {
    console.log(`Importing ${items.length} customers`);
    
    try {
      // Array to store the results
      const results = [];
      
      // Get one of the user's integration credentials to use its systemId
      let systemId = 1; // Default system ID if none is found
      try {
        const credentials = await integrationService.getUserIntegrationCredentials(this.userId);
        if (credentials && credentials.length > 0) {
          systemId = credentials[0].systemId;
          console.log(`Using system ID ${systemId} from user's credentials`);
        }
      } catch (error) {
        console.warn('Could not get user credentials for systemId, using default:', error);
      }
      
      // Import each customer
      for (const item of items) {
        // Transform the external data
        const customerData = {
          name: item.name || `${item.firstName || ''} ${item.lastName || ''}`.trim(),
          email: item.email,
          phone: item.phone || item.phoneNumber,
          company: item.company || item.organization,
          address: item.address,
          externalId: item.id || item.externalId,
          systemId: systemId,  // Add the systemId for external mapping
          notes: item.notes || item.description
        };
        
        // Check if user already exists by email
        const existingCustomer = await integrationService.findCustomerByEmailOrExternalId(
          customerData.email, 
          customerData.externalId
        );
        
        let customerId;
        
        if (existingCustomer) {
          // Update existing customer
          const updatedCustomer = await integrationService.updateCustomer(
            existingCustomer.id,
            { ...customerData }
          );
          customerId = updatedCustomer.id;
          
          results.push({
            success: true,
            action: 'updated',
            externalId: customerData.externalId,
            localId: customerId,
            message: 'Successfully updated existing user'
          });
        } else {
          // Insert new customer
          const newCustomer = await integrationService.createCustomer({
            ...customerData,
            userId: this.userId
          });
          customerId = newCustomer.id;
          
          results.push({
            success: true,
            action: 'created',
            externalId: customerData.externalId,
            localId: customerId,
            message: 'Successfully created new user'
          });
        }
      }
      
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
      // Array to store the results
      const results = [];
      
      // Import each shipment
      for (const item of items) {
        // Use updated service method that properly transforms the data
        const trackingNumber = item.trackingNumber || `FM-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const externalId = item.id || item.externalId;
        
        // Check if shipment already exists
        const existingShipment = await integrationService.findShipmentByTrackingOrExternalId(
          trackingNumber, 
          externalId
        );
        
        let shipmentId;
        
        if (existingShipment) {
          // Update existing shipment
          // Add userId for attribution
          item.userId = this.userId;
          const updatedShipment = await integrationService.updateShipment(
            existingShipment.id,
            item
          );
          shipmentId = updatedShipment.id;
          
          results.push({
            success: true,
            action: 'updated',
            externalId: externalId,
            localId: shipmentId,
            message: 'Successfully updated existing shipment'
          });
        } else {
          // Insert new shipment
          // Make sure to add trackingNumber and userId
          item.trackingNumber = trackingNumber;
          item.userId = this.userId;
          const newShipment = await integrationService.createShipment(item);
          shipmentId = newShipment.id;
          
          results.push({
            success: true,
            action: 'created',
            externalId: externalId,
            localId: shipmentId,
            message: 'Successfully created new shipment'
          });
        }
      }
      
      return results;
    } catch (error: any) {
      console.error('Error importing shipments:', error);
      throw new Error(`Failed to import shipments: ${error?.message || 'Unknown error'}`);
    }
  }

  /**
   * Import vehicle data from external sources (using carrierVehicles)
   */
  async importVehicles(items: any[]): Promise<any[]> {
    console.log(`Importing ${items.length} vehicles`);
    
    try {
      // Array to store the results
      const results = [];
      
      // Import each vehicle
      for (const item of items) {
        const licensePlate = item.licensePlate || item.plate;
        const externalId = item.id || item.externalId;
        
        // Check if vehicle already exists
        const existingVehicle = await integrationService.findVehicleByLicensePlateOrExternalId(
          licensePlate, 
          externalId
        );
        
        let vehicleId;
        
        if (existingVehicle) {
          // Update existing vehicle
          // Add adminUserId for attribution
          item.adminUserId = this.userId;
          const updatedVehicle = await integrationService.updateVehicle(
            existingVehicle.id,
            item
          );
          vehicleId = updatedVehicle.id;
          
          results.push({
            success: true,
            action: 'updated',
            externalId: externalId,
            localId: vehicleId,
            message: 'Successfully updated existing vehicle'
          });
        } else {
          // Insert new vehicle
          // Make sure to add licensePlate and adminUserId
          item.licensePlate = licensePlate;
          item.adminUserId = this.userId;
          const newVehicle = await integrationService.createVehicle(item);
          vehicleId = newVehicle.id;
          
          results.push({
            success: true,
            action: 'created',
            externalId: externalId,
            localId: vehicleId,
            message: 'Successfully created new vehicle'
          });
        }
      }
      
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
      // Array to store the results
      const results = [];
      
      // For each route item, create shipment and origin/destination locations
      for (const item of items) {
        // First, ensure we have origin and destination information
        if (!item.origin || !item.destination) {
          results.push({
            success: false,
            action: 'skipped',
            externalId: item.id || item.externalId,
            message: 'Origin and destination are required'
          });
          continue;
        }
        
        // Create or get origin location
        let originLocationId: number | null = null;
        try {
          // Prepare origin location data
          const originLocationData = {
            name: typeof item.origin === 'string' ? item.origin : item.origin.name || 'Origin Location',
            street: typeof item.origin === 'string' ? item.origin : item.origin.street || '',
            city: typeof item.origin === 'object' ? item.origin.city || '' : '',
            state: typeof item.origin === 'object' ? item.origin.state || '' : '',
            country: typeof item.origin === 'object' ? item.origin.country || '' : '',
            postalCode: typeof item.origin === 'object' ? item.origin.postalCode || '' : '',
            latitude: typeof item.origin === 'object' && item.origin.coordinates ? 
              item.origin.coordinates.lat || null : null,
            longitude: typeof item.origin === 'object' && item.origin.coordinates ? 
              item.origin.coordinates.lng || null : null,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          
          // Insert origin location
          const originLocation = await integrationService.createLocation(originLocationData);
          originLocationId = originLocation.id;
        } catch (error) {
          console.error('Error creating origin location:', error);
          results.push({
            success: false,
            action: 'failed',
            externalId: item.id || item.externalId,
            message: 'Failed to create origin location'
          });
          continue;
        }
        
        // Create or get destination location
        let destinationLocationId: number | null = null;
        try {
          // Prepare destination location data
          const destinationLocationData = {
            name: typeof item.destination === 'string' ? item.destination : item.destination.name || 'Destination Location',
            street: typeof item.destination === 'string' ? item.destination : item.destination.street || '',
            city: typeof item.destination === 'object' ? item.destination.city || '' : '',
            state: typeof item.destination === 'object' ? item.destination.state || '' : '',
            country: typeof item.destination === 'object' ? item.destination.country || '' : '',
            postalCode: typeof item.destination === 'object' ? item.destination.postalCode || '' : '',
            latitude: typeof item.destination === 'object' && item.destination.coordinates ? 
              item.destination.coordinates.lat || null : null,
            longitude: typeof item.destination === 'object' && item.destination.coordinates ? 
              item.destination.coordinates.lng || null : null,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          
          // Insert destination location
          const destinationLocation = await integrationService.createLocation(destinationLocationData);
          destinationLocationId = destinationLocation.id;
        } catch (error) {
          console.error('Error creating destination location:', error);
          results.push({
            success: false,
            action: 'failed',
            externalId: item.id || item.externalId,
            message: 'Failed to create destination location'
          });
          continue;
        }
        
        // Now create the shipment/route
        try {
          // Transform route data to shipment format
          const shipmentData = {
            userId: this.userId,
            trackingNumber: item.trackingNumber || item.routeId || `RT-${Math.floor(Math.random() * 10000)}`,
            status: item.status || 'planned',
            scheduledDate: item.scheduledDate ? new Date(item.scheduledDate) : new Date(),
            description: `Route: ${item.name || ''} - Distance: ${item.distanceKm || 0}km`,
            originLocationId,
            destinationLocationId,
            vehicleType: item.vehicleType || 'Truck',
            vehicleId: item.vehicleId || null,
            driverName: item.driverName || null,
            deliveryInstructions: item.instructions || '',
            estimatedValue: item.estimatedValue || 0,
            weight: item.weight || 0,
            dimensions: item.dimensions || null,
            externalId: item.id || item.externalId || null,
            externalData: item,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          
          // Check if this route/shipment already exists by external ID
          let existingShipment = null;
          if (item.id || item.externalId) {
            existingShipment = await integrationService.findShipmentByExternalId(
              item.id || item.externalId
            );
          }
          
          let shipmentId;
          if (existingShipment) {
            // Update existing shipment
            const updatedShipment = await integrationService.updateShipment(
              existingShipment.id,
              shipmentData
            );
            shipmentId = updatedShipment.id;
            
            results.push({
              success: true,
              action: 'updated',
              externalId: item.id || item.externalId,
              localId: shipmentId,
              message: 'Successfully updated existing route/shipment'
            });
          } else {
            // Create new shipment
            const newShipment = await integrationService.createShipment(shipmentData);
            shipmentId = newShipment.id;
            
            results.push({
              success: true,
              action: 'created',
              externalId: item.id || item.externalId,
              localId: shipmentId,
              message: 'Successfully created new route/shipment'
            });
          }
        } catch (error) {
          console.error('Error creating/updating shipment for route:', error);
          results.push({
            success: false,
            action: 'failed',
            externalId: item.id || item.externalId,
            message: 'Failed to create/update shipment for route'
          });
        }
      }
      
      return results;
    } catch (error: any) {
      console.error('Error importing routes:', error);
      throw new Error(`Failed to import routes: ${error?.message || 'Unknown error'}`);
    }
  }
}