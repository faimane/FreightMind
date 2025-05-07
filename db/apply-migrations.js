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
  console.log("Creating shipment_location_updates table...");
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });
  
  try {
    await client.connect();
    
    // Create the table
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
    
    // Create indexes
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