import { db } from '../index';
import { sql } from 'drizzle-orm';

/**
 * Add missing device_type column to user_devices table
 * This resolves the database schema error shown in server logs
 */
async function addDeviceTypeColumn() {
  console.log('Adding device_type column to user_devices table...');
  
  try {
    // First check if the column already exists
    const checkResult = await db.execute(sql`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_devices' AND column_name = 'device_type'
      ) as column_exists
    `);
    
    // Check if the column exists
    const columnExists = checkResult.rows && checkResult.rows[0] && (checkResult.rows[0] as any).column_exists === true;
    
    // If the column doesn't exist, add it
    if (!columnExists) {
      await db.execute(sql`
        ALTER TABLE user_devices 
        ADD COLUMN IF NOT EXISTS device_type TEXT NOT NULL DEFAULT 'unknown'
      `);
      console.log('✅ Successfully added device_type column to user_devices table.');
    } else {
      console.log('Column device_type already exists in user_devices table.');
    }
  } catch (error) {
    console.error('Error adding device_type column:', error);
    throw error;
  }
}

// Run the migration
addDeviceTypeColumn()
  .then(() => {
    console.log('Migration completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });