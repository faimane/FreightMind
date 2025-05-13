/**
 * Script to apply shipment booking tables to the database
 */
import { sql } from "drizzle-orm";
import { db, pool } from "./index";

async function applyBookingTables() {
  console.log("Applying shipment booking tables...");

  try {
    // Create shipment_bookings table if it doesn't exist
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS shipment_bookings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        origin TEXT NOT NULL,
        destination TEXT NOT NULL,
        origin_location_id INTEGER REFERENCES locations(id),
        destination_location_id INTEGER REFERENCES locations(id),
        requested_shipment_type TEXT NOT NULL DEFAULT 'standard',
        weight REAL,
        dimensions TEXT,
        items TEXT,
        special_requirements TEXT,
        requested_pickup_date DATE,
        requested_delivery_date DATE,
        status TEXT NOT NULL DEFAULT 'pending',
        estimated_value REAL,
        contact_name TEXT,
        contact_phone TEXT,
        contact_email TEXT,
        budget_range TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_shipment_bookings_status ON shipment_bookings(status);
      CREATE INDEX IF NOT EXISTS idx_shipment_bookings_user_id ON shipment_bookings(user_id);
    `);

    // Create shipment_proposals table if it doesn't exist
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS shipment_proposals (
        id SERIAL PRIMARY KEY,
        booking_id INTEGER NOT NULL REFERENCES shipment_bookings(id),
        created_by_user_id INTEGER NOT NULL REFERENCES users(id),
        proposed_shipment_type TEXT NOT NULL,
        proposed_price REAL NOT NULL,
        vehicle_type TEXT,
        estimated_pickup_date DATE,
        estimated_delivery_date DATE,
        expires_at TIMESTAMP,
        status TEXT NOT NULL DEFAULT 'pending',
        accepted_at TIMESTAMP,
        rejected_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_shipment_proposals_booking_id ON shipment_proposals(booking_id);
      CREATE INDEX IF NOT EXISTS idx_shipment_proposals_status ON shipment_proposals(status);
    `);

    console.log("✅ Successfully applied shipment booking tables");
  } catch (error) {
    console.error("❌ Error applying shipment booking tables:", error);
    throw error;
  } finally {
    // Close the database connection
    await pool.end();
  }
}

// Run the migration
applyBookingTables()
  .then(() => {
    console.log("Migration completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  });