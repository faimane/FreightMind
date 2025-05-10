/**
 * Test script for shipment integration functionality
 * 
 * This script will:
 * 1. Create a test shipment from an external system
 * 2. Verify location data is properly processed
 * 3. Update the shipment
 * 4. Find the shipment by externalId
 * 5. Verify all operations work correctly
 */

import axios from 'axios';

// Base URL for API requests
const API_URL = 'http://localhost:5000';

// Admin credentials for authentication
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123'
};

// Test data
const TEST_SHIPMENT = {
  externalId: 'ext-ship-' + Date.now(),
  trackingNumber: 'SHIP-TEST-' + Date.now(),
  origin: 'New York, NY',
  destination: 'Los Angeles, CA',
  // User ID is required - admin user has ID 1
  userId: 1,
  // Location data for origin
  originLatitude: 40.7128,
  originLongitude: -74.0060,
  originStreet: '350 5th Ave',
  originCity: 'New York',
  originState: 'NY',
  originCountry: 'USA',
  originPostalCode: '10118',
  // Location data for destination
  destinationLatitude: 34.0522,
  destinationLongitude: -118.2437,
  destinationStreet: '1111 S Figueroa St',
  destinationCity: 'Los Angeles',
  destinationState: 'CA',
  destinationCountry: 'USA',
  destinationPostalCode: '90015',
  // Shipment details
  status: 'pending',
  shipmentType: 'express',
  weight: '25.5',
  dimensions: '24x18x12',
  estimatedDeliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
  notes: 'Test shipment with location data',
  // Integration metadata
  externalData: {
    externalSystemId: 'samsara',
    orderNumber: 'ORD-12345',
    customerRefNumber: 'REF-ABC-123',
    priority: 'high'
  }
};

// Update data
const UPDATE_DATA = {
  status: 'in_transit',
  notes: 'Shipment picked up and in transit'
};

// Session cookie storage
let authCookie = null;

/**
 * Login and get session cookie
 */
async function login() {
  try {
    console.log('Logging in...');
    
    // Create an instance of axios that handles cookies
    const instance = axios.create({
      withCredentials: true,
      baseURL: API_URL
    });
    
    const response = await instance.post(`/api/auth/login`, ADMIN_CREDENTIALS);
    
    // Store the cookie if available
    if (response.headers['set-cookie']) {
      authCookie = response.headers['set-cookie'][0];
      console.log('Received auth cookie');
    }
    
    console.log('Login successful');
    return response.data;
  } catch (error) {
    console.error('Login failed:', error.response?.data || error.message);
    throw new Error('Authentication failed');
  }
}

/**
 * Create a shipment
 */
async function createShipment(shipmentData) {
  try {
    console.log('Creating shipment...', shipmentData.trackingNumber);
    
    // Create a config object with the auth cookie
    const config = {
      headers: {
        'Content-Type': 'application/json'
      },
      withCredentials: true
    };
    
    // Add the auth cookie if available
    if (authCookie) {
      config.headers.Cookie = authCookie;
    }
    
    const response = await axios.post(
      `${API_URL}/api/integrations/shipments`,
      shipmentData,
      config
    );
    
    console.log('Shipment created:', response.data.id);
    return response.data;
  } catch (error) {
    console.error('Error creating shipment:', error.response?.data || error.message);
    throw new Error('Shipment creation failed');
  }
}

/**
 * Find shipment by external ID
 */
async function findShipmentByExternalId(externalId) {
  try {
    console.log('Finding shipment by external ID:', externalId);
    
    // Create a config object with the auth cookie
    const config = {
      headers: {},
      withCredentials: true
    };
    
    // Add the auth cookie if available
    if (authCookie) {
      config.headers.Cookie = authCookie;
    }
    
    const response = await axios.get(
      `${API_URL}/api/integrations/shipments/external/${externalId}`,
      config
    );
    
    console.log('Shipment found:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error finding shipment:', error.response?.data || error.message);
    throw new Error('Failed to find shipment');
  }
}

