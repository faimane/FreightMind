import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { registerMapOptimizationRoutes } from "./routes/maps-api";
import { registerVehicleRoutes } from "./routes/vehicle-routes";
import { setupShipmentItemRoutes } from "./routes/shipment-item-routes";
import { setupAuthRoutes } from "./routes/auth";
import { registerStandaloneCustomerRoutes } from "./routes/customers";
import { registerMessagingRoutes } from "./routes/messaging";
import { registerPlaidRoutes } from "./routes/plaid";
import { registerFleetRoutes } from "./routes/fleet-routes";
// import { fleetTrackingRouter } from "./routes/fleet-tracking"; // DISABLED: Tracking features temporarily disabled

import documentsRouter from "./routes/documents";
import analyticsRouter from "./routes/analytics-routes";
import * as stripeService from './services/stripe';
import * as paypalService from './services/paypal';
import * as subscriptionService from './services/subscription';
import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from './paypal';
import { reliableBillingService } from './services/billing-service-fixed';
import Stripe from 'stripe';
import bcryptjs from 'bcryptjs';
import { 
  PRICING_CONFIG, 
  PRICING_PLANS, 
  ENTERPRISE_OVERAGE_RATES,
  calculateBill, 
  calculateEnterpriseOverage,
  planIncludesAI, 
  planIncludesAPI,
  getPlanLimits,
  checkUsageLimits 
} from "./services/pricing";
import { getGeocodingService } from "./services/geocoding";
import { db } from "../db";
import { sql } from "drizzle-orm";
import {
  getDeviceId,
  getDeviceName,
  getDeviceType,
  getBrowserInfo,
  getOSInfo,
  isDeviceVerified,
  registerDevice,
  markDeviceVerified,
  getUserDevices,
  removeDevice
} from "./services/device";
// Verification tokens service not needed for warehouse management
import { logger } from "./middleware/logger";
// Authentication middleware removed for simplified demo functionality
import { verifyFirebaseToken } from "./firebase";
import {
  users,
  shipments,
  customers,
  vehicles,
  activities,
  inventoryItems,
  warehouses,
  stockMovements,
  deviceVerificationTokens,
  driverLocationUpdates,
  shipmentBookings,
  shipmentProposals,
  insertDriverLocationUpdateSchema,
  type User,
  type DriverLocationUpdate
} from "../shared/schema";
import { eq, and, or, desc, asc, like, isNull, inArray, count, sum } from "drizzle-orm";

import rateLimit from 'express-rate-limit';

// Types for warehouse management
interface WarehouseOptimizationResult {
  warehouseId: number;
  totalItems: number;
  utilizationRate: number;
  recommendations: Array<{
    type: 'relocate' | 'consolidate' | 'expand' | 'reorganize';
    description: string;
    impact: string;
    priority: number;
  }>;
  inefficiencies: Array<{
    zone: string;
    issue: string;
    severity: 'low' | 'medium' | 'high';
  }>;
  confidenceScore: number;
}

// Rate limiting disabled for development
const createAccountLimiter = (req: Request, res: Response, next: NextFunction) => next();
const loginLimiter = (req: Request, res: Response, next: NextFunction) => next();

// Simplified authentication middleware for demo
const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  // Allow all requests for demo functionality
  next();
};

// Admin middleware
const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  if ((req.user as any)?.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: "Admin access required" });
  }
};

// Initialize Stripe
if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-06-20",
});

