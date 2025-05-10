/**
 * This script demonstrates the data flow for external integrations:
 * 1. Add a credential for an integration system
 * 2. Perform a data sync from the external system
 * 3. Show how data is transformed and stored
 */

import axios from 'axios';
import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';

// Setup cookie jar and axios instance with cookie jar for maintaining session
const jar = new CookieJar();
const instance = wrapper(axios.create({
  baseURL: 'http://localhost:5000',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  },
  jar
}));

// Step 1: Login to get authenticated
async function login() {
  try {
    const loginResponse = await instance.post('/api/login', {
      username: 'admin',
      password: 'admin123'
    });
    console.log('✅ Successfully logged in as admin');
    return loginResponse.data;
  } catch (error) {
    console.error('❌ Failed to login:', error.message);
    if (error.response) {
      console.error('Error details:', error.response.data);
    }
    process.exit(1);
  }
}

// Step 2: Get available integration systems
async function getIntegrationSystems() {
  try {
    const response = await instance.get('/api/integrations/systems');
    console.log('✅ Successfully retrieved integration systems:');
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get integration systems:', error.message);
    if (error.response) {
      console.error('Error details:', error.response.data);
    }
    process.exit(1);
  }
}

// Step 3: Create a credential for a specific integration system
async function createIntegrationCredential(systemId, apiKey, apiSecret, subdomain) {
  try {
    const response = await instance.post('/api/integrations/credentials', {
      systemId,
      apiKey,
      apiSecret,
      subdomain,
      userId: 1 // Admin user ID
    });
    console.log(`✅ Successfully created credential for system ID ${systemId}`);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to create integration credential:', error.message);
    if (error.response) {
      console.error('Error details:', error.response.data);
    }
    process.exit(1);
  }
}

// Step 4: Trigger a data sync for the credential
async function triggerDataSync(credentialId) {
  try {
    const response = await instance.post(`/api/integrations/sync/${credentialId}`);
    console.log(`✅ Successfully triggered sync for credential ID ${credentialId}`);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to trigger data sync:', error.message);
    if (error.response) {
      console.error('Error details:', error.response.data);
    }
  }
}

// Step 5: Get external data that was synced
async function getExternalData(systemId) {
  try {
    const response = await instance.get(`/api/integrations/external-data/${systemId}`);
    console.log(`✅ Successfully retrieved external data for system ID ${systemId}`);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get external data:', error.message);
    if (error.response) {
      console.error('Error details:', error.response.data);
    }
  }
}

// Main flow
async function demonstrateIntegrationFlow() {
  console.log('Starting integration flow demonstration...');
  
  // Login first
  await login();
  
  // Get available integration systems
  const systems = await getIntegrationSystems();
  console.log(`Found ${systems.length} integration systems`);
  
  if (systems.length === 0) {
    console.error('No integration systems found. Please run the integration tables migration first.');
    process.exit(1);
  }
  
  // Pick one CRM and one LMS system for demonstration
  const crmSystem = systems.find(s => s.type === 'CRM');
  const lmsSystem = systems.find(s => s.type === 'LMS');
  
  if (!crmSystem) {
    console.error('No CRM system found.');
    process.exit(1);
  }
  
  if (!lmsSystem) {
    console.error('No LMS system found.');
    process.exit(1);
  }
  
  console.log('\n======= INTEGRATION SYSTEMS =======');
  console.log(`Selected CRM system: ${crmSystem.name} (ID: ${crmSystem.id})`);
  console.log(`Selected LMS system: ${lmsSystem.name} (ID: ${lmsSystem.id})`);
  
  // Create credentials for both systems
  console.log('\n======= CREATING CREDENTIALS =======');
  const crmCredential = await createIntegrationCredential(
    crmSystem.id, 
    'test-crm-api-key-123', 
    'test-crm-api-secret-456',
    crmSystem.requiresSubdomain ? 'test-account' : undefined
  );
  
  const lmsCredential = await createIntegrationCredential(
    lmsSystem.id, 
    'test-lms-api-key-789', 
    'test-lms-api-secret-012',
    lmsSystem.requiresSubdomain ? 'test-account' : undefined
  );
  
  console.log('\n======= CREDENTIALS CREATED =======');
  console.log(`CRM Credential ID: ${crmCredential.id}`);
  console.log(`LMS Credential ID: ${lmsCredential.id}`);
  
  // Trigger sync for both credentials
  console.log('\n======= TRIGGERING DATA SYNC =======');
  console.log('Note: In a real application, this would connect to the actual external API');
  console.log('For demonstration purposes, we are simulating the sync process');
  
  await triggerDataSync(crmCredential.id);
  await triggerDataSync(lmsCredential.id);
  
  // Get external data
  console.log('\n======= EXTERNAL DATA SYNCED =======');
  console.log('Note: In a real application, this would show data pulled from external systems');
  
  const crmData = await getExternalData(crmSystem.id);
  const lmsData = await getExternalData(lmsSystem.id);
  
  console.log('\n======= DATA FLOW DEMO COMPLETED =======');
  console.log('The integration flow has been demonstrated successfully.');
  console.log('In a production environment, the external data would be:');
  console.log('1. Fetched from actual API endpoints');
  console.log('2. Processed and transformed to match internal data models');
  console.log('3. Stored in the database with proper relationships');
  console.log('4. Made available through the application UI');
}

// Run the demonstration
demonstrateIntegrationFlow()
  .then(() => {
    console.log('\nDemo completed successfully!');
    process.exit(0);
  })
  .catch(error => {
    console.error('\nDemo failed with error:', error);
    process.exit(1);
  });