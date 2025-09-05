import { db } from "../index";
import { customerMetadata } from "@shared/schema";
import { sql } from "drizzle-orm";

/**
 * This migration adds the customer_metadata table
 */
async function addCustomerMetadataTable() {
  console.log("Adding customer_metadata table...");
  
  // Check if the table already exists
  const tableExists = await db.execute(sql`
    SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'public'
      AND table_name = 'customer_metadata'
    );
  `);
  
  if (tableExists.rows[0].exists) {
    console.log("customer_metadata table already exists, skipping creation");
    return;
  }
  
  // Create the table
  await db.execute(sql`
    CREATE TABLE "customer_metadata" (
      "id" SERIAL PRIMARY KEY,
      "user_id" INTEGER NOT NULL UNIQUE REFERENCES "users"("id"),
      "phone" TEXT,
      "city" TEXT,
      "country" TEXT,
      "company_name" TEXT,
      "address" TEXT,
      "notes" TEXT,
      "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
      "updated_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
    );
    
    CREATE INDEX "idx_customer_metadata_user_id" ON "customer_metadata" ("user_id");
  `);
  
  console.log("customer_metadata table created successfully");
}

// Run the migration
addCustomerMetadataTable()
  .then(() => {
    console.log("Migration completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  });