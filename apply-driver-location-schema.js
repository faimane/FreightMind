/**
 * Apply driver location schema changes programmatically
 * 
 * This script will:
 * 1. Add vehicleId and metadata to shipmentLocationUpdates if they don't exist
 * 2. Create driverLocationUpdates table if it doesn't exist
 */

// Import the database connection from our existing setup
import { db } from './db/index.js';
import { sql } from 'drizzle-orm';

async function applySchemaChanges() {
  try {
    console.log('Starting schema update...');
    
    // Use transaction
    await db.transaction(async (tx) => {
      // Check if shipmentLocationUpdates table exists
      const checkShipmentLocationsTable = await tx.execute(sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_name = 'shipment_location_updates'
        );
      `);
      
      if (checkShipmentLocationsTable[0] && checkShipmentLocationsTable[0].exists) {
        console.log('shipment_location_updates table exists, checking for column updates...');
        
        // Check if vehicleId column exists
        const checkVehicleIdColumn = await tx.execute(sql`
          SELECT EXISTS (
            SELECT FROM information_schema.columns 
            WHERE table_name = 'shipment_location_updates' AND column_name = 'vehicle_id'
          );
        `);
        
        if (checkVehicleIdColumn[0] && !checkVehicleIdColumn[0].exists) {
          console.log('Adding vehicle_id column to shipment_location_updates...');
          await tx.execute(sql`
            ALTER TABLE shipment_location_updates 
            ADD COLUMN vehicle_id INTEGER REFERENCES carrier_vehicles(id);
          `);
          
          console.log('Adding index on vehicle_id...');
          await tx.execute(sql`
            CREATE INDEX idx_shipment_location_updates_vehicle_id ON shipment_location_updates(vehicle_id);
          `);
        } else {
          console.log('vehicle_id column already exists in shipment_location_updates');
        }
        
        // Check if location_source column exists
        const checkLocationSourceColumn = await tx.execute(sql`
          SELECT EXISTS (
            SELECT FROM information_schema.columns 
            WHERE table_name = 'shipment_location_updates' AND column_name = 'location_source'
          );
        `);
        
        if (checkLocationSourceColumn[0] && !checkLocationSourceColumn[0].exists) {
          console.log('Adding location_source column to shipment_location_updates...');
          await tx.execute(sql`
            ALTER TABLE shipment_location_updates 
            ADD COLUMN location_source TEXT DEFAULT 'device_gps';
          `);
        } else {
          console.log('location_source column already exists in shipment_location_updates');
        }
        
        // Check if metadata column exists
        const checkMetadataColumn = await tx.execute(sql`
          SELECT EXISTS (
            SELECT FROM information_schema.columns 
            WHERE table_name = 'shipment_location_updates' AND column_name = 'metadata'
          );
        `);
        
        if (checkMetadataColumn[0] && !checkMetadataColumn[0].exists) {
          console.log('Adding metadata column to shipment_location_updates...');
          await tx.execute(sql`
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
      const checkDriverLocationsTable = await tx.execute(sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_name = 'driver_location_updates'
        );
      `);
      
      if (checkDriverLocationsTable[0] && !checkDriverLocationsTable[0].exists) {
        console.log('Creating driver_location_updates table...');
        
        await tx.execute(sql`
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
        await tx.execute(sql`
          CREATE INDEX idx_driver_location_updates_vehicle_id ON driver_location_updates(vehicle_id);
        `);
        await tx.execute(sql`
          CREATE INDEX idx_driver_location_updates_user_id ON driver_location_updates(user_id);
        `);
        await tx.execute(sql`
          CREATE INDEX idx_driver_location_updates_timestamp ON driver_location_updates(timestamp);
        `);
      } else {
        console.log('driver_location_updates table already exists');
      }
      
      // Check if driver_location_configs table exists
      const checkDriverConfigsTable = await tx.execute(sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_name = 'driver_location_configs'
        );
      `);
      
      if (checkDriverConfigsTable[0] && !checkDriverConfigsTable[0].exists) {
        console.log('Creating driver_location_configs table...');
        
        await tx.execute(sql`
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
        await tx.execute(sql`
          CREATE INDEX idx_driver_location_configs_user_id ON driver_location_configs(user_id);
        `);
        await tx.execute(sql`
          CREATE INDEX idx_driver_location_configs_vehicle_id ON driver_location_configs(vehicle_id);
        `);
        await tx.execute(sql`
          CREATE INDEX idx_driver_location_configs_is_active ON driver_location_configs(is_active);
        `);
      } else {
        console.log('driver_location_configs table already exists');
      }
    });
    
    console.log('Schema update completed successfully');
    
  } catch (error) {
    console.error('Error applying schema changes:', error);
    throw error;
  }
}

// Run the schema changes
applySchemaChanges()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => {
    console.log('Schema update process completed');
    process.exit(0);
  });