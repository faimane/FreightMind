/**
 * Script to apply FreightMind Driver App integration tables to the database
 */
import { db } from "@db";
import { sql } from "drizzle-orm";

async function applyDriverIntegrationTables() {
  console.log("🚚 Applying FreightMind Driver integration tables...");

  try {
    // Create drivers table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "drivers" (
        "id" serial PRIMARY KEY NOT NULL,
        "user_id" integer NOT NULL REFERENCES "users"("id"),
        "vehicle_type" text,
        "vehicle_number" text,
        "license_number" text,
        "phone" text,
        "status" text DEFAULT 'active',
        "current_lat" numeric(10, 8),
        "current_lng" numeric(11, 8),
        "current_location" jsonb,
        "is_on_duty" boolean DEFAULT false,
        "last_location_update" timestamp,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL
      )
    `);

    // Create GPS tracking table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "gps_tracking" (
        "id" serial PRIMARY KEY NOT NULL,
        "driver_id" integer NOT NULL REFERENCES "drivers"("id"),
        "shipment_id" integer REFERENCES "shipments"("id"),
        "latitude" numeric(10, 8) NOT NULL,
        "longitude" numeric(11, 8) NOT NULL,
        "speed" numeric(5, 2),
        "heading" numeric(5, 2),
        "accuracy" numeric(5, 2),
        "altitude" numeric(7, 2),
        "timestamp" timestamp DEFAULT now() NOT NULL,
        "battery_level" integer,
        "is_moving" boolean DEFAULT false
      )
    `);

    // Create documents table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "documents" (
        "id" serial PRIMARY KEY NOT NULL,
        "shipment_id" integer NOT NULL REFERENCES "shipments"("id"),
        "driver_id" integer REFERENCES "drivers"("id"),
        "document_type" text NOT NULL,
        "file_name" text NOT NULL,
        "file_path" text NOT NULL,
        "file_size" integer,
        "mime_type" text,
        "metadata" jsonb,
        "is_generated" boolean DEFAULT false,
        "created_at" timestamp DEFAULT now() NOT NULL
      )
    `);

    // Create proof of delivery table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "proof_of_delivery" (
        "id" serial PRIMARY KEY NOT NULL,
        "shipment_id" integer NOT NULL REFERENCES "shipments"("id"),
        "driver_id" integer NOT NULL REFERENCES "drivers"("id"),
        "image_path" text,
        "signature_path" text,
        "recipient_name" text,
        "recipient_title" text,
        "recipient_id" text,
        "delivery_notes" text,
        "gps_location" jsonb,
        "delivered_at" timestamp DEFAULT now() NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL
      )
    `);

    // Create driver assignments table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "driver_assignments" (
        "id" serial PRIMARY KEY NOT NULL,
        "driver_id" integer NOT NULL REFERENCES "drivers"("id"),
        "shipment_id" integer NOT NULL REFERENCES "shipments"("id"),
        "assigned_at" timestamp DEFAULT now() NOT NULL,
        "assigned_by" integer REFERENCES "users"("id"),
        "status" text DEFAULT 'assigned',
        "accepted_at" timestamp,
        "started_at" timestamp,
        "completed_at" timestamp,
        "notes" text
      )
    `);

    // Create indexes for performance
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_drivers_user_id" ON "drivers" ("user_id")`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_drivers_status" ON "drivers" ("status")`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_drivers_is_on_duty" ON "drivers" ("is_on_duty")`);
    
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_gps_tracking_driver_id" ON "gps_tracking" ("driver_id")`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_gps_tracking_shipment_id" ON "gps_tracking" ("shipment_id")`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_gps_tracking_timestamp" ON "gps_tracking" ("timestamp")`);
    
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_documents_shipment_id" ON "documents" ("shipment_id")`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_documents_driver_id" ON "documents" ("driver_id")`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_documents_document_type" ON "documents" ("document_type")`);
    
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_proof_of_delivery_shipment_id" ON "proof_of_delivery" ("shipment_id")`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_proof_of_delivery_driver_id" ON "proof_of_delivery" ("driver_id")`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_proof_of_delivery_delivered_at" ON "proof_of_delivery" ("delivered_at")`);
    
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_driver_assignments_driver_id" ON "driver_assignments" ("driver_id")`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_driver_assignments_shipment_id" ON "driver_assignments" ("shipment_id")`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_driver_assignments_status" ON "driver_assignments" ("status")`);

    // Add driverId field to shipments table if it doesn't exist
    await db.execute(sql`
      ALTER TABLE "shipments" 
      ADD COLUMN IF NOT EXISTS "driver_id" integer REFERENCES "drivers"("id")
    `);

    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_shipments_driver_id" ON "shipments" ("driver_id")`);

    console.log("✅ Driver integration tables created successfully");
    console.log("📱 FreightMind Driver App is now compatible with the backend");

  } catch (error) {
    console.error("❌ Error applying driver integration tables:", error);
    throw error;
  }
}

if (import.meta.main) {
  applyDriverIntegrationTables()
    .then(() => {
      console.log("🎉 Driver integration migration completed!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Migration failed:", error);
      process.exit(1);
    });
}

export { applyDriverIntegrationTables };