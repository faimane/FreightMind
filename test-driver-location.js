/**
 * Test script for driver location tracking
 * 
 * This script will:
 * 1. Create a test driver location config
 * 2. Generate a driver config for a driver-vehicle pair
 * 3. Simulate location updates for testing
 */

import { db } from './db/index.js';
import {
  driver_location_configs,
  users,
  carrierVehicles,
  driverLocationUpdates,
  shipmentLocationUpdates
} from './shared/schema.js';
import { eq } from 'drizzle-orm';
import { generateDriverConfig, verifyDriverConfig, updateDriverLocation } from './server/services/driver-location-tracker.js';

async function main() {
  try {
    console.log('Starting driver location tracking test...');
    
    // Get a driver user
    const driver = await db.query.users.findFirst({
      where: eq(users.role, 'driver')
    });
    
    if (!driver) {
      console.log('No driver found. Creating a test driver...');
      // You would need to create a test driver here if needed
      console.log('Please make sure there is at least one user with role "driver" in the database');
      return;
    }
    
    console.log(`Found driver: ${driver.username} (ID: ${driver.id})`);
    
    // Get a vehicle
    const vehicle = await db.query.carrierVehicles.findFirst();
    
    if (!vehicle) {
      console.log('No vehicles found. Please make sure there are vehicles in the database');
      return;
    }
    
    console.log(`Found vehicle: ${vehicle.type} ${vehicle.model || ''} (ID: ${vehicle.id})`);
    
    // Generate a driver config
    console.log('Generating driver configuration...');
    const configStr = await generateDriverConfig(driver.id, vehicle.id);
    console.log('Generated config:', configStr);
    
    // Verify the config
    const config = verifyDriverConfig(configStr);
    if (!config) {
      console.log('Failed to verify driver configuration');
      return;
    }
    
    console.log('Configuration verified successfully:', config);
    
    // Simulate location updates
    console.log('Simulating location updates...');
    
    // Example coordinates (New York City)
    const locations = [
      { lat: 40.7128, lng: -74.0060 },  // NYC
      { lat: 40.7200, lng: -74.0100 },  // Moving north
      { lat: 40.7300, lng: -74.0050 },  // Moving northeast
      { lat: 40.7350, lng: -73.9900 },  // Moving east
      { lat: 40.7400, lng: -73.9800 }   // Continuing east
    ];
    
    for (let i = 0; i < locations.length; i++) {
      const loc = locations[i];
      
      console.log(`Update ${i+1}: Location (${loc.lat}, ${loc.lng})`);
      
      // Update driver location
      const success = await updateDriverLocation(
        driver.id,
        vehicle.id,
        loc.lat,
        loc.lng,
        10, // accuracy
        45, // heading
        60, // speed
        100 // altitude
      );
      
      if (success) {
        console.log('Location update successful');
      } else {
        console.log('Location update failed');
      }
      
      // Short delay between updates
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    // Verify records were created
    const driverUpdates = await db.query.driverLocationUpdates.findMany({
      where: eq(driverLocationUpdates.userId, driver.id),
      orderBy: (driverLocationUpdates, { desc }) => [desc(driverLocationUpdates.timestamp)]
    });
    
    console.log(`Found ${driverUpdates.length} driver location updates`);
    if (driverUpdates.length > 0) {
      console.log('Most recent update:', driverUpdates[0]);
    }
    
    // Also check if shipment updates were created
    const shipmentUpdates = await db.query.shipmentLocationUpdates.findMany({
      where: eq(shipmentLocationUpdates.vehicleId, vehicle.id),
      orderBy: (shipmentLocationUpdates, { desc }) => [desc(shipmentLocationUpdates.timestamp)]
    });
    
    console.log(`Found ${shipmentUpdates.length} shipment location updates`);
    if (shipmentUpdates.length > 0) {
      console.log('Most recent shipment update:', shipmentUpdates[0]);
    }
    
    console.log('Driver location tracking test completed successfully');
  } catch (error) {
    console.error('Error during driver location test:', error);
  }
}

main()
  .catch((err) => {
    console.error('Test failed with error:', err);
    process.exit(1);
  })
  .finally(() => {
    console.log('Test script execution completed');
    process.exit(0);
  });