/**
 * Add verification tokens table
 */
import { db } from '../index.js';
import { sql } from 'drizzle-orm';

async function addVerificationTokensTable() {
  console.log('Adding verification_tokens table...');
  
  try {
    // Check if the table already exists
    const tableExists = await db.execute(sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'verification_tokens'
      );
    `);

    if (tableExists.rows[0].exists) {
      console.log('verification_tokens table already exists, skipping creation.');
      return;
    }
    
    // Create verification_tokens table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS verification_tokens (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        token TEXT NOT NULL UNIQUE,
        type TEXT NOT NULL,
        expires TIMESTAMP NOT NULL,
        used BOOLEAN NOT NULL DEFAULT false,
        used_at TIMESTAMP,
        device_id INTEGER,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    
    // Create index on token
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_verification_tokens_token ON verification_tokens(token)
    `);

    console.log('verification_tokens table created successfully.');
  } catch (error) {
    console.error('Error creating verification_tokens table:', error);
    throw error;
  }
}

// Run the migration
addVerificationTokensTable()
  .then(() => {
    console.log('Migration completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });