import { db } from "../db";
import { carrierVehicles, carriers, locations } from "@shared/schema";
import { eq } from "drizzle-orm";

async function addDemoVehicles() {
  console.log("Adding demo vehicles for fleet tracking...");

  try {
    // First, ensure we have a carrier
    let [carrier] = await db.select().from(carriers).limit(1);
    
    if (!carrier) {
      console.log("Creating demo carrier...");
      [carrier] = await db.insert(carriers).values({
        name: "FreightMind Demo Fleet",
        contactEmail: "fleet@freightmind.com",
        contactPhone: "+1-555-0100",
        address: "123 Fleet Management St",
        city: "New York",
        country: "USA",
        servicesOffered: ["road_freight", "express_delivery", "last_mile"],
        operatingRegions: ["North America", "International"],
        isActive: true
      }).returning();
    }

    // Create some demo locations for vehicles
    const demoLocations = [
      {
        name: "New York Distribution Center",
        address: "100 West St, New York, NY 10006",
        formattedAddress: "100 West St, New York, NY 10006, USA",
        city: "New York",
        country: "USA",
        latitude: 40.7128,
        longitude: -74.0060,
        type: "warehouse"
      },
      {
        name: "Los Angeles Hub",
        address: "200 S Spring St, Los Angeles, CA 90012",
        formattedAddress: "200 S Spring St, Los Angeles, CA 90012, USA",
        city: "Los Angeles", 
        country: "USA",
        latitude: 34.0522,
        longitude: -118.2437,
        type: "warehouse"
      },
      {
        name: "Chicago Transit Point",
        address: "300 N Michigan Ave, Chicago, IL 60601",
        formattedAddress: "300 N Michigan Ave, Chicago, IL 60601, USA",
        city: "Chicago",
        country: "USA",
        latitude: 41.8781,
        longitude: -87.6298,
        type: "warehouse"
      },
      {
        name: "Miami Port Terminal",
        address: "400 Biscayne Blvd, Miami, FL 33132",
        formattedAddress: "400 Biscayne Blvd, Miami, FL 33132, USA",
        city: "Miami",
        country: "USA",
        latitude: 25.7617,
        longitude: -80.1918,
        type: "port"
      }
    ];

    const insertedLocations = [];
    for (const location of demoLocations) {
      const [existing] = await db.select().from(locations).where(eq(locations.name, location.name)).limit(1);
      if (!existing) {
        const [inserted] = await db.insert(locations).values(location).returning();
        insertedLocations.push(inserted);
      } else {
        insertedLocations.push(existing);
      }
    }

    // Create demo vehicles
    const demoVehicles = [
      {
        carrierId: carrier.id,
        type: "truck",
        model: "Freightliner Cascadia",
        capacity: 28.5,
        maxWeight: 36000,
        licensePlate: "FM-001-NY",
        manufacturingYear: 2022,
        features: JSON.stringify(["GPS", "Temperature Control", "Lift Gate"]),
        status: "active",
        currentLocationId: insertedLocations[0]?.id,
        trackingEnabled: true
      },
      {
        carrierId: carrier.id,
        type: "van",
        model: "Mercedes Sprinter",
        capacity: 15.5,
        maxWeight: 5000,
        licensePlate: "FM-002-CA",
        manufacturingYear: 2023,
        features: JSON.stringify(["GPS", "Refrigeration"]),
        status: "active",
        currentLocationId: insertedLocations[1]?.id,
        trackingEnabled: true
      },
      {
        carrierId: carrier.id,
        type: "truck",
        model: "Volvo VNL 860",
        capacity: 32.0,
        maxWeight: 40000,
        licensePlate: "FM-003-IL",
        manufacturingYear: 2021,
        features: JSON.stringify(["GPS", "Sleeper Cab", "Advanced Safety"]),
        status: "active",
        currentLocationId: insertedLocations[2]?.id,
        trackingEnabled: true
      },
      {
        carrierId: carrier.id,
        type: "truck",
        model: "Kenworth T680",
        capacity: 30.0,
        maxWeight: 38000,
        licensePlate: "FM-004-FL",
        manufacturingYear: 2023,
        features: JSON.stringify(["GPS", "Fuel Efficiency", "Driver Comfort"]),
        status: "idle",
        currentLocationId: insertedLocations[3]?.id,
        trackingEnabled: true
      },
      {
        carrierId: carrier.id,
        type: "van",
        model: "Ford Transit",
        capacity: 12.0,
        maxWeight: 4500,
        licensePlate: "FM-005-TX",
        manufacturingYear: 2022,
        features: JSON.stringify(["GPS", "Last Mile Delivery"]),
        status: "maintenance",
        currentLocationId: insertedLocations[0]?.id,
        trackingEnabled: false
      }
    ];

    // Insert vehicles
    for (const vehicle of demoVehicles) {
      const [existing] = await db.select().from(carrierVehicles)
        .where(eq(carrierVehicles.licensePlate, vehicle.licensePlate))
        .limit(1);
      
      if (!existing) {
        await db.insert(carrierVehicles).values(vehicle);
        console.log(`Added vehicle: ${vehicle.licensePlate}`);
      } else {
        console.log(`Vehicle ${vehicle.licensePlate} already exists`);
      }
    }

    console.log("✅ Demo vehicles added successfully!");
    
  } catch (error) {
    console.error("Error adding demo vehicles:", error);
    throw error;
  }
}

// Run the script
addDemoVehicles().catch(console.error);