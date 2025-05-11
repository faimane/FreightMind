import { db } from "../index.js";
import { sql } from "drizzle-orm";

async function main() {
  try {
    console.log("Creating devices table...");
    
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS devices (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        os_name TEXT NOT NULL,
        os_version TEXT NOT NULL,
        browser_name TEXT,
        browser_version TEXT,
        ip_address TEXT NOT NULL,
        verified BOOLEAN NOT NULL DEFAULT false,
        verified_at TIMESTAMP,
        last_used_at TIMESTAMP NOT NULL DEFAULT NOW(),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    // Create an index for faster queries
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_devices_user_id ON devices(user_id);
    `);
    
    console.log("Devices table created successfully!");
  } catch (error) {
    console.error("Error creating devices table:", error);
    process.exit(1);
  }
}

main()
  .then(() => {
    console.log("Migration completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  });