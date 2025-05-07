import { Pool } from 'pg';
import { sql } from 'drizzle-orm';
import { db } from '../index';

/**
 * Creates tables to store geocoding cache data for Google Maps API cost optimization
 */
export async function createGeocodeCacheTables() {
  try {
    console.log('Creating geocode_cache table...');
    
    // Create geocode_cache table
    await sql`
      CREATE TABLE IF NOT EXISTS geocode_cache (
        address TEXT PRIMARY KEY,
        formatted_address TEXT NOT NULL,
        latitude NUMERIC(10, 6) NOT NULL,
        longitude NUMERIC(10, 6) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
      )
    `.execute(db);
    
    console.log('Creating reverse_geocode_cache table...');
    
    // Create reverse_geocode_cache table
    await sql`
      CREATE TABLE IF NOT EXISTS reverse_geocode_cache (
        latitude NUMERIC(10, 6) NOT NULL,
        longitude NUMERIC(10, 6) NOT NULL,
        formatted_address TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
        PRIMARY KEY (latitude, longitude)
      )
    `.execute(db);
    
    // Create indexes for better query performance
    console.log('Creating indexes for geocode cache tables...');
    
    await sql`
      CREATE INDEX IF NOT EXISTS idx_geocode_cache_coordinates 
      ON geocode_cache (latitude, longitude)
    `.execute(db);
    
    await sql`
      CREATE INDEX IF NOT EXISTS idx_reverse_geocode_cache_created 
      ON reverse_geocode_cache (created_at)
    `.execute(db);
    
    await sql`
      CREATE INDEX IF NOT EXISTS idx_geocode_cache_created 
      ON geocode_cache (created_at)
    `.execute(db);
    
    console.log('Creating route_segment_cache table for route history...');
    
    // Create route_segment_cache table for storing route segments
    await sql`
      CREATE TABLE IF NOT EXISTS route_segment_cache (
        id SERIAL PRIMARY KEY,
        origin_lat NUMERIC(10, 6) NOT NULL,
        origin_lng NUMERIC(10, 6) NOT NULL,
        destination_lat NUMERIC(10, 6) NOT NULL,
        destination_lng NUMERIC(10, 6) NOT NULL,
        route_points JSONB NOT NULL,
        distance_meters INTEGER NOT NULL,
        duration_seconds INTEGER NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL
      )
    `.execute(db);
    
    await sql`
      CREATE INDEX IF NOT EXISTS idx_route_segment_origin 
      ON route_segment_cache (origin_lat, origin_lng)
    `.execute(db);
    
    await sql`
      CREATE INDEX IF NOT EXISTS idx_route_segment_destination 
      ON route_segment_cache (destination_lat, destination_lng)
    `.execute(db);
    
    await sql`
      CREATE INDEX IF NOT EXISTS idx_route_segment_expires 
      ON route_segment_cache (expires_at)
    `.execute(db);
    
    console.log('Geocode cache tables migration completed successfully!');
  } catch (error) {
    console.error('Error creating geocode cache tables:', error);
    throw error;
  }
}

export async function runMigration() {
  console.log('Starting geocode cache tables migration...');
  await createGeocodeCacheTables();
  console.log('Geocode cache tables migration completed.');
}

// Run the migration if this script is executed directly
if (require.main === module) {
  runMigration()
    .then(() => {
      console.log('Migration successfully applied');
      process.exit(0);
    })
    .catch(error => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}