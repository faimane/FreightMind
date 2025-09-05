/**
 * Script to apply comprehensive fleet management schema to the database
 */
import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

/**
 * Apply the fleet management schema changes
 */
async function applyFleetSchema() {
  const client = await pool.connect();
  
  try {
    console.log('Creating fleet management tables...');
    
    // Create vehicles table
    await client.query(`
      CREATE TABLE IF NOT EXISTS vehicles (
        id SERIAL PRIMARY KEY,
        vehicle_id VARCHAR(50) UNIQUE NOT NULL,
        license_plate VARCHAR(50) UNIQUE NOT NULL,
        make VARCHAR(100) NOT NULL,
        model VARCHAR(100) NOT NULL,
        year INTEGER NOT NULL,
        type VARCHAR(50) NOT NULL CHECK (type IN ('truck', 'van', 'trailer', 'container')),
        capacity DECIMAL(10,2) NOT NULL DEFAULT 0,
        fuel_type VARCHAR(50) NOT NULL CHECK (fuel_type IN ('diesel', 'petrol', 'electric', 'hybrid')),
        status VARCHAR(50) NOT NULL DEFAULT 'available' CHECK (status IN ('active', 'maintenance', 'out_of_service', 'available')),
        current_location TEXT,
        latitude DECIMAL(10,8),
        longitude DECIMAL(11,8),
        driver_id INTEGER,
        last_maintenance_date DATE,
        next_maintenance_date DATE,
        mileage INTEGER DEFAULT 0,
        fuel_efficiency DECIMAL(5,2) DEFAULT 0,
        insurance_expiry DATE,
        registration_expiry DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create drivers table
    await client.query(`
      CREATE TABLE IF NOT EXISTS drivers (
        id SERIAL PRIMARY KEY,
        driver_id VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(50) NOT NULL,
        license_number VARCHAR(100) UNIQUE NOT NULL,
        license_class VARCHAR(50) NOT NULL,
        license_expiry DATE NOT NULL,
        date_of_birth DATE NOT NULL,
        address TEXT NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave', 'suspended')),
        current_vehicle_id INTEGER,
        total_miles INTEGER DEFAULT 0,
        safety_score INTEGER DEFAULT 100 CHECK (safety_score >= 0 AND safety_score <= 100),
        performance_rating INTEGER DEFAULT 5 CHECK (performance_rating >= 1 AND performance_rating <= 5),
        medical_cert_expiry DATE,
        emergency_contact VARCHAR(255) NOT NULL,
        emergency_phone VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Add foreign key constraints after tables are created
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'vehicles_driver_id_fkey'
        ) THEN
          ALTER TABLE vehicles ADD CONSTRAINT vehicles_driver_id_fkey 
          FOREIGN KEY (driver_id) REFERENCES drivers(id);
        END IF;
      END $$;
    `);

    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.table_constraints 
          WHERE constraint_name = 'drivers_current_vehicle_id_fkey'
        ) THEN
          ALTER TABLE drivers ADD CONSTRAINT drivers_current_vehicle_id_fkey 
          FOREIGN KEY (current_vehicle_id) REFERENCES vehicles(id);
        END IF;
      END $$;
    `);

    // Create maintenance_records table
    await client.query(`
      CREATE TABLE IF NOT EXISTS maintenance_records (
        id SERIAL PRIMARY KEY,
        vehicle_id INTEGER NOT NULL,
        type VARCHAR(50) NOT NULL CHECK (type IN ('routine', 'repair', 'inspection', 'emergency')),
        description TEXT NOT NULL,
        cost DECIMAL(10,2) NOT NULL DEFAULT 0,
        performed_by VARCHAR(255) NOT NULL,
        performed_date DATE NOT NULL,
        next_service_date DATE,
        parts_replaced TEXT,
        labor_hours DECIMAL(5,2) DEFAULT 0,
        status VARCHAR(50) NOT NULL DEFAULT 'completed' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create vehicle_location_history table for GPS tracking
    await client.query(`
      CREATE TABLE IF NOT EXISTS vehicle_location_history (
        id SERIAL PRIMARY KEY,
        vehicle_id INTEGER NOT NULL,
        latitude DECIMAL(10,8) NOT NULL,
        longitude DECIMAL(11,8) NOT NULL,
        location_name TEXT,
        speed DECIMAL(5,2) DEFAULT 0,
        heading INTEGER DEFAULT 0 CHECK (heading >= 0 AND heading <= 360),
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create driver_performance_logs table
    await client.query(`
      CREATE TABLE IF NOT EXISTS driver_performance_logs (
        id SERIAL PRIMARY KEY,
        driver_id INTEGER NOT NULL,
        metric_type VARCHAR(50) NOT NULL CHECK (metric_type IN ('safety_score', 'fuel_efficiency', 'delivery_time', 'customer_rating')),
        metric_value DECIMAL(10,2) NOT NULL,
        recorded_date DATE NOT NULL DEFAULT CURRENT_DATE,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create vehicle_fuel_logs table
    await client.query(`
      CREATE TABLE IF NOT EXISTS vehicle_fuel_logs (
        id SERIAL PRIMARY KEY,
        vehicle_id INTEGER NOT NULL,
        fuel_amount DECIMAL(8,2) NOT NULL,
        fuel_cost DECIMAL(10,2) NOT NULL,
        odometer_reading INTEGER NOT NULL,
        fuel_station VARCHAR(255),
        driver_id INTEGER,
        fill_date DATE NOT NULL DEFAULT CURRENT_DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create indexes for better performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_vehicles_status ON vehicles(status);
      CREATE INDEX IF NOT EXISTS idx_vehicles_driver_id ON vehicles(driver_id);
      CREATE INDEX IF NOT EXISTS idx_vehicles_location ON vehicles(latitude, longitude);
      CREATE INDEX IF NOT EXISTS idx_drivers_status ON drivers(status);
      CREATE INDEX IF NOT EXISTS idx_drivers_current_vehicle ON drivers(current_vehicle_id);
      CREATE INDEX IF NOT EXISTS idx_maintenance_vehicle_id ON maintenance_records(vehicle_id);
      CREATE INDEX IF NOT EXISTS idx_maintenance_date ON maintenance_records(performed_date);
      CREATE INDEX IF NOT EXISTS idx_location_history_vehicle ON vehicle_location_history(vehicle_id);
      CREATE INDEX IF NOT EXISTS idx_location_history_time ON vehicle_location_history(recorded_at);
      CREATE INDEX IF NOT EXISTS idx_driver_performance_driver ON driver_performance_logs(driver_id);
      CREATE INDEX IF NOT EXISTS idx_fuel_logs_vehicle ON vehicle_fuel_logs(vehicle_id);
    `);

    // Add triggers for updating timestamps
    await client.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);

    await client.query(`
      DROP TRIGGER IF EXISTS update_vehicles_updated_at ON vehicles;
      CREATE TRIGGER update_vehicles_updated_at
        BEFORE UPDATE ON vehicles
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);

    await client.query(`
      DROP TRIGGER IF EXISTS update_drivers_updated_at ON drivers;
      CREATE TRIGGER update_drivers_updated_at
        BEFORE UPDATE ON drivers
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);

    // Insert sample fleet data for development
    await client.query(`
      INSERT INTO drivers (driver_id, name, email, phone, license_number, license_class, license_expiry, date_of_birth, address, status, total_miles, safety_score, performance_rating, emergency_contact, emergency_phone)
      VALUES 
        ('DRV-001', 'Hans Mueller', 'hans.mueller@freightmind.com', '+49-123-456-789', 'DE123456789', 'CE', '2026-12-31', '1980-05-15', 'Berliner Str. 123, 10115 Berlin', 'active', 125000, 98, 5, 'Maria Mueller', '+49-123-456-790'),
        ('DRV-002', 'Erik Andersson', 'erik.andersson@freightmind.com', '+46-234-567-890', 'SE987654321', 'CE', '2025-08-20', '1975-11-22', 'Stockholmsgatan 45, 11122 Stockholm', 'active', 180000, 95, 4, 'Anna Andersson', '+46-234-567-891'),
        ('DRV-003', 'Pierre Dubois', 'pierre.dubois@freightmind.com', '+33-345-678-901', 'FR456789123', 'CE', '2027-03-15', '1982-09-08', 'Rue de la Paix 78, 75002 Paris', 'active', 95000, 92, 5, 'Sophie Dubois', '+33-345-678-902'),
        ('DRV-004', 'Marco Rossi', 'marco.rossi@freightmind.com', '+39-456-789-012', 'IT789123456', 'CE', '2025-11-30', '1978-03-12', 'Via Roma 234, 00184 Roma', 'on_leave', 165000, 89, 4, 'Giulia Rossi', '+39-456-789-013'),
        ('DRV-005', 'Jan Kowalski', 'jan.kowalski@freightmind.com', '+48-567-890-123', 'PL321654987', 'B', '2026-07-10', '1985-12-03', 'Marszałkowska 12, 00-026 Warszawa', 'active', 45000, 96, 5, 'Anna Kowalska', '+48-567-890-124')
      ON CONFLICT (driver_id) DO NOTHING;
    `);

    await client.query(`
      INSERT INTO vehicles (vehicle_id, license_plate, make, model, year, type, capacity, fuel_type, status, mileage, fuel_efficiency, current_location)
      VALUES 
        ('VEH-001', 'FLT-001', 'Mercedes', 'Actros 1845', 2022, 'truck', 25.5, 'diesel', 'active', 85000, 8.5, 'Loading Dock A'),
        ('VEH-002', 'FLT-002', 'Volvo', 'FH16', 2021, 'truck', 28.0, 'diesel', 'active', 92000, 9.2, 'Route to Berlin'),
        ('VEH-003', 'FLT-003', 'MAN', 'TGX 26.480', 2023, 'truck', 30.0, 'diesel', 'maintenance', 45000, 8.8, 'Service Center'),
        ('VEH-004', 'FLT-004', 'Scania', 'R 450', 2022, 'truck', 26.5, 'diesel', 'available', 78000, 9.0, 'Main Depot'),
        ('VEH-005', 'FLT-005', 'Mercedes', 'Sprinter 516', 2023, 'van', 3.5, 'diesel', 'active', 25000, 7.5, 'City Center')
      ON CONFLICT (vehicle_id) DO NOTHING;
    `);

    // Assign some drivers to vehicles
    await client.query(`
      UPDATE vehicles SET driver_id = (SELECT id FROM drivers WHERE driver_id = 'DRV-001') WHERE vehicle_id = 'VEH-001';
      UPDATE vehicles SET driver_id = (SELECT id FROM drivers WHERE driver_id = 'DRV-002') WHERE vehicle_id = 'VEH-002';
      UPDATE vehicles SET driver_id = (SELECT id FROM drivers WHERE driver_id = 'DRV-005') WHERE vehicle_id = 'VEH-005';
    `);

    await client.query(`
      UPDATE drivers SET current_vehicle_id = (SELECT id FROM vehicles WHERE vehicle_id = 'VEH-001') WHERE driver_id = 'DRV-001';
      UPDATE drivers SET current_vehicle_id = (SELECT id FROM vehicles WHERE vehicle_id = 'VEH-002') WHERE driver_id = 'DRV-002';
      UPDATE drivers SET current_vehicle_id = (SELECT id FROM vehicles WHERE vehicle_id = 'VEH-005') WHERE driver_id = 'DRV-005';
    `);

    // Insert sample maintenance records
    await client.query(`
      INSERT INTO maintenance_records (vehicle_id, type, description, cost, performed_by, performed_date, next_service_date, labor_hours, status)
      VALUES 
        ((SELECT id FROM vehicles WHERE vehicle_id = 'VEH-001'), 'routine', 'Regular service and oil change', 450.00, 'Service Team Alpha', '2024-12-15', '2025-06-15', 3.5, 'completed'),
        ((SELECT id FROM vehicles WHERE vehicle_id = 'VEH-002'), 'repair', 'Brake pad replacement', 320.00, 'Service Team Beta', '2024-12-10', '2025-03-10', 2.0, 'completed'),
        ((SELECT id FROM vehicles WHERE vehicle_id = 'VEH-003'), 'inspection', 'Annual safety inspection', 180.00, 'Certified Inspector', '2024-12-20', '2025-12-20', 1.5, 'in_progress'),
        ((SELECT id FROM vehicles WHERE vehicle_id = 'VEH-004'), 'routine', 'Tire rotation and alignment', 280.00, 'Service Team Gamma', '2024-12-05', '2025-04-05', 2.5, 'completed'),
        ((SELECT id FROM vehicles WHERE vehicle_id = 'VEH-005'), 'routine', 'General maintenance check', 220.00, 'Service Team Alpha', '2024-12-18', '2025-05-18', 2.0, 'completed')
      ON CONFLICT DO NOTHING;
    `);

    // Insert sample location history for GPS tracking demo
    await client.query(`
      INSERT INTO vehicle_location_history (vehicle_id, latitude, longitude, location_name, speed, heading)
      VALUES 
        ((SELECT id FROM vehicles WHERE vehicle_id = 'VEH-001'), 52.5200, 13.4050, 'Berlin, Germany', 65.5, 90),
        ((SELECT id FROM vehicles WHERE vehicle_id = 'VEH-002'), 59.3293, 18.0686, 'Stockholm, Sweden', 72.0, 180),
        ((SELECT id FROM vehicles WHERE vehicle_id = 'VEH-003'), 52.5200, 13.4050, 'Berlin Service Center', 0.0, 0),
        ((SELECT id FROM vehicles WHERE vehicle_id = 'VEH-004'), 52.5200, 13.4050, 'Main Depot Berlin', 0.0, 0),
        ((SELECT id FROM vehicles WHERE vehicle_id = 'VEH-005'), 52.5170, 13.3888, 'Berlin City Center', 35.0, 45)
      ON CONFLICT DO NOTHING;
    `);

    console.log('Fleet management schema applied successfully!');
    console.log('Created tables: vehicles, drivers, maintenance_records, vehicle_location_history, driver_performance_logs, vehicle_fuel_logs');
    console.log('Added sample data for demonstration');
    
  } catch (error) {
    console.error('Error applying fleet schema:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run the migration if this file is executed directly
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (import.meta.url === `file://${process.argv[1]}`) {
  applyFleetSchema()
    .then(() => {
      console.log('Fleet schema migration completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Fleet schema migration failed:', error);
      process.exit(1);
    });
}

export { applyFleetSchema };