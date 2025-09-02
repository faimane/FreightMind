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
import { registerFleetAssignmentRoutes } from "./routes/fleet-assignment";
// import { fleetTrackingRouter } from "./routes/fleet-tracking"; // DISABLED: Tracking features temporarily disabled

import documentsRouter from "./routes/documents";
import analyticsRouter from "./routes/analytics-routes";
import elevationRouter from "./routes/elevation-routes";
import aiAnalyticsRouter from "./routes/ai-analytics";
import { registerPortAnalysisRoutes } from "./routes/port-analysis";
import { registerAPIValidationRoutes } from "./routes/api-validation-routes";
import { registerTestRoutes } from "./routes/test-routes";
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
// Firebase import commented out - configure if needed
// import { verifyFirebaseToken } from "./firebase";

// Import API rate limiting middleware
import { 
  aiServiceRateLimit, 
  mapsApiRateLimit, 
  weatherApiRateLimit, 
  aviationApiRateLimit,
  trackAIUsage,
  trackMapsUsage,
  trackWeatherUsage,
  trackAviationUsage
} from "./middleware/api-rate-limiter";
import {
  users,
  shipments,
  customers,
  vehicles,
  activities,
  invoices,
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
import shipmentBookingsRouter from './routes/shipment-bookings';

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

// Authentication middleware that checks session
const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  // Check both old and new session structures for compatibility
  const userId = req.session?.userId || req.session?.user?.id;
  const userRole = req.session?.userRole || req.session?.user?.role;
  
  if (userId && userRole) {
    req.user = { 
      id: userId, 
      role: userRole,
      email: req.session?.user?.email || '',
      username: req.session?.user?.username || ''
    };
    next();
  } else {
    res.status(401).json({ message: "Not authenticated" });
  }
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
const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-07-30.basil" as any,
    })
  : null;

/**
 * Setup booking proposal routes
 */
