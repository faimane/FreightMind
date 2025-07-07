import { db } from '.';
import { pgTable, text, primaryKey } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

/**
 * This script adds Plaid-related fields to the user_subscriptions table
 */
async function addPlaidFields() {
  try {
    console.log('Adding Plaid fields to user_subscriptions table...');
    
    // Add Plaid fields to user_subscriptions table
    await db.execute(sql`
      ALTER TABLE user_subscriptions 
      ADD COLUMN IF NOT EXISTS plaid_access_token TEXT,
      ADD COLUMN IF NOT EXISTS plaid_item_id TEXT,
      ADD COLUMN IF NOT EXISTS plaid_account_id TEXT,
      ADD COLUMN IF NOT EXISTS payment_method TEXT DEFAULT 'stripe'
    `);
    
    console.log('Successfully added Plaid fields to user_subscriptions table');
    
    // Create a new table for stored bank accounts
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS plaid_bank_accounts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        account_id TEXT NOT NULL,
        account_name TEXT NOT NULL,
        account_mask TEXT,
        account_type TEXT NOT NULL,
        account_subtype TEXT,
        institution_name TEXT,
        is_default BOOLEAN NOT NULL DEFAULT false,
        is_verified BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        UNIQUE(user_id, account_id)
      )
    `);
    
    console.log('Successfully created plaid_bank_accounts table');

  } catch (error) {
    console.error('Error adding Plaid fields:', error);
  }
}

// Run the script
addPlaidFields()
  .then(() => {
    console.log('Update script completed');
    process.exit(0);
  })
  .catch(error => {
    console.error('Script failed:', error);
    process.exit(1);
  });