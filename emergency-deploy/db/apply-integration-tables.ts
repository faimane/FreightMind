import { db } from './index';
import { externalCustomers, externalShipments, integrationCredentials, integrationSystems, syncLogs } from '../shared/schema';
import { sql } from 'drizzle-orm';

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
      
      // Add HubSpot system
      await db.insert(integrationSystems).values([
        {
          name: 'HubSpot CRM',
          type: 'CRM',
          description: 'Full-featured CRM platform with marketing, sales, and service hubs',
          logoUrl: 'hubspot.png',
          apiBaseUrl: 'https://api.hubapi.com',
          apiDocUrl: 'https://developers.hubspot.com/docs/api/overview',
          authMethod: 'api_key',
          requiresApiSecret: true,
          requiresSubdomain: false,
          available: true
        },
        {
          name: 'Salesforce',
          type: 'CRM',
          description: 'Leading cloud-based CRM software for businesses of all sizes',
          logoUrl: 'salesforce.png',
          apiBaseUrl: 'https://login.salesforce.com',
          apiDocUrl: 'https://developer.salesforce.com/docs',
          authMethod: 'oauth',
          requiresApiSecret: true,
          requiresSubdomain: false,
          available: true
        },
        {
          name: 'Zoho CRM',
          type: 'CRM',
          description: 'Web-based CRM designed to attract, retain, and satisfy customers',
          logoUrl: 'zoho.png',
          apiBaseUrl: 'https://accounts.zoho.com',
          apiDocUrl: 'https://www.zoho.com/crm/developer/docs/api/overview.html',
          authMethod: 'oauth',
          requiresApiSecret: true,
          requiresSubdomain: true,
          available: true
        },
        {
          name: 'Pipedrive',
          type: 'CRM',
          description: 'Sales CRM and pipeline management software',
          logoUrl: 'pipedrive.png',
          apiBaseUrl: 'https://api.pipedrive.com',
          apiDocUrl: 'https://developers.pipedrive.com/docs/api/v1',
          authMethod: 'api_key',
          requiresApiSecret: false,
          requiresSubdomain: false,
          available: true
        },
        {
          name: 'FleetOps',
          type: 'LMS',
          description: 'Comprehensive fleet management and logistics tracking solution',
          logoUrl: 'fleet-ops.png',
          apiBaseUrl: 'https://api.fleetops.io',
          apiDocUrl: 'https://docs.fleetops.io',
          authMethod: 'api_key',
          requiresApiSecret: false,
          requiresSubdomain: false,
          available: true
        },
        {
          name: 'Samsara',
          type: 'LMS',
          description: 'Connected operations cloud for physical operations',
          logoUrl: 'samsara.png',
          apiBaseUrl: 'https://api.samsara.com',
          apiDocUrl: 'https://developers.samsara.com',
          authMethod: 'api_key',
          requiresApiSecret: false,
          requiresSubdomain: false,
          available: true
        },
        {
          name: 'Onfleet',
          type: 'LMS',
          description: 'Last-mile delivery management software',
          logoUrl: 'onfleet.png',
          apiBaseUrl: 'https://onfleet.com/api',
          apiDocUrl: 'https://docs.onfleet.com',
          authMethod: 'api_key',
          requiresApiSecret: false,
          requiresSubdomain: false,
          available: true
        },
        {
          name: 'OpenTMS',
          type: 'LMS',
          description: 'Open-source transportation management system',
          logoUrl: 'opentms.png',
          apiBaseUrl: 'https://api.opentms.org',
          apiDocUrl: 'https://docs.opentms.org',
          authMethod: 'api_key',
          requiresApiSecret: false,
          requiresSubdomain: false,
          available: true
        },
        {
          name: 'Odoo',
          type: 'LMS',
          description: 'Open-source business management suite with logistics modules',
          logoUrl: 'odoo.png',
          apiBaseUrl: 'https://{subdomain}.odoo.com',
          apiDocUrl: 'https://www.odoo.com/documentation',
          authMethod: 'api_key',
          requiresApiSecret: false,
          requiresSubdomain: true,
          available: true
        }
      ]);
      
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

export default applyIntegrationTables;