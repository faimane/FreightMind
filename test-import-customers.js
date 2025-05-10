/**
 * Test script for importing customers from external systems
 * 
 * This script will:
 * 1. Login as admin
 * 2. Create test integration credentials (if needed)
 * 3. Import customer data from a simulated external system
 * 4. Verify customers are properly linked with external IDs
 */

import axios from 'axios';

// Base URL for API requests
const API_URL = 'http://localhost:5000';

// Admin credentials for authentication
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123'
};

// Store auth cookie
let authCookie = null;

// Test data - simulates data from external CRM
const EXTERNAL_CUSTOMERS = [
  {
    externalId: 'ext-cust-' + Date.now() + '-1',
    name: 'Test Company A',
    contactName: 'John Smith',
    email: 'jsmith' + Date.now() + '@example.com',
    phone: '555-123-4567',
    address: '123 Test Street',
    city: 'New York',
    country: 'USA',
    status: 'active',
    integrationSystem: 'hubspot', // Could be: hubspot, salesforce, zoho, pipedrive
    lastUpdated: new Date().toISOString()
  },
  {
    externalId: 'ext-cust-' + Date.now() + '-2',
    name: 'Test Corporation B',
    contactName: 'Jane Doe',
    email: 'jdoe' + Date.now() + '@example.com',
    phone: '555-987-6543',
    address: '456 Demo Avenue',
    city: 'San Francisco',
    country: 'USA',
    status: 'active',
    integrationSystem: 'hubspot',
    lastUpdated: new Date().toISOString()
  }
];

/**
 * Login and get session cookie
 */
async function login() {
  try {
    console.log('Logging in...');
    
    const response = await axios.post(
      `${API_URL}/api/auth/login`,
      ADMIN_CREDENTIALS,
      { withCredentials: true }
    );
    
    // Extract the cookie from response headers
    const cookies = response.headers['set-cookie'];
    if (cookies && cookies.length) {
      authCookie = cookies[0];
      console.log('Received auth cookie');
    }
    
    console.log('Login successful');
    return response.data;
  } catch (error) {
    console.error('Login failed:', error.response?.data || error.message);
    throw new Error('Failed to authenticate');
  }
}

/**
 * Get integration credentials
 */
async function getIntegrationCredentials() {
  try {
    const response = await axios.get(
      `${API_URL}/api/integrations/credentials`,
      { 
        headers: { Cookie: authCookie },
        withCredentials: true 
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('Error getting integration credentials:', error.response?.data || error.message);
    return [];
  }
}

/**
 * Create test integration credentials if none exist
 */
async function ensureIntegrationCredentials() {
  const credentials = await getIntegrationCredentials();
  
  if (credentials && credentials.length > 0) {
    console.log('Using existing integration credentials:', credentials[0].id);
    return credentials[0].id;
  }
  
  console.log('Creating new integration credentials...');
  try {
    // First get integration systems
    const systemsResponse = await axios.get(
      `${API_URL}/api/integrations/systems`,
      { 
        headers: { Cookie: authCookie },
        withCredentials: true 
      }
    );
    
    const systems = systemsResponse.data;
    if (!systems || systems.length === 0) {
      throw new Error('No integration systems available');
    }
    
    // Find HubSpot or the first system
    const hubspot = systems.find(sys => sys.name.toLowerCase() === 'hubspot') || systems[0];
    
    // Create credentials
    const createResponse = await axios.post(
      `${API_URL}/api/integrations/credentials`,
      {
        name: 'Test Integration ' + Date.now(),
        systemId: hubspot.id,
        apiKey: 'test-api-key-' + Date.now(),
        apiSecret: 'test-api-secret',
        subdomain: 'test-subdomain',
        enabled: true
      },
      { 
        headers: { 
          Cookie: authCookie,
          'Content-Type': 'application/json'
        },
        withCredentials: true 
      }
    );
    
    console.log('Created new integration credentials:', createResponse.data.id);
    return createResponse.data.id;
  } catch (error) {
    console.error('Error creating integration credentials:', error.response?.data || error.message);
    throw new Error('Failed to create integration credentials');
  }
}

/**
 * Import customers
 */
async function importCustomers(credentialId, customers) {
  try {
    console.log(`Importing ${customers.length} customers...`);
    
    const response = await axios.post(
      `${API_URL}/api/integrations/import/customers`,
      {
        credentialId,
        customers
      },
      { 
        headers: { 
          Cookie: authCookie,
          'Content-Type': 'application/json'
        },
        withCredentials: true 
      }
    );
    
    console.log('Import successful:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error importing customers:', error.response?.data || error.message);
    throw new Error('Failed to import customers');
  }
}

/**
 * Verify customers were imported
 */
async function verifyCustomers(externalIds) {
  try {
    const results = [];
    
    for (const externalId of externalIds) {
      try {
        const response = await axios.get(
          `${API_URL}/api/integrations/customers/external/${externalId}`,
          { 
            headers: { Cookie: authCookie },
            withCredentials: true 
          }
        );
        
        if (response.data) {
          console.log(`✓ Customer with external ID ${externalId} found`);
          results.push(response.data);
        }
      } catch (error) {
        console.log(`✗ Customer with external ID ${externalId} NOT found`);
      }
    }
    
    return results;
  } catch (error) {
    console.error('Error verifying customers:', error.response?.data || error.message);
    return [];
  }
}

/**
 * Main test function
 */
async function testImportCustomers() {
  try {
    // 1. Login
    await login();
    
    // 2. Get or create credentials
    const credentialId = await ensureIntegrationCredentials();
    
    // 3. Import customers
    await importCustomers(credentialId, EXTERNAL_CUSTOMERS);
    
    // 4. Verify customers
    const externalIds = EXTERNAL_CUSTOMERS.map(c => c.externalId);
    const verifiedCustomers = await verifyCustomers(externalIds);
    
    console.log('\n===== TEST SUMMARY =====');
    console.log(`Customers imported: ${EXTERNAL_CUSTOMERS.length}`);
    console.log(`Customers verified: ${verifiedCustomers.length}`);
    
    if (verifiedCustomers.length === EXTERNAL_CUSTOMERS.length) {
      console.log('\n✓ All customers successfully imported and verified');
    } else {
      console.log('\n✗ Some customers could not be verified');
    }
    
  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

// Run the test
testImportCustomers();