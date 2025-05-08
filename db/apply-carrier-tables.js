import 'dotenv/config';
import pg from 'pg';
const { Pool } = pg;

async function applyCarrierTables() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL
  });

  try {
    console.log('Connected to the database');
    
    // Start a transaction
    await pool.query('BEGIN');
    
    console.log('Creating carriers table');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS carriers (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        contact_email TEXT NOT NULL,
        contact_phone TEXT,
        company_size TEXT,
        fleet_size INTEGER,
        based_location_id INTEGER REFERENCES locations(id),
        service_areas TEXT,
        service_types TEXT,
        specialities TEXT,
        availability_status TEXT NOT NULL DEFAULT 'available',
        rating_average REAL DEFAULT 0,
        rating_count INTEGER DEFAULT 0,
        user_id INTEGER REFERENCES users(id),
        is_verified BOOLEAN NOT NULL DEFAULT false,
        is_active BOOLEAN NOT NULL DEFAULT true,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_carriers_name ON carriers(name);
      CREATE INDEX IF NOT EXISTS idx_carriers_availability_status ON carriers(availability_status);
      CREATE INDEX IF NOT EXISTS idx_carriers_service_types ON carriers(service_types);
      CREATE INDEX IF NOT EXISTS idx_carriers_based_location_id ON carriers(based_location_id);
      CREATE INDEX IF NOT EXISTS idx_carriers_user_id ON carriers(user_id);
    `);
    
    console.log('Creating carrier_vehicles table');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS carrier_vehicles (
        id SERIAL PRIMARY KEY,
        carrier_id INTEGER NOT NULL REFERENCES carriers(id),
        type TEXT NOT NULL,
        model TEXT,
        capacity REAL,
        max_weight REAL,
        license_plate TEXT,
        manufacturing_year INTEGER,
        features TEXT,
        status TEXT NOT NULL DEFAULT 'active',
        current_location_id INTEGER REFERENCES locations(id),
        last_location_update_time TIMESTAMP,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_carrier_vehicles_carrier_id ON carrier_vehicles(carrier_id);
      CREATE INDEX IF NOT EXISTS idx_carrier_vehicles_status ON carrier_vehicles(status);
      CREATE INDEX IF NOT EXISTS idx_carrier_vehicles_type ON carrier_vehicles(type);
      CREATE INDEX IF NOT EXISTS idx_carrier_vehicles_current_location_id ON carrier_vehicles(current_location_id);
    `);
    
    console.log('Creating freight_matches table');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS freight_matches (
        id SERIAL PRIMARY KEY,
        shipment_id INTEGER NOT NULL REFERENCES shipments(id),
        carrier_id INTEGER NOT NULL REFERENCES carriers(id),
        status TEXT NOT NULL DEFAULT 'pending',
        match_score REAL,
        match_reason TEXT,
        propose_at TIMESTAMP NOT NULL DEFAULT NOW(),
        responded_at TIMESTAMP,
        completed_at TIMESTAMP,
        price DECIMAL(10, 2),
        currency TEXT DEFAULT 'USD',
        notes TEXT,
        metadata JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_freight_matches_shipment_id ON freight_matches(shipment_id);
      CREATE INDEX IF NOT EXISTS idx_freight_matches_carrier_id ON freight_matches(carrier_id);
      CREATE INDEX IF NOT EXISTS idx_freight_matches_status ON freight_matches(status);
      CREATE INDEX IF NOT EXISTS idx_freight_matches_match_score ON freight_matches(match_score);
    `);
    
    console.log('Creating carrier_reviews table');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS carrier_reviews (
        id SERIAL PRIMARY KEY,
        carrier_id INTEGER NOT NULL REFERENCES carriers(id),
        user_id INTEGER NOT NULL REFERENCES users(id),
        shipment_id INTEGER NOT NULL REFERENCES shipments(id),
        rating INTEGER NOT NULL,
        review TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_carrier_reviews_carrier_id ON carrier_reviews(carrier_id);
      CREATE INDEX IF NOT EXISTS idx_carrier_reviews_user_id ON carrier_reviews(user_id);
      CREATE INDEX IF NOT EXISTS idx_carrier_reviews_shipment_id ON carrier_reviews(shipment_id);
    `);
    
    // Commit the transaction
    await pool.query('COMMIT');
    console.log('All tables have been created successfully');
  } catch (error) {
    // Rollback the transaction if an error occurs
    await pool.query('ROLLBACK');
    console.error('Error creating tables:', error);
  } finally {
    // Close the connection
    await pool.end();
    console.log('Database connection closed');
  }
}

applyCarrierTables();