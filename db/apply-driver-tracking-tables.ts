/**
 * Script to apply driver location tracking tables to the database
 */

import { pool } from './index';

/**
 * Apply all driver location tracking tables
 */
async function applyDriverTrackingTables() {
  try {
    console.log('Applying driver location tracking tables...');
    
    // Check if driver_locations table already exists
    const checkLocationsTableQuery = `
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'driver_locations'
      );
    `;
    
    const locationsResult = await pool.query(checkLocationsTableQuery);
    const locationsTableExists = locationsResult.rows[0].exists;
    
    if (!locationsTableExists) {
      console.log('Creating driver_locations table...');
      
      const createLocationsTableQuery = `
        CREATE TABLE driver_locations (
          id SERIAL PRIMARY KEY,
          driver_id INTEGER NOT NULL REFERENCES users(id),
          latitude DOUBLE PRECISION,
          longitude DOUBLE PRECISION,
          accuracy INTEGER,
          raw_data JSONB,
          source VARCHAR(20) NOT NULL DEFAULT 'api',
          confidence VARCHAR(20) NOT NULL DEFAULT 'low',
          timestamp TIMESTAMP NOT NULL DEFAULT NOW()
        );
        
        CREATE INDEX idx_driver_locations_driver_id ON driver_locations(driver_id);
        CREATE INDEX idx_driver_locations_timestamp ON driver_locations(timestamp);
      `;
      
      await pool.query(createLocationsTableQuery);
      console.log('Created driver_locations table');
    } else {
      console.log('driver_locations table already exists');
    }
    
    // Check if driver_devices table already exists
    const checkDevicesTableQuery = `
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'driver_devices'
      );
    `;
    
    const devicesResult = await pool.query(checkDevicesTableQuery);
    const devicesTableExists = devicesResult.rows[0].exists;
    
    if (!devicesTableExists) {
      console.log('Creating driver_devices table...');
      
      const createDevicesTableQuery = `
        CREATE TABLE driver_devices (
          id SERIAL PRIMARY KEY,
          driver_id INTEGER NOT NULL REFERENCES users(id),
          device_id VARCHAR(255) NOT NULL,
          device_name VARCHAR(255) NOT NULL,
          device_type VARCHAR(50) NOT NULL,
          browser_name VARCHAR(100),
          os_name VARCHAR(100) NOT NULL,
          is_location_tracking_enabled BOOLEAN NOT NULL DEFAULT FALSE,
          last_active_at TIMESTAMP NOT NULL DEFAULT NOW(),
          created_at TIMESTAMP NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
        
        CREATE INDEX idx_driver_devices_driver_id ON driver_devices(driver_id);
        CREATE UNIQUE INDEX idx_driver_devices_driver_device ON driver_devices(driver_id, device_id);
      `;
      
      await pool.query(createDevicesTableQuery);
      console.log('Created driver_devices table');
    } else {
      console.log('driver_devices table already exists');
    }
    
    // Check if driver_location_events table already exists
    const checkEventsTableQuery = `
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'driver_location_events'
      );
    `;
    
    const eventsResult = await pool.query(checkEventsTableQuery);
    const eventsTableExists = eventsResult.rows[0].exists;
    
    if (!eventsTableExists) {
      console.log('Creating driver_location_events table...');
      
      const createEventsTableQuery = `
        CREATE TABLE driver_location_events (
          id SERIAL PRIMARY KEY,
          driver_id INTEGER NOT NULL REFERENCES users(id),
          shipment_id INTEGER REFERENCES shipments(id),
          event_type VARCHAR(50) NOT NULL,
          event_data JSONB,
          processed BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
        
        CREATE INDEX idx_driver_location_events_driver_id ON driver_location_events(driver_id);
        CREATE INDEX idx_driver_location_events_shipment_id ON driver_location_events(shipment_id);
        CREATE INDEX idx_driver_location_events_type ON driver_location_events(event_type);
      `;
      
      await pool.query(createEventsTableQuery);
      console.log('Created driver_location_events table');
    } else {
      console.log('driver_location_events table already exists');
    }
    
    console.log('Driver location tracking tables applied successfully');
    return true;
  } catch (error) {
    console.error('Error applying driver location tracking tables:', error);
    return false;
  }
}

// Run the migration
applyDriverTrackingTables()
  .then(success => {
    if (success) {
      console.log('All driver tracking tables created successfully');
      process.exit(0);
    } else {
      console.error('Failed to create driver tracking tables');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('Unexpected error while creating driver tracking tables:', error);
    process.exit(1);
  });