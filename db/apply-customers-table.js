import { pool } from './index.js';

async function applyCustomersTable() {
  const client = await pool.connect();
  
  try {
    console.log('Applying customers table schema...');
    
    // Check if the table already exists
    const checkTableResult = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = 'customers'
      );
    `);
    
    if (checkTableResult.rows[0].exists) {
      console.log('Customers table already exists, skipping creation');
      return;
    }
    
    // Create the customers table
    await client.query(`
      CREATE TABLE customers (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        company TEXT,
        address TEXT,
        city TEXT,
        state TEXT,
        country TEXT,
        postal_code TEXT,
        contact_person TEXT,
        type TEXT NOT NULL DEFAULT 'individual',
        notes TEXT,
        user_id INTEGER REFERENCES users(id),
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        external_id TEXT,
        external_system_id INTEGER REFERENCES integration_systems(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
      );
      
      CREATE INDEX idx_customers_name ON customers (name);
      CREATE INDEX idx_customers_email ON customers (email);
      CREATE INDEX idx_customers_user_id ON customers (user_id);
      CREATE INDEX idx_customers_external_id ON customers (external_id);
    `);
    
    console.log('Customers table created successfully');
    
    // Add a demo customer for testing
    await client.query(`
      INSERT INTO customers (name, email, phone, company, type)
      VALUES ('Demo Company', 'contact@democompany.com', '+1-555-123-4567', 'Demo Corporation', 'business');
    `);
    
    console.log('Added demo customer for testing');
    
  } catch (error) {
    console.error('Error applying customers table schema:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run the migration
applyCustomersTable()
  .then(() => {
    console.log('Migration completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });