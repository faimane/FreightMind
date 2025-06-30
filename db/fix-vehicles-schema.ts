/**
 * Migration to update vehicles table schema for enhanced fleet management
 */

import { db } from './index.js';

async function fixVehiclesSchema() {
  try {
    console.log('Starting vehicles schema migration...');

    // First, check if the new columns exist
    const checkColumns = await db.execute(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'vehicles' 
      AND column_name IN ('license_plate', 'make', 'model');
    `);

    if ((checkColumns as any).rowCount === 0) {
      console.log('Adding new columns to vehicles table...');
      
      // Rename and add columns
      await db.execute(`
        ALTER TABLE vehicles 
        ADD COLUMN IF NOT EXISTS license_plate TEXT UNIQUE,
        ADD COLUMN IF NOT EXISTS make TEXT,
        ADD COLUMN IF NOT EXISTS model TEXT,
        ADD COLUMN IF NOT EXISTS year INTEGER,
        ADD COLUMN IF NOT EXISTS vin TEXT,
        ADD COLUMN IF NOT EXISTS registration_date TIMESTAMP,
        ADD COLUMN IF NOT EXISTS insurance_expiry TIMESTAMP,
        ADD COLUMN IF NOT EXISTS last_maintenance_date TIMESTAMP,
        ADD COLUMN IF NOT EXISTS next_maintenance_date TIMESTAMP,
        ADD COLUMN IF NOT EXISTS driver_name TEXT,
        ADD COLUMN IF NOT EXISTS current_location TEXT,
        ADD COLUMN IF NOT EXISTS mileage INTEGER DEFAULT 0;
      `);

      // Update license_plate from plate_number if it exists
      await db.execute(`
        UPDATE vehicles 
        SET license_plate = plate_number 
        WHERE license_plate IS NULL AND plate_number IS NOT NULL;
      `);

      // Update next_maintenance_date from next_maintenance if it exists
      await db.execute(`
        UPDATE vehicles 
        SET next_maintenance_date = next_maintenance 
        WHERE next_maintenance_date IS NULL AND next_maintenance IS NOT NULL;
      `);

      // Update status values to match new system
      await db.execute(`
        UPDATE vehicles 
        SET status = CASE 
          WHEN status = 'available' THEN 'active'
          WHEN status = 'in_use' THEN 'active'
          WHEN status = 'retired' THEN 'inactive'
          ELSE status 
        END;
      `);

      console.log('Vehicles schema updated successfully');
    } else {
      console.log('New columns already exist, skipping migration');
    }

    // Drop old columns if they exist
    try {
      await db.execute(`
        ALTER TABLE vehicles 
        DROP COLUMN IF EXISTS name,
        DROP COLUMN IF EXISTS plate_number,
        DROP COLUMN IF EXISTS fuel_level,
        DROP COLUMN IF EXISTS next_maintenance,
        DROP COLUMN IF EXISTS max_weight;
      `);
      console.log('Old columns removed');
    } catch (error) {
      console.log('Some old columns may not exist:', error instanceof Error ? error.message : String(error));
    }

    console.log('Vehicles schema migration completed');
  } catch (error) {
    console.error('Error in vehicles schema migration:', error);
    throw error;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  fixVehiclesSchema()
    .then(() => {
      console.log('Migration completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

export { fixVehiclesSchema };