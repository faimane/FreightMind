import pg from 'pg';
import dotenv from 'dotenv';

const { Pool } = pg;
dotenv.config();

async function applyVehicleManagementTables() {
  // Connect to the database
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });

  try {
    // Start a transaction
    await pool.query('BEGIN');

    console.log('Creating vehicle management tables...');

    // Create vehicle_categories table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS vehicle_categories (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        description TEXT,
        max_capacity REAL,
        max_weight REAL,
        features TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    console.log('Created vehicle_categories table');

    // Alter carrier_vehicles table to add new columns
    await pool.query(`
      ALTER TABLE carrier_vehicles 
      ADD COLUMN IF NOT EXISTS admin_user_id INTEGER REFERENCES users(id),
      ADD COLUMN IF NOT EXISTS category_id INTEGER REFERENCES vehicle_categories(id),
      ADD COLUMN IF NOT EXISTS tracking_enabled BOOLEAN NOT NULL DEFAULT TRUE;
    `);
    console.log('Modified carrier_vehicles table');

    // Create shipment_vehicle_assignments table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS shipment_vehicle_assignments (
        id SERIAL PRIMARY KEY,
        shipment_id INTEGER NOT NULL REFERENCES shipments(id),
        vehicle_id INTEGER NOT NULL REFERENCES carrier_vehicles(id),
        assigned_by INTEGER NOT NULL REFERENCES users(id),
        assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        status TEXT NOT NULL DEFAULT 'active',
        priority INTEGER DEFAULT 0,
        start_time TIMESTAMPTZ,
        end_time TIMESTAMPTZ,
        notes TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    console.log('Created shipment_vehicle_assignments table');

    // Create indexes for efficient querying
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_vehicle_categories_name ON vehicle_categories(name);
      CREATE INDEX IF NOT EXISTS idx_carrier_vehicles_admin_user_id ON carrier_vehicles(admin_user_id);
      CREATE INDEX IF NOT EXISTS idx_carrier_vehicles_category_id ON carrier_vehicles(category_id);
      CREATE INDEX IF NOT EXISTS idx_shipment_vehicle_assignments_shipment_id ON shipment_vehicle_assignments(shipment_id);
      CREATE INDEX IF NOT EXISTS idx_shipment_vehicle_assignments_vehicle_id ON shipment_vehicle_assignments(vehicle_id);
      CREATE INDEX IF NOT EXISTS idx_shipment_vehicle_assignments_assigned_by ON shipment_vehicle_assignments(assigned_by);
      CREATE INDEX IF NOT EXISTS idx_shipment_vehicle_assignments_status ON shipment_vehicle_assignments(status);
    `);
    console.log('Created indexes for the new tables');

    // Insert default vehicle categories
    await pool.query(`
      INSERT INTO vehicle_categories (name, description, max_capacity, max_weight, features)
      VALUES 
        ('Small Truck', 'Small delivery truck for urban deliveries', 10, 3500, '["GPS", "Temperature Control"]'),
        ('Medium Truck', 'Medium sized truck for regional deliveries', 25, 12000, '["GPS", "Temperature Control", "Lift Gate"]'),
        ('Large Truck', 'Large truck for long-haul deliveries', 40, 25000, '["GPS", "Sleeper Cab", "Lift Gate"]'),
        ('Van', 'Delivery van for small packages', 5, 1500, '["GPS"]'),
        ('Refrigerated', 'Refrigerated truck for cold chain logistics', 20, 15000, '["GPS", "Advanced Temperature Control", "Monitoring"]')
      ON CONFLICT (name) DO NOTHING;
    `);
    console.log('Inserted default vehicle categories');

    // Commit the transaction
    await pool.query('COMMIT');
    console.log('Successfully applied vehicle management tables!');

  } catch (error) {
    // Rollback the transaction in case of error
    await pool.query('ROLLBACK');
    console.error('Error applying vehicle management tables:', error);
    throw error;
  } finally {
    // End the pool
    await pool.end();
  }
}

// Run the migration
applyVehicleManagementTables().catch(err => {
  console.error('Failed to apply vehicle management tables:', err);
  process.exit(1);
});