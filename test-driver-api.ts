/**
 * Test script for driver API endpoints
 * 
 * This script tests:
 * 1. API-based location updates
 * 2. QR code scanning for delivery confirmation
 * 3. Manual status updates
 */

import axios from 'axios';
import { db } from './db';
import { shipments } from './shared/schema';
import { eq } from 'drizzle-orm';

// Test data
const BASE_URL = 'http://localhost:3000';
let authCookie = '';
const TEST_DRIVER_ID = 2; // Use Michael as the driver (ID 2)
const TEST_DRIVER_USERNAME = 'michael';
const TEST_DRIVER_PASSWORD = 'password123';
let TEST_SHIPMENT_ID: number;

/**
 * Login to get session cookie
 */
async function login() {
  try {
    console.log(`Logging in as driver ${TEST_DRIVER_USERNAME}...`);
    const response = await axios.post(`${BASE_URL}/api/login`, {
      username: TEST_DRIVER_USERNAME,
      password: TEST_DRIVER_PASSWORD
    }, {
      withCredentials: true
    });
    
    // Store cookie for subsequent requests
    const cookies = response.headers['set-cookie'];
    if (cookies && cookies.length > 0) {
      authCookie = cookies[0];
    }
    
    console.log('Login successful');
    return true;
  } catch (error) {
    console.error('Login failed:', error);
    return false;
  }
}

/**
 * Create a test shipment for the driver
 */
async function createTestShipment() {
  try {
    console.log('Creating test shipment...');
    const [shipment] = await db.insert(shipments).values({
      userId: TEST_DRIVER_ID,
      driverId: TEST_DRIVER_ID,
      origin: 'Test Origin',
      destination: 'Test Destination',
      originLat: 37.7749,
      originLng: -122.4194,
      destinationLat: 37.7790,
      destinationLng: -122.4200,
      shipmentType: 'test',
      status: 'in_transit',
      weight: 10,
      dimensions: '10x10x10',
      notes: 'Test shipment for API tests',
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    
    TEST_SHIPMENT_ID = shipment.id;
    console.log(`Test shipment created with ID ${TEST_SHIPMENT_ID}`);
    return true;
  } catch (error) {
    console.error('Failed to create test shipment:', error);
    return false;
  }
}

/**
 * Test sending a location update via API
 */
async function testLocationUpdate() {
  try {
    console.log('\n----- Testing Location Update API -----');
    // Sample location data
    const locationData = {
      coords: {
        latitude: 37.7749,
        longitude: -122.4194,
        accuracy: 10
      },
      networkInfo: {
        type: 'wifi',
        strength: 0.8,
        connected: true
      },
      motionData: {
        isMoving: true,
        lastMotionTimestamp: Date.now(),
        speed: 5
      },
      timestamp: Date.now(),
      accuracy: 'high'
    };
    
    const response = await axios.post(`${BASE_URL}/api/drivers/location`, {
      locationData,
      type: 'manual'
    }, {
      headers: {
        Cookie: authCookie
      },
      withCredentials: true
    });
    
    console.log('Location update response:', response.data);
    return response.data.success === true;
  } catch (error) {
    console.error('Location update API test failed:', error);
    return false;
  }
}

/**
 * Test delivery confirmation via QR code scan
 */
async function testDeliveryConfirmation() {
  try {
    console.log('\n----- Testing Delivery Confirmation API -----');
    // Sample QR scan data
    const scanData = `shipment-${TEST_SHIPMENT_ID}`;
    const locationData = {
      coords: {
        latitude: 37.7790, // Should be close to destination
        longitude: -122.4200,
        accuracy: 15
      },
      timestamp: Date.now(),
      accuracy: 'high'
    };
    
    const response = await axios.post(`${BASE_URL}/api/shipments/${TEST_SHIPMENT_ID}/scan`, {
      scanData,
      location: locationData,
      notes: 'Delivered to customer',
      signature: null // Would normally contain signature data
    }, {
      headers: {
        Cookie: authCookie
      },
      withCredentials: true
    });
    
    console.log('Delivery confirmation response:', response.data);
    
    // Verify the shipment status was updated
    const updatedShipment = await db.query.shipments.findFirst({
      where: eq(shipments.id, TEST_SHIPMENT_ID)
    });
    
    console.log('Updated shipment status:', updatedShipment?.status);
    
    return response.data.success === true && updatedShipment?.status === 'delivered';
  } catch (error) {
    console.error('Delivery confirmation API test failed:', error);
    return false;
  }
}

/**
 * Clean up test data
 */
async function cleanup() {
  try {
    console.log('\n----- Cleaning Up Test Data -----');
    // Delete test shipment
    if (TEST_SHIPMENT_ID) {
      await db.delete(shipments).where(eq(shipments.id, TEST_SHIPMENT_ID));
      console.log(`Test shipment ${TEST_SHIPMENT_ID} deleted`);
    }
    return true;
  } catch (error) {
    console.error('Cleanup failed:', error);
    return false;
  }
}

/**
 * Run all API tests
 */
async function runTests() {
  console.log('------ Starting Driver API Tests ------\n');
  
  // Login first
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.error('Cannot proceed with tests: login failed');
    process.exit(1);
  }
  
  // Setup test data
  const setupSuccess = await createTestShipment();
  if (!setupSuccess) {
    console.error('Cannot proceed with tests: failed to create test data');
    process.exit(1);
  }
  
  try {
    // Run API tests
    const locationUpdateResult = await testLocationUpdate();
    const deliveryConfirmationResult = await testDeliveryConfirmation();
    
    // Print results
    console.log('\n------ Test Results Summary ------');
    console.log(`Location Update API Test: ${locationUpdateResult ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Delivery Confirmation API Test: ${deliveryConfirmationResult ? '✅ PASS' : '❌ FAIL'}`);
    
    const overallResult = locationUpdateResult && deliveryConfirmationResult;
    console.log(`\nOverall Result: ${overallResult ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
    
    return overallResult;
  } finally {
    // Clean up regardless of test results
    await cleanup();
  }
}

// Run the tests
runTests()
  .then(result => {
    process.exit(result ? 0 : 1);
  })
  .catch(error => {
    console.error('Unhandled error during tests:', error);
    process.exit(1);
  });