/**
 * Setup integration tables for demonstrating the integration data flow
 */
import pg from 'pg';
const { Pool } = pg;

async function setupIntegrationTables() {
  console.log('Setting up integration tables...');

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL
  });

  try {
    // Create integrationSystems table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS integration_systems (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(50) NOT NULL,
        description TEXT,
        logo_url VARCHAR(255),
        website VARCHAR(255),
        docs_url VARCHAR(255),
        requires_subdomain BOOLEAN DEFAULT FALSE,
        active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create integrationCredentials table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS integration_credentials (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL,
        system_id INTEGER NOT NULL,
        api_key VARCHAR(255) NOT NULL,
        api_secret VARCHAR(255),
        subdomain VARCHAR(255),
        custom_endpoint VARCHAR(255),
        active BOOLEAN DEFAULT TRUE,
        settings JSONB DEFAULT '{}'::JSONB,
        last_synced_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (system_id) REFERENCES integration_systems(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Create integrationSyncLogs table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS integration_sync_logs (
        id SERIAL PRIMARY KEY,
        credential_id INTEGER NOT NULL,
        sync_type VARCHAR(50) NOT NULL,
        status VARCHAR(50) NOT NULL,
        records_processed INTEGER DEFAULT 0,
        records_created INTEGER DEFAULT 0,
        records_updated INTEGER DEFAULT 0,
        records_failed INTEGER DEFAULT 0,
        error_message TEXT,
        details JSONB DEFAULT '{}'::JSONB,
        started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP WITH TIME ZONE,
        duration INTEGER,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (credential_id) REFERENCES integration_credentials(id) ON DELETE CASCADE
      )
    `);

    // Create externalData table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS external_data (
        id SERIAL PRIMARY KEY,
        system_id INTEGER NOT NULL,
        external_id VARCHAR(255) NOT NULL,
        data_type VARCHAR(50) NOT NULL,
        data JSONB NOT NULL,
        user_id INTEGER NOT NULL,
        synced_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (system_id) REFERENCES integration_systems(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(system_id, external_id, data_type)
      )
    `);

    // Seed integration systems
    // First check if we already have systems
    const { rows: existingSystems } = await pool.query('SELECT COUNT(*) FROM integration_systems');
    
    if (parseInt(existingSystems[0].count) === 0) {
      console.log('Seeding integration systems...');
      
      // LMS systems
      await pool.query(`
        INSERT INTO integration_systems (name, type, description, requires_subdomain, active)
        VALUES 
          ('FleetOps', 'LMS', 'Fleet operations management system for tracking vehicles and shipments', true, true),
          ('Samsara', 'LMS', 'IoT platform for fleet management and logistics', false, true),
          ('Onfleet', 'LMS', 'Last mile delivery management software', false, true),
          ('OpenTMS', 'LMS', 'Open source transportation management system', false, true),
          ('Odoo', 'LMS', 'Enterprise resource planning with logistics modules', true, true)
      `);

      // CRM systems
      await pool.query(`
        INSERT INTO integration_systems (name, type, description, requires_subdomain, active)
        VALUES 
          ('HubSpot', 'CRM', 'Customer relationship management platform', false, true),
          ('Salesforce', 'CRM', 'Enterprise CRM platform', true, true),
          ('Zoho', 'CRM', 'Web-based CRM solution', true, true),
          ('Pipedrive', 'CRM', 'Sales pipeline management tool', false, true)
      `);

      console.log('Integration systems seeded successfully');
    } else {
      console.log('Integration systems already exist, skipping seed');
    }

    console.log('Integration tables setup completed successfully');
  } catch (error) {
    console.error('Error setting up integration tables:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run the setup
setupIntegrationTables()
  .then(() => {
    console.log('Setup completed successfully!');
    process.exit(0);
  })
  .catch(error => {
    console.error('Setup failed:', error);
    process.exit(1);
  });