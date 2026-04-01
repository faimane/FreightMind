import { db } from "./index";
import * as schema from "@shared/schema";
import bcrypt from "bcryptjs";

async function seed() {
  try {
    console.log("🌱 Starting seed process...");

    // ─── ADMIN USER ──────────────────────────────────────────────────────
    const existingAdmin = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.username, "admin")
    });

    let adminId: number;

    if (!existingAdmin) {
      console.log("Creating admin user...");
      const hashedPassword = await bcrypt.hash("admin123", 10);
      const [newAdmin] = await db.insert(schema.users).values({
        username: "admin",
        password: hashedPassword,
        email: "admin@freightmind.co",
        fullName: "Admin User",
        role: "admin"
      }).returning();
      adminId = newAdmin.id;
    } else {
      adminId = existingAdmin.id;
      console.log(`Admin user found (ID: ${adminId})`);
    }

    // ─── DEMO CUSTOMERS ──────────────────────────────────────────────────
    console.log("\n📋 Seeding customers...");
    const demoCustomers = [
      {
        name: "MedTrans GmbH",
        email: "klaus.weber@medtrans.de",
        phone: "+49 69 1234567",
        company: "MedTrans GmbH",
        contactPerson: "Klaus Weber",
        address: "Kaiserstrasse 52",
        city: "Frankfurt",
        country: "Germany",
        postalCode: "60311",
        type: "business" as const,
        isActive: true,
        userId: adminId,
      },
      {
        name: "Gulf Freight Solutions",
        email: "ahmed@gulffreight.ae",
        phone: "+971 4 234 5678",
        company: "Gulf Freight Solutions",
        contactPerson: "Ahmed Al-Rashidi",
        address: "JAFZA, Gate 3",
        city: "Dubai",
        country: "United Arab Emirates",
        postalCode: "00000",
        type: "business" as const,
        isActive: true,
        userId: adminId,
      },
      {
        name: "Dakar Express Cargo",
        email: "ops@dakarexpress.sn",
        phone: "+221 33 867 4400",
        company: "Dakar Express Cargo",
        contactPerson: "Amadou Diallo",
        address: "Avenue Cheikh Anta Diop",
        city: "Dakar",
        country: "Senegal",
        postalCode: "12500",
        type: "business" as const,
        isActive: true,
        userId: adminId,
      },
      {
        name: "Rotterdam Logistics BV",
        email: "dispatch@rotterdamlogistics.nl",
        phone: "+31 10 412 7755",
        company: "Rotterdam Logistics BV",
        contactPerson: "Pieter van der Berg",
        address: "Waalhaven O.Z. 81",
        city: "Rotterdam",
        country: "Netherlands",
        postalCode: "3087 BM",
        type: "business" as const,
        isActive: true,
        userId: adminId,
      },
      {
        name: "Casablanca Maritime Co",
        email: "logistics@casamaritime.ma",
        phone: "+212 522 453 600",
        company: "Casablanca Maritime Co",
        contactPerson: "Nadia Benali",
        address: "Boulevard Hassan II, Zone Franche",
        city: "Casablanca",
        country: "Morocco",
        postalCode: "20000",
        type: "business" as const,
        isActive: true,
        userId: adminId,
      },
      {
        name: "Istanbul Freight Hub",
        email: "export@istanbulfreighthub.tr",
        phone: "+90 212 555 7890",
        company: "Istanbul Freight Hub",
        contactPerson: "Ayşe Kılıç",
        address: "Bağcılar Organize Sanayi Bölgesi",
        city: "Istanbul",
        country: "Turkey",
        postalCode: "34218",
        type: "business" as const,
        isActive: true,
        userId: adminId,
      },
      {
        name: "Lagos Haul Masters",
        email: "ops@lagoshaulmasers.ng",
        phone: "+234 1 460 8800",
        company: "Lagos Haul Masters",
        contactPerson: "Emeka Okonkwo",
        address: "Apapa Wharf Rd, Apapa",
        city: "Lagos",
        country: "Nigeria",
        postalCode: "101001",
        type: "business" as const,
        isActive: true,
        userId: adminId,
      },
      {
        name: "Lyon Transport Express",
        email: "contact@lyontransport.fr",
        phone: "+33 4 7238 5500",
        company: "Lyon Transport Express",
        contactPerson: "Sophie Moreau",
        address: "15 Rue du Repos",
        city: "Lyon",
        country: "France",
        postalCode: "69003",
        type: "business" as const,
        isActive: true,
        userId: adminId,
      },
      {
        name: "Amman Cargo Link",
        email: "info@ammancargo.jo",
        phone: "+962 6 560 2200",
        company: "Amman Cargo Link",
        contactPerson: "Rania Al-Hassan",
        address: "Khalda District, Airport Rd",
        city: "Amman",
        country: "Jordan",
        postalCode: "11821",
        type: "business" as const,
        isActive: true,
        userId: adminId,
      },
      {
        name: "Abidjan Freight Connect",
        email: "cargo@abidjanfreight.ci",
        phone: "+225 27 20 34 5600",
        company: "Abidjan Freight Connect",
        contactPerson: "Jean-Claude Bamba",
        address: "Zone Industrielle de Yopougon",
        city: "Abidjan",
        country: "Côte d'Ivoire",
        postalCode: "01 BP 1234",
        type: "business" as const,
        isActive: true,
        userId: adminId,
      },
    ];

    for (const cust of demoCustomers) {
      const existing = await db.query.customers.findFirst({
        where: (c, { eq }) => eq(c.email, cust.email),
      });
      if (!existing) {
        await db.insert(schema.customers).values(cust);
        console.log(`  ✅ Customer: ${cust.name}`);
      } else {
        console.log(`  ⏭  Exists: ${cust.name}`);
      }
    }

    // Note: Vehicles are seeded via direct SQL due to DB/schema column mismatch.
    // Run db/seed-vehicles.sql separately if needed.

    // ─── DEMO SHIPMENTS ──────────────────────────────────────────────────
    console.log("\n📦 Seeding shipments...");
    const demoShipments = [
      {
        trackingNumber: "FM-2025-EU-0101",
        origin: "Berlin, Germany",
        destination: "Paris, France",
        status: "in_transit",
        shipmentType: "express",
        weight: 4500,
        customerName: "AlphaLog GmbH",
        customerEmail: "operations@alphalog.de",
        description: "Industrial machinery parts",
        transportMode: "ground",
        priority: "high",
        estimatedDelivery: "2025-07-12",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-EU-0102",
        origin: "Rotterdam, Netherlands",
        destination: "Milan, Italy",
        status: "delivered",
        shipmentType: "standard",
        weight: 12000,
        customerName: "Rotterdam Freight BV",
        customerEmail: "dispatch@rottfreight.nl",
        description: "Consumer electronics (bulk)",
        transportMode: "ground",
        priority: "medium",
        estimatedDelivery: "2025-06-28",
        actualDelivery: "2025-06-27",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-ME-0201",
        origin: "Dubai, UAE",
        destination: "Istanbul, Turkey",
        status: "in_transit",
        shipmentType: "airfreight",
        weight: 820,
        customerName: "Gulf Logistics LLC",
        customerEmail: "freight@gulflow.ae",
        description: "Pharmaceutical supplies",
        transportMode: "air",
        priority: "urgent",
        estimatedDelivery: "2025-07-09",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-AF-0301",
        origin: "Casablanca, Morocco",
        destination: "Dakar, Senegal",
        status: "in_transit",
        shipmentType: "maritime",
        weight: 22000,
        customerName: "Casablanca Transit SA",
        customerEmail: "logistics@catransit.ma",
        description: "Construction materials — steel beams",
        transportMode: "sea",
        priority: "medium",
        estimatedDelivery: "2025-07-20",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-EU-0103",
        origin: "Frankfurt, Germany",
        destination: "Rotterdam, Netherlands",
        status: "delivered",
        shipmentType: "standard",
        weight: 8000,
        customerName: "AlphaLog GmbH",
        customerEmail: "operations@alphalog.de",
        description: "Automotive components",
        transportMode: "ground",
        priority: "medium",
        estimatedDelivery: "2025-06-15",
        actualDelivery: "2025-06-14",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-EU-0104",
        origin: "Paris, France",
        destination: "Madrid, Spain",
        status: "delivered",
        shipmentType: "express",
        weight: 1200,
        customerName: "Atlas Freight SARL",
        customerEmail: "contact@atlasfreight.fr",
        description: "Fashion & textile samples",
        transportMode: "ground",
        priority: "high",
        estimatedDelivery: "2025-06-20",
        actualDelivery: "2025-06-19",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-ME-0202",
        origin: "Istanbul, Turkey",
        destination: "Dubai, UAE",
        status: "pending",
        shipmentType: "airfreight",
        weight: 650,
        customerName: "Istanbul Trade Co.",
        customerEmail: "export@istanbultrade.tr",
        description: "Luxury home textiles",
        transportMode: "air",
        priority: "high",
        estimatedDelivery: "2025-07-18",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-AF-0302",
        origin: "Lagos, Nigeria",
        destination: "Casablanca, Morocco",
        status: "delivered",
        shipmentType: "maritime",
        weight: 18000,
        customerName: "Lagos Port Services Ltd",
        customerEmail: "ops@lagosportservices.ng",
        description: "Agricultural produce — cocoa beans",
        transportMode: "sea",
        priority: "medium",
        estimatedDelivery: "2025-06-10",
        actualDelivery: "2025-06-12",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-EU-0105",
        origin: "Milan, Italy",
        destination: "Berlin, Germany",
        status: "delayed",
        shipmentType: "standard",
        weight: 6500,
        customerName: "Mediterranean Cargo SpA",
        customerEmail: "info@medcargo.it",
        description: "Industrial chemicals — non-hazardous",
        transportMode: "ground",
        priority: "medium",
        estimatedDelivery: "2025-07-05",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-AF-0303",
        origin: "Dakar, Senegal",
        destination: "Abidjan, Côte d'Ivoire",
        status: "in_transit",
        shipmentType: "standard",
        weight: 5200,
        customerName: "Sahel Express SARL",
        customerEmail: "ops@sahelexpress.sn",
        description: "Packaged food & beverages",
        transportMode: "ground",
        priority: "medium",
        estimatedDelivery: "2025-07-14",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-EU-0106",
        origin: "Rotterdam, Netherlands",
        destination: "Hamburg, Germany",
        status: "delivered",
        shipmentType: "express",
        weight: 3300,
        customerName: "Rotterdam Freight BV",
        customerEmail: "dispatch@rottfreight.nl",
        description: "Medical devices & equipment",
        transportMode: "ground",
        priority: "urgent",
        estimatedDelivery: "2025-05-30",
        actualDelivery: "2025-05-29",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-ME-0203",
        origin: "Riyadh, Saudi Arabia",
        destination: "Dubai, UAE",
        status: "delivered",
        shipmentType: "standard",
        weight: 9800,
        customerName: "Gulf Logistics LLC",
        customerEmail: "freight@gulflow.ae",
        description: "Office furniture & equipment",
        transportMode: "ground",
        priority: "low",
        estimatedDelivery: "2025-06-05",
        actualDelivery: "2025-06-04",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-AF-0304",
        origin: "Casablanca, Morocco",
        destination: "Lagos, Nigeria",
        status: "in_transit",
        shipmentType: "maritime",
        weight: 28000,
        customerName: "Casablanca Transit SA",
        customerEmail: "logistics@catransit.ma",
        description: "Cement & building materials",
        transportMode: "sea",
        priority: "low",
        estimatedDelivery: "2025-08-01",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-EU-0107",
        origin: "Paris, France",
        destination: "London, United Kingdom",
        status: "delivered",
        shipmentType: "express",
        weight: 750,
        customerName: "Atlas Freight SARL",
        customerEmail: "contact@atlasfreight.fr",
        description: "Gourmet food products",
        transportMode: "ground",
        priority: "high",
        estimatedDelivery: "2025-07-01",
        actualDelivery: "2025-07-01",
        userId: adminId,
      },
      {
        trackingNumber: "FM-2025-ME-0204",
        origin: "Dubai, UAE",
        destination: "Doha, Qatar",
        status: "pending",
        shipmentType: "standard",
        weight: 4200,
        customerName: "Gulf Logistics LLC",
        customerEmail: "freight@gulflow.ae",
        description: "HVAC systems & spare parts",
        transportMode: "ground",
        priority: "medium",
        estimatedDelivery: "2025-07-25",
        userId: adminId,
      },
    ];

    for (const sh of demoShipments) {
      const existing = await db.query.shipments.findFirst({
        where: (s, { eq }) => eq(s.trackingNumber, sh.trackingNumber),
      });
      if (!existing) {
        await db.insert(schema.shipments).values(sh);
        console.log(`  ✅ Shipment: ${sh.trackingNumber} (${sh.status})`);
      } else {
        console.log(`  ⏭  Exists: ${sh.trackingNumber}`);
      }
    }

    console.log("\n✅ Seed completed successfully!");
  } catch (error) {
    console.error("❌ Seed failed:", error);
    throw error;
  }
}

seed();
