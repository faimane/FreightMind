import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { sql } from "drizzle-orm";

// Initialize PostgreSQL connection
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL environment variable is not set. Exiting.");
  process.exit(1);
}

const client = postgres(connectionString);
const db = drizzle(client);

async function fixSubscriptionSchema() {
  console.log("Fixing subscription tables schema...");

  try {
    // Check if stripe_product_id column exists in subscription_plans table
    const result = await db.execute(sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'subscription_plans' AND column_name = 'stripe_product_id'
    `);

    if (result.length === 0) {
      console.log("Adding 'stripe_product_id' column to subscription_plans table...");
      
      // Add the missing column
      await db.execute(sql`
        ALTER TABLE subscription_plans 
        ADD COLUMN IF NOT EXISTS stripe_product_id TEXT
      `);
      
      console.log("Column added successfully.");
    } else {
      console.log("Column 'stripe_product_id' already exists, no changes needed.");
    }

    // Check for and fix other potential issues
    console.log("Adding missing 'stripe_yearly_price_id' column if needed...");
    await db.execute(sql`
      ALTER TABLE subscription_plans 
      ADD COLUMN IF NOT EXISTS stripe_yearly_price_id TEXT
    `);

    console.log("Ensuring correct features column type...");
    await db.execute(sql`
      ALTER TABLE subscription_plans 
      ALTER COLUMN features TYPE JSONB USING features::JSONB
    `);

    // Initialize default plans if the table is empty
    const plansCount = await db.execute(sql`SELECT COUNT(*) FROM subscription_plans`);
    
    if (parseInt(plansCount[0].count) === 0) {
      console.log("No plans found. Initializing default subscription plans...");
      
      await db.execute(sql`
        INSERT INTO subscription_plans 
        (name, description, monthly_price, yearly_price, features, max_drivers, max_warehouses, 
         max_shipments_per_month, max_integrations, includes_ai_recommendations, 
         includes_device_tracking, includes_api_syncing, includes_admin_dashboard, is_active, 
         created_at, updated_at)
        VALUES
        ('Basic', 'Essential logistics management features for small businesses', 39, 390, 
         '["Up to 2 warehouses", "Up to 5 drivers", "Up to 100 shipments/month", "Basic shipment tracking", "Email notifications", "Basic reporting"]'::JSONB,
         5, 2, 100, 1, false, false, false, false, true, NOW(), NOW()),
        
        ('Pro', 'Advanced logistics features for growing businesses', 99, 990, 
         '["Up to 5 warehouses", "Up to 15 drivers", "Up to 500 shipments/month", "Advanced shipment tracking", "Email & SMS notifications", "Advanced reporting & analytics", "AI shipping recommendations", "Device tracking", "API access"]'::JSONB,
         15, 5, 500, 3, true, true, true, false, true, NOW(), NOW()),
        
        ('Enterprise', 'Complete logistics platform for large-scale operations', 299, 2990, 
         '["Unlimited warehouses", "Unlimited drivers", "Unlimited shipments", "Premium shipment tracking", "Advanced notifications", "Custom reports & dashboards", "AI optimization", "Enhanced device tracking", "Full API access", "Admin dashboard", "Custom integrations", "Dedicated support"]'::JSONB,
         NULL, NULL, NULL, NULL, true, true, true, true, true, NOW(), NOW())
      `);
      
      console.log("Default subscription plans initialized successfully.");
    } else {
      console.log(`Found ${plansCount[0].count} existing plans. Skipping initialization.`);
    }

    console.log("Subscription schema fixed successfully.");
  } catch (error) {
    console.error("Error fixing subscription schema:", error);
    throw error;
  } finally {
    // Close the client connection
    await client.end();
  }
}

// Run the migration
fixSubscriptionSchema()
  .then(() => {
    console.log("Subscription schema fix completed successfully.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Schema fix failed:", error);
    process.exit(1);
  });