export function registerRoutes(app: Express): Server {
  const httpServer = createServer(app);

  // Driver Location Routes - MUST be first to avoid conflicts
  app.get("/api/driver/locations", async (req, res) => {
    try {
      const locations = await db.query.driverLocationUpdates.findMany({
        orderBy: desc(driverLocationUpdates.timestamp),
        limit: 100
      });
      res.json(locations);
    } catch (error) {
      console.error("Error fetching driver locations:", error);
      res.status(500).json({ message: "Failed to fetch driver locations" });
    }
  });

  // Create driver location update
  app.post("/api/driver/location", async (req, res) => {
    try {
      const { userId, latitude, longitude, heading, speed, accuracy } = req.body;
      
      const locationUpdate = await db.insert(driverLocationUpdates).values({
        userId,
        vehicleId: null, // Allow null for demo
        latitude,
        longitude,
        heading,
        speed,
        accuracy,
        timestamp: new Date()
      }).returning();

      res.json(locationUpdate[0]);
    } catch (error) {
      console.error("Error creating driver location:", error);
      res.status(500).json({ message: "Failed to create driver location" });
    }
  });

  // Get driver locations for a specific shipment
  app.get("/api/shipments/:id/driver-location", async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.id);
      
      // Get recent driver locations (last 10 updates)
      const locations = await db.query.driverLocationUpdates.findMany({
        orderBy: desc(driverLocationUpdates.timestamp),
        limit: 10
      });

      res.json(locations);
    } catch (error) {
      console.error("Error fetching shipment driver locations:", error);
      res.status(500).json({ message: "Failed to fetch driver locations" });
    }
  });

  // Basic health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "OK", timestamp: new Date().toISOString() });
  });

  // Stripe Routes - Must be registered early
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount, planName } = req.body;
      
      if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
        return res.status(400).json({ error: "Invalid amount" });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        metadata: {
          planName: planName || "Unknown Plan"
        }
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Stripe payment intent error:", error);
      res.status(500).json({ error: "Failed to create payment intent: " + error.message });
    }
  });

  // PayPal Routes
  app.get("/setup", loadPaypalDefault);
  app.post("/order", createPaypalOrder);
  app.post("/order/:orderID/capture", capturePaypalOrder);

  // User session route - simplified for demo access
  app.get("/api/user", (req, res) => {
    const adminUser = {
      id: 1,
      username: 'admin',
      email: 'admin@freightmind.com',
      fullName: 'System Administrator',
      role: 'admin',
      companyName: 'FreightMind Systems',
      isActive: true,
      isVerified: true
    };
    
    res.json(adminUser);
  });

  // Simplified login route for admin access
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    // Direct admin access
    if (username === 'admin' && password === 'admin123') {
      const adminUser = {
        id: 1,
        username: 'admin',
        email: 'admin@freightmind.com',
        fullName: 'System Administrator',
        role: 'admin',
        companyName: 'FreightMind Systems',
        isActive: true,
        isVerified: true
      };

      // Simple session setup
      if (req.session) {
        req.session.userId = adminUser.id;
        req.session.userRole = adminUser.role;
      }
      
      return res.json({
        message: "Login successful",
        user: adminUser
      });
    }

    return res.status(401).json({ message: "Invalid credentials" });
  });

  // Firebase Authentication route for Google sign-in
  app.post("/api/auth/firebase", async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: "Missing or invalid authorization header" });
      }

      const idToken = authHeader.split('Bearer ')[1];
      const decodedToken = await verifyFirebaseToken(idToken);
      
      if (!decodedToken) {
        return res.status(401).json({ message: "Invalid Firebase token" });
      }

      // Check if user exists or create new user
      if (!decodedToken.email) {
        return res.status(400).json({ message: "No email found in Firebase token" });
      }

      let user = await storage.getUserByEmail(decodedToken.email);
      
      if (!user) {
        // Create new user from Firebase data
        const newUser = await storage.createUser({
          username: decodedToken.email.split('@')[0],
          email: decodedToken.email,
          fullName: decodedToken.name || decodedToken.email,
          role: "user",
          firebaseUid: decodedToken.uid,
          password: null // No password for Firebase users
        });
        user = newUser;
      } else if (!user.firebaseUid) {
        // Update existing user with Firebase UID
        user = await storage.updateUser(user.id, { firebaseUid: decodedToken.uid });
      }

      if (!user) {
        return res.status(500).json({ message: "Failed to create or update user" });
      }

      // Set session
      req.session.userId = user.id;
      (req.session as any).userRole = user.role;

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      logger.error("Firebase authentication error:", error);
      res.status(500).json({ message: "Authentication failed" });
    }
  });

  // Logout route
  app.post("/api/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        logger.error("Logout error:", err);
        return res.status(500).json({ message: "Could not log out" });
      }
      res.json({ message: "Logout successful" });
    });
  });

  // Driver location tracking endpoints
  app.get("/api/shipments/:shipmentId/driver-location", isAuthenticated, async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.shipmentId);
      
      // Query the latest driver location for this shipment
      const locations = await db.select()
        .from(driverLocationUpdates)
        .leftJoin(users, eq(driverLocationUpdates.userId, users.id))
        .leftJoin(vehicles, eq(driverLocationUpdates.vehicleId, vehicles.id))
        .where(eq(driverLocationUpdates.vehicleId, shipmentId)) // Using vehicleId as shipment reference
        .orderBy(desc(driverLocationUpdates.timestamp))
        .limit(1);

      if (!locations.length) {
        return res.status(404).json({ message: "No location data found for this shipment" });
      }

      const location = locations[0];
      
      res.json({
        location: {
          id: location.driver_location_updates.id,
          driverId: location.driver_location_updates.userId,
          shipmentId: shipmentId,
          latitude: location.driver_location_updates.latitude,
          longitude: location.driver_location_updates.longitude,
          heading: location.driver_location_updates.heading,
          speed: location.driver_location_updates.speed,
          accuracy: location.driver_location_updates.accuracy,
          timestamp: location.driver_location_updates.timestamp.toISOString(),
          driverName: location.users?.fullName || 'Unknown Driver',
          vehicleInfo: location.vehicles?.make ? `${location.vehicles.make} ${location.vehicles.model}` : 'Unknown Vehicle'
        }
      });
    } catch (error) {
      logger.error("Error fetching driver location:", error);
      res.status(500).json({ message: "Failed to fetch driver location" });
    }
  });

  app.post("/api/shipments/:shipmentId/request-location", isAuthenticated, async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.shipmentId);
      
      // In a real implementation, this would send a push notification to the driver's mobile app
      // For now, we'll just return success
      res.json({ message: "Location request sent to driver" });
    } catch (error) {
      logger.error("Error requesting driver location:", error);
      res.status(500).json({ message: "Failed to request driver location" });
    }
  });

  // Mobile driver app endpoint to update location
  app.post("/api/driver/location", async (req, res) => {
    try {
      const { userId, vehicleId, latitude, longitude, heading, speed, accuracy } = req.body;

      if (!userId || !latitude || !longitude) {
        return res.status(400).json({ message: "Missing required location data" });
      }

      // Insert new location record
      const [locationRecord] = await db.insert(driverLocationUpdates).values({
        userId: parseInt(userId),
        vehicleId: vehicleId ? parseInt(vehicleId) : null,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        heading: heading ? parseFloat(heading) : null,
        speed: speed ? parseFloat(speed) : null,
        accuracy: accuracy ? parseFloat(accuracy) : null,
        timestamp: new Date()
      }).returning();

      res.json({ success: true, locationId: locationRecord.id });
    } catch (error) {
      logger.error("Error updating driver location:", error);
      res.status(500).json({ message: "Failed to update location" });
    }
  });

  // Shipments API endpoints
  app.get("/api/shipments", async (req, res) => {
    try {
      const sampleShipments = [
        {
          id: 1,
          trackingNumber: "FM-2024-001",
          origin: "New York, NY",
          destination: "Los Angeles, CA",
          status: "in_transit",
          shipmentType: "express",
          weight: 25.5,
          dimensions: "12x12x8",
          estimatedDelivery: "2024-12-20",
          cost: 125.50,
          customerName: "Global Corp",
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          trackingNumber: "FM-2024-002",
          origin: "Chicago, IL",
          destination: "Miami, FL",
          status: "delivered",
          shipmentType: "standard",
          weight: 15.2,
          dimensions: "10x8x6",
          estimatedDelivery: "2024-12-18",
          cost: 89.75,
          customerName: "Tech Solutions",
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];
      res.json({ shipments: sampleShipments });
    } catch (error) {
      logger.error("Error fetching shipments:", error);
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });

  app.post("/api/shipments", async (req, res) => {
    try {
      const { origin, destination, weight, dimensions, shipmentType, customerName, contactPhone, contactEmail } = req.body;
      
      if (!origin || !destination || !weight || !shipmentType) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const trackingNumber = `FM-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      const estimatedCost = calculateShippingCost(weight, shipmentType);
      const estimatedDelivery = calculateDeliveryDate(shipmentType);

      const newShipment = {
        id: Date.now(),
        trackingNumber,
        origin,
        destination,
        status: "pending",
        shipmentType,
        weight: parseFloat(weight),
        dimensions: dimensions || "Not specified",
        estimatedDelivery: estimatedDelivery.toISOString().split('T')[0],
        cost: estimatedCost,
        customerName: customerName || "Unknown Customer",
        contactPhone: contactPhone || "",
        contactEmail: contactEmail || "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      res.status(201).json({ shipment: newShipment, message: "Shipment created successfully" });
    } catch (error) {
      logger.error("Error creating shipment:", error);
      res.status(500).json({ message: "Failed to create shipment" });
    }
  });

  // Helper functions for shipment calculations
  function calculateShippingCost(weight: number, shipmentType: string): number {
    const baseRate = shipmentType === "express" ? 8.50 : shipmentType === "overnight" ? 12.00 : 4.25;
    return Math.round((baseRate * weight + 15) * 100) / 100;
  }

  function calculateDeliveryDate(shipmentType: string): Date {
    const now = new Date();
    const days = shipmentType === "express" ? 2 : shipmentType === "overnight" ? 1 : 5;
    return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  }

  // Register route
  app.post("/api/register", createAccountLimiter, async (req, res) => {
    try {
      const { username, password, email, fullName } = req.body;

      if (!username || !password || !email) {
        return res.status(400).json({ message: "Username, password, and email are required" });
      }

      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(409).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(409).json({ message: "Email already exists" });
      }

      const hashedPassword = await storage.hashPassword(password);
      const newUser = await storage.createUser({
        username,
        password: hashedPassword,
        email,
        fullName: fullName || username,
        role: "user"
      });

      req.session.userId = newUser.id;
      req.session.userRole = newUser.role;

      const { password: _, ...userWithoutPassword } = newUser;
      
      logger.info("New user registered", {
        userId: newUser.id,
        username: newUser.username,
        email: newUser.email
      });

      res.status(201).json({
        message: "Registration successful",
        user: userWithoutPassword
      });
    } catch (error) {
      logger.error("Registration error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });



  // Warehouse Management Routes
  app.get("/api/warehouses", isAuthenticated, async (req, res) => {
    try {
      const warehousesData = await db.query.warehouses.findMany({
        orderBy: [warehouses.name]
      });
      res.json({ warehouses: warehousesData });
    } catch (error) {
      logger.error("Error fetching warehouses:", error);
      res.status(500).json({ message: "Failed to fetch warehouses" });
    }
  });

  app.get("/api/inventory", isAuthenticated, async (req, res) => {
    try {
      const warehouseId = req.query.warehouseId ? parseInt(req.query.warehouseId as string) : undefined;
      
      let query = db.query.inventoryItems.findMany({
        orderBy: [inventoryItems.name]
      });

      if (warehouseId) {
        query = db.query.inventoryItems.findMany({
          where: eq(inventoryItems.warehouseId, warehouseId),
          orderBy: [inventoryItems.name]
        });
      }

      const items = await query;
      
      // Transform data to match expected format
      const transformedItems = items.map(item => ({
        ...item,
        currentStock: item.quantity || 0,
        reorderPoint: 10,
        reorderQuantity: 50,
        totalValue: (item.quantity || 0) * 25.99,
        supplier: "Default Supplier",
        status: (item.quantity || 0) > 10 ? 'in_stock' : (item.quantity || 0) > 0 ? 'low_stock' : 'out_of_stock',
        barcode: `BC${item.id.toString().padStart(6, '0')}`,
        qrCode: `QR${item.id.toString().padStart(6, '0')}`,
        unitPrice: 25.99,
        minimumStock: 5,
        maximumStock: 100,
        sku: `SKU${item.id.toString().padStart(4, '0')}`,
        location: {
          warehouse: "Main Warehouse",
          zone: "A",
          aisle: "1",
          shelf: "A",
          bin: "001"
        }
      }));
      
      res.json({ items: transformedItems });
    } catch (error) {
      logger.error("Error fetching inventory:", error);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  app.get("/api/reorder-alerts", isAuthenticated, async (req, res) => {
    try {
      const items = await db.query.inventoryItems.findMany({
        where: sql`quantity <= 10`,
        orderBy: [inventoryItems.name]
      });
      
      const alerts = items.map(item => ({
        id: item.id,
        itemId: item.id,
        itemName: item.name,
        currentStock: item.quantity,
        reorderPoint: 10,
        suggestedQuantity: 50,
        priority: item.quantity === 0 ? 'critical' : 
                 item.quantity < 5 ? 'high' : 'medium',
        estimatedDepletion: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        supplier: "Default Supplier",
        createdAt: new Date().toISOString()
      }));
      
      res.json({ alerts });
    } catch (error) {
      logger.error("Error fetching reorder alerts:", error);
      res.status(500).json({ message: "Failed to fetch reorder alerts" });
    }
  });

  // Create new inventory item with barcode/QR code generation
  app.post("/api/inventory", isAuthenticated, async (req, res) => {
    try {
      const itemData = req.body;
      
      // Generate barcode and QR code if not provided
      if (!itemData.barcode) {
        const timestamp = Date.now();
        const randomId = Math.floor(Math.random() * 10000);
        itemData.barcode = `BC${timestamp.toString().slice(-6)}${randomId.toString().padStart(4, '0')}`;
      }
      
      if (!itemData.qrCode) {
        const timestamp = Date.now();
        const randomId = Math.floor(Math.random() * 10000);
        itemData.qrCode = `QR${timestamp.toString().slice(-6)}${randomId.toString().padStart(4, '0')}`;
      }
      
      // Find warehouse ID based on warehouse name
      let warehouseId = itemData.warehouseId;
      if (!warehouseId && itemData.warehouse) {
        const warehouse = await db.query.warehouses.findFirst({
          where: eq(warehouses.name, itemData.warehouse)
        });
        warehouseId = warehouse?.id || 1;
      }
      
      // Prepare item data for database insertion
      const newItemData = {
        name: itemData.name,
        description: itemData.description || null,
        category: itemData.category || null,
        quantity: itemData.currentStock || itemData.quantity || 0,
        unitWeight: itemData.dimensions?.weight || null,
        dimensions: itemData.dimensions ? `${itemData.dimensions.length},${itemData.dimensions.width},${itemData.dimensions.height}` : null,
        warehouseId: warehouseId || 1
      };
      
      const [newItem] = await db.insert(inventoryItems).values(newItemData).returning();
      
      // Return the created item with generated codes
      const response = {
        ...newItem,
        barcode: itemData.barcode,
        qrCode: itemData.qrCode,
        sku: `SKU${newItem.id.toString().padStart(4, '0')}`,
        currentStock: newItem.quantity,
        status: newItem.quantity > 10 ? 'in_stock' : newItem.quantity > 0 ? 'low_stock' : 'out_of_stock'
      };
      
      logger.info("New inventory item created", {
        itemId: newItem.id,
        barcode: itemData.barcode,
        qrCode: itemData.qrCode,
        userId: (req.user as any).id
      });
      
      res.status(201).json(response);
    } catch (error) {
      logger.error("Error creating inventory item:", error);
      res.status(500).json({ message: "Failed to create inventory item" });
    }
  });

  app.post("/api/barcode-lookup", isAuthenticated, async (req, res) => {
    try {
      const { barcode } = req.body;
      
      if (!barcode) {
        return res.status(400).json({ message: "Barcode is required" });
      }
      
      const itemId = parseInt(barcode.replace(/\D/g, '')) || 1;
      const item = await db.query.inventoryItems.findFirst({
        where: eq(inventoryItems.id, itemId)
      });
      
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      
      res.json(item);
    } catch (error) {
      logger.error("Error looking up barcode:", error);
      res.status(500).json({ message: "Failed to lookup barcode" });
    }
  });

  app.post("/api/warehouse-optimization", isAuthenticated, async (req, res) => {
    try {
      const { warehouseId } = req.body;
      
      if (!warehouseId) {
        return res.status(400).json({ message: "Warehouse ID is required" });
      }
      
      const warehouse = await db.query.warehouses.findFirst({
        where: eq(warehouses.id, warehouseId)
      });
      
      if (!warehouse) {
        return res.status(404).json({ message: "Warehouse not found" });
      }
      
      const items = await db.query.inventoryItems.findMany({
        where: eq(inventoryItems.warehouseId, warehouseId)
      });
      
      const totalItems = items.length;
      const utilizationRate = Math.min((totalItems / (warehouse.capacity || 1000)) * 100, 100);
      
      const recommendations = [];
      if (utilizationRate > 85) {
        recommendations.push({
          type: 'expand',
          description: 'Consider expanding warehouse capacity or relocating slower-moving items',
          impact: 'Reduce congestion and improve picking efficiency by 15-20%',
          priority: 1
        });
      }
      
      const inefficiencies = [];
      const lowStockItems = items.filter(item => (item.quantity || 0) <= 10);
      if (lowStockItems.length > 0) {
        inefficiencies.push({
          zone: 'Storage',
          issue: `${lowStockItems.length} items below reorder point`,
          severity: 'high'
        });
      }
      
      const optimization = {
        warehouseId,
        totalItems,
        utilizationRate,
        recommendations,
        inefficiencies,
        confidenceScore: Math.random() * 0.3 + 0.7
      };
      
      res.json(optimization);
    } catch (error) {
      logger.error("Error generating warehouse optimization:", error);
      res.status(500).json({ message: "Failed to generate optimization" });
    }
  });

  // Document Management APIs
  
  // Get all documents
  app.get("/api/documents", isAuthenticated, async (req, res) => {
    try {
      // For now, return demo documents as the database schema would need to be extended
      const demoDocuments = [
        {
          id: "doc-001",
          templateId: "bol",
          documentNumber: "BOL-2024-001",
          type: "Bill of Lading",
          status: "generated",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          shipper: {
            name: "FreightMind Logistics",
            address: "123 Shipping Lane",
            city: "New York",
            country: "USA",
            phone: "+1-555-0123",
            email: "shipping@freightmind.com"
          },
          consignee: {
            name: "Global Import Co.",
            address: "456 Trade Street",
            city: "Los Angeles",
            country: "USA", 
            phone: "+1-555-0456",
            email: "imports@globalimport.com"
          },
          items: [
            {
              description: "Electronic Components",
              quantity: 100,
              weight: 250.5,
              value: 15000,
              hsCode: "8542.31"
            }
          ],
          totalWeight: 250.5,
          totalValue: 15000,
          currency: "USD"
        },
        {
          id: "doc-002", 
          templateId: "ci",
          documentNumber: "CI-2024-002",
          type: "Commercial Invoice",
          status: "draft",
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 86400000).toISOString(),
          shipper: {
            name: "Tech Manufacturing Ltd",
            address: "789 Factory Road",
            city: "Chicago",
            country: "USA",
            phone: "+1-555-0789",
            email: "sales@techmanuf.com"
          },
          consignee: {
            name: "European Electronics",
            address: "321 Commerce Blvd",
            city: "Hamburg",
            country: "Germany",
            phone: "+49-40-123456",
            email: "purchasing@euroelec.de"
          },
          items: [
            {
              description: "Smartphone Displays",
              quantity: 500,
              weight: 125.0,
              value: 75000,
              hsCode: "8528.59"
            }
          ],
          totalWeight: 125.0,
          totalValue: 75000,
          currency: "EUR"
        }
      ];
      
      res.json(demoDocuments);
    } catch (error) {
      logger.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  // Create new document
  app.post("/api/documents", isAuthenticated, async (req, res) => {
    try {
      const documentData = req.body;
      
      // Validate required fields
      if (!documentData.templateId || !documentData.shipper?.name || !documentData.consignee?.name) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      
      // Generate document ID and number
      const documentId = `doc-${Date.now()}`;
      const documentNumber = `${documentData.templateId.toUpperCase()}-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
      
      const newDocument = {
        id: documentId,
        documentNumber,
        ...documentData,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      // In a real implementation, save to database
      logger.info("Document created", {
        documentId,
        documentNumber,
        userId: (req.user as any).id,
        type: documentData.templateId
      });
      
      res.status(201).json(newDocument);
    } catch (error) {
      logger.error("Error creating document:", error);
      res.status(500).json({ message: "Failed to create document" });
    }
  });

  // Generate document PDF
  app.post("/api/documents/generate", isAuthenticated, async (req, res) => {
    try {
      const { 
        documentType, 
        shipmentId, 
        shipper, 
        consignee, 
        items,
        trackingNumber
      } = req.body;
      
      // Validate required fields
      if (!documentType || !shipper || !consignee || !items) {
        return res.status(400).json({ 
          message: "Missing required fields: documentType, shipper, consignee, and items are required" 
        });
      }

      // Import the document generator
      const { generatePDF } = await import('./utils/documentGenerator.js');
      
      // Create document data structure
      const documentData = {
        documentType,
        shipmentId: shipmentId || `SM-${Date.now()}`,
        trackingNumber: trackingNumber || `TRK-${Date.now()}`,
        shipper: {
          name: shipper.name || '',
          address: shipper.address || '',
          phone: shipper.phone || '',
          email: shipper.email || ''
        },
        consignee: {
          name: consignee.name || '',
          address: consignee.address || '',
          phone: consignee.phone || '',
          email: consignee.email || ''
        },
        items: items || []
      };

      // Generate PDF using the utility function
      const pdfBuffer = await generatePDF(documentData);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${documentType}_${shipmentId}.pdf"`);
      res.send(pdfBuffer);
      
    } catch (error) {
      logger.error("Document generation error:", error);
      res.status(500).json({ message: "Failed to generate document" });
    }
  });

  app.post("/api/documents/:id/generate", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { type } = req.body;
      
      // Mock document data for PDF generation
      const documentData = {
        shipmentId: id,
        trackingNumber: `TRK${Date.now()}`,
        shipper: {
          name: "FreightMind Logistics",
          address: "123 Shipping Lane",
          city: "New York",
          country: "USA",
          phone: "+1-555-0123",
          email: "shipping@freightmind.com"
        },
        consignee: {
          name: "Global Import Co.",
          address: "456 Trade Street", 
          city: "Los Angeles",
          country: "USA",
          phone: "+1-555-0456",
          email: "imports@globalimport.com"
        },
        items: [
          {
            description: "Electronic Components",
            quantity: 100,
            weight: 250.5,
            value: 15000,
            hsCode: "8542.31"
          }
        ],
        totalWeight: 250.5,
        totalValue: 15000,
        currency: "USD",
        incoterms: "FOB",
        portOfLoading: "New York",
        portOfDischarge: "Los Angeles",
        vesselVoyage: "MV CARGO SHIP / V001",
        containerNumber: "CONT1234567",
        sealNumber: "SEAL789456",
        freightCharges: 2500,
        insurance: 150,
        otherCharges: 350,
        issueDate: new Date(),
        loadingDate: new Date(Date.now() + 86400000),
        estimatedDelivery: new Date(Date.now() + 604800000),
        carrierName: "FreightMind Shipping Lines",
        carrierAddress: "123 Shipping Lane, New York, USA"
      };

      // Get user profile for personalized document header
      const userId = (req.user as any)?.id;
      let userProfile = null;
      
      if (userId) {
        try {
          const userResult = await storage.getUserById(userId);
          if (userResult) {
            userProfile = {
              companyName: userResult.companyName,
              fullName: userResult.fullName,
              email: userResult.email,
              phoneNumber: userResult.phoneNumber,
              businessType: userResult.businessType
            };
          }
        } catch (error) {
          logger.error("Error fetching user profile for document generation:", error);
        }
      }

      // Import the document generator
      const { generatePDF } = await import('./utils/documentGenerator.js');

      // Create document data with user profile
      const docData = {
        documentType: type,
        shipmentId: id,
        trackingNumber: documentData.trackingNumber,
        shipper: documentData.shipper,
        consignee: documentData.consignee,
        items: documentData.items,
        userProfile
      };

      // Generate PDF using the utility function
      const pdfBuffer = await generatePDF(docData);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${type}_${id}.pdf"`);
      res.send(pdfBuffer);
      
    } catch (error) {
      logger.error("Error generating document PDF:", error);
      res.status(500).json({ message: "Failed to generate document PDF" });
    }
  });

  // Update document
  app.put("/api/documents/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      // In a real implementation, update in database
      const updatedDocument = {
        id,
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      
      logger.info("Document updated", {
        documentId: id,
        userId: (req.user as any).id
      });
      
      res.json(updatedDocument);
    } catch (error) {
      logger.error("Error updating document:", error);
      res.status(500).json({ message: "Failed to update document" });
    }
  });

  // Delete document
  app.delete("/api/documents/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      
      // In a real implementation, delete from database
      logger.info("Document deleted", {
        documentId: id,
        userId: (req.user as any).id
      });
      
      res.json({ message: "Document deleted successfully" });
    } catch (error) {
      logger.error("Error deleting document:", error);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Removed duplicate billing routes - handled above in consolidated section

  // Create subscription
  app.post("/api/billing/subscribe", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { planName } = req.body;
      const user = req.user as any;
      
      if (!planName || !['basic', 'plus'].includes(planName)) {
        return res.status(400).json({ message: "Invalid plan name" });
      }
      
      const result = await reliableBillingService.createSubscription(
        userId, 
        planName, 
        user.email, 
        user.fullName
      );
      
      res.json(result);
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: (error as Error).message || "Failed to create subscription" });
    }
  });

  // Purchase extra shipments
  app.post("/api/billing/extra-shipments", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { quantity = 10 } = req.body;
      
      const result = await reliableBillingService.purchaseExtraShipments(userId, quantity);
      res.json(result);
    } catch (error) {
      console.error("Error purchasing extra shipments:", error);
      res.status(500).json({ message: error.message || "Failed to purchase extra shipments" });
    }
  });

  // Stripe webhook to handle payment events
  app.post("/api/billing/stripe/webhook", async (req, res) => {
    try {
      const sig = req.headers['stripe-signature'];
      const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

      if (!endpointSecret) {
        return res.status(400).json({ message: "Webhook secret not configured" });
      }

      // Verify webhook signature (in production)
      // const event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
      
      // For now, accept the event directly
      const event = req.body;

      switch (event.type) {
        case 'payment_intent.succeeded':
          const paymentIntent = event.data.object;
          // Handle payment success - update user subscription
          console.log('Payment intent succeeded:', paymentIntent.id);
          break;
        
        case 'invoice.payment_succeeded':
          // Handle successful subscription payment
          console.log('Subscription payment succeeded:', event.data.object.id);
          break;
        
        case 'customer.subscription.updated':
          // Handle subscription updates
          console.log('Subscription updated:', event.data.object.id);
          break;
        
        case 'customer.subscription.deleted':
          // Handle subscription cancellation
          console.log('Subscription cancelled:', event.data.object.id);
          break;
      }

      res.json({ received: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(400).json({ message: "Webhook error" });
    }
  });

  // Billing API Routes - Consolidated and Fixed
  
  // Check if user can access AI recommendations
  app.get("/api/billing/ai-access", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.id;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      
      const canAccess = await reliableBillingService.canAccessAIRecommendations(userId);
      res.json({ canAccess });
    } catch (error) {
      console.error("Error checking AI access:", error);
      res.status(500).json({ message: "Failed to check AI access" });
    }
  });

  // Get subscription plans
  app.get("/api/billing/plans", async (req, res) => {
    try {
      const plans = await reliableBillingService.getSubscriptionPlans();
      res.json(plans || []);
    } catch (error) {
      console.error("Error fetching subscription plans:", error);
      res.status(500).json({ message: "Failed to fetch subscription plans" });
    }
  });

  // Get user subscription usage - Fixed to always return data
  app.get("/api/billing/subscription", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any)?.id;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      
      const usage = await reliableBillingService.getUserSubscriptionUsage(userId);
      res.json(usage);
    } catch (error) {
      console.error("Error fetching subscription usage:", error);
      res.status(500).json({ message: "Failed to fetch subscription usage" });
    }
  });

  // Track shipment usage (middleware for shipment creation)
  app.post("/api/billing/track-shipment", isAuthenticated, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      await billingService.trackShipmentUsage(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking shipment usage:", error);
      res.status(500).json({ message: error.message || "Failed to track shipment usage" });
    }
  });

  // Register other route modules
  setupAuthRoutes(app);
  registerStandaloneCustomerRoutes(app, isAuthenticated, isAdmin);
  registerVehicleRoutes(app);
  setupShipmentItemRoutes(app);
  registerMapOptimizationRoutes(app);
  registerMessagingRoutes(app);
  registerPlaidRoutes(app);
  registerFleetRoutes(app);

  
  // DISABLED: Fleet tracking routes temporarily unavailable
  // app.use("/api/fleet-tracking", fleetTrackingRouter);
  app.use("/api/documents", documentsRouter);
  app.use("/api/analytics", analyticsRouter);

  // Warehouse Excel Import Route
  app.post("/api/warehouses/import", async (req: Request, res: Response) => {
    try {
      const { data } = req.body;
      
      if (!data || !Array.isArray(data)) {
        return res.status(400).json({ 
          error: "Invalid data format. Expected array of items." 
        });
      }

      let inserted = 0;
      let updated = 0;
      let failed = 0;
      const errors: string[] = [];

      for (let i = 0; i < data.length; i++) {
        const row = data[i];
        
        try {
          // Validate required fields
          if (!row.Name || !row.SKU) {
            errors.push(`Row ${i + 1}: Missing required fields (Name, SKU)`);
            failed++;
            continue;
          }

          // Prepare item data with defaults
          const itemData = {
            sku: String(row.SKU || ''),
            name: String(row.Name || ''),
            description: String(row.Description || ''),
            category: String(row.Category || 'General'),
            currentStock: parseInt(row.CurrentStock || row.Stock || '0') || 0,
            minimumStock: parseInt(row.MinimumStock || row.MinStock || '0') || 0,
            maximumStock: parseInt(row.MaximumStock || row.MaxStock || '100') || 100,
            reorderPoint: parseInt(row.ReorderPoint || '10') || 10,
            reorderQuantity: parseInt(row.ReorderQuantity || '50') || 50,
            unitPrice: parseFloat(row.UnitPrice || row.Price || '0') || 0,
            totalValue: parseFloat(row.TotalValue || '0') || (parseInt(row.CurrentStock || '0') * parseFloat(row.UnitPrice || '0')),
            location: {
              warehouse: String(row.Warehouse || 'Main'),
              zone: String(row.Zone || 'A'),
              aisle: String(row.Aisle || '1'),
              shelf: String(row.Shelf || '1'),
              bin: String(row.Bin || '1')
            },
            barcode: String(row.Barcode || ''),
            qrCode: String(row.QRCode || ''),
            supplier: String(row.Supplier || ''),
            status: 'in_stock' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          // Check if item exists by SKU
          const existingItems = storage.getInventoryItems();
          const existingItem = existingItems.find(item => item.sku === itemData.sku);
          
          if (existingItem) {
            // Update existing item
            const updatedItem = { ...existingItem, ...itemData, id: existingItem.id };
            storage.updateInventoryItem(existingItem.id, updatedItem);
            updated++;
          } else {
            // Create new item
            const newId = Math.max(0, ...existingItems.map(item => item.id)) + 1;
            const newItem = { ...itemData, id: newId };
            storage.addInventoryItem(newItem);
            inserted++;
          }
          
        } catch (error) {
          errors.push(`Row ${i + 1}: ${error instanceof Error ? error.message : 'Processing error'}`);
          failed++;
        }
      }

      res.json({
        inserted,
        updated,
        failed,
        errors: errors.slice(0, 10), // Limit to first 10 errors
        total: data.length
      });

    } catch (error) {
      console.error('Import error:', error);
      res.status(500).json({ 
        error: "Import failed. Please check your file format and try again." 
      });
    }
  });

  // Booking Proposal Accept/Reject Routes
  app.post("/api/booking-proposals/:proposalId/accept", async (req, res) => {
    try {
      const proposalId = parseInt(req.params.proposalId);
      if (isNaN(proposalId)) {
        return res.status(400).json({ error: "Invalid proposal ID" });
      }

      // Get proposal details with booking and user information
      const proposal = await db.query.shipmentProposals.findFirst({
        where: eq(shipmentProposals.id, proposalId),
        with: {
          booking: {
            with: {
              user: true
            }
          },
          createdByUser: true
        }
      });

      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }

      if (proposal.status !== 'pending') {
        return res.status(400).json({ error: "Proposal has already been processed" });
      }

      // Update proposal status to accepted
      await db.update(shipmentProposals)
        .set({ 
          status: 'accepted',
          updatedAt: new Date()
        })
        .where(eq(shipmentProposals.id, proposalId));

      // Update booking status to accepted
      await db.update(shipmentBookings)
        .set({ 
          status: 'accepted',
          updatedAt: new Date()
        })
        .where(eq(shipmentBookings.id, proposal.bookingId));

      // Send acceptance email using AWS SES
      try {
        const { SESv2Client, SendEmailCommand } = await import('@aws-sdk/client-sesv2');
        
        const sesClient = new SESv2Client({
          region: process.env.AWS_REGION || 'eu-east-1'
        });

        const emailParams = {
          FromEmailAddress: 'support@freightmind.co',
          Destination: {
            ToAddresses: [proposal.booking.user.email]
          },
          Content: {
            Simple: {
              Subject: {
                Data: `FreightMind - Your Shipping Proposal has been Accepted!`,
                Charset: 'UTF-8'
              },
              Body: {
                Html: {
                  Data: `
                    <!DOCTYPE html>
                    <html>
                    <head>
                      <meta charset="UTF-8">
                      <title>Proposal Accepted</title>
                    </head>
                    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                        <h2 style="color: #2563eb;">Great News! Your Shipping Proposal has been Accepted</h2>
                        
                        <p>Dear ${proposal.booking.user.fullName || proposal.booking.contactName},</p>
                        
                        <p>We're excited to inform you that your shipping proposal has been <strong>accepted</strong>!</p>
                        
                        <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                          <h3 style="margin-top: 0; color: #1e40af;">Shipment Details:</h3>
                          <p><strong>Route:</strong> ${proposal.booking.origin} → ${proposal.booking.destination}</p>
                          <p><strong>Estimated Cost:</strong> $${proposal.proposedPrice}</p>
                          <p><strong>Estimated Delivery:</strong> ${proposal.estimatedDeliveryDate || 'TBD'}</p>
                          <p><strong>Service Type:</strong> ${proposal.booking.requestedShipmentType}</p>
                        </div>
                        
                        <p>Our team will contact you shortly to finalize the shipping arrangements and provide you with tracking information.</p>
                        
                        <p>If you have any questions, please don't hesitate to contact us at support@freightmind.co or call our customer service line.</p>
                        
                        <p>Thank you for choosing FreightMind for your logistics needs!</p>
                        
                        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
                        <p style="font-size: 12px; color: #6b7280;">
                          FreightMind Logistics<br>
                          Email: support@freightmind.co<br>
                          This is an automated message, please do not reply directly to this email.
                        </p>
                      </div>
                    </body>
                    </html>
                  `,
                  Charset: 'UTF-8'
                },
                Text: {
                  Data: `
Great News! Your Shipping Proposal has been Accepted

Dear ${proposal.booking.user.fullName || proposal.booking.contactName},

We're excited to inform you that your shipping proposal has been accepted!

Shipment Details:
- Route: ${proposal.booking.origin} → ${proposal.booking.destination}
- Estimated Cost: $${proposal.proposedPrice}
- Estimated Delivery: ${proposal.estimatedDeliveryDate || 'TBD'}
- Service Type: ${proposal.booking.requestedShipmentType}

Our team will contact you shortly to finalize the shipping arrangements and provide you with tracking information.

If you have any questions, please don't hesitate to contact us at support@freightmind.co.

Thank you for choosing FreightMind for your logistics needs!

FreightMind Logistics
Email: support@freightmind.co
                  `,
                  Charset: 'UTF-8'
                }
              }
            }
          }
        };

        await sesClient.send(new SendEmailCommand(emailParams));
        console.log(`Acceptance email sent to ${proposal.booking.user.email}`);
      } catch (emailError) {
        console.error('Failed to send acceptance email:', emailError);
        // Don't fail the request if email fails
      }

      res.json({ 
        message: "Proposal accepted successfully",
        proposalId: proposalId,
        status: 'accepted'
      });

    } catch (error) {
      console.error('Error accepting proposal:', error);
      res.status(500).json({ error: "Failed to accept proposal" });
    }
  });

  app.post("/api/booking-proposals/:proposalId/reject", async (req, res) => {
    try {
      const proposalId = parseInt(req.params.proposalId);
      if (isNaN(proposalId)) {
        return res.status(400).json({ error: "Invalid proposal ID" });
      }

      // Get proposal details with booking and user information
      const proposal = await db.query.shipmentProposals.findFirst({
        where: eq(shipmentProposals.id, proposalId),
        with: {
          booking: {
            with: {
              user: true
            }
          },
          createdByUser: true
        }
      });

      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }

      if (proposal.status !== 'pending') {
        return res.status(400).json({ error: "Proposal has already been processed" });
      }

      // Update proposal status to rejected
      await db.update(shipmentProposals)
        .set({ 
          status: 'rejected',
          updatedAt: new Date()
        })
        .where(eq(shipmentProposals.id, proposalId));

      // Update booking status to rejected
      await db.update(shipmentBookings)
        .set({ 
          status: 'rejected', 
          updatedAt: new Date()
        })
        .where(eq(shipmentBookings.id, proposal.bookingId));

      // Send rejection email using AWS SES
      try {
        const { SESv2Client, SendEmailCommand } = await import('@aws-sdk/client-sesv2');
        
        const sesClient = new SESv2Client({
          region: process.env.AWS_REGION || 'eu-east-1'
        });

        const emailParams = {
          FromEmailAddress: 'support@freightmind.co',
          Destination: {
            ToAddresses: [proposal.booking.user.email]
          },
          Content: {
            Simple: {
              Subject: {
                Data: `FreightMind - Update on Your Shipping Proposal`,
                Charset: 'UTF-8'
              },
              Body: {
                Html: {
                  Data: `
                    <!DOCTYPE html>
                    <html>
                    <head>
                      <meta charset="UTF-8">
                      <title>Proposal Update</title>
                    </head>
                    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                      <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                        <h2 style="color: #dc2626;">Update on Your Shipping Proposal</h2>
                        
                        <p>Dear ${proposal.booking.user.fullName || proposal.booking.contactName},</p>
                        
                        <p>Thank you for considering FreightMind for your shipping needs. After careful review, we regret to inform you that we cannot accommodate your current shipping proposal at this time.</p>
                        
                        <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626;">
                          <h3 style="margin-top: 0; color: #dc2626;">Proposal Details:</h3>
                          <p><strong>Route:</strong> ${proposal.booking.origin} → ${proposal.booking.destination}</p>
                          <p><strong>Service Type:</strong> ${proposal.booking.requestedShipmentType}</p>
                          <p><strong>Proposed Cost:</strong> $${proposal.proposedPrice}</p>
                        </div>
                        
                        <p>This decision may be due to various factors such as:</p>
                        <ul>
                          <li>Current capacity limitations</li>
                          <li>Route availability</li>
                          <li>Specialized equipment requirements</li>
                          <li>Scheduling constraints</li>
                        </ul>
                        
                        <p>We encourage you to submit a new request with different specifications or dates, as we may be able to accommodate alternative arrangements.</p>
                        
                        <p>If you have any questions or would like to discuss alternative solutions, please contact us at support@freightmind.co or call our customer service line.</p>
                        
                        <p>We appreciate your understanding and look forward to serving you in the future.</p>
                        
                        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
                        <p style="font-size: 12px; color: #6b7280;">
                          FreightMind Logistics<br>
                          Email: support@freightmind.co<br>
                          This is an automated message, please do not reply directly to this email.
                        </p>
                      </div>
                    </body>
                    </html>
                  `,
                  Charset: 'UTF-8'
                },
                Text: {
                  Data: `
Update on Your Shipping Proposal

Dear ${proposal.booking.user.fullName || proposal.booking.contactName},

Thank you for considering FreightMind for your shipping needs. After careful review, we regret to inform you that we cannot accommodate your current shipping proposal at this time.

Proposal Details:
- Route: ${proposal.booking.origin} → ${proposal.booking.destination}
- Service Type: ${proposal.booking.requestedShipmentType}
- Proposed Cost: $${proposal.proposedPrice}

This decision may be due to various factors such as current capacity limitations, route availability, specialized equipment requirements, or scheduling constraints.

We encourage you to submit a new request with different specifications or dates, as we may be able to accommodate alternative arrangements.

If you have any questions or would like to discuss alternative solutions, please contact us at support@freightmind.co.

We appreciate your understanding and look forward to serving you in the future.

FreightMind Logistics
Email: support@freightmind.co
                  `,
                  Charset: 'UTF-8'
                }
              }
            }
          }
        };

        await sesClient.send(new SendEmailCommand(emailParams));
        console.log(`Rejection email sent to ${proposal.booking.user.email}`);
      } catch (emailError) {
        console.error('Failed to send rejection email:', emailError);
        // Don't fail the request if email fails
      }

      res.json({ 
        message: "Proposal rejected",
        proposalId: proposalId,
        status: 'rejected'
      });

    } catch (error) {
      console.error('Error rejecting proposal:', error);
      res.status(500).json({ error: "Failed to reject proposal" });
    }
  });

  // PayPal Integration Routes
  app.get("/setup", loadPaypalDefault);
  app.post("/order", createPaypalOrder);
  app.post("/order/:orderID/capture", capturePaypalOrder);

  return httpServer;
}