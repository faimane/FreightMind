/**
 * Test script for driver location tracking
 * 
 * This script will:
 * 1. Create a test driver location config
 * 2. Generate a driver config for a driver-vehicle pair
 * 3. Simulate location updates for testing
 */

import pg from 'pg';
import crypto from 'crypto';

const { Pool } = pg;

// Create a database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function main() {
  const client = await pool.connect();
  
  try {
    console.log('Starting driver location tracking test...');
    
    // Get a driver user
    const driverResult = await client.query(`
      SELECT * FROM users WHERE role = 'driver' LIMIT 1
    `);
    
    if (driverResult.rows.length === 0) {
      console.log('No driver found. Creating a test driver...');
      // Create a test driver user
      const createDriver = await client.query(`
        INSERT INTO users (username, email, password, role, created_at)
        VALUES ('test_driver', 'test_driver@example.com', 'password123', 'driver', NOW())
        RETURNING *
      `);
      
      if (createDriver.rows.length === 0) {
        console.log('Failed to create a test driver');
        return;
      }
      
      console.log(`Created test driver: ${createDriver.rows[0].username} (ID: ${createDriver.rows[0].id})`);
      var driver = createDriver.rows[0];
    } else {
      var driver = driverResult.rows[0];
      console.log(`Found driver: ${driver.username} (ID: ${driver.id})`);
    }
    
    // Get a vehicle
    const vehicleResult = await client.query(`
      SELECT * FROM carrier_vehicles LIMIT 1
    `);
    
    if (vehicleResult.rows.length === 0) {
      console.log('No vehicles found. Creating a test vehicle...');
      // Create a test vehicle
      const createVehicle = await client.query(`
        INSERT INTO carrier_vehicles (name, type, model, status, created_at)
        VALUES ('Test Vehicle', 'Truck', 'Test Model', 'active', NOW())
        RETURNING *
      `);
      
      if (createVehicle.rows.length === 0) {
        console.log('Failed to create a test vehicle');
        return;
      }
      
      console.log(`Created test vehicle: ${createVehicle.rows[0].type} ${createVehicle.rows[0].model || ''} (ID: ${createVehicle.rows[0].id})`);
      var vehicle = createVehicle.rows[0];
    } else {
      var vehicle = vehicleResult.rows[0];
      console.log(`Found vehicle: ${vehicle.type} ${vehicle.model || ''} (ID: ${vehicle.id})`);
    }
    
    // Check if driver already has a location config
    const configResult = await client.query(`
      SELECT * FROM driver_location_configs 
      WHERE user_id = $1
    `, [driver.id]);
    
    let driverConfig;
    
    if (configResult.rows.length === 0) {
      // Create a driver location config
      console.log('Creating a driver location config...');
      const createConfig = await client.query(`
        INSERT INTO driver_location_configs 
        (user_id, vehicle_id, update_interval, is_active, config_data)
        VALUES ($1, $2, 60, true, $3)
        RETURNING *
      `, [
        driver.id,
        vehicle.id,
        JSON.stringify({
          trackingEnabled: true,
          updateFrequency: 60,
          accuracyThreshold: 10,
          batteryOptimization: 'balanced'
        })
      ]);
      
      driverConfig = createConfig.rows[0];
      console.log('Driver location config created:', driverConfig);
    } else {
      driverConfig = configResult.rows[0];
      console.log('Found existing driver config:', driverConfig);
      
      // Update the vehicle ID if it's different
      if (driverConfig.vehicle_id !== vehicle.id) {
        console.log(`Updating vehicle ID from ${driverConfig.vehicle_id} to ${vehicle.id}`);
        await client.query(`
          UPDATE driver_location_configs
          SET vehicle_id = $1, updated_at = NOW()
          WHERE id = $2
        `, [vehicle.id, driverConfig.id]);
      }
    }
    
    // Generate a driver config string (normally this would be done by the API)
    const configString = JSON.stringify({
      userId: driver.id,
      vehicleId: vehicle.id,
      interval: driverConfig.update_interval,
      token: crypto.randomBytes(16).toString('hex'),
      version: driverConfig.config_version
    });
    
    console.log('Generated config:', configString);
    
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
      
      const timestamp = new Date();
      
      // Insert driver location update
      await client.query(`
        INSERT INTO driver_location_updates
        (user_id, vehicle_id, latitude, longitude, accuracy, heading, speed, altitude, timestamp)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING id
      `, [
        driver.id,
        vehicle.id,
        loc.lat,
        loc.lng,
        10, // accuracy
        45, // heading
        60, // speed
        100, // altitude
        timestamp
      ]);
      
      // Get any active shipments assigned to this vehicle
      const shipmentResult = await client.query(`
        SELECT shipment_id 
        FROM shipment_vehicle_assignments 
        WHERE vehicle_id = $1 AND status = 'active'
      `, [vehicle.id]);
      
      // Update shipment locations for all assigned shipments
      for (const assignment of shipmentResult.rows) {
        await client.query(`
          INSERT INTO shipment_location_updates
          (shipment_id, latitude, longitude, timestamp, user_id, vehicle_id, location_source)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
        `, [
          assignment.shipment_id,
          loc.lat,
          loc.lng,
          timestamp,
          driver.id,
          vehicle.id,
          'device_gps'
        ]);
      }
      
      // Short delay between updates
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    // Verify records were created
    const driverUpdatesResult = await client.query(`
      SELECT * FROM driver_location_updates
      WHERE user_id = $1
      ORDER BY timestamp DESC
      LIMIT 5
    `, [driver.id]);
    
    console.log(`Found ${driverUpdatesResult.rowCount} driver location updates`);
    if (driverUpdatesResult.rowCount > 0) {
      console.log('Most recent driver location update:', driverUpdatesResult.rows[0]);
    }
    
    // Also check if shipment updates were created
    const shipmentUpdatesResult = await client.query(`
      SELECT * FROM shipment_location_updates
      WHERE vehicle_id = $1
      ORDER BY timestamp DESC
      LIMIT 5
    `, [vehicle.id]);
    
    console.log(`Found ${shipmentUpdatesResult.rowCount} shipment location updates`);
    if (shipmentUpdatesResult.rowCount > 0) {
      console.log('Most recent shipment update:', shipmentUpdatesResult.rows[0]);
    }
    
    console.log('Driver location tracking test completed successfully');
    
  } catch (error) {
    console.error('Error during driver location test:', error);
  } finally {
    client.release();
    pool.end();
  }
}

// Run the test
main()
  .then(() => {
    console.log('Test script execution completed');
    process.exit(0);
  })
  .catch(error => {
    console.error('Test failed with error:', error);
    process.exit(1);
  });