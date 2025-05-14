/**
 * Script to apply driver location tracking tables to the database
 */

import { db, pool } from './index';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { pgTable, serial, integer, text, timestamp, boolean, json, doublePrecision, varchar } from 'drizzle-orm/pg-core';

// Define the driver locations table
export const driverLocations = pgTable('driver_locations', {
  id: serial('id').primaryKey(),
  driverId: integer('driver_id').notNull().references(() => drivers.id),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),
  accuracy: integer('accuracy'),
  rawData: json('raw_data'),
  source: varchar('source', { length: 20 }).notNull().default('api'),
  confidence: varchar('confidence', { length: 20 }).notNull().default('low'),
  timestamp: timestamp('timestamp').notNull().defaultNow()
});

// Define drivers table if it doesn't exist in schema.ts already
export const drivers = pgTable('users', {
  id: serial('id').primaryKey(),
  username: text('username').notNull().unique(),
  email: text('email').unique(),
  // Other fields not relevant for this migration
});

/**
 * Apply the location tracking schema changes
 */
async function applyDriverLocationSchema() {
  try {
    console.log('Applying driver location tracking schema...');
    
    // Check if driver_locations table already exists
    const checkTableQuery = `
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'driver_locations'
      );
    `;
    
    const checkResult = await pool.query(checkTableQuery);
    const tableExists = checkResult.rows[0].exists;
    
    if (tableExists) {
      console.log('driver_locations table already exists. Checking for updates...');
      
      // Check if confidence column exists
      const checkConfidenceColumnQuery = `
        SELECT EXISTS (
          SELECT FROM information_schema.columns 
          WHERE table_schema = 'public' 
          AND table_name = 'driver_locations'
          AND column_name = 'confidence'
        );
      `;
      
      const confidenceResult = await pool.query(checkConfidenceColumnQuery);
      const confidenceExists = confidenceResult.rows[0].exists;
      
      if (!confidenceExists) {
        console.log('Adding confidence column to driver_locations table...');
        
        const addConfidenceColumnQuery = `
          ALTER TABLE driver_locations
          ADD COLUMN confidence VARCHAR(20) NOT NULL DEFAULT 'low';
        `;
        
        await pool.query(addConfidenceColumnQuery);
        console.log('Added confidence column to driver_locations table');
      }
    } else {
      console.log('Creating driver_locations table...');
      
      const createTableQuery = `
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
      
      await pool.query(createTableQuery);
      console.log('Created driver_locations table');
      
      // Add index for geospatial queries if PostGIS is available
      try {
        // Check if PostGIS extension is available
        const checkPostgisQuery = `
          SELECT EXISTS (
            SELECT 1 FROM pg_extension WHERE extname = 'postgis'
          );
        `;
        
        const postgisResult = await pool.query(checkPostgisQuery);
        const postgisExists = postgisResult.rows[0].exists;
        
        if (postgisExists) {
          console.log('PostGIS extension found, adding geospatial index...');
          
          const addGeospatialIndexQuery = `
            ALTER TABLE driver_locations ADD COLUMN geom GEOMETRY(POINT, 4326);
            
            UPDATE driver_locations 
            SET geom = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
            WHERE latitude IS NOT NULL AND longitude IS NOT NULL;
            
            CREATE INDEX idx_driver_locations_geom ON driver_locations USING GIST(geom);
            
            -- Add trigger to automatically update geom column
            CREATE OR REPLACE FUNCTION update_driver_location_geom()
            RETURNS TRIGGER AS $$
            BEGIN
              IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
                NEW.geom := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326);
              END IF;
              RETURN NEW;
            END;
            $$ LANGUAGE plpgsql;
            
            CREATE TRIGGER trg_update_driver_location_geom
            BEFORE INSERT OR UPDATE ON driver_locations
            FOR EACH ROW EXECUTE FUNCTION update_driver_location_geom();
          `;
          
          await pool.query(addGeospatialIndexQuery);
          console.log('Added geospatial index to driver_locations table');
        } else {
          console.log('PostGIS extension not found, skipping geospatial index');
        }
      } catch (error) {
        console.warn('Error checking for PostGIS extension, skipping geospatial index:', error);
      }
    }
    
    console.log('Driver location tracking schema applied successfully');
    return true;
  } catch (error) {
    console.error('Error applying driver location schema:', error);
    return false;
  } finally {
    // No need to end the pool as it's imported and used elsewhere
  }
}

// Run the schema application if this script is executed directly
if (require.main === module) {
  applyDriverLocationSchema()
    .then(success => {
      if (success) {
        console.log('Schema application completed successfully');
        process.exit(0);
      } else {
        console.error('Schema application failed');
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('Unhandled error during schema application:', error);
      process.exit(1);
    });
}