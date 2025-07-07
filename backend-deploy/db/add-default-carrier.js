// Add a default carrier to the database
import { db } from "../db/index.js";
import { carriers } from "../shared/schema.js";

async function addDefaultCarrier() {
  console.log("Adding default carrier to the database...");
  
  try {
    // Check if a carrier already exists
    const existingCarriers = await db.select().from(carriers);
    
    if (existingCarriers.length > 0) {
      console.log("Carriers already exist in the database. Total carriers:", existingCarriers.length);
      return;
    }
    
    // Add a default carrier
    const [newCarrier] = await db.insert(carriers).values({
      name: "LogiTrack Express",
      contactEmail: "dispatch@logitrackexpress.com",
      contactPhone: "555-123-4567",
      companySize: "medium",
      fleetSize: 25,
      serviceTypes: JSON.stringify(["express", "standard", "refrigerated"]),
      specialities: JSON.stringify(["perishable", "fragile", "regular"]),
      availabilityStatus: "available",
      isVerified: true,
      isActive: true
    }).returning();
    
    console.log("Default carrier added successfully:", newCarrier);
  } catch (error) {
    console.error("Error adding default carrier:", error);
  }
}

addDefaultCarrier()
  .then(() => console.log("Script completed"))
  .catch(err => console.error("Script failed:", err))
  .finally(() => process.exit());