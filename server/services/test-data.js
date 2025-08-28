// Test data for FreightMind Email and Route Services

/**
 * Test Email Data
 */
export const EMAIL_TEST_DATA = {
  // Proposal Accepted Email Test
  proposalAccepted: {
    to: 'carrier@testfreight.com',
    templateData: {
      user: { name: 'John Carrier' },
      proposal: {
        id: 12345,
        serviceType: 'Express Freight',
        price: 2500.00,
        estimatedPickupDate: '2025-09-15',
        estimatedDeliveryDate: '2025-09-18'
      },
      shipment: {
        origin: 'New York, NY',
        destination: 'Los Angeles, CA'
      },
      customer: {
        name: 'Jane Smith',
        email: 'jane.smith@company.com',
        phone: '+1-555-0123'
      }
    }
  },

  // Shipment Created Email Test  
  shipmentCreated: {
    to: 'customer@testcompany.com',
    templateData: {
      customer: { name: 'Jane Smith' },
      shipment: {
        trackingNumber: 'FM-2025-001234',
        origin: 'New York, NY',
        destination: 'Los Angeles, CA',
        serviceType: 'Express Freight',
        estimatedDelivery: '2025-09-18',
        status: 'In Transit'
      },
      carrier: {
        name: 'FreightMind Express',
        phone: '+1-800-FREIGHT',
        email: 'support@freightmind.co'
      }
    }
  },

  // Payment Confirmation Email Test
  paymentConfirmation: {
    to: 'customer@testcompany.com',
    templateData: {
      customer: { name: 'Jane Smith' },
      payment: {
        transactionId: 'TXN-789654123',
        amount: '2,500.00',
        currency: 'USD',
        method: 'PayPal',
        description: 'FreightMind Shipment #FM-2025-001234',
        date: '2025-08-28'
      },
      invoice: {
        downloadUrl: 'https://freightmind.co/invoices/INV-2025-001234/download'
      },
      shipment: {
        trackingNumber: 'FM-2025-001234',
        origin: 'New York, NY',
        destination: 'Los Angeles, CA'
      }
    }
  },

  // Invoice Generated Email Test
  invoiceGenerated: {
    to: 'billing@testcompany.com',
    templateData: {
      customer: { name: 'Jane Smith' },
      invoice: {
        number: 'INV-2025-001234',
        subtotal: '2,380.95',
        tax: '119.05',
        total: '2,500.00',
        currency: 'USD',
        issueDate: '2025-08-28',
        dueDate: '2025-09-28',
        downloadUrl: 'https://freightmind.co/invoices/INV-2025-001234/download'
      }
    }
  }
};

/**
 * Test Route Data
 */
export const ROUTE_TEST_DATA = {
  // Simple Route Test (NY to LA)
  simpleRoute: {
    origin: 'New York, NY, USA',
    destination: 'Los Angeles, CA, USA',
    weight: 1500, // kg
    dimensions: {
      length: 200,
      width: 150,
      height: 120
    },
    shipmentType: 'general',
    urgency: 'medium',
    preferences: {
      priority: 'balanced',
      allowMultiModal: true,
      maxTransitTime: 120, // hours
      budgetLimit: 5000
    },
    cargo: {
      hazardous: false,
      fragile: false,
      temperature_controlled: false
    }
  },

  // Complex Route Test (Seattle to Miami)
  complexRoute: {
    origin: 'Seattle, WA, USA',
    destination: 'Miami, FL, USA',
    weight: 5000,
    dimensions: {
      length: 600,
      width: 240,
      height: 280
    },
    shipmentType: 'refrigerated',
    urgency: 'high',
    preferences: {
      priority: 'fastest',
      allowMultiModal: true,
      maxTransitTime: 72,
      budgetLimit: 12000
    },
    cargo: {
      hazardous: false,
      fragile: true,
      temperature_controlled: true
    }
  },

  // International Route Test (NY to London)
  internationalRoute: {
    origin: 'New York, NY, USA',
    destination: 'London, UK',
    weight: 2500,
    dimensions: {
      length: 300,
      width: 200,
      height: 150
    },
    shipmentType: 'air_freight',
    urgency: 'high',
    preferences: {
      priority: 'fastest',
      allowMultiModal: true,
      maxTransitTime: 48,
      budgetLimit: 15000
    },
    cargo: {
      hazardous: false,
      fragile: true,
      temperature_controlled: false
    }
  },

  // Budget Route Test (Regional)
  budgetRoute: {
    origin: 'Dallas, TX, USA',
    destination: 'Houston, TX, USA',
    weight: 800,
    dimensions: {
      length: 150,
      width: 100,
      height: 80
    },
    shipmentType: 'standard',
    urgency: 'low',
    preferences: {
      priority: 'cheapest',
      allowMultiModal: false,
      maxTransitTime: 48,
      budgetLimit: 500
    },
    cargo: {
      hazardous: false,
      fragile: false,
      temperature_controlled: false
    }
  }
};

/**
 * Email Test Functions
 */
export function getEmailTestData(templateName, customData = {}) {
  const baseData = EMAIL_TEST_DATA[templateName];
  if (!baseData) {
    throw new Error(`Unknown email template: ${templateName}`);
  }
  
  return {
    ...baseData,
    templateData: {
      ...baseData.templateData,
      ...customData
    }
  };
}

/**
 * Route Test Functions  
 */
export function getRouteTestData(routeName, customData = {}) {
  const baseData = ROUTE_TEST_DATA[routeName];
  if (!baseData) {
    throw new Error(`Unknown route test: ${routeName}`);
  }
  
  return {
    ...baseData,
    ...customData
  };
}

/**
 * Generate Random Test Data
 */
export function generateRandomEmailTest() {
  const templates = Object.keys(EMAIL_TEST_DATA);
  const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
  return getEmailTestData(randomTemplate);
}

export function generateRandomRouteTest() {
  const routes = Object.keys(ROUTE_TEST_DATA);
  const randomRoute = routes[Math.floor(Math.random() * routes.length)];
  return getRouteTestData(randomRoute);
}

/**
 * Validation Functions
 */
export function validateEmailTestData(data) {
  if (!data.to || !data.templateData) {
    throw new Error('Email test data must have "to" and "templateData" fields');
  }
  
  if (!data.to.includes('@')) {
    throw new Error('Invalid email address in "to" field');
  }
  
  return true;
}

export function validateRouteTestData(data) {
  const required = ['origin', 'destination', 'weight', 'shipmentType'];
  
  for (const field of required) {
    if (!data[field]) {
      throw new Error(`Route test data missing required field: ${field}`);
    }
  }
  
  if (typeof data.weight !== 'number' || data.weight <= 0) {
    throw new Error('Weight must be a positive number');
  }
  
  return true;
}

export default {
  EMAIL_TEST_DATA,
  ROUTE_TEST_DATA,
  getEmailTestData,
  getRouteTestData,
  generateRandomEmailTest,
  generateRandomRouteTest,
  validateEmailTestData,
  validateRouteTestData
};