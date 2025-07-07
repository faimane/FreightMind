import { db } from "./index";
import { plaidAccounts } from "../shared/schema-plaid";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

/**
 * This script applies the Plaid bank account schema to the database
 */
async function main() {
  try {
    console.log("Adding Plaid bank account tables to database...");
    
    // Create the tables if they don't exist
    await db.execute(/*sql*/`
      CREATE TABLE IF NOT EXISTS plaid_bank_accounts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        plaid_item_id VARCHAR NOT NULL,
        plaid_access_token VARCHAR NOT NULL,
        account_id VARCHAR NOT NULL,
        account_name VARCHAR NOT NULL,
        account_mask VARCHAR,
        account_type VARCHAR NOT NULL,
        account_subtype VARCHAR,
        routing_number VARCHAR NOT NULL,
        account_number VARCHAR NOT NULL,
        status VARCHAR(50) DEFAULT 'active',
        error_message TEXT,
        metadata JSONB,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `);
    
    // Create the indexes
    try {
      await db.execute(`CREATE INDEX plaid_bank_accounts_user_id_idx ON plaid_bank_accounts(user_id);`);
    } catch (error) {
      console.log("User ID index already exists or failed to create:", error.message);
    }
    
    try {
      await db.execute(`CREATE INDEX plaid_bank_accounts_plaid_item_idx ON plaid_bank_accounts(plaid_item_id);`);
    } catch (error) {
      console.log("Plaid item ID index already exists or failed to create:", error.message);
    }
    
    // Modify payment_transactions table to support bank account payments if needed
    await db.execute(/*sql*/`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_type
          WHERE typname = 'payment_method_type'
        ) THEN
          CREATE TYPE payment_method_type AS ENUM ('credit_card', 'paypal', 'bank_account');
        ELSE
          -- Check if 'bank_account' value exists in the enum
          IF NOT EXISTS (
            SELECT 1 FROM pg_enum e
            JOIN pg_type t ON e.enumtypid = t.oid
            WHERE t.typname = 'payment_method_type'
            AND e.enumlabel = 'bank_account'
          ) THEN
            -- Add 'bank_account' to the enum
            ALTER TYPE payment_method_type ADD VALUE IF NOT EXISTS 'bank_account';
          END IF;
        END IF;
      END $$;
    `);
    
    // Update user_subscriptions table to support bank account payments
    await db.execute(/*sql*/`
      ALTER TABLE user_subscriptions 
      ADD COLUMN IF NOT EXISTS payment_method_type VARCHAR(20) DEFAULT 'credit_card';
    `);
    
    console.log("✅ Plaid bank account tables and updates applied successfully");
  } catch (error) {
    console.error("❌ Error applying Plaid bank account schema:", error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

main();