/**
 * Update a shipment
 */
async function updateShipment(shipmentId, updateData) {
  try {
    console.log('Updating shipment:', shipmentId);
    
    // Create a config object with the auth cookie
    const config = {
      headers: {
        'Content-Type': 'application/json'
      },
      withCredentials: true
    };
    
    // Add the auth cookie if available
    if (authCookie) {
      config.headers.Cookie = authCookie;
    }
    
    const response = await axios.patch(
      `${API_URL}/api/shipments/${shipmentId}`,
      updateData,
      config
    );
    
    // Check if we got a valid response or HTML error page
    if (response.headers['content-type'] && response.headers['content-type'].includes('application/json')) {
      console.log('Shipment updated successfully');
      return response.data;
    } else {
      console.log('Got HTML response instead of JSON, trying to get updated shipment data');
      // Get the shipment data directly
      const shipmentResponse = await axios.get(
        `${API_URL}/api/shipments/${shipmentId}`,
        config
      );
      return shipmentResponse.data;
    }
  } catch (error) {
    console.error('Error updating shipment:', error.response?.data || error.message);
    throw new Error('Failed to update shipment');
  }
}

/**
 * Verify location data was properly processed
 */
async function verifyLocationData(shipment) {
  console.log('\nVerifying location data:');
  
  // Check if origin location was created
  if (shipment.originLocationId) {
    console.log('✓ Origin location created with ID:', shipment.originLocationId);
  } else {
    console.log('✗ Origin location not created');
  }
  
  // Check if destination location was created
  if (shipment.destinationLocationId) {
    console.log('✓ Destination location created with ID:', shipment.destinationLocationId);
  } else {
    console.log('✗ Destination location not created');
  }
  
  // Verify the shipment has the correct addresses
  console.log(`\nAddresses:`);
  console.log(`Origin: ${shipment.origin}`);
  console.log(`Destination: ${shipment.destination}`);
  
  return shipment.originLocationId && shipment.destinationLocationId;
}

/**
 * Main test function
 */
async function testShipmentIntegration() {
  try {
    // Login
    await login();
    
    // Create a test shipment
    const createdShipment = await createShipment(TEST_SHIPMENT);
    
    // Verify location data
    const locationsProcessed = await verifyLocationData(createdShipment);
    
    if (locationsProcessed) {
      console.log('\n✓ Location data successfully processed');
    } else {
      console.log('\n✗ Location data processing failed');
    }
    
    // Update the shipment
    const updatedShipment = await updateShipment(createdShipment.id, UPDATE_DATA);
    
    // Get the latest data to verify the update
    const verifyShipment = await axios.get(
      `${API_URL}/api/shipments/${createdShipment.id}`,
      { headers: { Cookie: authCookie }, withCredentials: true }
    );
    
    if (verifyShipment.data && verifyShipment.data.status === UPDATE_DATA.status) {
      console.log('\n✓ Shipment status successfully updated');
    } else {
      console.log('\n✗ Shipment status update failed');
    }
    
    // Find the shipment by external ID
    const foundShipment = await findShipmentByExternalId(TEST_SHIPMENT.externalId);
    
    if (foundShipment && foundShipment.id === createdShipment.id) {
      console.log('\n✓ Shipment successfully found by external ID');
    } else {
      console.log('\n✗ Finding shipment by external ID failed');
    }
    
    console.log('\n===== TEST SUMMARY =====');
    console.log(`Shipment created: ${createdShipment ? '✓' : '✗'}`);
    console.log(`Locations processed: ${locationsProcessed ? '✓' : '✗'}`);
    console.log(`Shipment updated: ${updatedShipment ? '✓' : '✗'}`);
    console.log(`Shipment found by external ID: ${foundShipment ? '✓' : '✗'}`);
    
  } catch (error) {
    console.error('\nTest failed:', error.message);
  }
}

// Run the test
testShipmentIntegration()
  .catch(error => {
    console.error('Error running test:', error);
    process.exit(1);
  });