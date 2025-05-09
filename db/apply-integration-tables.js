const { db } = require('./index');
const { sql } = require('drizzle-orm');

async function applyIntegrationTables() {
  console.log('Creating integration tables...');
  
  try {
    // Create the tables
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS integration_systems (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        description TEXT,
        logo_url TEXT,
        api_base_url TEXT,
        api_doc_url TEXT,
        auth_method TEXT NOT NULL DEFAULT 'api_key',
        requires_subdomain BOOLEAN NOT NULL DEFAULT FALSE,
        requires_api_secret BOOLEAN NOT NULL DEFAULT FALSE,
        available BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS integration_credentials (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        system_id INTEGER NOT NULL REFERENCES integration_systems(id),
        api_key TEXT NOT NULL,
        api_secret TEXT,
        subdomain TEXT,
        custom_endpoint TEXT,
        active BOOLEAN DEFAULT TRUE,
        last_synced_at TIMESTAMP,
        settings JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS external_shipments (
        id SERIAL PRIMARY KEY,
        external_id TEXT NOT NULL,
        system_id INTEGER NOT NULL REFERENCES integration_systems(id),
        shipment_id INTEGER REFERENCES shipments(id),
        data JSONB NOT NULL,
        synced BOOLEAN DEFAULT FALSE,
        last_synced_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT idx_external_shipments_external_id_system UNIQUE(external_id, system_id)
      );
      CREATE INDEX IF NOT EXISTS idx_external_shipments_shipment_id ON external_shipments(shipment_id);

      CREATE TABLE IF NOT EXISTS external_customers (
        id SERIAL PRIMARY KEY,
        external_id TEXT NOT NULL,
        system_id INTEGER NOT NULL REFERENCES integration_systems(id),
        user_id INTEGER REFERENCES users(id),
        data JSONB NOT NULL,
        synced BOOLEAN DEFAULT FALSE,
        last_synced_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        CONSTRAINT idx_external_customers_external_id_system UNIQUE(external_id, system_id)
      );
      CREATE INDEX IF NOT EXISTS idx_external_customers_user_id ON external_customers(user_id);

      CREATE TABLE IF NOT EXISTS sync_logs (
        id SERIAL PRIMARY KEY,
        credential_id INTEGER NOT NULL REFERENCES integration_credentials(id),
        action TEXT NOT NULL,
        status TEXT NOT NULL,
        message TEXT,
        records_processed INTEGER,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    console.log('Integration tables created successfully!');
    
    // Seed initial supported systems
    const existingSystems = await db.query.integrationSystems.findMany();
    
    if (existingSystems.length === 0) {
      console.log('Seeding integration systems...');
      
      // Add systems via raw SQL to avoid ORM validation issues
      await db.execute(sql`
        INSERT INTO integration_systems 
        (name, type, description, logo_url, api_base_url, api_doc_url, auth_method, requires_api_secret, requires_subdomain, available)
        VALUES 
        ('HubSpot CRM', 'CRM', 'Full-featured CRM platform with marketing, sales, and service hubs', 'hubspot.png', 'https://api.hubapi.com', 'https://developers.hubspot.com/docs/api/overview', 'api_key', TRUE, FALSE, TRUE),
        ('Salesforce', 'CRM', 'Leading cloud-based CRM software for businesses of all sizes', 'salesforce.png', 'https://login.salesforce.com', 'https://developer.salesforce.com/docs', 'oauth', TRUE, FALSE, TRUE),
        ('Zoho CRM', 'CRM', 'Web-based CRM designed to attract, retain, and satisfy customers', 'zoho.png', 'https://accounts.zoho.com', 'https://www.zoho.com/crm/developer/docs/api/overview.html', 'oauth', TRUE, TRUE, TRUE),
        ('Pipedrive', 'CRM', 'Sales CRM and pipeline management software', 'pipedrive.png', 'https://api.pipedrive.com', 'https://developers.pipedrive.com/docs/api/v1', 'api_key', FALSE, FALSE, TRUE),
        ('FleetOps', 'LMS', 'Comprehensive fleet management and logistics tracking solution', 'fleet-ops.png', 'https://api.fleetops.io', 'https://docs.fleetops.io', 'api_key', FALSE, FALSE, TRUE),
        ('Samsara', 'LMS', 'Connected operations cloud for physical operations', 'samsara.png', 'https://api.samsara.com', 'https://developers.samsara.com', 'api_key', FALSE, FALSE, TRUE),
        ('Onfleet', 'LMS', 'Last-mile delivery management software', 'onfleet.png', 'https://onfleet.com/api', 'https://docs.onfleet.com', 'api_key', FALSE, FALSE, TRUE),
        ('OpenTMS', 'LMS', 'Open-source transportation management system', 'opentms.png', 'https://api.opentms.org', 'https://docs.opentms.org', 'api_key', FALSE, FALSE, TRUE),
        ('Odoo', 'LMS', 'Open-source business management suite with logistics modules', 'odoo.png', 'https://{subdomain}.odoo.com', 'https://www.odoo.com/documentation', 'api_key', FALSE, TRUE, TRUE)
      `);
      
      console.log('Integration systems seeded successfully!');
    } else {
      console.log(`Found ${existingSystems.length} existing systems, skipping seed.`);
    }
    
    console.log('Integration tables setup completed successfully!');

  } catch (error) {
    console.error('Error applying integration tables:', error);
    throw error;
  }
}

// Run the script directly if executed directly
if (require.main === module) {
  applyIntegrationTables()
    .then(() => {
      console.log('Integration tables setup complete');
      process.exit(0);
    })
    .catch(err => {
      console.error('Error setting up integration tables:', err);
      process.exit(1);
    });
}

module.exports = applyIntegrationTables;