function setupBookingProposalRoutes(app: Express) {
  app.post("/api/booking-proposals/:proposalId/accept", async (req, res) => {
    const proposalId = parseInt(req.params.proposalId);
    
    try {
      await db.update(shipmentProposals)
        .set({ status: 'accepted', updatedAt: new Date() })
        .where(eq(shipmentProposals.id, proposalId));
      
      res.json({ message: "Proposal accepted", proposalId });
    } catch (error) {
      res.status(500).json({ error: "Failed to accept proposal" });
    }
  });

  app.post("/api/booking-proposals/:proposalId/reject", async (req, res) => {
    const proposalId = parseInt(req.params.proposalId);
    
    try {
      await db.update(shipmentProposals)
        .set({ status: 'rejected', updatedAt: new Date() })
        .where(eq(shipmentProposals.id, proposalId));
      
      res.json({ message: "Proposal rejected", proposalId });
    } catch (error) {
      res.status(500).json({ error: "Failed to reject proposal" });
    }
  });
}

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

      if (!process.env.STRIPE_SECRET_KEY) {
        return res.status(500).json({ error: "Stripe not configured" });
      }

      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
        apiVersion: "2025-08-27.basil" as any,
      });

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

  // Removed duplicate /api/user route - handled in routes/index.ts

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
      
      // Firebase verification disabled for now - uncomment when firebase is configured
      // const { verifyFirebaseToken } = await import("./firebase");
      // const decodedToken = await verifyFirebaseToken(idToken);
      
      // Temporary: return error for Firebase auth until properly configured
      return res.status(503).json({ message: "Firebase authentication is not configured. Please use standard login." });
    } catch (error: any) {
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

  // Real Metrics Dashboard API endpoint
  app.get("/api/dashboard/real-metrics", async (req, res) => {
    try {
      // Use session user or fallback to demo data for unauthenticated users
      const userId = req.session?.user?.id || 1;
      
      // Calculate real metrics from database
      const [
        totalShipmentsResult,
        activeShipmentsResult,
        completedShipmentsResult,
        totalCustomersResult,
        totalVehiclesResult,
        revenueResult
      ] = await Promise.all([
        // Total shipments count
        db.select({ count: sql<number>`count(*)` })
          .from(shipments)
          .where(eq(shipments.userId, userId)),
          
        // Active shipments (in_transit status)
        db.select({ count: sql<number>`count(*)` })
          .from(shipments)
          .where(sql`${shipments.userId} = ${userId} AND ${shipments.status} IN ('in_transit', 'pending')`),
          
        // Completed shipments
        db.select({ count: sql<number>`count(*)` })
          .from(shipments)
          .where(sql`${shipments.userId} = ${userId} AND ${shipments.status} = 'delivered'`),
          
        // Total customers
        db.select({ count: sql<number>`count(*)` })
          .from(customers)
          .where(eq(customers.userId, userId)),
          
        // Total vehicles (all vehicles in system since no user association)
        db.select({ count: sql<number>`count(*)` })
          .from(vehicles),
          
        // Calculate revenue from invoices
        db.select({ 
          totalRevenue: sql<number>`COALESCE(SUM(${invoices.totalCents}), 0)`,
          recentRevenue: sql<number>`COALESCE(SUM(CASE WHEN ${invoices.issuedAt} >= NOW() - INTERVAL '30 days' THEN ${invoices.totalCents} ELSE 0 END), 0)`
        })
        .from(invoices)
        .leftJoin(shipments, eq(invoices.shipmentId, shipments.id))
        .where(eq(shipments.userId, userId))
      ]);

      // Get transport mode distribution
      const transportModes = await db.select({
        shipmentType: shipments.shipmentType,
        count: sql<number>`count(*)`
      })
      .from(shipments)
      .where(eq(shipments.userId, userId))
      .groupBy(shipments.shipmentType);

      // Calculate on-time delivery rate
      const deliveryStats = await db.select({
        totalDelivered: sql<number>`count(*)`,
        onTimeDelivered: sql<number>`count(CASE WHEN ${shipments.actualDelivery} <= ${shipments.estimatedDelivery} THEN 1 END)`
      })
      .from(shipments)
      .where(sql`${shipments.userId} = ${userId} AND ${shipments.status} = 'delivered' AND ${shipments.actualDelivery} IS NOT NULL`);

      // Calculate average delivery time
      const avgDeliveryResult = await db.select({
        avgDays: sql<number>`COALESCE(AVG(EXTRACT(days FROM ${shipments.actualDelivery} - ${shipments.createdAt})), 0)`
      })
      .from(shipments)
      .where(sql`${shipments.userId} = ${userId} AND ${shipments.status} = 'delivered' AND ${shipments.actualDelivery} IS NOT NULL`);

      // Calculate month-over-month growth
      const currentMonthShipments = await db.select({ count: sql<number>`count(*)` })
        .from(shipments)
        .where(sql`${shipments.userId} = ${userId} AND ${shipments.createdAt} >= DATE_TRUNC('month', CURRENT_DATE)`);
        
      const lastMonthShipments = await db.select({ count: sql<number>`count(*)` })
        .from(shipments)
        .where(sql`${shipments.userId} = ${userId} AND ${shipments.createdAt} >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month') AND ${shipments.createdAt} < DATE_TRUNC('month', CURRENT_DATE)`);

      const totalShipments = totalShipmentsResult[0]?.count || 0;
      const activeShipments = activeShipmentsResult[0]?.count || 0;
      const completedShipments = completedShipmentsResult[0]?.count || 0;
      const totalCustomers = totalCustomersResult[0]?.count || 0;
      const totalVehicles = totalVehiclesResult[0]?.count || 0;
      const totalRevenueCents = revenueResult[0]?.totalRevenue || 0;
      const recentRevenueCents = revenueResult[0]?.recentRevenue || 0;
      
      // Convert cents to dollars
      const totalRevenue = Math.round(totalRevenueCents / 100);
      const recentRevenue = Math.round(recentRevenueCents / 100);
      
      // Calculate on-time delivery rate
      const deliveryStat = deliveryStats[0];
      const onTimeDeliveryRate = deliveryStat?.totalDelivered > 0 
        ? (deliveryStat.onTimeDelivered / deliveryStat.totalDelivered) * 100 
        : 100;
      
      // Calculate average delivery time
      const avgDeliveryTime = avgDeliveryResult[0]?.avgDays || 2.5;
      
      // Calculate monthly growth
      const currentMonth = currentMonthShipments[0]?.count || 0;
      const lastMonth = lastMonthShipments[0]?.count || 0;
      const monthlyGrowth = lastMonth > 0 ? ((currentMonth - lastMonth) / lastMonth) * 100 : 0;
      
      // Process transport modes
      const transportModeMap = transportModes.reduce((acc, mode) => {
        switch (mode.shipmentType) {
          case 'standard':
          case 'express':
          case 'priority':
            acc.ground += mode.count;
            break;
          case 'airfreight':
            acc.air += mode.count;
            break;
          case 'maritime':
            acc.sea += mode.count;
            break;
        }
        return acc;
      }, { ground: 0, air: 0, sea: 0 });

      const realMetrics = {
        totalShipments,
        activeShipments,
        completedShipments,
        totalRevenue,
        totalCustomers,
        totalVehicles,
        avgDeliveryTime: Math.round(avgDeliveryTime * 10) / 10, // Round to 1 decimal
        onTimeDeliveryRate: Math.round(onTimeDeliveryRate * 10) / 10, // Round to 1 decimal
        transportModes: transportModeMap,
        recentRevenue,
        monthlyGrowth: Math.round(monthlyGrowth * 10) / 10 // Round to 1 decimal
      };

      res.json(realMetrics);
    } catch (error) {
      logger.error("Error fetching real metrics:", error);
      res.status(500).json({ message: "Failed to fetch real metrics" });
    }
  });

  // Shipments API endpoints
  app.get("/api/shipments", async (req, res) => {
    try {
      console.log("HIT: server/routes.ts shipments endpoint");
      
      // Fetch real shipments from database
      const dbShipments = await db.query.shipments.findMany({
        orderBy: (shipments, { desc }) => [desc(shipments.createdAt)],
        limit: 50, // Limit to prevent performance issues
        with: {
          customer: true, // Include customer info if available
        }
      });

      // Return empty array if no real shipments exist (no sample data fallback)
      if (dbShipments.length === 0) {
        return res.json({ shipments: [] });
      }

      // Return real database shipments
      res.json({ shipments: dbShipments });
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
      let event;

      if (!endpointSecret) {
        console.warn("Stripe webhook secret not configured - skipping signature verification");
        event = req.body;
      } else {
        // Verify webhook signature in production
        if (!sig) {
          return res.status(400).json({ message: "Missing Stripe signature" });
        }

        try {
          const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
            apiVersion: "2025-08-27.basil" as any,
          });
          event = stripe.webhooks.constructEvent(req.body, sig as string, endpointSecret);
        } catch (err: any) {
          console.error('Stripe webhook signature verification failed:', err.message);
          return res.status(400).json({ message: `Webhook signature verification failed: ${err.message}` });
        }
      }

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
      await reliableBillingService.trackShipmentUsage(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking shipment usage:", error);
      res.status(500).json({ message: (error as Error).message || "Failed to track shipment usage" });
    }
  });

  // Register other route modules
  console.log('🔧 Setting up route modules...');
  setupAuthRoutes(app);
  setupBookingProposalRoutes(app);
  console.log('🔧 About to register customer routes...');
  try {
    registerStandaloneCustomerRoutes(app, isAuthenticated, isAdmin);
    console.log('✅ Customer routes registration completed successfully');
  } catch (error) {
    console.error('❌ Error registering customer routes:', error);
  }
  registerVehicleRoutes(app);
  setupShipmentItemRoutes(app);
  registerMapOptimizationRoutes(app);
  registerMessagingRoutes(app);
  registerPlaidRoutes(app);
  registerFleetRoutes(app);
  registerPortAnalysisRoutes(app);
  registerAPIValidationRoutes(app);
  registerTestRoutes(app);

  
  // DISABLED: Fleet tracking routes temporarily unavailable
  // app.use("/api/fleet-tracking", fleetTrackingRouter);
  // Enhanced document generation routes integrated with new PDF system
  app.post("/api/documents/generate-pdf", isAuthenticated, async (req, res) => {
    try {
      const { shipmentId, documentType = 'bill_of_lading', language = 'en' } = req.body;
      
      if (!shipmentId) {
        return res.status(400).json({ message: "Shipment ID is required" });
      }

      // Import document generation service
      const { documentDataService } = await import('./utils/pdfGenerator/dataService');
      const { pdfGenerator } = await import('./utils/pdfGenerator/pdfGenerator');

      // Get authenticated user ID
      const userId = (req.user as any)?.id || 1; // Default for demo

      // Generate document data
      const documentData = await documentDataService.getDocumentData(
        parseInt(shipmentId),
        documentType,
        language,
        userId
      );

      // Generate PDF
      const pdfBuffer = await pdfGenerator.generateDocument(documentData);

      // Set response headers for PDF download
      const filename = `${documentType}_${documentData.documentId}.pdf`;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', pdfBuffer.length);

      // Send PDF
      res.send(pdfBuffer);

    } catch (error) {
      logger.error("Enhanced document generation error:", error);
      res.status(500).json({ 
        message: "Failed to generate document",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  app.use("/api/documents", documentsRouter);
  app.use("/api/analytics", analyticsRouter);
  app.use("/api/ai-analytics", aiAnalyticsRouter);
  app.use("/api/elevation", elevationRouter);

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

          // Check if item exists by SKU - using database
          const existingItem = await db.query.inventoryItems.findFirst({
            where: eq(inventoryItems.sku, itemData.sku)
          });
          
          if (existingItem) {
            // Update existing item
            await db.update(inventoryItems)
              .set(itemData)
              .where(eq(inventoryItems.id, existingItem.id));
            updated++;
          } else {
            // Create new item
            await db.insert(inventoryItems).values(itemData);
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



  // PayPal Integration Routes - Fixed URLs to match the client
  app.get("/api/paypal/setup", loadPaypalDefault);
  app.post("/api/paypal/order", createPaypalOrder);
  app.post("/api/paypal/order/:orderID/capture", capturePaypalOrder);
  
  // PayPal webhook handler
  app.post("/api/paypal/webhook", async (req, res) => {
    try {
      console.log('PayPal webhook received:', req.body);
      const result = await paypalService.handlePaypalWebhook(req.body);
      res.json(result);
    } catch (error: any) {
      console.error('PayPal webhook error:', error);
      res.status(500).json({ error: 'Webhook handler failed' });
    }
  });
  
  // Payment method availability endpoint
  app.get("/api/payment/methods", async (req, res) => {
    try {
      const stripeAvailable = !!(process.env.STRIPE_SECRET_KEY && process.env.VITE_STRIPE_PUBLIC_KEY);
      
      // Handle PayPal check more safely
      let paypalAvailable = false;
      try {
        const paypalClientToken = await paypalService.getClientToken();
        paypalAvailable = paypalClientToken !== "PAYPAL_DISABLED" && 
                         paypalClientToken !== "PAYPAL_AUTH_ERROR" && 
                         paypalClientToken !== "PAYPAL_ERROR";
      } catch (paypalError) {
        console.log('PayPal check failed:', paypalError);
        paypalAvailable = false;
      }
      
      res.json({
        stripe: {
          available: stripeAvailable,
          publicKey: stripeAvailable ? process.env.VITE_STRIPE_PUBLIC_KEY : null
        },
        paypal: {
          available: paypalAvailable,
          clientId: paypalAvailable ? process.env.VITE_PAYPAL_CLIENT_ID : null
        }
      });
    } catch (error: any) {
      console.error('Error checking payment methods:', error);
      res.status(500).json({ error: 'Failed to check payment methods' });
    }
  });
  
  // Subscription plans API endpoint
  app.get("/api/subscription/plans", async (req, res) => {
    try {
      const plans = [
        {
          id: 1,
          name: 'Starter',
          description: 'Perfect for small businesses',
          monthlyPrice: '25',
          yearlyPrice: '240',
          features: JSON.stringify([
            '5 shipments per month',
            'Basic tracking',
            'Email support',
            'Mobile app access',
            'Standard reports',
            'Single warehouse'
          ]),
          maxShipmentsPerMonth: 5,
          includesAiRecommendations: false
        },
        {
          id: 2,
          name: 'Pro',
          description: 'For growing logistics companies',
          monthlyPrice: '35',
          yearlyPrice: '336',
          features: JSON.stringify([
            '50 shipments per month',
            'Real-time GPS tracking',
            'Priority support',
            'AI recommendations',
            'Advanced analytics',
            'Multiple warehouses',
            'Custom documents',
            'API access'
          ]),
          maxShipmentsPerMonth: 50,
          includesAiRecommendations: true
        },
        {
          id: 3,
          name: 'Business',
          description: 'Enterprise-ready features',
          monthlyPrice: '75',
          yearlyPrice: '720',
          features: JSON.stringify([
            'Unlimited shipments',
            'Advanced GPS tracking',
            '24/7 phone support',
            'AI-powered optimization',
            'Custom integrations',
            'Unlimited warehouses',
            'White-label options',
            'Dedicated account manager'
          ]),
          maxShipmentsPerMonth: -1, // Unlimited
          includesAiRecommendations: true
        }
      ];
      
      res.json(plans);
    } catch (error) {
      console.error('Error fetching subscription plans:', error);
      res.status(500).json({ message: 'Failed to fetch subscription plans' });
    }
  });
  
  // User trial status endpoint
  app.get("/api/user/trial-status", async (req, res) => {
    try {
      const user = req.session?.user;
      
      if (!user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      const now = new Date();
      let trialExpired = false;
      let daysRemaining = 0;
      
      if (user.isTrial && user.trialEndsAt) {
        const trialEndDate = new Date(user.trialEndsAt);
        trialExpired = now > trialEndDate;
        
        if (!trialExpired) {
          const msPerDay = 24 * 60 * 60 * 1000;
          daysRemaining = Math.ceil((trialEndDate.getTime() - now.getTime()) / msPerDay);
        }
      }
      
      res.json({
        isTrialActive: user.isTrial && !trialExpired,
        trialExpired,
        trialEndsAt: user.trialEndsAt,
        daysRemaining,
        isSubscribed: user.isSubscribed
      });
    } catch (error) {
      console.error('Error checking trial status:', error);
      res.status(500).json({ message: 'Failed to check trial status' });
    }
  });
  
  // Stripe payment intent endpoint for subscriptions
  if (!process.env.STRIPE_SECRET_KEY) {
    console.log('Warning: STRIPE_SECRET_KEY not configured - Stripe payments disabled');
  }
    
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      if (!stripe) {
        return res.status(503).json({ message: "Stripe is not configured" });
      }
      
      const { amount, planId, billingCycle } = req.body;
      
      // Create payment intent
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(amount) * 100), // Convert to cents
        currency: "usd",
        metadata: {
          planId: planId?.toString() || '',
          billingCycle: billingCycle || 'monthly'
        }
      });
      
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ 
        message: "Error creating payment intent", 
        error: error.message 
      });
    }
  });

  // PayPal subscription creation endpoint (no auth required for payment processing)
  app.post("/api/payments/create-paypal-subscription", async (req, res) => {
    try {
      const { planId, billingPeriod } = req.body;
      
      if (!planId || !billingPeriod) {
        return res.status(400).json({ message: "Plan ID and billing period are required" });
      }
      
      // Get plan details based on planId
      const plans = [
        { id: 1, name: 'Starter', monthlyPrice: 25, yearlyPrice: 240 },
        { id: 2, name: 'Pro', monthlyPrice: 35, yearlyPrice: 336 },
        { id: 3, name: 'Business', monthlyPrice: 75, yearlyPrice: 720 }
      ];
      
      const selectedPlan = plans.find(p => p.id === planId);
      if (!selectedPlan) {
        return res.status(400).json({ message: "Invalid plan ID" });
      }
      
      // Calculate amount based on billing period
      const amount = billingPeriod === 'yearly' ? selectedPlan.yearlyPrice : selectedPlan.monthlyPrice;
      
      res.json({
        message: "PayPal subscription initiated",
        planName: selectedPlan.name,
        amount: amount.toFixed(2),
        currency: "USD",
        billingPeriod: billingPeriod
      });
    } catch (error: any) {
      console.error("Error creating PayPal subscription:", error);
      res.status(500).json({ 
        message: "Error creating PayPal subscription", 
        error: error.message 
      });
    }
  });

  // Stripe subscription creation endpoint (no auth required for payment processing)
  app.post("/api/payments/create-subscription", async (req, res) => {
    try {
      if (!stripe) {
        return res.status(503).json({ message: "Stripe is not configured" });
      }
      
      const { planId, billingPeriod } = req.body;
      
      if (!planId || !billingPeriod) {
        return res.status(400).json({ message: "Plan ID and billing period are required" });
      }
      
      // Get plan details based on planId
      const plans = [
        { id: 1, name: 'Starter', monthlyPrice: 25, yearlyPrice: 240 },
        { id: 2, name: 'Pro', monthlyPrice: 35, yearlyPrice: 336 },
        { id: 3, name: 'Business', monthlyPrice: 75, yearlyPrice: 720 }
      ];
      
      const selectedPlan = plans.find(p => p.id === planId);
      if (!selectedPlan) {
        return res.status(400).json({ message: "Invalid plan ID" });
      }
      
      // Calculate amount based on billing period
      const amount = billingPeriod === 'yearly' ? selectedPlan.yearlyPrice : selectedPlan.monthlyPrice;
      
      // Create payment intent for subscription
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        metadata: {
          planId: planId.toString(),
          planName: selectedPlan.name,
          billingPeriod: billingPeriod
        }
      });
      
      res.json({ 
        clientSecret: paymentIntent.client_secret,
        planName: selectedPlan.name,
        amount: amount,
        billingPeriod: billingPeriod
      });
    } catch (error: any) {
      console.error("Error creating Stripe subscription:", error);
      res.status(500).json({ 
        message: "Error creating Stripe subscription", 
        error: error.message 
      });
    }
  });

  // Middleware to check feature access based on user plan
  const checkFeatureAccess = (requiredFeature: string) => {
    return (req: Request, res: Response, next: NextFunction) => {
      if (!req.session?.user) {
        return res.status(401).json({ message: "Authentication required" });
      }
      
      const user = req.session.user;
      const userPlan = user.subscriptionPlan || 'starter'; // Default to starter
      
      // Feature access matrix
      const featureAccess: { [key: string]: string[] } = {
        'ai_recommendations': ['pro', 'business'],
        'advanced_analytics': ['pro', 'business'],
        'api_access': ['pro', 'business'],
        'custom_integrations': ['business'],
        'white_label': ['business'],
        'unlimited_shipments': ['business'],
        'priority_support': ['pro', 'business'],
        'phone_support': ['business']
      };
      
      const allowedPlans = featureAccess[requiredFeature] || [];
      
      if (!allowedPlans.includes(userPlan)) {
        return res.status(403).json({ 
          message: `This feature requires ${allowedPlans.join(' or ')} plan. Please upgrade your subscription.`,
          requiredPlans: allowedPlans,
          currentPlan: userPlan
        });
      }
      
      next();
    };
  };
  
  // Register shipment bookings routes before feature restrictions
  app.use('/api', shipmentBookingsRouter);

  // Apply feature restrictions and rate limiting to protected endpoints
  app.use("/api/ai-recommendations", aiServiceRateLimit, trackAIUsage, checkFeatureAccess('ai_recommendations'));
  app.use("/api/ai", aiServiceRateLimit, trackAIUsage, checkFeatureAccess('ai_recommendations'));
  app.use("/api/maps", mapsApiRateLimit, trackMapsUsage);
  app.use("/api/weather", weatherApiRateLimit, trackWeatherUsage);
  app.use("/api/ports/harbor-insights", aviationApiRateLimit, trackAviationUsage);
  app.use("/api/ports", aviationApiRateLimit, trackAviationUsage);
  app.use("/api/fleet/route-optimization", aiServiceRateLimit, trackAIUsage);
  app.use("/api/analytics/advanced", checkFeatureAccess('advanced_analytics'));
  app.use("/api/external", checkFeatureAccess('api_access'));
  app.use("/api/integrations", checkFeatureAccess('custom_integrations'));

  return httpServer;
}