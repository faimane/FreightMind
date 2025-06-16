// API service for mobile app - connects to backend server
const BASE_URL = 'https://6df2450e-cbf2-4947-9d89-62395ef4a9e2-00-3s6nx5wkk1ix6.picard.replit.dev';

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Authentication
  async login(credentials) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async getCurrentUser() {
    return this.request('/api/auth/user');
  }

  // Shipments
  async getShipments() {
    try {
      return await this.request('/api/shipments/demo');
    } catch (error) {
      console.error('Failed to fetch shipments from backend:', error);
      // Fallback to local demo data if backend is unavailable
      return [
        {
          id: 1,
          shipmentId: 'FRT-001',
          origin: 'San Francisco, CA',
          destination: 'Los Angeles, CA',
          status: 'assigned',
          estimatedDelivery: '2025-06-15T18:00:00Z',
          cargo: {
            description: 'Electronics',
            weight: 500,
          },
        },
      ];
    }
  }

  async getShipmentDetails(shipmentId) {
    const shipments = await this.getShipments();
    return shipments.find(s => s.id === parseInt(shipmentId));
  }

  async updateShipmentStatus(shipmentId, status) {
    return this.request(`/api/shipments/${shipmentId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // GPS Tracking
  async getGpsHistory(shipmentId) {
    // Demo GPS tracking data
    return [
      {
        id: 1,
        shipmentId,
        latitude: 37.7749,
        longitude: -122.4194,
        timestamp: '2025-06-13T10:00:00Z',
      },
      {
        id: 2,
        shipmentId,
        latitude: 37.7849,
        longitude: -122.4094,
        timestamp: '2025-06-13T10:30:00Z',
      },
    ];
  }

  async updateGpsLocation(data) {
    return this.request('/api/gps/update', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Documents
  async getDocuments(shipmentId) {
    // Demo documents
    return [
      {
        id: 1,
        shipmentId,
        type: 'Bill of Lading',
        fileName: 'bill_of_lading_001.pdf',
        createdAt: '2025-06-13T08:00:00Z',
      },
      {
        id: 2,
        shipmentId,
        type: 'Commercial Invoice',
        fileName: 'commercial_invoice_001.pdf',
        createdAt: '2025-06-13T08:15:00Z',
      },
    ];
  }

  async generateDocument(type, data) {
    return this.request('/api/documents/generate', {
      method: 'POST',
      body: JSON.stringify({ type, ...data }),
    });
  }

  async downloadDocument(documentId) {
    return { url: `${BASE_URL}/api/documents/${documentId}/download` };
  }

  // Proof of Delivery
  async uploadProofOfDelivery(formData) {
    return this.request('/api/proof-of-delivery', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set content-type for FormData
    });
  }

  async getProofOfDelivery(shipmentId) {
    try {
      return this.request(`/api/proof-of-delivery/shipment/${shipmentId}`);
    } catch (error) {
      if (error.message.includes('404')) {
        return null; // No POD found
      }
      throw error;
    }
  }

  // Driver Profile
  async getDriverProfile() {
    return {
      id: 'demo-driver-1',
      firstName: 'John',
      lastName: 'Driver',
      email: 'john.driver@freightmind.com',
      phone: '+1-555-0123',
      driver: {
        vehicleType: 'Truck',
        vehicleNumber: 'CA-123-456',
        licenseNumber: 'D1234567',
      },
    };
  }

  async updateDriverProfile(profileData) {
    return this.request('/api/driver/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }
}

export const apiService = new ApiService();