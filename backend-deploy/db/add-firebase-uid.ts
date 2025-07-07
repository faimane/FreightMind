import { pool } from './index';

/**
 * Add Firebase UID column to users table
 */
async function addFirebaseUidColumn() {
  const client = await pool.connect();
  try {
    console.log('Starting migration: Adding firebase_uid column to users table...');
    
    // Begin transaction
    await client.query('BEGIN');
    
    // Check if the column already exists
    const checkResult = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name = 'firebase_uid'
    `);
    
    if (checkResult.rows.length === 0) {
      console.log('firebase_uid column does not exist, adding it now...');
      
      // Add the firebase_uid column
      await client.query(`
        ALTER TABLE users 
        ADD COLUMN firebase_uid TEXT UNIQUE
      `);
      
      console.log('firebase_uid column added successfully!');
    } else {
      console.log('firebase_uid column already exists, skipping...');
    }
    
    // Commit transaction
    await client.query('COMMIT');
    console.log('Migration completed successfully!');
    
  } catch (error) {
    // Rollback transaction on error
    await client.query('ROLLBACK');
    console.error('Migration failed:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run the migration
addFirebaseUidColumn()
  .then(() => {
    console.log('Firebase UID migration completed.');
    process.exit(0);
  })
  .catch(error => {
    console.error('Firebase UID migration failed:', error);
    process.exit(1);
  });