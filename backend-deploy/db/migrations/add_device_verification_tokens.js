import { db } from "../index.js";
import { sql } from "drizzle-orm";

async function main() {
  try {
    console.log("Creating device_verification_tokens table...");
    
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS device_verification_tokens (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        token TEXT NOT NULL UNIQUE,
        device_info TEXT NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        used BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);
    
    // Create indexes for faster queries
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_device_tokens_user_id ON device_verification_tokens(user_id);
    `);
    
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_device_tokens_token ON device_verification_tokens(token);
    `);
    
    console.log("Device verification tokens table created successfully!");
  } catch (error) {
    console.error("Error creating device verification tokens table:", error);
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