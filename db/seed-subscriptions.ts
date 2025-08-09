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
        description: "Perfect for independent drivers and very small carriers",
        monthlyPrice: 0, // Free tier
        yearlyPrice: 0,
        features: JSON.stringify([
          "Up to 5 shipments per month",
          "Basic AI route optimization",
          "1 user account",
          "Access to social shipment feed",
          "Basic reporting",
          "Mobile app access",
          "Email support"
        ]),
        maxDrivers: 1,
        maxWarehouses: 1,
        maxShipmentsPerMonth: 5,
        maxIntegrations: 0,
        includesAiRecommendations: true, // Basic AI
        includesDeviceTracking: false,
        includesApiSyncing: false,
        includesAdminDashboard: false,
        isActive: true
      },
      {
        name: "Pro",
        description: "Ideal for small logistics companies with 2-10 trucks",
        monthlyPrice: 35, // Middle of $29-39 range
        yearlyPrice: 350, // Annual discount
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
          "Priority email support",
          "Basic API access"
        ]),
        maxDrivers: 5,
        maxWarehouses: 3,
        maxShipmentsPerMonth: 100,
        maxIntegrations: 2,
        includesAiRecommendations: true,
        includesDeviceTracking: true,
        includesApiSyncing: false,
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
        includesAiRecommendations: true,
        includesDeviceTracking: true,
        includesApiSyncing: true,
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