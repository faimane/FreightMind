import { db } from "../db";
import { subscriptionPlans } from "@shared/schema";

async function seedSubscriptionPlans() {
  console.log("Seeding subscription plans...");
  
  try {
    // Clear existing plans
    await db.delete(subscriptionPlans);
    
    // Insert new subscription tiers
    const plans = [
      {
        name: "Starter",
        description: "Perfect for small businesses getting started with logistics",
        monthlyPrice: 25,
        yearlyPrice: 240,
        features: JSON.stringify([
          "Up to 5 shipments per month",
          "Basic AI route optimization",
          "1 user account",
          "Basic reporting",
          "Mobile app access",
          "Email support"
        ]),
        maxDrivers: 1,
        maxWarehouses: 1,
        maxShipmentsPerMonth: 5, // Updated to 5 shipments
        maxIntegrations: 0,
        maxCrmCustomers: null, // No CRM access for Starter
        includesAiRecommendations: true, // Basic AI
        includesDeviceTracking: false,
        includesApiSyncing: false, // No API access
        includesAdminDashboard: false,
        isActive: true
      },
      {
        name: "Pro",
        description: "Ideal for growing logistics companies",
        monthlyPrice: 35,
        yearlyPrice: 350,
        features: JSON.stringify([
          "Up to 100 shipments per month",
          "Advanced AI route optimization",
          "Ground elevation optimization",
          "CRM for 100 customers",
          "Up to 5 users",
          "Export documents (BOL, invoices, CMR)",
          "Real-time tracking",
          "Warehouse management",
          "Fleet management",
          "Basic API access",
          "Priority email support"
        ]),
        maxDrivers: 5,
        maxWarehouses: 3,
        maxShipmentsPerMonth: 100,
        maxIntegrations: 2,
        maxCrmCustomers: 100, // CRM for 100 customers
        includesAiRecommendations: true, // Advanced AI
        includesDeviceTracking: true,
        includesApiSyncing: true, // Basic API access
        includesAdminDashboard: true,
        isActive: true
      },
      {
        name: "Business",
        description: "For medium carriers and freight forwarders",
        monthlyPrice: 89, // Middle of $79-99 range
        yearlyPrice: 890, // Annual discount
        features: JSON.stringify([
          "Up to 500 shipments per month",
          "Unlimited AI recommendations",
          "Advanced route optimization with weather",
          "CRM for 1,000 customers",
          "Unlimited users",
          "Full API access",
          "Multilingual UI (8 languages)",
          "Priority phone & email support",
          "Advanced analytics & reporting",
          "Custom integrations",
          "White-label options",
          "Dedicated account manager",
          "Training & onboarding"
        ]),
        maxDrivers: null, // Unlimited
        maxWarehouses: null, // Unlimited
        maxShipmentsPerMonth: 500,
        maxIntegrations: null, // Unlimited
        maxCrmCustomers: 1000, // CRM for 1,000 customers
        includesAiRecommendations: true, // Unlimited AI
        includesDeviceTracking: true,
        includesApiSyncing: true, // Full API access
        includesAdminDashboard: true,
        isActive: true
      }
    ];
    
    await db.insert(subscriptionPlans).values(plans);
    console.log("✓ Subscription plans seeded successfully");
    
  } catch (error) {
    console.error("Error seeding subscription plans:", error);
    throw error;
  }
}

// Run the seed function
seedSubscriptionPlans()
  .then(() => {
    console.log("Seeding completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });