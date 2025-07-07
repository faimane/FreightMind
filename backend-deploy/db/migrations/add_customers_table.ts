import { db } from "../index";
import { customers } from "@shared/schema";
import { sql } from "drizzle-orm";

/**
 * This migration adds the customers table
 */
async function addCustomersTable() {
  console.log("Adding customers table...");
  
  // Check if the table already exists
  const tableExists = await db.execute(sql`
    SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'public'
      AND table_name = 'customers'
    );
  `);
  
  if (tableExists.rows[0].exists) {
    console.log("customers table already exists, skipping creation");
    return;
  }
  
  // Create the table
  await db.execute(sql`
    CREATE TABLE "customers" (
      "id" SERIAL PRIMARY KEY,
      "name" TEXT NOT NULL,
      "email" TEXT,
      "phone" TEXT,
      "company" TEXT,
      "address" TEXT,
      "city" TEXT,
      "state" TEXT,
      "country" TEXT,
      "postal_code" TEXT,
      "contact_person" TEXT,
      "type" TEXT NOT NULL DEFAULT 'individual',
      "notes" TEXT,
      "user_id" INTEGER REFERENCES "users"("id"),
      "is_active" BOOLEAN NOT NULL DEFAULT TRUE,
      "external_id" TEXT,
      "external_system_id" INTEGER REFERENCES "integration_systems"("id"),
      "created_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
      "updated_at" TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
    );
    
    CREATE INDEX "idx_customers_name" ON "customers" ("name");
    CREATE INDEX "idx_customers_email" ON "customers" ("email");
    CREATE INDEX "idx_customers_user_id" ON "customers" ("user_id");
    CREATE INDEX "idx_customers_external_id" ON "customers" ("external_id");
  `);
  
  console.log("customers table created successfully");
}

// Run the migration
addCustomersTable()
  .then(() => {
    console.log("Migration completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  });