import { Pool } from '@neondatabase/serverless';
import pkg from 'pg';
const { Client } = pkg;
import ws from 'ws';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { migrate } from 'drizzle-orm/neon-serverless/migrator';
import { sql } from 'drizzle-orm';
import { neonConfig } from '@neondatabase/serverless';

// Configure WebSocket for Neon
neonConfig.webSocketConstructor = ws;

// Connection setup
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL environment variable is required");
  process.exit(1);
}

async function runMigration() {
  console.log("Running migrations for shipment_location_updates and geocode cache tables...");
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });
  
  try {
    await client.connect();
    
    // Create the shipment_location_updates table
    await client.query(`
      CREATE TABLE IF NOT EXISTS "shipment_location_updates" (
        "id" SERIAL PRIMARY KEY,
        "shipment_id" INTEGER NOT NULL REFERENCES "shipments"("id"),
        "user_id" INTEGER REFERENCES "users"("id"),
        "latitude" REAL NOT NULL,
        "longitude" REAL NOT NULL,
        "accuracy" REAL,
        "altitude" REAL,
        "heading" REAL,
        "speed" REAL,
        "location_source" TEXT DEFAULT 'manual',
        "device_id" TEXT,
        "notes" TEXT,
        "timestamp" TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
    `);
    
    // Create indexes for shipment_location_updates
    await client.query(`
      CREATE INDEX IF NOT EXISTS "idx_shipment_location_updates_shipment_id" 
      ON "shipment_location_updates" ("shipment_id");
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS "idx_shipment_location_updates_user_id" 
      ON "shipment_location_updates" ("user_id");
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS "idx_shipment_location_updates_timestamp" 
      ON "shipment_location_updates" ("timestamp");
    `);
    
    // Create geocode_cache table for caching address <-> coordinates lookups
    await client.query(`
      CREATE TABLE IF NOT EXISTS "geocode_cache" (
        "id" SERIAL PRIMARY KEY,
        "query" TEXT NOT NULL UNIQUE,
        "result" JSONB NOT NULL,
        "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
        "expires_at" TIMESTAMP NOT NULL
      );
    `);
    
    // Create place_autocomplete_cache table for caching Google Places Autocomplete results
    await client.query(`
      CREATE TABLE IF NOT EXISTS "place_autocomplete_cache" (
        "id" SERIAL PRIMARY KEY,
        "query" TEXT NOT NULL,
        "sessiontoken" TEXT NOT NULL,
        "result" JSONB NOT NULL,
        "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
        "expires_at" TIMESTAMP NOT NULL,
        CONSTRAINT "place_autocomplete_unique" UNIQUE ("query", "sessiontoken")
      );
    `);
    
    // Create route_segments table for caching route data between locations
    await client.query(`
      CREATE TABLE IF NOT EXISTS "route_segments" (
        "id" SERIAL PRIMARY KEY,
        "origin_lat" REAL NOT NULL,
        "origin_lng" REAL NOT NULL,
        "destination_lat" REAL NOT NULL,
        "destination_lng" REAL NOT NULL,
        "route_points" JSONB NOT NULL,
        "distance_meters" INTEGER NOT NULL,
        "duration_seconds" INTEGER NOT NULL,
        "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
        "expires_at" TIMESTAMP NOT NULL
      );
    `);
    
    // Create spatial index on route_segments for efficient proximity search
    await client.query(`
      CREATE INDEX IF NOT EXISTS "idx_route_segments_origin" 
      ON "route_segments" ("origin_lat", "origin_lng");
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS "idx_route_segments_destination" 
      ON "route_segments" ("destination_lat", "destination_lng");
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS "idx_route_segments_expiry" 
      ON "route_segments" ("expires_at");
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS "idx_geocode_cache_query" 
      ON "geocode_cache" ("query");
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS "idx_geocode_cache_expiry" 
      ON "geocode_cache" ("expires_at");
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS "idx_place_autocomplete_cache_query" 
      ON "place_autocomplete_cache" ("query");
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS "idx_place_autocomplete_cache_expiry" 
      ON "place_autocomplete_cache" ("expires_at");
    `);
    
    console.log("Migration completed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  } finally {
    await client.end();
  }
}

// Run migrations
runMigration()
  .then(() => {
    console.log("All migrations completed");
    process.exit(0);
  })
  .catch(error => {
    console.error("Migration failed:", error);
    process.exit(1);
  });