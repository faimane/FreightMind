// Apply integration tables migration
import { db } from '../db';
import { sql } from 'drizzle-orm';
import { integrationSystems, integrationCredentials, syncLogs, externalShipments, externalCustomers } from '../shared/schema';

async function applyIntegrationTables() {
  try {
    console.log('Starting integration tables migration...');

    // Create tables with raw SQL to ensure correct order
    await db.execute(sql`
      -- Create integration systems table
      CREATE TABLE IF NOT EXISTS integration_systems (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        description TEXT,
        logo_url TEXT,
        api_base_url TEXT,
        api_doc_url TEXT,
        requires_subdomain BOOLEAN DEFAULT FALSE,
        active BOOLEAN DEFAULT TRUE,
        config JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      -- Create integration credentials table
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

      -- Create sync logs table for tracking integration sync history
      CREATE TABLE IF NOT EXISTS sync_logs (
        id SERIAL PRIMARY KEY,
        credential_id INTEGER NOT NULL REFERENCES integration_credentials(id),
        status TEXT NOT NULL,
        records_processed INTEGER DEFAULT 0,
        records_created INTEGER DEFAULT 0,
        records_updated INTEGER DEFAULT 0,
        records_failed INTEGER DEFAULT 0,
        error_message TEXT,
        duration_ms INTEGER,
        started_at TIMESTAMP NOT NULL DEFAULT NOW(),
        completed_at TIMESTAMP
      );

      -- Create external shipments table for mapping external system shipments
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

      -- Create external customers table for mapping external system customers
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

      -- Create indexes for performance
      CREATE INDEX IF NOT EXISTS idx_integration_credentials_user_id ON integration_credentials(user_id);
      CREATE INDEX IF NOT EXISTS idx_integration_credentials_system_id ON integration_credentials(system_id);
      CREATE INDEX IF NOT EXISTS idx_sync_logs_credential_id ON sync_logs(credential_id);
      CREATE INDEX IF NOT EXISTS idx_external_shipments_shipment_id ON external_shipments(shipment_id);
      CREATE INDEX IF NOT EXISTS idx_external_customers_user_id ON external_customers(user_id);
    `);

    console.log('Integration tables created successfully!');
    
    // Seed initial supported systems
    const existingSystems = await db.query.integrationSystems.findMany();
    
    if (existingSystems.length === 0) {
      console.log('Seeding integration systems...');
      
      // Add systems via raw SQL to avoid ORM validation issues
      await db.execute(sql`
        INSERT INTO integration_systems 
        (name, type, description, logo_url, api_base_url, api_doc_url, requires_subdomain, active)
        VALUES 
        -- CRM Systems
        ('HubSpot', 'CRM', 'Full-featured CRM platform with marketing, sales, and service hubs', 'hubspot.png', 'https://api.hubapi.com', 'https://developers.hubspot.com/docs/api/overview', FALSE, TRUE),
        ('Salesforce', 'CRM', 'Leading cloud-based CRM software for businesses of all sizes', 'salesforce.png', 'https://login.salesforce.com', 'https://developer.salesforce.com/docs', FALSE, TRUE),
        ('Zoho CRM', 'CRM', 'Web-based CRM designed to attract, retain, and satisfy customers', 'zoho.png', 'https://accounts.zoho.com', 'https://www.zoho.com/crm/developer/docs/api/overview.html', TRUE, TRUE),
        ('Pipedrive', 'CRM', 'Sales CRM and pipeline management software', 'pipedrive.png', 'https://api.pipedrive.com', 'https://developers.pipedrive.com/docs/api/v1', FALSE, TRUE),
        
        -- LMS Systems (Logistics Management Systems)
        ('FleetOps', 'LMS', 'Fleet management and logistics operations platform', 'fleetops.png', 'https://api.fleetops.io', 'https://docs.fleetops.io', FALSE, TRUE),
        ('Samsara', 'LMS', 'Connected operations cloud for physical operations', 'samsara.png', 'https://api.samsara.com', 'https://developers.samsara.com/reference', FALSE, TRUE),
        ('Onfleet', 'LMS', 'Last mile delivery management software', 'onfleet.png', 'https://api.onfleet.com', 'https://docs.onfleet.com/reference', FALSE, TRUE),
        ('OpenTMS', 'LMS', 'Open-source transportation management system', 'opentms.png', 'https://api.opentms.org', 'https://docs.opentms.org', FALSE, TRUE),
        ('Odoo', 'LMS', 'Open source ERP and business management software', 'odoo.png', 'https://demo.odoo.com', 'https://www.odoo.com/documentation/15.0', TRUE, TRUE)
      `);
      
      console.log('Integration systems seeded successfully!');
    }

    console.log('Integration tables migration completed successfully!');
    return true;
  } catch (error) {
    console.error('Error applying integration tables migration:', error);
    throw error;
  }
}

// Execute the migration
applyIntegrationTables()
  .then(() => {
    console.log('✅ Integration tables migration completed');
    process.exit(0);
  })
  .catch(error => {
    console.error('❌ Integration tables migration failed:', error);
    process.exit(1);
  });