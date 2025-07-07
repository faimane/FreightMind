import { sql } from 'drizzle-orm';
import { db } from "../index.js";

export async function createShipmentLocationUpdatesTable() {
  await sql`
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
  `.execute(db);

  // Add indexes for better query performance
  await sql`
    CREATE INDEX IF NOT EXISTS "idx_shipment_location_updates_shipment_id" ON "shipment_location_updates" ("shipment_id");
  `.execute(db);

  await sql`
    CREATE INDEX IF NOT EXISTS "idx_shipment_location_updates_user_id" ON "shipment_location_updates" ("user_id");
  `.execute(db);

  await sql`
    CREATE INDEX IF NOT EXISTS "idx_shipment_location_updates_timestamp" ON "shipment_location_updates" ("timestamp");
  `.execute(db);

  console.log('Shipment location updates table created with indexes');
}

export async function runMigration() {
  try {
    await createShipmentLocationUpdatesTable();
    console.log('Migration completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
  }
}

// Run migration if this file is executed directly
runMigration()
  .then(() => process.exit(0))
  .catch(error => {
    console.error('Migration error:', error);
    process.exit(1);
  });