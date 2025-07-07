/**
 * Script to apply driver location tracking tables to the database
 */
import { db } from './index.js';
import { sql } from 'drizzle-orm';

/**
 * Apply all driver location tracking tables
 */
async function applyDriverTrackingTables() {
  try {
    console.log('Creating driver tracking tables...');

    // Create driver_profiles table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "driver_profiles" (
        "id" serial PRIMARY KEY NOT NULL,
        "user_id" integer REFERENCES "users"("id"),
        "driver_license_number" varchar(50) NOT NULL,
        "phone_number" varchar(20) NOT NULL UNIQUE,
        "vehicle_id" integer REFERENCES "vehicles"("id"),
        "status" varchar(20) DEFAULT 'offline' NOT NULL,
        "is_active" boolean DEFAULT true NOT NULL,
        "last_location_update" timestamp,
        "registration_code" varchar(8) UNIQUE,
        "registration_code_expiry" timestamp,
        "device_id" varchar(255),
        "fcm_token" varchar(255),
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL
      );
    `);

    // Create driver_location_history table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "driver_location_history" (
        "id" serial PRIMARY KEY NOT NULL,
        "driver_id" integer REFERENCES "driver_profiles"("id") NOT NULL,
        "latitude" decimal(10,8) NOT NULL,
        "longitude" decimal(11,8) NOT NULL,
        "accuracy" decimal(8,2),
        "speed" decimal(8,2),
        "heading" decimal(5,2),
        "altitude" decimal(8,2),
        "battery_level" integer,
        "timestamp" timestamp NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL
      );
    `);

    // Create driver_shifts table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "driver_shifts" (
        "id" serial PRIMARY KEY NOT NULL,
        "driver_id" integer REFERENCES "driver_profiles"("id") NOT NULL,
        "vehicle_id" integer REFERENCES "vehicles"("id"),
        "shift_start" timestamp NOT NULL,
        "shift_end" timestamp,
        "total_distance" decimal(10,2),
        "total_duration" integer,
        "status" varchar(20) DEFAULT 'active' NOT NULL,
        "notes" text,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL
      );
    `);

    // Create driver_sessions table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "driver_sessions" (
        "id" serial PRIMARY KEY NOT NULL,
        "driver_id" integer REFERENCES "driver_profiles"("id") NOT NULL,
        "session_token" varchar(255) UNIQUE NOT NULL,
        "device_info" text,
        "app_version" varchar(20),
        "login_time" timestamp NOT NULL,
        "last_activity" timestamp NOT NULL,
        "logout_time" timestamp,
        "ip_address" varchar(45),
        "is_active" boolean DEFAULT true NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL
      );
    `);

    // Create driver_notifications table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "driver_notifications" (
        "id" serial PRIMARY KEY NOT NULL,
        "driver_id" integer REFERENCES "driver_profiles"("id") NOT NULL,
        "type" varchar(50) NOT NULL,
        "title" varchar(255) NOT NULL,
        "message" text NOT NULL,
        "priority" varchar(20) DEFAULT 'normal' NOT NULL,
        "is_read" boolean DEFAULT false NOT NULL,
        "read_at" timestamp,
        "action_required" boolean DEFAULT false NOT NULL,
        "action_data" text,
        "expires_at" timestamp,
        "created_at" timestamp DEFAULT now() NOT NULL
      );
    `);

    // Create indexes for performance
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_driver_profiles_phone" ON "driver_profiles"("phone_number");`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_driver_profiles_status" ON "driver_profiles"("status");`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_driver_location_timestamp" ON "driver_location_history"("timestamp");`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_driver_location_driver_id" ON "driver_location_history"("driver_id");`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_driver_shifts_status" ON "driver_shifts"("status");`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_driver_sessions_token" ON "driver_sessions"("session_token");`);
    await db.execute(sql`CREATE INDEX IF NOT EXISTS "idx_driver_notifications_read" ON "driver_notifications"("is_read");`);

    console.log('Driver tracking tables created successfully!');

  } catch (error) {
    console.error('Error creating driver tracking tables:', error);
    throw error;
  }
}

// Run the migration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  applyDriverTrackingTables()
    .then(() => {
      console.log('Migration completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

export { applyDriverTrackingTables };