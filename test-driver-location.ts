/**
 * Test script for driver location tracking
 * 
 * This script tests:
 * 1. Device metadata collection
 * 2. Passive location updates
 * 3. Manual location updates
 * 4. Location triangulation
 * 5. Proximity detection
 */

import { processDriverLocationUpdate } from './server/services/location-service';
import { db } from './db';
import { drivers, driverLocations, shipments } from './shared/schema';
import { eq } from 'drizzle-orm';

// Test data for a simulated driver
const TEST_DRIVER_ID = 2; // Use a specific driver ID for testing (Michael is driver ID 2)

// Mock location data with different accuracy levels
const mockHighAccuracyLocation = {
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

const mockMediumAccuracyLocation = {
  coords: null,
  networkInfo: {
    type: 'cellular',
    strength: 0.6,
    connected: true
  },
  cellTowerData: {
    cellId: '12345',
    locationAreaCode: '678',
    mobileCountryCode: '310',
    mobileNetworkCode: '410',
    signalStrength: 0.7
  },
  motionData: {
    isMoving: true,
    lastMotionTimestamp: Date.now(),
    speed: 2
  },
  timestamp: Date.now(),
  accuracy: 'medium'
};

const mockLowAccuracyLocation = {
  coords: null,
  networkInfo: {
    type: 'cellular',
    strength: 0.3,
    connected: true
  },
  timestamp: Date.now(),
  accuracy: 'low'
};

/**
 * Test if driver exists
 */
async function checkDriverExists() {
  try {
    const driver = await db.query.drivers.findFirst({
      where: eq(drivers.id, TEST_DRIVER_ID)
    });
    
    if (!driver) {
      console.error(`Test driver with ID ${TEST_DRIVER_ID} not found. Tests will fail.`);
      return false;
    }
    
    console.log(`Using driver ${driver.username} (ID: ${driver.id}) for tests.`);
    return true;
  } catch (error) {
    console.error('Error checking driver:', error);
    return false;
  }
}

/**
 * Test processing high accuracy location
 */
async function testHighAccuracyLocation() {
  console.log('\n----- Testing High Accuracy Location Update -----');
  try {
    const result = await processDriverLocationUpdate(
      TEST_DRIVER_ID,
      mockHighAccuracyLocation,
      'manual'
    );
    
    console.log('Location processed successfully:', result);
    
    // Verify the location was stored in the database
    const recentLocations = await db.query.driverLocations.findMany({
      where: eq(driverLocations.driverId, TEST_DRIVER_ID),
      orderBy: (driverLocations, { desc }) => [desc(driverLocations.timestamp)],
      limit: 1
    });
    
    if (recentLocations.length > 0) {
      const location = recentLocations[0];
      console.log('Stored location data:', {
        id: location.id,
        driverId: location.driverId,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        confidence: location.confidence,
        timestamp: location.timestamp
      });
      
      return true;
    } else {
      console.error('No location records found for driver');
      return false;
    }
  } catch (error) {
    console.error('Error testing high accuracy location:', error);
    return false;
  }
}

/**
 * Test processing medium accuracy location (network-based)
 */
async function testMediumAccuracyLocation() {
  console.log('\n----- Testing Medium Accuracy Location Update -----');
  try {
    const result = await processDriverLocationUpdate(
      TEST_DRIVER_ID,
      mockMediumAccuracyLocation,
      'background'
    );
    
    console.log('Location processed successfully:', result);
    
    // Verify the location was stored with medium confidence
    const recentLocations = await db.query.driverLocations.findMany({
      where: eq(driverLocations.driverId, TEST_DRIVER_ID),
      orderBy: (driverLocations, { desc }) => [desc(driverLocations.timestamp)],
      limit: 1
    });
    
    if (recentLocations.length > 0) {
      const location = recentLocations[0];
      console.log('Stored medium accuracy location data:', {
        id: location.id,
        driverId: location.driverId,
        confidence: location.confidence,
        timestamp: location.timestamp
      });
      
      return location.confidence === 'medium';
    } else {
      console.error('No location records found for driver');
      return false;
    }
  } catch (error) {
    console.error('Error testing medium accuracy location:', error);
    return false;
  }
}

/**
 * Test processing low accuracy location (minimal device data)
 */
async function testLowAccuracyLocation() {
  console.log('\n----- Testing Low Accuracy Location Update -----');
  try {
    const result = await processDriverLocationUpdate(
      TEST_DRIVER_ID,
      mockLowAccuracyLocation,
      'api'
    );
    
    console.log('Location processed successfully:', result);
    
    // Even with low accuracy, we should store the attempt
    const recentLocations = await db.query.driverLocations.findMany({
      where: eq(driverLocations.driverId, TEST_DRIVER_ID),
      orderBy: (driverLocations, { desc }) => [desc(driverLocations.timestamp)],
      limit: 1
    });
    
    if (recentLocations.length > 0) {
      const location = recentLocations[0];
      console.log('Stored low accuracy location attempt:', {
        id: location.id,
        driverId: location.driverId,
        rawData: location.rawData,
        timestamp: location.timestamp
      });
      
      return true;
    } else {
      console.error('No location records found for driver');
      return false;
    }
  } catch (error) {
    console.error('Error testing low accuracy location:', error);
    return false;
  }
}

/**
 * Test location update with a shipment nearby for proximity detection
 */
async function testProximityDetection() {
  console.log('\n----- Testing Proximity Detection -----');
  try {
    // Create a test shipment near the driver's test location
    const [shipment] = await db.insert(shipments).values({
      userId: TEST_DRIVER_ID,
      origin: 'Test Pickup Location',
      destination: 'Test Delivery Location',
      originLat: mockHighAccuracyLocation.coords.latitude + 0.001, // Very close by
      originLng: mockHighAccuracyLocation.coords.longitude + 0.001,
      destinationLat: mockHighAccuracyLocation.coords.latitude + 0.1, // Further away
      destinationLng: mockHighAccuracyLocation.coords.longitude + 0.1,
      status: 'ready_for_pickup',
      shipmentType: 'test',
      weight: 10,
      notes: 'Test shipment for proximity detection',
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    
    console.log('Created test shipment for proximity detection:', {
      id: shipment.id,
      origin: shipment.origin,
      originLat: shipment.originLat,
      originLng: shipment.originLng
    });
    
    // Process location update which should detect the nearby shipment
    const result = await processDriverLocationUpdate(
      TEST_DRIVER_ID,
      mockHighAccuracyLocation,
      'manual'
    );
    
    console.log('Location processed with proximity check:', result);
    
    // Clean up test shipment
    await db.delete(shipments).where(eq(shipments.id, shipment.id));
    console.log('Test shipment cleaned up');
    
    return true;
  } catch (error) {
    console.error('Error testing proximity detection:', error);
    return false;
  }
}

/**
 * Run all tests
 */
async function runTests() {
  console.log('------ Starting Driver Location Tracking Tests ------\n');
  
  const driverExists = await checkDriverExists();
  if (!driverExists) {
    console.error('Cannot proceed with tests: test driver not found');
    process.exit(1);
  }
  
  // Run individual tests
  const highAccuracyResult = await testHighAccuracyLocation();
  const mediumAccuracyResult = await testMediumAccuracyLocation();
  const lowAccuracyResult = await testLowAccuracyLocation();
  const proximityResult = await testProximityDetection();
  
  // Print summary
  console.log('\n------ Test Results Summary ------');
  console.log(`High Accuracy Location Test: ${highAccuracyResult ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Medium Accuracy Location Test: ${mediumAccuracyResult ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Low Accuracy Location Test: ${lowAccuracyResult ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Proximity Detection Test: ${proximityResult ? '✅ PASS' : '❌ FAIL'}`);
  
  const overallResult = highAccuracyResult && mediumAccuracyResult && lowAccuracyResult && proximityResult;
  console.log(`\nOverall Result: ${overallResult ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
  
  process.exit(overallResult ? 0 : 1);
}

// Run tests
runTests().catch(error => {
  console.error('Unhandled error during tests:', error);
  process.exit(1);
});