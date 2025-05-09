/**
 * Apply driver location schema changes programmatically
 * 
 * This script will:
 * 1. Add vehicleId and metadata to shipmentLocationUpdates if they don't exist
 * 2. Create driverLocationUpdates table if it doesn't exist
 */

import pg from 'pg';
const { Pool } = pg;

// Create a new connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function applySchemaChanges() {
  const client = await pool.connect();
  
  try {
    // Start transaction
    await client.query('BEGIN');
    
    console.log('Starting schema update...');
    
    // Check if shipmentLocationUpdates table exists
    const checkShipmentLocationsTable = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'shipment_location_updates'
      );
    `);
    
    if (checkShipmentLocationsTable.rows[0].exists) {
      console.log('shipment_location_updates table exists, checking for column updates...');
      
      // Check if vehicleId column exists
      const checkVehicleIdColumn = await client.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.columns 
          WHERE table_name = 'shipment_location_updates' AND column_name = 'vehicle_id'
        );
      `);
      
      if (!checkVehicleIdColumn.rows[0].exists) {
        console.log('Adding vehicle_id column to shipment_location_updates...');
        await client.query(`
          ALTER TABLE shipment_location_updates 
          ADD COLUMN vehicle_id INTEGER REFERENCES carrier_vehicles(id);
        `);
        
        console.log('Adding index on vehicle_id...');
        await client.query(`
          CREATE INDEX idx_shipment_location_updates_vehicle_id ON shipment_location_updates(vehicle_id);
        `);
      } else {
        console.log('vehicle_id column already exists in shipment_location_updates');
      }
      
      // Check if location_source column exists
      const checkLocationSourceColumn = await client.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.columns 
          WHERE table_name = 'shipment_location_updates' AND column_name = 'location_source'
        );
      `);
      
      if (!checkLocationSourceColumn.rows[0].exists) {
        console.log('Adding location_source column to shipment_location_updates...');
        await client.query(`
          ALTER TABLE shipment_location_updates 
          ADD COLUMN location_source TEXT DEFAULT 'device_gps';
        `);
      } else {
        console.log('location_source column already exists in shipment_location_updates');
      }
      
      // Check if metadata column exists
      const checkMetadataColumn = await client.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.columns 
          WHERE table_name = 'shipment_location_updates' AND column_name = 'metadata'
        );
      `);
      
      if (!checkMetadataColumn.rows[0].exists) {
        console.log('Adding metadata column to shipment_location_updates...');
        await client.query(`
          ALTER TABLE shipment_location_updates 
          ADD COLUMN metadata JSONB;
        `);
      } else {
        console.log('metadata column already exists in shipment_location_updates');
      }
    } else {
      console.log('shipment_location_updates table does not exist');
    }
    
    // Check if driverLocationUpdates table exists
    const checkDriverLocationsTable = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'driver_location_updates'
      );
    `);
    
    if (!checkDriverLocationsTable.rows[0].exists) {
      console.log('Creating driver_location_updates table...');
      
      await client.query(`
        CREATE TABLE driver_location_updates (
          id SERIAL PRIMARY KEY,
          user_id INTEGER REFERENCES users(id),
          vehicle_id INTEGER REFERENCES carrier_vehicles(id),
          latitude REAL NOT NULL,
          longitude REAL NOT NULL,
          accuracy REAL,
          altitude REAL,
          heading REAL,
          speed REAL,
          location_source TEXT DEFAULT 'device_gps',
          device_id TEXT,
          notes TEXT,
          timestamp TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);
      
      console.log('Creating indexes for driver_location_updates...');
      await client.query(`
        CREATE INDEX idx_driver_location_updates_vehicle_id ON driver_location_updates(vehicle_id);
      `);
      await client.query(`
        CREATE INDEX idx_driver_location_updates_user_id ON driver_location_updates(user_id);
      `);
      await client.query(`
        CREATE INDEX idx_driver_location_updates_timestamp ON driver_location_updates(timestamp);
      `);
    } else {
      console.log('driver_location_updates table already exists');
    }
    
    // Check if driver_location_configs table exists
    const checkDriverConfigsTable = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'driver_location_configs'
      );
    `);
    
    if (!checkDriverConfigsTable.rows[0].exists) {
      console.log('Creating driver_location_configs table...');
      
      await client.query(`
        CREATE TABLE driver_location_configs (
          id SERIAL PRIMARY KEY,
          user_id INTEGER REFERENCES users(id) NOT NULL UNIQUE,
          vehicle_id INTEGER REFERENCES carrier_vehicles(id),
          update_interval INTEGER NOT NULL DEFAULT 120,
          is_active BOOLEAN NOT NULL DEFAULT TRUE,
          last_config_update TIMESTAMP NOT NULL DEFAULT NOW(),
          config_version INTEGER NOT NULL DEFAULT 1,
          config_data JSONB,
          created_at TIMESTAMP NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);
      
      console.log('Creating indexes for driver_location_configs...');
      await client.query(`
        CREATE INDEX idx_driver_location_configs_user_id ON driver_location_configs(user_id);
      `);
      await client.query(`
        CREATE INDEX idx_driver_location_configs_vehicle_id ON driver_location_configs(vehicle_id);
      `);
      await client.query(`
        CREATE INDEX idx_driver_location_configs_is_active ON driver_location_configs(is_active);
      `);
    } else {
      console.log('driver_location_configs table already exists');
    }
    
    // Commit transaction
    await client.query('COMMIT');
    console.log('Schema update completed successfully');
    
  } catch (error) {
    // Rollback transaction on error
    await client.query('ROLLBACK');
    console.error('Error applying schema changes:', error);
    throw error;
  } finally {
    client.release();
    pool.end();
  }
}

// Run the schema changes
applySchemaChanges()
  .then(() => {
    console.log('Schema migration completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('Schema migration failed:', error);
    process.exit(1);
  });