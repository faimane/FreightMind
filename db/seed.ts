import { db } from "./index";
import * as schema from "@shared/schema";
import bcrypt from "bcryptjs";

async function seed() {
  try {
    console.log("🌱 Starting seed process...");

    // Create users
    const existingAdmin = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.username, "admin")
    });

    if (!existingAdmin) {
      console.log("Creating admin user...");
      const hashedPassword = await bcrypt.hash("admin123", 10);
      await db.insert(schema.users).values({
        username: "admin",
        password: hashedPassword,
        email: "admin@logitrack.com",
        fullName: "Admin User",
        role: "admin"
      });
    }

    const existingUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.username, "sarah")
    });

    if (!existingUser) {
      console.log("Creating sample users...");
      const hashedPassword = await bcrypt.hash("password123", 10);
      
      await db.insert(schema.users).values([
        {
          username: "sarah",
          password: hashedPassword,
          email: "sarah@logitrack.com",
          fullName: "Sarah Johnson",
          role: "warehouse_staff"
        },
        {
          username: "john",
          password: hashedPassword,
          email: "john@logitrack.com",
          fullName: "John Davis",
          role: "driver"
        },
        {
          username: "michael",
          password: hashedPassword,
          email: "michael@company.com",
          fullName: "Michael Brown",
          role: "user"
        }
      ]);
    }

    // Create warehouses
    const existingWarehouse = await db.query.warehouses.findFirst({
      where: (warehouses, { eq }) => eq(warehouses.name, "East Coast Warehouse")
    });

    if (!existingWarehouse) {
      console.log("Creating sample warehouses...");
      
      await db.insert(schema.warehouses).values([
        {
          name: "East Coast Warehouse",
          location: "New York, NY",
          capacity: 10000,
          usedSpace: 8200
        },
        {
          name: "Central Distribution Center",
          location: "Chicago, IL",
          capacity: 15000,
          usedSpace: 9750
        },
        {
          name: "West Coast Warehouse",
          location: "Los Angeles, CA",
          capacity: 12000,
          usedSpace: 10920
        },
        {
          name: "Southern Distribution Hub",
          location: "Houston, TX",
          capacity: 8000,
          usedSpace: 4560
        }
      ]);
    }

    // Get warehouse IDs for inventory items
    const warehouses = await db.query.warehouses.findMany();
    if (warehouses.length === 0) {
      throw new Error("No warehouses found, cannot continue seeding");
    }

    // Create inventory items
    const existingItem = await db.query.inventoryItems.findFirst({
      where: (items, { eq }) => eq(items.name, "Smartphone")
    });

    if (!existingItem && warehouses.length > 0) {
      console.log("Creating sample inventory items...");
      
      await db.insert(schema.inventoryItems).values([
        {
          name: "Smartphone",
          description: "Latest model smartphones",
          category: "Electronics",
          quantity: 250,
          unitWeight: 0.2,
          dimensions: "15,7.5,1",
          warehouseId: warehouses[0].id
        },
        {
          name: "Laptop",
          description: "Business laptops",
          category: "Electronics",
          quantity: 120,
          unitWeight: 2.5,
          dimensions: "35,25,3",
          warehouseId: warehouses[0].id
        },
        {
          name: "Desk Chair",
          description: "Ergonomic office chairs",
          category: "Furniture",
          quantity: 75,
          unitWeight: 15,
          dimensions: "60,60,110",
          warehouseId: warehouses[1].id
        },
        {
          name: "T-shirt",
          description: "Cotton t-shirts",
          category: "Clothing",
          quantity: 500,
          unitWeight: 0.2,
          dimensions: "30,20,2",
          warehouseId: warehouses[2].id
        },
        {
          name: "Coffee Maker",
          description: "Automatic coffee machines",
          category: "Appliances",
          quantity: 60,
          unitWeight: 5,
          dimensions: "30,25,40",
          warehouseId: warehouses[3].id
        }
      ]);
    }

    // Create shipments
    const existingShipment = await db.query.shipments.findFirst({
      where: (shipments, { eq }) => eq(shipments.trackingNumber, "SH-2346")
    });

    if (!existingShipment) {
      console.log("Creating sample shipments...");
      
      // Get a user for the shipments
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.username, "sarah")
      });
      
      if (!user) {
        throw new Error("No user found, cannot continue seeding");
      }
      
      await db.insert(schema.shipments).values([
        {
          trackingNumber: "SH-2346",
          origin: "San Francisco, CA",
          destination: "Chicago, IL",
          status: "in_transit",
          estimatedDelivery: new Date("2023-05-24"),
          shipmentType: "express",
          weight: 5.2,
          dimensions: "40,30,20",
          notes: "Handle with care",
          userId: user.id,
          originWarehouseId: warehouses[2].id,
          destinationWarehouseId: warehouses[1].id
        },
        {
          trackingNumber: "SH-2347",
          origin: "New York, NY",
          destination: "Atlanta, GA",
          status: "in_transit",
          estimatedDelivery: new Date("2023-05-22"),
          shipmentType: "standard",
          weight: 12.7,
          dimensions: "50,45,30",
          userId: user.id,
          originWarehouseId: warehouses[0].id
        },
        {
          trackingNumber: "SH-2348",
          origin: "Los Angeles, CA",
          destination: "Houston, TX",
          status: "delayed",
          estimatedDelivery: new Date("2023-05-25"),
          shipmentType: "standard",
          weight: 8.1,
          dimensions: "35,25,20",
          notes: "Delayed due to weather conditions",
          userId: user.id,
          originWarehouseId: warehouses[2].id,
          destinationWarehouseId: warehouses[3].id
        },
        {
          trackingNumber: "SH-2349",
          origin: "Denver, CO",
          destination: "Seattle, WA",
          status: "in_transit",
          estimatedDelivery: new Date("2023-05-23"),
          shipmentType: "express",
          weight: 3.6,
          dimensions: "25,20,15",
          userId: user.id
        },
        {
          trackingNumber: "SH-2350",
          origin: "Boston, MA",
          destination: "Miami, FL",
          status: "in_transit",
          estimatedDelivery: new Date("2023-05-21"),
          shipmentType: "priority",
          weight: 10.3,
          dimensions: "45,35,25",
          userId: user.id,
          originWarehouseId: warehouses[0].id
        }
      ]);
      
      // Get the created shipments for status updates
      const shipments = await db.query.shipments.findMany();

      // Create shipment status updates
      for (const shipment of shipments) {
        await db.insert(schema.shipmentStatusUpdates).values({
          shipmentId: shipment.id,
          status: shipment.status,
          location: shipment.origin,
          notes: shipment.status === "delayed" 
            ? "Delayed due to weather conditions" 
            : "Shipment is on its way"
        });
      }
    }

    // Create activities
    const existingActivity = await db.query.activities.findFirst();

    if (!existingActivity) {
      console.log("Creating sample activities...");
      
      // Get a user for the activities
      const user = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.username, "sarah")
      });
      
      if (!user) {
        throw new Error("No user found, cannot continue seeding");
      }
      
      const shipments = await db.query.shipments.findMany();
      if (shipments.length === 0) {
        throw new Error("No shipments found, cannot continue seeding");
      }
      
      await db.insert(schema.activities).values([
        {
          type: "shipment_departed",
          description: `Shipment ${shipments[4].trackingNumber} departed from Boston warehouse`,
          entityId: shipments[4].id,
          entityType: "shipment",
          userId: user.id,
          createdAt: new Date("2023-05-19 10:30:00")
        },
        {
          type: "shipment_delivered",
          description: `Shipment #SH-2342 delivered to customer in Dallas`,
          entityType: "shipment",
          userId: user.id,
          createdAt: new Date("2023-05-19 09:15:00")
        },
        {
          type: "inventory_received",
          description: "New inventory items received at Central Distribution Center",
          entityId: warehouses[1].id,
          entityType: "warehouse",
          userId: user.id,
          createdAt: new Date("2023-05-18 16:45:00")
        },
        {
          type: "shipment_delayed",
          description: `Shipment ${shipments[2].trackingNumber} delayed due to weather conditions`,
          entityId: shipments[2].id,
          entityType: "shipment",
          userId: user.id,
          createdAt: new Date("2023-05-18 14:30:00")
        }
      ]);
    }

    console.log("✅ Seed completed successfully!");
  } catch (error) {
    console.error("❌ Seed failed:", error);
  }
}

seed();
