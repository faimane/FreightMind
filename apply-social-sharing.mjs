import { db } from './db/index.js';

// Workaround for ESM in case the above import fails
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const dbFallback = require('./db/index.js');
import { sql } from 'drizzle-orm';

async function applySocialSharingTables() {
  console.log('Creating social sharing tables...');
  
  // Use fallback db if the import fails
  const dbToUse = db || dbFallback.db;
  
  try {
    // Create tables for social sharing templates and history
    await dbToUse.execute(sql`
      CREATE TABLE IF NOT EXISTS social_share_templates (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        platform TEXT NOT NULL,
        template_text TEXT NOT NULL,
        milestone_type TEXT NOT NULL,
        is_default BOOLEAN NOT NULL DEFAULT FALSE,
        created_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS social_share_history (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        shipment_id INTEGER NOT NULL REFERENCES shipments(id),
        template_id INTEGER REFERENCES social_share_templates(id),
        platform TEXT NOT NULL,
        milestone_type TEXT NOT NULL,
        share_message TEXT NOT NULL,
        share_url TEXT,
        share_status TEXT NOT NULL DEFAULT 'success',
        error_message TEXT,
        shared_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `);

    console.log('Social sharing tables created successfully!');
    
    // Seed default sharing templates
    const existingTemplates = await dbToUse.execute(sql`
      SELECT COUNT(*) FROM social_share_templates
    `);
    
    const templateCount = parseInt(existingTemplates.rows[0].count);
    
    if (templateCount === 0) {
      console.log('Seeding default social sharing templates...');
      
      // Add default templates for different platforms and milestone types
      await dbToUse.execute(sql`
        INSERT INTO social_share_templates 
        (name, platform, template_text, milestone_type, is_default)
        VALUES 
        ('Shipment Created - Twitter', 'twitter', 'I just created shipment #{{trackingNumber}} via @LogiTrack! Estimated delivery: {{estimatedDelivery}}', 'order_created', TRUE),
        ('Shipment Created - LinkedIn', 'linkedin', 'I just created a new shipment with tracking number #{{trackingNumber}} via LogiTrack. Estimated delivery date: {{estimatedDelivery}}', 'order_created', TRUE),
        ('Shipment Created - Facebook', 'facebook', 'I just created shipment #{{trackingNumber}} via LogiTrack! 📦 From: {{origin}} To: {{destination}} ETA: {{estimatedDelivery}}', 'order_created', TRUE),
        
        ('Shipment In Transit - Twitter', 'twitter', 'My shipment #{{trackingNumber}} is on the move! Currently at: {{currentLocation}} #LogiTrack', 'in_transit', TRUE),
        ('Shipment In Transit - LinkedIn', 'linkedin', 'My shipment #{{trackingNumber}} is now in transit. Current location: {{currentLocation}}. LogiTrack makes tracking simple!', 'in_transit', TRUE),
        ('Shipment In Transit - Facebook', 'facebook', 'My shipment #{{trackingNumber}} is on its way! 🚚 Current location: {{currentLocation}}. Tracking made easy with LogiTrack!', 'in_transit', TRUE),
        
        ('Shipment Delivered - Twitter', 'twitter', 'Shipment #{{trackingNumber}} has been delivered! Thank you @LogiTrack for the excellent service! 🎉', 'delivered', TRUE),
        ('Shipment Delivered - LinkedIn', 'linkedin', 'My shipment #{{trackingNumber}} has been successfully delivered. Thank you LogiTrack for the smooth logistics experience!', 'delivered', TRUE),
        ('Shipment Delivered - Facebook', 'facebook', 'My shipment #{{trackingNumber}} has arrived! 🎉 Thanks to LogiTrack for the smooth delivery experience!', 'delivered', TRUE)
      `);
      
      console.log('Default social sharing templates seeded successfully!');
    } else {
      console.log(`Found ${templateCount} existing templates, skipping seed.`);
    }
    
    console.log('Social sharing tables setup completed successfully!');

  } catch (error) {
    console.error('Error applying social sharing tables:', error);
    throw error;
  }
}

// Run the function
applySocialSharingTables()
  .then(() => {
    console.log('Social sharing tables setup complete');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error setting up social sharing tables:', err);
    process.exit(1);
  });