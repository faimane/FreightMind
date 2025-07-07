import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { subscriptionPlans, userSubscriptions, paymentTransactions } from "../shared/schema";
import { sql } from "drizzle-orm";

// Initialize PostgreSQL connection
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL environment variable is not set. Exiting.");
  process.exit(1);
}

const client = postgres(connectionString);
const db = drizzle(client);

async function applySubscriptionTables() {
  console.log("Applying subscription tables to database...");

  try {
    // Create subscription_plans table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS subscription_plans (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        monthly_price REAL NOT NULL,
        yearly_price REAL,
        features TEXT,
        max_drivers INTEGER,
        max_warehouses INTEGER,
        max_shipments_per_month INTEGER,
        max_integrations INTEGER,
        includes_ai_recommendations BOOLEAN NOT NULL DEFAULT false,
        includes_device_tracking BOOLEAN NOT NULL DEFAULT false,
        includes_api_syncing BOOLEAN NOT NULL DEFAULT false,
        includes_admin_dashboard BOOLEAN NOT NULL DEFAULT false,
        is_active BOOLEAN NOT NULL DEFAULT true,
        stripe_product_id TEXT,
        stripe_price_id TEXT,
        stripe_yearly_price_id TEXT,
        paypal_plan_id TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_subscription_plans_name ON subscription_plans (name);
      CREATE INDEX IF NOT EXISTS idx_subscription_plans_is_active ON subscription_plans (is_active);
    `);

    console.log("Created subscription_plans table");

    // Create user_subscriptions table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS user_subscriptions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        plan_id INTEGER NOT NULL REFERENCES subscription_plans(id),
        status TEXT NOT NULL DEFAULT 'pending_approval',
        current_period_start TIMESTAMP NOT NULL,
        current_period_end TIMESTAMP NOT NULL,
        cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
        canceled_at TIMESTAMP,
        billing_cycle TEXT NOT NULL DEFAULT 'monthly',
        stripe_customer_id TEXT,
        stripe_subscription_id TEXT,
        paypal_subscription_id TEXT,
        -- Compteurs d'utilisation
        used_driver_count INTEGER NOT NULL DEFAULT 0,
        used_warehouse_count INTEGER NOT NULL DEFAULT 0,
        used_shipment_count INTEGER NOT NULL DEFAULT 0,
        used_integration_count INTEGER NOT NULL DEFAULT 0,
        used_ai_call_count INTEGER NOT NULL DEFAULT 0,
        -- Ressources additionnelles pour les addons
        additional_vehicles INTEGER NOT NULL DEFAULT 0,
        additional_warehouses INTEGER NOT NULL DEFAULT 0,
        additional_shipments INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions (user_id);
      CREATE INDEX IF NOT EXISTS idx_user_subscriptions_plan_id ON user_subscriptions (plan_id);
      CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status ON user_subscriptions (status);
      CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe_customer_id ON user_subscriptions (stripe_customer_id);
      CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe_subscription_id ON user_subscriptions (stripe_subscription_id);
      CREATE INDEX IF NOT EXISTS idx_user_subscriptions_paypal_subscription_id ON user_subscriptions (paypal_subscription_id);
    `);

    console.log("Created user_subscriptions table");

    // Create payment_transactions table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS payment_transactions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        subscription_id INTEGER REFERENCES user_subscriptions(id),
        amount REAL NOT NULL,
        currency TEXT NOT NULL DEFAULT 'USD',
        status TEXT NOT NULL DEFAULT 'pending',
        payment_method TEXT NOT NULL,
        payment_intent_id TEXT,
        paypal_order_id TEXT,
        description TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_payment_transactions_user_id ON payment_transactions (user_id);
      CREATE INDEX IF NOT EXISTS idx_payment_transactions_subscription_id ON payment_transactions (subscription_id);
      CREATE INDEX IF NOT EXISTS idx_payment_transactions_status ON payment_transactions (status);
    `);

    console.log("Created payment_transactions table");

    // Create subscription_addons table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS subscription_addons (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        type TEXT NOT NULL,
        unit_price REAL NOT NULL,
        is_active BOOLEAN NOT NULL DEFAULT true,
        stripe_product_id TEXT,
        stripe_price_id TEXT,
        paypal_plan_id TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_subscription_addons_name ON subscription_addons (name);
      CREATE INDEX IF NOT EXISTS idx_subscription_addons_type ON subscription_addons (type);
      CREATE INDEX IF NOT EXISTS idx_subscription_addons_is_active ON subscription_addons (is_active);
    `);

    console.log("Created subscription_addons table");

    // Create user_subscription_addons table for tracking which add-ons a user has
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS user_subscription_addons (
        id SERIAL PRIMARY KEY,
        subscription_id INTEGER NOT NULL REFERENCES user_subscriptions(id),
        addon_id INTEGER NOT NULL REFERENCES subscription_addons(id),
        quantity INTEGER NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
      
      CREATE INDEX IF NOT EXISTS idx_user_subscription_addons_subscription_id ON user_subscription_addons (subscription_id);
      CREATE INDEX IF NOT EXISTS idx_user_subscription_addons_addon_id ON user_subscription_addons (addon_id);
    `);

    console.log("Created user_subscription_addons table");

    // Initialize default plans
    await initializeDefaultPlans();

    console.log("Applied subscription tables successfully.");
  } catch (error) {
    console.error("Error applying subscription tables:", error);
    throw error;
  } finally {
    // Close the client connection
    await client.end();
  }
}

async function initializeDefaultPlans() {
  console.log("Initializing default subscription plans...");

  // Check if plans already exist
  const existingPlans = await db.select().from(subscriptionPlans);
  
  if (existingPlans.length > 0) {
    console.log("Default plans already exist, skipping initialization.");
    return;
  }

  // Insert default plans
  await db.insert(subscriptionPlans).values([
    {
      name: "Basic",
      description: "Essential logistics management features for small businesses",
      monthlyPrice: 39,
      yearlyPrice: 390, // ~3 months free with annual billing
      features: JSON.stringify([
        "Up to 2 warehouses",
        "Up to 5 drivers",
        "Up to 100 shipments/month",
        "Basic shipment tracking",
        "Email notifications",
        "Basic reporting"
      ]),
      maxDrivers: 5,
      maxWarehouses: 2,
      maxShipmentsPerMonth: 100,
      maxIntegrations: 1,
      includesAiRecommendations: false,
      includesDeviceTracking: false,
      includesApiSyncing: false,
      includesAdminDashboard: false,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: "Pro",
      description: "Advanced logistics features for growing businesses",
      monthlyPrice: 99,
      yearlyPrice: 990, // ~3 months free with annual billing
      features: JSON.stringify([
        "Up to 5 warehouses",
        "Up to 15 drivers",
        "Up to 500 shipments/month",
        "Advanced shipment tracking",
        "Email & SMS notifications",
        "Advanced reporting & analytics",
        "AI shipping recommendations",
        "Device tracking",
        "API access"
      ]),
      maxDrivers: 15,
      maxWarehouses: 5,
      maxShipmentsPerMonth: 500,
      maxIntegrations: 3,
      includesAiRecommendations: true,
      includesDeviceTracking: true,
      includesApiSyncing: true,
      includesAdminDashboard: false,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: "Enterprise",
      description: "Complete logistics platform for large-scale operations",
      monthlyPrice: 299,
      yearlyPrice: 2990, // ~3 months free with annual billing
      features: JSON.stringify([
        "Unlimited warehouses",
        "Unlimited drivers",
        "Unlimited shipments",
        "Premium shipment tracking",
        "Advanced notifications",
        "Custom reports & dashboards",
        "AI optimization",
        "Enhanced device tracking",
        "Full API access",
        "Admin dashboard",
        "Custom integrations",
        "Dedicated support"
      ]),
      maxDrivers: null,
      maxWarehouses: null,
      maxShipmentsPerMonth: null,
      maxIntegrations: null,
      includesAiRecommendations: true,
      includesDeviceTracking: true,
      includesApiSyncing: true,
      includesAdminDashboard: true,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]);

  console.log("Default subscription plans initialized successfully.");
}

// Run the migration
applySubscriptionTables()
  .then(() => {
    console.log("Subscription tables migration completed successfully.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  });