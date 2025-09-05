import { pool } from './index.js';

async function addCustomerIdToShipments() {
  const client = await pool.connect();
  
  try {
    console.log('Adding customerId to shipments table...');
    
    // Check if the column already exists
    const checkColumnResult = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.columns 
        WHERE table_schema = 'public'
        AND table_name = 'shipments'
        AND column_name = 'customer_id'
      );
    `);
    
    if (checkColumnResult.rows[0].exists) {
      console.log('customer_id column already exists, skipping');
      return;
    }
    
    // Add the customerId column
    await client.query(`
      ALTER TABLE shipments 
      ADD COLUMN customer_id INTEGER REFERENCES customers(id);
      
      CREATE INDEX idx_shipments_customer_id ON shipments(customer_id);
    `);
    
    console.log('customer_id column added to shipments table successfully');
    
  } catch (error) {
    console.error('Error adding customer_id to shipments table:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run the migration
addCustomerIdToShipments()
  .then(() => {
    console.log('Migration completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });