import { db } from './index';
import { sql } from 'drizzle-orm';

/**
 * Add trial and subscription fields to users table
 */
async function addTrialFields() {
  try {
    console.log('Adding trial and subscription fields to users table...');

    // Add the new columns to the users table
    await db.execute(sql`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS is_trial BOOLEAN DEFAULT true NOT NULL,
      ADD COLUMN IF NOT EXISTS trial_ends_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS is_subscribed BOOLEAN DEFAULT false NOT NULL,
      ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT,
      ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT,
      ADD COLUMN IF NOT EXISTS subscription_status TEXT DEFAULT 'trial'
    `);

    // Set trial end date for existing users (7 days from now)
    const trialEndDate = new Date();
    trialEndDate.setDate(trialEndDate.getDate() + 7);

    await db.execute(sql`
      UPDATE users 
      SET trial_ends_at = ${trialEndDate.toISOString()}
      WHERE trial_ends_at IS NULL
    `);

    console.log('✓ Trial and subscription fields added successfully');
    console.log('✓ Set 7-day trial for existing users');
  } catch (error) {
    console.error('Error adding trial fields:', error);
    throw error;
  }
}

// Run the migration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  addTrialFields()
    .then(() => {
      console.log('Migration completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

export { addTrialFields };