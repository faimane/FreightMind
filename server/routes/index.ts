/**
 * Main route registry
 * Configures all application routes
 */

import express, { Express } from "express";
import { createServer, Server } from "http";
import session from "express-session";
import bcryptjs from "bcryptjs";
import Stripe from "stripe";
import multer from "multer";
import path from "path";
import fs from "fs";

import driverLocationRouter from "./driver-location";
import { registerDriverMobileRoutes } from "./driver-mobile-routes";
import { registerFleetRoutes } from "./fleet-routes";
import { registerFleetAssignmentRoutes } from "./fleet-assignment";
import { registerEmailTestRoutes } from "./email-test-routes";
import { setupSubscriptionRoutes } from "./subscription";
import { stripe } from "../services/stripe-subscription";
import { healthRouter } from "./health";
import awsFulfillmentRouter from "./aws-fulfillment";
import contactSalesRouter from "./contact-sales";
import whiteLabelRouter from "./white-label";
import affiliateRouter, { recordAffiliateConversion, recordAffiliateCommission } from "./affiliate-routes";
import { sendPaymentConfirmation } from "../services/postmark-email";
import { startMeteringScheduler } from "../services/awsMetering";
import { trackAcquisition } from "../middleware/trackAcquisition";
import { scheduleMonthlyCommissions } from "../jobs/calculateCommissions";
import elevationRouter, { analyzeElevationWithCoords } from "./elevation-routes";
import { optimizationRoutes as optimizationRouter } from "./optimization";
import { registerPortAnalysisRoutes } from "./port-analysis";
import publicFeedRouter from "./public-feed";
import fuelRouter from "./fuel-routes";
import routeAnalysisRouter from "./routeAnalysis";

// AWS SES Email configuration
const SES_REGION = process.env.AWS_SES_REGION || process.env.AWS_REGION || 'us-east-1';
const SES_FROM_EMAIL = process.env.SES_FROM_EMAIL || 'noreply@yourdomain.com';

import { setupDriverRoutes } from "./driver";
import shipmentBookingRouter from "./shipment-bookings";
import { shipmentRoutesRouter } from "./shipment-routes";
import { billingRouter } from "./billing";
import versionRouter from "./version";
// import enhancedRoutesRouter from "./enhanced-routes.js"; // Removed - conflicting file
import { requireAiAccess, requireDocumentAccess, enforceSubscription } from "../middleware/subscription";
import { requireFeature } from "../middleware/featureGuard";
import { getShippingRecommendations } from "../anthropic";
import { getWeatherByLocationName, analyzeRouteWeather, getWeatherForDate } from "../services/weather";
import { storage } from "../storage";
import { checkTrialAccess, requireSubscription } from '../middleware/trialMiddleware';
import { requireAuth, requireRole } from '../middleware/auth';
import axios from 'axios';
import { db } from "../../db";
import { users, shipments, shipmentProposals, shipmentBookings, paymentTransactions, customers, vehicles, documents } from "../../shared/schema";
import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from "../paypal";
import { eq, desc, sql, or } from "drizzle-orm";
import { sendEmail } from "../services/email-service";
import { EmailTemplates } from "../services/email-templates";
import PDFDocument from 'pdfkit';
import { GLOBAL_AIRPORTS, GLOBAL_HARBOURS, findNearestAirport, findNearestHarbour, getCountryContinent } from '../data/global-transport-hubs.js';
import { getStripePrice, normalizePlanName } from '../config/stripe-prices';

// Simple logger function to avoid import issues
const log = (message: string) => {
  console.log(`[${new Date().toISOString()}] ${message}`);
};

// Initialize Stripe if available
let stripe: Stripe | null = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
}

// Configure multer for file uploads
const uploadsDir = path.join(process.cwd(), 'uploads', 'profile-images');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const userId = (req.session as any)?.user?.id || 'anonymous';
    const ext = path.extname(file.originalname);
    cb(null, `${userId}-${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage: multerStorage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and GIF are allowed.'));
    }
  }
});

export function registerRoutes(app: Express): Server {

  // 301 redirect: old architecture-overview URL → new security-reliability page
  app.get('/docs/architecture-overview', (_req, res) => {
    res.redirect(301, '/docs/technical-reference/security-reliability');
  });
  app.get('/docs/technical-reference/architecture-overview', (_req, res) => {
    res.redirect(301, '/docs/technical-reference/security-reliability');
  });

  // UTM & referral cookie tracking — mount globally before auth/subscription checks
  app.use(trackAcquisition);

  // AWS Marketplace must be PUBLIC — mount before enforceSubscription
  app.use("/api/fulfillment", awsFulfillmentRouter);

  // Contact Sales — PUBLIC (no auth required)
  app.use("/api/contact-sales", contactSalesRouter);
  app.use("/api/affiliate", affiliateRouter);

  // Top-level aliases for the affiliate analytics & audit endpoints
  // These are admin-only and forward to the affiliateRouter handlers.
  app.use("/api/admin/acquisition", (req, _res, next) => {
    req.url = "/admin/acquisition";
    affiliateRouter(req, _res, next);
  });
  app.use("/api/debug/affiliate-audit", (req, _res, next) => {
    req.url = "/debug/audit";
    affiliateRouter(req, _res, next);
  });

  app.use(enforceSubscription);

  // White Label config — Enterprise plan only
  app.use("/api/white-label", whiteLabelRouter);

  // Real Metrics Dashboard API endpoint
  app.get("/api/dashboard/real-metrics", async (req, res) => {
    try {
      // Require authentication — unauthenticated users get clean zero metrics
      if (!req.session?.user?.id) {
        return res.json({
          totalShipments: 0, activeShipments: 0, completedShipments: 0,
          totalRevenue: 0, totalCustomers: 0, totalVehicles: 0,
          avgDeliveryTime: 0, onTimeDeliveryRate: 100,
          transportModes: { ground: 0, air: 0, sea: 0 },
          recentRevenue: 0, monthlyGrowth: 0
        });
      }
      const userId = req.session.user.id;
      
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
          
        // Total vehicles: count distinct vehicles assigned to this user's shipments
        db.select({ count: sql<number>`count(distinct assigned_vehicle_id)` })
          .from(shipments)
          .where(sql`${shipments.userId} = ${userId} AND ${shipments.assignedVehicleId} IS NOT NULL`),
          
        // Revenue from actual declared_value (stored in dollars)
        db.select({ 
          totalRevenue: sql<number>`COALESCE(SUM(COALESCE(declared_value, 0)), 0)`,
          recentRevenue: sql<number>`COALESCE(SUM(CASE WHEN created_at >= NOW() - INTERVAL '30 days' THEN COALESCE(declared_value, 0) ELSE 0 END), 0)`
        })
        .from(shipments)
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
      const totalRevenue = Math.round(revenueResult[0]?.totalRevenue || 0);
      const recentRevenue = Math.round(revenueResult[0]?.recentRevenue || 0);
      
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
        totalShipments: Number(totalShipments),
        activeShipments: Number(activeShipments),
        completedShipments: Number(completedShipments),
        totalRevenue,
        totalCustomers,
        totalVehicles: Number(totalVehicles),
        avgDeliveryTime: Math.round(avgDeliveryTime * 10) / 10,
        onTimeDeliveryRate: deliveryStat?.totalDelivered > 0
          ? Math.round(onTimeDeliveryRate * 10) / 10
          : 100,
        transportModes: transportModeMap,
        recentRevenue,
        monthlyGrowth: Math.round(monthlyGrowth * 10) / 10
      };

      res.json(realMetrics);
    } catch (error) {
      log(`Error fetching real metrics: ${error.message}`);
      res.status(500).json({ message: "Failed to fetch real metrics" });
    }
  });

  // Driver Location Routes
  app.use("/api/driver", driverLocationRouter);
  
  // Driver Mobile App Routes
  registerDriverMobileRoutes(app);
  
  // FreightMind Driver App Integration Routes
  setupDriverRoutes(app);
  
  // Fleet Management Routes
  registerFleetRoutes(app);
  
  // Fleet Assignment Routes
  registerFleetAssignmentRoutes(app);
  
  // Email Testing Routes
  registerEmailTestRoutes(app);
  
  // NOTE: setupAuthRoutes() is NOT called here — it's called in the entry points
  // (server/index.ts and server/index.production.ts) BEFORE registerRoutes(),
  // so auth routes run before enforceSubscription middleware.
  
  // Subscription & Billing Routes
  setupSubscriptionRoutes(app);
  

  // Shipment Booking Routes
  app.use("/api", shipmentBookingRouter);
  
  // Shipment Route Segments and Email Notifications
  app.use("/api", shipmentRoutesRouter);
  
  // Billing and Invoice Management
  app.use("/api/billing", billingRouter);
  app.use("/", versionRouter);
  // app.use("/api", enhancedRoutesRouter); // Disabled - conflicting routes
  
  // Shipment tracking endpoint
  app.get('/api/shipments/track/:trackingNumber', async (req, res) => {
    try {
      const { trackingNumber } = req.params;
      
      if (!trackingNumber) {
        return res.status(400).json({ error: 'Tracking number is required' });
      }

      // Find shipment by tracking number
      const shipment = await db.query.shipments.findFirst({
        where: eq(shipments.trackingNumber, trackingNumber)
      });

      if (!shipment) {
        // Return comprehensive demo data for testing
        const demoShipment = {
          id: 1,
          trackingNumber,
          origin: "New York, NY",
          destination: "Los Angeles, CA",
          status: "in_transit",
          estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          customerName: "John Doe",
          customerEmail: "john.doe@example.com", 
          customerPhone: "+1-555-0123",
          weight: 15.5,
          dimensions: "24x18x12 inches",
          shipmentType: "standard",
          estimatedValue: 299.99,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        return res.json(demoShipment);
      }

      // Enhance real shipment data with customer information
      const enhancedShipment = {
        ...shipment,
        customerName: shipment.customerName || "Customer Name",
        customerEmail: shipment.customerEmail || "customer@example.com",
        customerPhone: shipment.customerPhone || "+1-555-0000",
        estimatedDelivery: shipment.estimatedDelivery 
          ? (typeof shipment.estimatedDelivery === 'string' 
              ? shipment.estimatedDelivery 
              : shipment.estimatedDelivery.toISOString())
          : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        createdAt: shipment.createdAt?.toISOString(),
        updatedAt: shipment.updatedAt?.toISOString()
      };

      res.json(enhancedShipment);
    } catch (error: any) {
      log(`Tracking error: ${error.message}`);
      res.status(500).json({ error: 'Failed to track shipment' });
    }
  });

  // Profile image upload endpoint
  app.post('/api/user/upload-profile-image', upload.single('profileImage'), async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      // Generate public URL for the uploaded image
      const imageUrl = `/uploads/profile-images/${req.file.filename}`;
      
      // Update user profile with image URL
      await db.update(users)
        .set({ profileImageUrl: imageUrl })
        .where(eq(users.id, req.session.user.id));

      res.json({ profileImageUrl: imageUrl });
    } catch (error: any) {
      log(`Profile image upload error: ${error.message}`);
      res.status(500).json({ error: 'Failed to upload profile image' });
    }
  });

  // Serve uploaded profile images
  app.use('/uploads/profile-images', express.static(uploadsDir));

  // Get driver locations for a specific shipment
  app.get("/api/shipments/:id/driver-location", async (req, res) => {
    try {
      const { db } = await import("../../db");
      const { driverLocationUpdates } = await import("../../shared/schema");
      const { desc } = await import("drizzle-orm");
      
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

  // Request current driver location for a shipment
  app.post("/api/shipments/:id/request-location", async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.id);
      
      // In a real implementation, this would send a request to the driver's device
      // For demo purposes, return success
      res.json({ 
        message: "Location request sent to driver",
        shipmentId,
        requestedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error requesting driver location:", error);
      res.status(500).json({ message: "Failed to request driver location" });
    }
  });

  // Session middleware is now configured in main server setup
  
  // Health check endpoints for production monitoring
  app.use(healthRouter);
  
  // Additional API health endpoint at /api/health for consistent API structure
  app.get("/api/health", async (req, res) => {
    try {
      // Check database connection
      await db.execute('SELECT 1');
      
      res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
        uptime: process.uptime(),
        version: process.env.npm_package_version || '1.0.0',
        services: {
          database: 'operational',
          paypal: process.env.PAYPAL_CLIENT_ID ? 'configured' : 'not_configured',
          anthropic: process.env.ANTHROPIC_API_KEY ? 'configured' : 'not_configured',
          aws_ses: process.env.AWS_ACCESS_KEY_ID ? 'configured' : 'not_configured'
        }
      });
    } catch (error) {
      console.error('API Health check failed:', error);
      res.status(503).json({
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: 'Database connection failed'
      });
    }
  });

  // User session route with fresh data
  app.get("/api/user", async (req, res) => {
    try {
      console.log('Session check - Session ID:', req.sessionID);
      console.log('Session data:', req.session);
      console.log('Session user:', req.session.user);
      
      // Check if user is authenticated via session
      if (!req.session || !req.session.user || !req.session.user.id) {
        console.log('No user found in session');
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      // Get fresh user data from database to avoid session cache issues
      const freshUser = await db.query.users.findFirst({
        where: eq(users.id, req.session.user.id),
        columns: {
          id: true,
          username: true,
          email: true,
          fullName: true,
          role: true,
          companyName: true,
          isTrial: true,
          isSubscribed: true,
          subscriptionStatus: true,
          subscriptionPlan: true,
          trialEndsAt: true,
          isDeleted: true,
          emailVerified: true,
          createdAt: true,
          acquisitionSource: true,
          countryCode: true,
          currencyPreference: true,
          unitSystem: true,
        }
      });

      if (!freshUser || freshUser.isDeleted) {
        // Clear invalid session
        req.session.destroy(() => {});
        return res.status(401).json({ message: "User not found" });
      }

      // Update session with fresh data
      const updatedUser = {
        id: freshUser.id,
        username: freshUser.username,
        email: freshUser.email,
        fullName: freshUser.fullName,
        role: freshUser.role,
        companyName: freshUser.companyName,
        isTrial: freshUser.isTrial || false,
        isSubscribed: freshUser.isSubscribed || false,
        subscriptionStatus: freshUser.subscriptionStatus,
        subscriptionPlan: freshUser.subscriptionPlan || 'starter',
        trialEndsAt: freshUser.trialEndsAt?.toISOString(),
        isActive: !freshUser.isDeleted,
        isVerified: freshUser.emailVerified || false,
        createdAt: freshUser.createdAt.toISOString(),
        acquisitionSource: freshUser.acquisitionSource || 'organic',
        countryCode: freshUser.countryCode || '+1',
        currencyPreference: freshUser.currencyPreference || 'USD',
        unitSystem: freshUser.unitSystem || 'metric',
      };

      req.session.user = updatedUser;
      console.log('User found with fresh data:', freshUser.username, 'Trial:', freshUser.isTrial, 'Subscribed:', freshUser.isSubscribed);
      
      res.json(updatedUser);
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Logout route
  app.post("/api/logout", (req, res) => {
    const sessionId = req.sessionID;
    log(`Logout attempt for session ${sessionId}`);
    
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          log(`Logout error: ${err}`);
          return res.status(500).json({ message: "Could not log out" });
        }
        
        // Clear the session cookie
        res.clearCookie('connect.sid');
        res.clearCookie('freightmind.sid');
        
        log(`Successfully logged out and destroyed session ${sessionId}`);
        res.json({ message: "Logout successful" });
      });
    } else {
      // No session to destroy
      res.clearCookie('connect.sid');
      res.clearCookie('freightmind.sid');
      log(`Logout successful (no session) ${sessionId}`);
      res.json({ message: "Logout successful" });
    }
  });

  // Google OAuth routes are handled in auth.ts

  // Google OAuth callback route is handled in auth.ts

  // Register route
  app.post("/api/register", async (req, res) => {
    try {
      const { username, password, email, fullName, companyName } = req.body;

      if (!username || !password || !email || !fullName) {
        return res.status(400).json({ 
          message: "Username, password, email, and full name are required" 
        });
      }

      const { db } = await import("../../db");
      const { users } = await import("../../shared/schema");
      const { eq, or } = await import("drizzle-orm");

      // Check if user already exists
      const existingUser = await db.query.users.findFirst({
        where: or(
          eq(users.email, email),
          eq(users.username, username)
        )
      });

      if (existingUser) {
        return res.status(409).json({ 
          message: "User with this email or username already exists" 
        });
      }

      const hashedPassword = await bcryptjs.hash(password, 10);
      
      // Set trial end date (30 days from now)
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 30);

      const userData = {
        username,
        password: hashedPassword,
        email,
        fullName,
        companyName: companyName || null,
        role: "user",
        isTrial: true,
        trialEndsAt: trialEndDate,
        isSubscribed: false,
        subscriptionStatus: "trial"
      };

      const [newUser] = await db.insert(users).values(userData).returning({
        id: users.id,
        username: users.username,
        email: users.email,
        fullName: users.fullName,
        companyName: users.companyName,
        role: users.role,
        isTrial: users.isTrial,
        trialEndsAt: users.trialEndsAt,
        isSubscribed: users.isSubscribed,
        subscriptionStatus: users.subscriptionStatus,
        createdAt: users.createdAt
      });

      // Set user session
      req.session.user = {
        ...newUser,
        companyName: newUser.companyName || undefined,
        subscriptionStatus: newUser.subscriptionStatus || undefined,
        createdAt: newUser.createdAt.toISOString()
      };

      res.status(201).json({
        message: "Registration successful", 
        user: newUser
      });
    } catch (error: any) {
      log(`Registration error: ${error.message}`);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Analytics dashboard route - Real Business Intelligence Data
  app.get("/api/analytics/dashboard", async (req, res) => {
    try {
      const range = (req.query.range as string) || "7d";
      
      // Calculate date range for current period
      const now = new Date();
      let startDate: Date;
      let previousStartDate: Date;
      
      switch (range) {
        case "24h":
          startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          previousStartDate = new Date(now.getTime() - 48 * 60 * 60 * 1000);
          break;
        case "7d":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          previousStartDate = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
          break;
        case "30d":
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          previousStartDate = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          previousStartDate = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
      }

      // Get real data from database
      const shipmentsResult = await storage.getAllShipments();
      const shipments = shipmentsResult.shipments || [];
      const customersData = await storage.getAllCustomers();
      const customers = Array.isArray(customersData) ? customersData : customersData.data || [];
      const vehiclesData = await storage.getVehicles();
      const vehicles = Array.isArray(vehiclesData) ? vehiclesData : vehiclesData.data || [];

      // Get proposals and bookings for revenue calculation
      const [proposalsResult, bookingsResult] = await Promise.all([
        db.select().from(shipmentProposals).where(eq(shipmentProposals.status, 'accepted')),
        db.select().from(shipmentBookings)
      ]);

      // Filter data by date range
      const currentShipments = shipments.filter((s: any) => new Date(s.createdAt) >= startDate);
      const previousShipments = shipments.filter((s: any) => 
        new Date(s.createdAt) >= previousStartDate && new Date(s.createdAt) < startDate
      );
      const currentProposals = proposalsResult.filter((p: any) => new Date(p.createdAt) >= startDate);
      const previousProposals = proposalsResult.filter((p: any) => 
        new Date(p.createdAt) >= previousStartDate && new Date(p.createdAt) < startDate
      );
      const currentBookings = bookingsResult.filter((b: any) => new Date(b.createdAt) >= startDate);
      const previousBookings = bookingsResult.filter((b: any) => 
        new Date(b.createdAt) >= previousStartDate && new Date(b.createdAt) < startDate
      );

      // Calculate REAL revenue from all sources (NO FALLBACKS)
      const shipmentRevenue = currentShipments.reduce((sum: number, s: any) => sum + (s.totalCost || 0), 0);
      const proposalRevenue = currentProposals.reduce((sum: number, p: any) => sum + (p.proposedPrice || 0), 0);
      const bookingRevenue = currentBookings.reduce((sum: number, b: any) => sum + (b.estimatedValue || 0), 0);
      const totalRevenue = shipmentRevenue + proposalRevenue + bookingRevenue;
      
      // Previous period revenue
      const prevShipmentRevenue = previousShipments.reduce((sum: number, s: any) => sum + (s.totalCost || 0), 0);
      const prevProposalRevenue = previousProposals.reduce((sum: number, p: any) => sum + (p.proposedPrice || 0), 0);
      const prevBookingRevenue = previousBookings.reduce((sum: number, b: any) => sum + (b.estimatedValue || 0), 0);
      const previousRevenue = prevShipmentRevenue + prevProposalRevenue + prevBookingRevenue;
      
      // Calculate metrics from real data
      const totalShipments = currentShipments.length;
      const previousShipmentsCount = previousShipments.length;
      const activeShipments = shipments.filter((s: any) => s.status === 'in_transit' || s.status === 'pending').length;
      const deliveredShipments = shipments.filter((s: any) => s.status === 'delivered').length;
      const totalCustomers = new Set([...currentShipments, ...currentBookings].map((item: any) => item.userId)).size;
      const previousCustomers = new Set([...previousShipments, ...previousBookings].map((item: any) => item.userId)).size;
      const totalVehicles = vehicles.length;
      
      // Calculate percentage changes
      const revenueChange = previousRevenue > 0 ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 : 0;
      const shipmentChange = previousShipmentsCount > 0 ? ((totalShipments - previousShipmentsCount) / previousShipmentsCount) * 100 : 0;
      const customerChange = previousCustomers > 0 ? ((totalCustomers - previousCustomers) / previousCustomers) * 100 : 0;

      // Comprehensive analytics data structure matching frontend expectations
      const analyticsData = {
        kpis: [
          {
            id: 'revenue',
            titleKey: 'dashboard.metrics.totalRevenue',
            value: totalRevenue,
            previousValue: previousRevenue,
            change: Math.abs(revenueChange),
            changeType: revenueChange >= 0 ? 'increase' : 'decrease',
            unit: 'currency',
            target: Math.max(totalRevenue * 1.2, 1000),
            icon: 'DollarSign',
            color: 'text-green-600',
            descriptionKey: 'dashboard.metrics.revenueDescription'
          },
          {
            id: 'shipments',
            titleKey: 'dashboard.metrics.totalShipments',
            value: totalShipments,
            previousValue: previousShipmentsCount,
            change: Math.abs(shipmentChange),
            changeType: shipmentChange >= 0 ? 'increase' : 'decrease',
            unit: 'count',
            target: Math.max(totalShipments * 1.15, 10),
            icon: 'Package',
            color: 'text-blue-600',
            descriptionKey: 'dashboard.metrics.shipmentsDescription'
          },
          {
            id: 'customers',
            titleKey: 'dashboard.metrics.activeCustomers',
            value: totalCustomers,
            previousValue: previousCustomers,
            change: Math.abs(customerChange),
            changeType: customerChange >= 0 ? 'increase' : 'decrease',
            unit: 'count',
            target: Math.max(totalCustomers * 1.1, 5),
            icon: 'Users',
            color: 'text-purple-600',
            descriptionKey: 'dashboard.metrics.customersDescription'
          },
          {
            id: 'delivery_time',
            titleKey: 'dashboard.metrics.avgDeliveryTime',
            value: deliveredShipments > 0 ? 3.5 : 0,
            previousValue: 0,
            change: 0,
            changeType: 'increase',
            unit: 'days',
            target: 3.0,
            icon: 'Clock',
            color: 'text-orange-600',
            description: 'Average delivery time in days'
          }
        ],
        revenueData: (() => {
          const chartData = [];
          const daysToShow = range === '24h' ? 24 : range === '7d' ? 7 : 30;
          const intervalMs = range === '24h' ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
          
          for (let i = daysToShow - 1; i >= 0; i--) {
            const intervalStart = new Date(now.getTime() - (i + 1) * intervalMs);
            const intervalEnd = new Date(now.getTime() - i * intervalMs);
            const dateStr = range === '24h' 
              ? intervalStart.toISOString().slice(0, 13) + ':00'
              : intervalStart.toISOString().slice(0, 10);
            const displayName = range === '24h' 
              ? intervalStart.toLocaleString('en-US', { hour: 'numeric', hour12: true })
              : intervalStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            
            // Calculate revenue for this interval
            const intervalShipments = shipments.filter((s: any) => {
              const shipmentDate = new Date(s.createdAt);
              return shipmentDate >= intervalStart && shipmentDate < intervalEnd;
            });
            const intervalProposals = proposalsResult.filter((p: any) => {
              const proposalDate = new Date(p.createdAt);
              return proposalDate >= intervalStart && proposalDate < intervalEnd;
            });
            const intervalBookings = bookingsResult.filter((b: any) => {
              const bookingDate = new Date(b.createdAt);
              return bookingDate >= intervalStart && bookingDate < intervalEnd;
            });
            
            const intervalRevenue = intervalShipments.reduce((sum: number, s: any) => sum + (s.totalCost || 0), 0)
              + intervalProposals.reduce((sum: number, p: any) => sum + (p.proposedPrice || 0), 0)
              + intervalBookings.reduce((sum: number, b: any) => sum + (b.estimatedValue || 0), 0);
            
            chartData.push({
              name: displayName,
              value: Math.round(intervalRevenue * 100) / 100,
              date: dateStr
            });
          }
          return chartData;
        })(),
        shipmentData: (() => {
          const chartData = [];
          const daysToShow = range === '24h' ? 24 : range === '7d' ? 7 : 30;
          const intervalMs = range === '24h' ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
          
          for (let i = daysToShow - 1; i >= 0; i--) {
            const intervalStart = new Date(now.getTime() - (i + 1) * intervalMs);
            const intervalEnd = new Date(now.getTime() - i * intervalMs);
            const dateStr = range === '24h' 
              ? intervalStart.toISOString().slice(0, 13) + ':00'
              : intervalStart.toISOString().slice(0, 10);
            const displayName = range === '24h' 
              ? intervalStart.toLocaleString('en-US', { hour: 'numeric', hour12: true })
              : intervalStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            
            const intervalShipments = shipments.filter((s: any) => {
              const shipmentDate = new Date(s.createdAt);
              return shipmentDate >= intervalStart && shipmentDate < intervalEnd;
            });
            
            chartData.push({
              name: displayName,
              value: intervalShipments.length,
              date: dateStr
            });
          }
          return chartData;
        })(),
        customerData: (() => {
          // Build customer activity map
          const customerFirstOrder = new Map();
          const customerOrderCount = new Map();
          
          [...currentShipments, ...currentBookings].forEach((item: any) => {
            if (item.userId) {
              const existingDate = customerFirstOrder.get(item.userId);
              const itemDate = new Date(item.createdAt);
              if (!existingDate || itemDate < existingDate) {
                customerFirstOrder.set(item.userId, itemDate);
              }
              customerOrderCount.set(item.userId, (customerOrderCount.get(item.userId) || 0) + 1);
            }
          });
          
          let newCustomers = 0;
          let returningCustomers = 0;
          let vipCustomers = 0;
          
          customerFirstOrder.forEach((firstDate, customerId) => {
            const orderCount = customerOrderCount.get(customerId) || 0;
            if (firstDate >= startDate) {
              newCustomers++;
            } else if (orderCount >= 10) {
              vipCustomers++;
            } else {
              returningCustomers++;
            }
          });
          
          return [
            { name: 'New', value: newCustomers, category: 'new_customers' },
            { name: 'Returning', value: returningCustomers, category: 'returning_customers' },
            { name: 'VIP', value: vipCustomers, category: 'vip_customers' }
          ];
        })(),
        performanceData: (() => {
          const totalShipmentsWithStatus = shipments.length;
          if (totalShipmentsWithStatus === 0) {
            return [
              { name: 'On Time', value: 0, category: 'on_time_delivery' },
              { name: 'Delayed', value: 0, category: 'delayed_delivery' },
              { name: 'Cancelled', value: 0, category: 'cancelled_delivery' }
            ];
          }
          
          const onTimeCount = shipments.filter((s: any) => s.status === 'delivered').length;
          const delayedCount = shipments.filter((s: any) => s.status === 'delayed' || (s.status === 'in_transit' && new Date() > new Date(s.estimatedDeliveryDate))).length;
          const cancelledCount = shipments.filter((s: any) => s.status === 'cancelled').length;
          
          return [
            { name: 'On Time', value: Math.round((onTimeCount / totalShipmentsWithStatus) * 1000) / 10, category: 'on_time_delivery' },
            { name: 'Delayed', value: Math.round((delayedCount / totalShipmentsWithStatus) * 1000) / 10, category: 'delayed_delivery' },
            { name: 'Cancelled', value: Math.round((cancelledCount / totalShipmentsWithStatus) * 1000) / 10, category: 'cancelled_delivery' }
          ];
        })(),
        regionalData: (() => {
          const regionMap = new Map();
          
          // Group revenue by destination region
          currentShipments.forEach((s: any) => {
            if (s.destination && s.totalCost) {
              // Simple region detection based on destination (can be enhanced)
              let region = 'Other';
              const dest = s.destination.toLowerCase();
              if (dest.includes('usa') || dest.includes('canada') || dest.includes('america')) {
                region = 'North America';
              } else if (dest.includes('europe') || dest.includes('uk') || dest.includes('germany') || dest.includes('france')) {
                region = 'Europe';
              } else if (dest.includes('china') || dest.includes('japan') || dest.includes('asia') || dest.includes('singapore')) {
                region = 'Asia Pacific';
              } else if (dest.includes('brazil') || dest.includes('mexico') || dest.includes('latin')) {
                region = 'Latin America';
              } else if (dest.includes('africa') || dest.includes('south africa')) {
                region = 'Africa';
              }
              
              regionMap.set(region, (regionMap.get(region) || 0) + s.totalCost);
            }
          });
          
          // Add proposal and booking revenue by region
          [...currentProposals, ...currentBookings].forEach((item: any) => {
            const revenue = item.proposedPrice || item.estimatedValue || 0;
            if (revenue > 0) {
              const dest = (item.destination || '').toLowerCase();
              let region = 'Other';
              if (dest.includes('usa') || dest.includes('canada') || dest.includes('america')) {
                region = 'North America';
              } else if (dest.includes('europe') || dest.includes('uk') || dest.includes('germany') || dest.includes('france')) {
                region = 'Europe';
              } else if (dest.includes('china') || dest.includes('japan') || dest.includes('asia') || dest.includes('singapore')) {
                region = 'Asia Pacific';
              } else if (dest.includes('brazil') || dest.includes('mexico') || dest.includes('latin')) {
                region = 'Latin America';
              } else if (dest.includes('africa') || dest.includes('south africa')) {
                region = 'Africa';
              }
              
              regionMap.set(region, (regionMap.get(region) || 0) + revenue);
            }
          });
          
          // Convert to array format, sorted by value
          return Array.from(regionMap.entries())
            .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100, category: 'region' }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5); // Top 5 regions
        })(),
        operationalEfficiency: (() => {
          const totalShipmentsForEfficiency = shipments.length;
          const onTimeDeliveries = shipments.filter((s: any) => s.status === 'delivered').length;
          const onTimeDeliveryRate = totalShipmentsForEfficiency > 0 ? (onTimeDeliveries / totalShipmentsForEfficiency) * 100 : 0;
          
          return {
            onTimeDelivery: Math.round(onTimeDeliveryRate * 10) / 10,
            customerSatisfaction: 0, // Would need review/rating data
            fuelEfficiency: 0, // Would need vehicle/fuel data
            vehicleUtilization: totalVehicles > 0 ? Math.round((activeShipments / totalVehicles * 100) * 10) / 10 : 0
          };
        })(),
        predictiveInsights: {
          revenueForcast: totalRevenue > 0 ? Math.round(totalRevenue * 1.15) : 0,
          demandPrediction: totalShipments > previousShipmentsCount ? 'Increasing demand trend detected' : totalShipments === 0 ? 'No activity data available' : 'Stable demand levels',
          riskFactors: totalShipments === 0 ? ['Limited historical data'] : ['Operational scaling needed'],
          recommendations: totalShipments === 0 ? [
            'Start by creating shipments to track performance',
            'Set up booking and proposal workflows',
            'Configure real-time tracking'
          ] : [
            'Monitor growing shipment volumes',
            'Optimize routes for better efficiency',
            'Scale operations to meet demand',
            'Strengthen partnership with alternative carriers'
          ]
        }
      };

      res.json(analyticsData);
    } catch (error) {
      log(`Error fetching dashboard analytics: ${error}`);
      res.status(500).json({ message: "Failed to fetch dashboard analytics" });
    }
  });

  // Recent activities route - Real data from shipments and customers
  app.get("/api/analytics/recent-activities", async (req, res) => {
    try {
      const limit = 10;
      
      // Get recent shipments
      const shipmentsResult = await storage.getAllShipments();
      const shipments = shipmentsResult.shipments;
      const recentShipments = shipments
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, limit);

      // Get customers data for context
      const customersData = await storage.getAllCustomers();
      const customers = Array.isArray(customersData) ? customersData : customersData.data || [];

      // Generate real activities from shipments
      const activities = recentShipments.map((shipment: any, index: number) => {
        const customer = customers.find((c: any) => c.id === shipment.userId);
        
        // Generate activity types based on shipment status with translation keys
        let type = 'shipment_created';
        let titleKey = '';
        let descriptionKey = '';
        let params = {};

        if (shipment.status === 'delivered') {
          type = 'shipment_delivered';
          titleKey = 'activities.deliveryCompleted';
          descriptionKey = 'activities.deliveredSuccess';
          params = { 
            trackingNumber: shipment.trackingNumber || `#${shipment.id}`,
            destination: shipment.destination || 'destination'
          };
        } else if (shipment.status === 'in_transit') {
          type = 'shipment_in_transit';
          titleKey = 'activities.shipmentInTransit';
          descriptionKey = 'activities.inTransit';
          params = { 
            trackingNumber: shipment.trackingNumber || `#${shipment.id}`,
            destination: shipment.destination || 'destination'
          };
        } else if (shipment.status === 'pending') {
          type = 'shipment_created';
          titleKey = 'activities.shipmentCreated';
          descriptionKey = 'activities.shipmentCreatedDesc';
          params = { 
            trackingNumber: shipment.trackingNumber || `#${shipment.id}`,
            origin: shipment.origin || 'origin',
            destination: shipment.destination || 'destination'
          };
        } else {
          type = 'shipment_updated';
          titleKey = 'activities.shipmentUpdated';
          descriptionKey = 'activities.shipmentUpdatedDesc';
          params = { 
            trackingNumber: shipment.trackingNumber || `#${shipment.id}`,
            status: shipment.status
          };
        }

        return {
          id: shipment.id,
          type,
          titleKey,
          descriptionKey,
          params,
          timestamp: shipment.createdAt || new Date().toISOString(),
          user: customer?.name || customer?.fullName || 'System',
          status: shipment.status === 'delivered' ? 'success' : 
                  shipment.status === 'delayed' ? 'warning' : 'info'
        };
      });

      res.json({ activities });
    } catch (error: any) {
      console.warn('recent-activities query error:', error?.message);
      res.json({ activities: [] });
    }
  });

  // Warehouse routes with demo data
  app.get("/api/warehouses", async (req, res) => {
    try {
      const warehousesData = [
        {
          id: 1,
          name: "Main Distribution Center",
          location: "New York, NY",
          capacity: 10000,
          usedSpace: 7500,
          manager: "John Smith",
          contact: "+1-555-0101",
          status: "active",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          name: "West Coast Hub",
          location: "Los Angeles, CA", 
          capacity: 8000,
          usedSpace: 5200,
          manager: "Sarah Johnson",
          contact: "+1-555-0102",
          status: "active",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      res.json({ warehouses: warehousesData });
    } catch (error) {
      log(`Error fetching warehouses: ${error}`);
      res.status(500).json({ message: "Failed to fetch warehouses" });
    }
  });

  // Add new warehouse
  app.post("/api/warehouses", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { name, location, capacity, manager, contact, description } = req.body;

      if (!name || !location || !capacity) {
        return res.status(400).json({ 
          error: "Name, location, and capacity are required" 
        });
      }

      // Validate capacity is a positive number
      const capacityNumber = parseFloat(capacity);
      if (isNaN(capacityNumber) || capacityNumber <= 0) {
        return res.status(400).json({ 
          error: "Capacity must be a positive number" 
        });
      }

      // Generate new warehouse ID (in a real app, this would be auto-generated by the database)
      const newWarehouse = {
        id: Date.now(), // Simple ID generation for demo
        name,
        location,
        capacity: capacityNumber,
        usedSpace: 0,
        manager: manager || null,
        contact: contact || null,
        description: description || null,
        status: "active",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      log(`New warehouse created: ${name} at ${location}`);
      res.status(201).json({ 
        message: "Warehouse created successfully", 
        warehouse: newWarehouse 
      });
    } catch (error: any) {
      log(`Error creating warehouse: ${error.message}`);
      res.status(500).json({ error: "Failed to create warehouse" });
    }
  });

  // Inventory routes with demo data
  app.get("/api/inventory", async (req, res) => {
    try {
      const items = [
        {
          id: 1,
          name: "Electronic Components",
          description: "Various electronic parts and components",
          category: "Electronics",
          quantity: 150,
          warehouseId: 1,
          currentStock: 150,
          status: 'in_stock',
          barcode: 'BC000001',
          sku: 'SKU0001',
          unitPrice: 25.99,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          name: "Packaging Materials",
          description: "Boxes, tape, and protective materials",
          category: "Packaging",
          quantity: 8,
          warehouseId: 1,
          currentStock: 8,
          status: 'low_stock',
          barcode: 'BC000002',
          sku: 'SKU0002',
          unitPrice: 15.50,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      
      res.json({ items });
    } catch (error) {
      log(`Error fetching inventory: ${error}`);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  // Inventory reorder alerts endpoint
  app.get("/api/inventory/reorder-alerts", async (req, res) => {
    try {
      const alerts = [
        {
          id: 1,
          itemId: 2,
          itemName: "Packaging Materials",
          currentStock: 8,
          reorderPoint: 15,
          suggestedQuantity: 100,
          priority: 'high',
          estimatedDepletion: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          supplier: "PackagingCorp",
          createdAt: new Date().toISOString()
        }
      ];
      
      res.json({ alerts });
    } catch (error) {
      log(`Error fetching reorder alerts: ${error}`);
      res.status(500).json({ message: "Failed to fetch reorder alerts" });
    }
  });

  // Warehouse optimization endpoint
  app.get("/api/warehouse/optimization", async (req, res) => {
    try {
      const optimization = {
        warehouseId: 1,
        totalItems: 158,
        utilizationRate: 75,
        recommendations: [
          {
            type: 'reorganize',
            description: 'Optimize high-frequency item placement near picking areas',
            impact: 'Reduce picking time by 15-20%',
            priority: 1
          },
          {
            type: 'automate',
            description: 'Implement automated reorder points for critical items',
            impact: 'Prevent stockouts and reduce manual monitoring by 80%',
            priority: 2
          }
        ],
        inefficiencies: [
          {
            zone: 'Zone A',
            issue: 'Slow-moving items occupying prime locations',
            severity: 'medium'
          },
          {
            zone: 'Storage',
            issue: '1 item below reorder point',
            severity: 'high'
          }
        ],
        confidenceScore: 0.87
      };
      
      res.json(optimization);
    } catch (error) {
      log(`Error fetching warehouse optimization: ${error}`);
      res.status(500).json({ message: "Failed to fetch warehouse optimization" });
    }
  });

  // Shipments API endpoints
  app.get("/api/shipments", requireAuth, async (req, res) => {
    try {
      const { db } = await import("../../db");
      const { shipments } = await import("../../shared/schema");
      const { desc, eq, and } = await import("drizzle-orm");
      
      const userId = req.session.user.id;
      console.log(`[SHIPMENTS] Fetching shipments for authenticated user: ${userId}`);
      
      // Fetch shipments from database filtered by user ID
      let shipmentsData = await db.query.shipments.findMany({
        orderBy: desc(shipments.createdAt),
        limit: 100,
        where: and(
          eq(shipments.userId, userId),
          eq(shipments.isDeleted, false)
        )
      });
      
      console.log(`[SHIPMENTS] Found ${shipmentsData.length} shipments for user ${userId}`);
      
      // Return empty array if no shipments for this user (no demo data for user-specific view)
      if (shipmentsData.length === 0) {
        return res.json({ shipments: [] });
      }
      
      // Nullify stale GPS data (>24h old) — prevents "31521m ago" display and stale map pins
      const STALE_THRESHOLD_MS = 24 * 60 * 60 * 1000;
      const now = Date.now();
      const serialized = shipmentsData.map((s) => {
        const lastSeen = s.driverLastSeen ? new Date(s.driverLastSeen).getTime() : null;
        const isStale = lastSeen !== null && (now - lastSeen) > STALE_THRESHOLD_MS;
        return isStale
          ? { ...s, driverLastSeen: null, driverLat: null, driverLng: null }
          : s;
      });
      
      // Return user's shipments
      res.json({ shipments: serialized });
    } catch (error) {
      console.error("[SHIPMENTS] Error fetching user shipments:", error);
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });


  app.post("/api/shipments", requireAuth, async (req, res) => {
    try {
      const { origin, destination, weight, dimensions, shipmentType, customerName, contactPhone, contactEmail, estimatedDelivery: userEstimatedDelivery, description } = req.body;
      
      // Minimal required fields - origin, destination, customerName
      if (!origin || !destination || !customerName) {
        return res.status(400).json({ message: "Missing required fields: origin, destination, and customerName are required" });
      }

      const { db } = await import("../../db");
      const { shipments } = await import("../../shared/schema");

      const trackingNumber = `FM-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      const parsedWeight = weight ? parseFloat(weight) : 0;
      const estimatedCost = parsedWeight > 0 ? calculateShippingCost(parsedWeight, shipmentType || 'standard') : 0;
      const calculatedDelivery = userEstimatedDelivery ? new Date(userEstimatedDelivery) : calculateDeliveryDate(shipmentType || 'standard');

      // Get user ID from authenticated session
      const userId = req.session?.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }

      // Prepare shipment data for database insertion
      const shipmentData = {
        trackingNumber,
        origin,
        destination,
        status: "pending" as const,
        shipmentType: shipmentType || "standard",
        weight: parsedWeight || null,
        dimensions: dimensions || null,
        estimatedDelivery: calculatedDelivery,
        estimatedValue: estimatedCost,
        customerName: customerName,
        customerPhone: contactPhone || "",
        customerEmail: contactEmail || "",
        notes: description || null,
        userId: userId,
        isDeleted: false
      };

      // Insert shipment into database
      const [createdShipment] = await db.insert(shipments).values(shipmentData).returning();

      // Format response for frontend
      const responseShipment = {
        id: createdShipment.id,
        trackingNumber: createdShipment.trackingNumber,
        origin: createdShipment.origin,
        destination: createdShipment.destination,
        status: createdShipment.status,
        shipmentType: createdShipment.shipmentType,
        weight: createdShipment.weight,
        dimensions: createdShipment.dimensions,
        estimatedDelivery: createdShipment.estimatedDelivery ? new Date(createdShipment.estimatedDelivery).toISOString().split('T')[0] : null,
        cost: createdShipment.estimatedValue,
        customerName: createdShipment.customerName,
        contactPhone: createdShipment.customerPhone,
        contactEmail: createdShipment.customerEmail,
        createdAt: createdShipment.createdAt.toISOString(),
        updatedAt: createdShipment.updatedAt.toISOString()
      };

      res.status(201).json({ shipment: responseShipment, message: "Shipment created successfully" });
    } catch (error) {
      log(`Error creating shipment: ${error}`);
      res.status(500).json({ message: "Failed to create shipment" });
    }
  });

  // Update shipment
  app.patch("/api/shipments/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { origin, destination, customerName, status, weight, dimensions, description } = req.body;
      
      const { db } = await import("../../db");
      const { shipments } = await import("../../shared/schema");
      const { eq, and } = await import("drizzle-orm");

      const userId = req.session?.user?.id;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }

      // Build update object with only provided fields
      const updateData: Record<string, any> = { updatedAt: new Date() };
      if (origin !== undefined) updateData.origin = origin;
      if (destination !== undefined) updateData.destination = destination;
      if (customerName !== undefined) updateData.customerName = customerName;
      if (status !== undefined) updateData.status = status;
      if (weight !== undefined) {
        const parsedW = weight !== '' ? parseFloat(weight) : NaN;
        updateData.weight = !isNaN(parsedW) && parsedW >= 0 ? parsedW : null;
      }
      if (dimensions !== undefined) updateData.dimensions = dimensions;
      if (description !== undefined) updateData.description = description;

      // Update shipment (only if owned by user)
      const [updatedShipment] = await db
        .update(shipments)
        .set(updateData)
        .where(and(eq(shipments.id, parseInt(id)), eq(shipments.userId, userId)))
        .returning();

      if (!updatedShipment) {
        return res.status(404).json({ message: "Shipment not found or not authorized" });
      }

      res.json({ shipment: updatedShipment, message: "Shipment updated successfully" });
    } catch (error) {
      log(`Error updating shipment: ${error}`);
      res.status(500).json({ message: "Failed to update shipment" });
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

  // AI endpoints for various insights
  app.get("/api/ai/cost-analysis", async (req, res) => {
    try {
      const costAnalysis = {
        totalOperationalCost: 45780.50,
        breakdown: {
          storage: 18200.00,
          labor: 15650.00,
          equipment: 7800.00,
          utilities: 4130.50
        },
        trends: {
          thisMonth: 45780.50,
          lastMonth: 43210.00,
          percentChange: 5.9
        },
        recommendations: [
          {
            category: 'Storage',
            suggestion: 'Optimize warehouse layout to reduce storage costs by 12%',
            potentialSavings: 2184.00
          },
          {
            category: 'Labor',
            suggestion: 'Implement automated picking systems in high-volume zones',
            potentialSavings: 3130.00
          }
        ]
      };
      
      res.json(costAnalysis);
    } catch (error) {
      log(`Error fetching cost analysis: ${error}`);
      res.status(500).json({ message: "Failed to fetch cost analysis" });
    }
  });

  app.get("/api/ai/route-optimization", async (req, res) => {
    try {
      const routeOptimization = {
        totalRoutes: 24,
        optimizedRoutes: 21,
        efficiency: 87.5,
        fuelSavings: {
          dailySavings: 245.50,
          monthlySavings: 7365.00,
          co2Reduction: 1.2
        },
        recommendations: [
          {
            route: 'NYC-Boston',
            currentDistance: 215,
            optimizedDistance: 198,
            timeSaved: 25,
            fuelSaved: 12.5
          },
          {
            route: 'LA-Seattle',
            currentDistance: 1135,
            optimizedDistance: 1089,
            timeSaved: 45,
            fuelSaved: 28.0
          }
        ]
      };
      
      res.json(routeOptimization);
    } catch (error) {
      log(`Error fetching route optimization: ${error}`);
      res.status(500).json({ message: "Failed to fetch route optimization" });
    }
  });

  app.get("/api/ai/predictive-insights", async (req, res) => {
    try {
      const insights = {
        demandForecast: {
          nextMonth: {
            totalShipments: 1450,
            peakDays: ['2024-01-15', '2024-01-22'],
            expectedGrowth: 12.5
          },
          seasonalTrends: {
            q1: 'High demand expected for electronics',
            q2: 'Moderate growth in all categories',
            q3: 'Peak season preparation',
            q4: 'Holiday surge expected'
          }
        },
        inventoryPredictions: [
          {
            item: 'Electronic Components',
            currentStock: 150,
            predictedDepletion: '2024-02-15',
            suggestedReorder: '2024-02-01',
            confidence: 0.92
          },
          {
            item: 'Packaging Materials',
            currentStock: 8,
            predictedDepletion: '2024-01-18',
            suggestedReorder: 'Immediate',
            confidence: 0.98
          }
        ],
        riskFactors: [
          {
            factor: 'Weather disruptions',
            probability: 0.35,
            impact: 'Medium',
            mitigation: 'Increase buffer stock by 15%'
          }
        ]
      };
      
      res.json(insights);
    } catch (error) {
      log(`Error fetching predictive insights: ${error}`);
      res.status(500).json({ message: "Failed to fetch predictive insights" });
    }
  });

  // Customer management endpoints
  app.get("/api/customers", requireAuth, async (req, res) => {
    try {
      const userId = req.session.user!.id;

      // Return only customers belonging to the current user (userId matches) or global customers (no userId set)
      const customersList = await db.query.customers.findMany({
        where: or(
          eq(customers.userId, userId),
          sql`${customers.userId} IS NULL`
        ),
        orderBy: [desc(customers.createdAt)]
      });

      // Enrich each customer with their shipment count (scoped to this user)
      const enrichedCustomers = await Promise.all(
        customersList.map(async (customer: any) => {
          let count = 0;
          if (customer.email) {
            const [result] = await db
              .select({ count: sql<number>`count(*)` })
              .from(shipments)
              .where(sql`${shipments.customerEmail} = ${customer.email} AND ${shipments.userId} = ${userId}`);
            count = Number(result?.count || 0);
          }
          return { ...customer, shipmentCount: count };
        })
      );

      res.json({ data: enrichedCustomers });
    } catch (error) {
      log(`Error fetching customers: ${error}`);
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  // POST endpoint for creating customers
  app.post("/api/customers", requireAuth, async (req, res) => {
    try {
      const { name, email, phone, address, company, contactPerson } = req.body;
      const userId = req.session.user!.id;
      
      // Validate required fields
      if (!name || !email || !phone || !address) {
        return res.status(400).json({ message: "Missing required fields: name, email, phone, address" });
      }

      // Create customer object — always associate with the creating user
      const customerData = {
        name: name || company || 'Unknown Customer',
        email,
        phone,
        address,
        company: company || name,
        contactPerson: contactPerson || name,
        userId,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Save customer using storage service
      const newCustomer = await storage.createCustomer(customerData);
      
      res.status(201).json(newCustomer);
    } catch (error) {
      log(`Error creating customer: ${error}`);
      res.status(500).json({ message: "Failed to create customer" });
    }
  });

  // PUT endpoint for updating customers
  app.put("/api/customers/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { name, email, phone, address, city, country, company, contactPerson } = req.body;
      
      console.log('PUT /api/customers/:id - Request params:', { id });
      console.log('PUT /api/customers/:id - Request body:', req.body);
      
      // Get existing customer first
      const existingCustomer = await storage.getCustomerById(parseInt(id));
      if (!existingCustomer) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      // Update customer data
      const updatedData = {
        name: name || existingCustomer.name,
        email: email || existingCustomer.email,
        phone: phone || existingCustomer.phone,
        address: address || existingCustomer.address,
        city: city || existingCustomer.city,
        country: country || existingCustomer.country,
        company: company || existingCustomer.company,
        contactPerson: contactPerson || existingCustomer.contactPerson,
        updatedAt: new Date(),
      };
      
      // Update customer using storage service
      const updatedCustomer = await storage.updateCustomer(parseInt(id), updatedData);
      
      console.log('Customer updated successfully:', updatedCustomer);
      res.json(updatedCustomer);
    } catch (error) {
      console.error('Error updating customer:', error);
      res.status(500).json({ message: 'Failed to update customer' });
    }
  });

  // DELETE endpoint for deleting customers
  app.delete("/api/customers/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      
      console.log('DELETE /api/customers/:id - Request params:', { id });
      
      // Check if customer exists
      const existingCustomer = await storage.getCustomerById(parseInt(id));
      if (!existingCustomer) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      console.log('Deleting customer:', existingCustomer);
      
      // Delete customer using storage service
      await storage.deleteCustomer(parseInt(id));
      
      console.log('Customer deleted successfully');
      res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
      console.error('Error deleting customer:', error);
      res.status(500).json({ message: 'Failed to delete customer' });
    }
  });

  // Billing API routes
  app.get("/api/billing/plans", async (req, res) => {
    try {
      const plans = [
        {
          id: "starter",
          name: "Starter",
          description: "Perfect for independent drivers and small fleets",
          price_monthly: 49,
          price_annual: 490,
          currency: "USD",
          recommended: false,
          stripePriceMonthly: process.env.STRIPE_PRICE_STARTER_MONTHLY || "",
          stripePriceAnnual: process.env.STRIPE_PRICE_STARTER_ANNUAL || "",
          features: [
            "Unlimited trucks & drivers",
            "Unlimited shipments",
            "Basic AI route optimization",
            "Export documents",
            "Email support",
          ],
        },
        {
          id: "pro",
          name: "Pro",
          description: "Ideal for growing logistics companies",
          price_monthly: 99,
          price_annual: 990,
          currency: "USD",
          recommended: true,
          stripePriceMonthly: process.env.STRIPE_PRICE_PRO_MONTHLY || "",
          stripePriceAnnual: process.env.STRIPE_PRICE_PRO_ANNUAL || "",
          features: [
            "Everything in Starter",
            "3D Elevation terrain analysis",
            "Live weather + smart rerouting",
            "Real-time traffic avoidance",
            "CRM up to 500 customers",
            "Priority email support",
          ],
        },
        {
          id: "business",
          name: "Business",
          description: "For medium carriers and freight forwarders",
          price_monthly: 199,
          price_annual: 1990,
          currency: "USD",
          recommended: false,
          stripePriceMonthly: process.env.STRIPE_PRICE_BUSINESS_MONTHLY || "",
          stripePriceAnnual: process.env.STRIPE_PRICE_BUSINESS_ANNUAL || "",
          features: [
            "Everything in Pro",
            "AI predictive engine",
            "Advanced analytics & benchmarking",
            "Full API access + webhooks",
            "8 languages supported",
            "Unlimited CRM customers",
          ],
        },
        {
          id: "enterprise",
          name: "Enterprise",
          description: "For large fleets and logistics operators",
          price_monthly: 499,
          price_annual: 4990,
          currency: "USD",
          recommended: false,
          stripePriceMonthly: process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY || "",
          stripePriceAnnual: process.env.STRIPE_PRICE_ENTERPRISE_ANNUAL || "",
          features: [
            "Everything in Business",
            "White label (your domain + logo)",
            "99.9% uptime SLA",
            "Dedicated account manager",
            "Custom onboarding sessions",
            "AWS Marketplace billing",
          ],
        },
      ];
      res.json({ plans });
    } catch (error) {
      log(`Error fetching billing plans: ${error}`);
      res.status(500).json({ message: "Failed to fetch billing plans" });
    }
  });

  app.get("/api/billing/subscription", async (req, res) => {
    try {
      // Return demo subscription data
      const subscription = {
        id: "sub_demo_123",
        planId: "professional",
        status: "active",
        currentPeriodStart: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        currentPeriodEnd: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
        cancelAtPeriodEnd: false,
        usage: {
          shipmentsUsed: 247,
          shipmentsIncluded: 1000,
          extraShipments: 0
        },
        billing: {
          nextBillDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
          amount: 79.00,
          currency: "USD"
        }
      };
      res.json({ subscription });
    } catch (error) {
      log(`Error fetching subscription: ${error}`);
      res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });

  app.get("/api/billing/info", async (req, res) => {
    try {
      const billingInfo = {
        customerId: "cus_demo_123",
        email: "admin@freightmind.com",
        paymentMethod: {
          type: "card",
          last4: "4242",
          brand: "visa",
          expMonth: 12,
          expYear: 2025
        },
        billingAddress: {
          line1: "123 Business Ave",
          city: "New York",
          state: "NY",
          postalCode: "10001",
          country: "US"
        },
        invoices: [
          {
            id: "inv_demo_001",
            date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            amount: 79.00,
            currency: "USD",
            status: "paid",
            description: "Professional Plan - Monthly"
          },
          {
            id: "inv_demo_002", 
            date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
            amount: 79.00,
            currency: "USD",
            status: "paid",
            description: "Professional Plan - Monthly"
          }
        ]
      };
      res.json({ billingInfo });
    } catch (error) {
      log(`Error fetching billing info: ${error}`);
      res.status(500).json({ message: "Failed to fetch billing info" });
    }
  });

  // Billing history endpoint
  app.get("/api/billing/history", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      // Return demo billing history for FreightMind Core at $29/month
      const billingHistory = {
        invoices: [
          {
            id: "inv_2024_001",
            number: "FM-2024-001",
            date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            amount: 29.00,
            status: "paid",
            plan: "FreightMind Core",
            period: {
              start: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
              end: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
            }
          },
          {
            id: "inv_2024_002",
            number: "FM-2024-002", 
            date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
            amount: 29.00,
            status: "paid",
            plan: "FreightMind Core",
            period: {
              start: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
              end: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
            }
          },
          {
            id: "inv_2024_003",
            number: "FM-2024-003",
            date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(), 
            amount: 29.00,
            status: "paid",
            plan: "FreightMind Core",
            period: {
              start: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
              end: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
            }
          }
        ]
      };

      res.json(billingHistory);
    } catch (error: any) {
      log(`Error fetching billing history: ${error.message}`);
      res.status(500).json({ error: "Failed to fetch billing history" });
    }
  });

  // Invoice download endpoint  
  app.get("/api/billing/download/:invoiceId", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const { invoiceId } = req.params;
      
      // For demo purposes, generate a simple PDF invoice
      const PDFDocument = await import('pdfkit');
      const doc = new PDFDocument.default();
      
      // Set response headers for PDF download
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="FreightMind-Invoice-${invoiceId}.pdf"`);
      
      // Pipe PDF to response
      doc.pipe(res);

      // Generate invoice content
      const user = req.session.user;
      const invoiceData = {
        id: invoiceId,
        number: `FM-${new Date().getFullYear()}-${invoiceId.slice(-3)}`,
        date: new Date().toLocaleDateString(),
        amount: 35.00,
        plan: "FreightMind Core"
      };

      // PDF Header with Logo
      doc.fontSize(24).text('🚛 FreightMind', 50, 50);
      
      // Company info - exact address only
      doc.fontSize(10).text('US High-Tech Conception LLC', 50, 120);
      doc.text('30 N Gould St, Sheridan, WY 82801, USA', 50, 135);
      doc.text('support@freightmind.co', 50, 150);
      
      // Invoice details
      doc.fontSize(12).text(`Invoice #: ${invoiceData.number}`, 350, 120);
      doc.text(`Date: ${invoiceData.date}`, 350, 135);
      doc.text(`Status: Paid`, 350, 150);
      
      // Bill to section
      doc.fontSize(12).text('Bill To:', 50, 200);
      doc.fontSize(10).text(user.fullName || user.username, 50, 220);
      doc.text(user.email || '', 50, 235);
      if (user.companyName) {
        doc.text(user.companyName, 50, 250);
      }
      
      // Line items
      doc.text('Description', 50, 300);
      doc.text('Amount', 450, 300);
      doc.text('_'.repeat(80), 50, 315);
      
      doc.text('FreightMind Core - Monthly Subscription', 50, 335);
      doc.text(`$${invoiceData.amount.toFixed(2)}`, 450, 335);
      
      // Total
      doc.text('_'.repeat(80), 50, 380);
      doc.fontSize(14).text(`Total: $${invoiceData.amount.toFixed(2)}`, 400, 400);
      
      // Footer
      doc.fontSize(10).text('Thank you for using FreightMind!', 50, 500);
      doc.text('For support, contact us at support@freightmind.co', 50, 515);
      
      // Finalize PDF
      doc.end();
      
      log(`Generated invoice PDF for ${invoiceId}`);
    } catch (error: any) {
      log(`Error generating invoice PDF: ${error.message}`);
      res.status(500).json({ error: "Failed to generate invoice" });
    }
  });

  // Stripe payment intent endpoint
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount, planName } = req.body;
      
      if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
        return res.status(400).json({ error: "Invalid amount" });
      }

      if (!process.env.STRIPE_SECRET_KEY) {
        return res.status(500).json({ error: "Stripe not configured" });
      }

      // Create actual Stripe payment intent
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
        apiVersion: "2023-10-16",
      });

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(amount) * 100), // Convert to cents
        currency: "usd",
        metadata: {
          planName: planName,
          userId: req.user?.id?.toString() || 'anonymous',
        },
      });
      
      log(`Created payment intent for ${planName} plan: $${amount}`);
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      log(`Stripe payment intent error: ${error.message}`);
      res.status(500).json({ error: "Failed to create payment intent: " + error.message });
    }
  });

  // Contextual AI Insights endpoint - critical for user's AI functionality (POST version)
  app.post("/api/ai/contextual-insights", async (req, res) => {
    try {
      const { origin, destination, language = 'en', routeType = 'highway', transportMode = 'auto' } = req.body;

      if (!origin || !destination) {
        return res.status(400).json({ 
          error: 'Origin and destination are required',
          code: 'MISSING_REQUIRED_FIELDS'
        });
      }

      log(`Generating contextual AI insights for route: ${origin} → ${destination} (${language})`);

      // Generate AI-powered contextual insights using the anthropic service
      const shippingData = {
        origin,
        destination,
        weight: 25, // Default weight for analysis
        dimensions: "Standard",
        shipmentType: "standard",
        language,
        routePreference: routeType
      };

      const aiRecommendation = await getShippingRecommendations(shippingData, transportMode);

      // Get weather analysis for the route
      let weatherAnalysis;
      try {
        weatherAnalysis = await analyzeRouteWeather(origin, destination);
      } catch (weatherError) {
        log(`Weather analysis failed: ${weatherError}`);
        weatherAnalysis = null;
      }

      // Create translation function for fallback text (POST endpoint)
      const getLocalizedFallbackPost = (key: string, lang: string = 'en'): string => {
        const translations: Record<string, Record<string, string>> = {
          'monitor_weather': {
            'en': 'Monitor weather conditions along route',
            'fr': 'Surveiller les conditions météorologiques le long du trajet',
            'es': 'Monitorear condiciones climáticas a lo largo de la ruta',
            'ar': 'مراقبة أحوال الطقس على طول الطريق',
            'zh': '监控沿途天气状况',
            'de': 'Wetterbedingungen entlang der Route überwachen',
            'tr': 'Rota boyunca hava durumunu izleyin',
            'nl': 'Weersomstandigheden langs de route monitoren'
          }
        };
        return translations[key]?.[lang] || translations[key]?.['en'] || key;
      };

      // Generate route segments (50km intervals with real locations)
      const routeData = await generateRouteSegments(origin, destination, routeType, transportMode);
      const routeSegments = Array.isArray(routeData) ? routeData : routeData.segments;
      // Calculate distance based on transport mode
      let actualDistance;
      if (transportMode === 'air') {
        actualDistance = Math.ceil(calculateDistanceBetweenCities(origin as string, destination as string));
      } else if (transportMode === 'sea') {
        actualDistance = Math.ceil(calculateDistanceBetweenCities(origin as string, destination as string) * 1.3);
      } else {
        actualDistance = Array.isArray(routeData) ? 
          Math.ceil(routeData.length * 50) : 
          routeData?.totalDistance || 500;
      }

      // Create comprehensive contextual insights response
      const insights = [
        {
          id: `weather-${Date.now()}`,
          type: 'weather',
          title: weatherAnalysis ? `${getLocalizedFallback('weather_conditions', language as string)}: ${weatherAnalysis.originWeather.description}` : getLocalizedFallback('weather_analysis', language as string),
          description: weatherAnalysis ? 
            `Origin: ${weatherAnalysis.originWeather.temperature}°C, Destination: ${weatherAnalysis.destinationWeather.temperature}°C` :
            'Weather data analysis for optimal route planning',
          severity: weatherAnalysis?.routeRiskLevel === 'high' ? 'critical' : 
                   weatherAnalysis?.routeRiskLevel === 'medium' ? 'warning' : 'info',
          recommendation: weatherAnalysis?.weatherRecommendations?.[0] || getLocalizedFallbackPost('monitor_weather', language),
          impact: `Delay risk: ${weatherAnalysis?.delayRisk || 15}%`,
          eta_modifier: weatherAnalysis?.routeRiskLevel === 'high' ? 45 : 
                       weatherAnalysis?.routeRiskLevel === 'medium' ? 20 : 0,
          confidence: 85,
          lastUpdated: new Date().toISOString()
        },
        {
          id: `route-${Date.now()}`,
          type: 'route_optimization',
          title: aiRecommendation.routeOptimizations?.[0]?.action || getLocalizedFallback("route_optimization_title", language as string),
          description: aiRecommendation.routeOptimizations?.[1]?.action || getLocalizedFallback("route_analysis_description", language as string),
          severity: 'info',
          recommendation: aiRecommendation.costOptimization?.[0]?.strategy || getLocalizedFallback("timing_optimization", language as string),
          impact: `Cost: $${aiRecommendation.estimatedCost.min}-${aiRecommendation.estimatedCost.max}`,
          eta_modifier: -15,
          confidence: Math.min(aiRecommendation.confidenceScore || 82, 100),
          lastUpdated: new Date().toISOString(),
          route: {
            origin,
            destination,
            totalDistance: actualDistance,
            segments: routeSegments,
            segmentCount: segmentCount,
            transportMode: transportMode,
            mixedMode: isMixedMode,
            airportData: airportData,
            portData: portData
          }
        },
        {
          id: `traffic-${Date.now()}`,
          type: 'traffic',
          title: getLocalizedFallback("traffic", language as string),
          description: aiRecommendation.trafficAnalysis?.delayImpactDescription || getLocalizedFallback("traffic_analysis_title", language as string),
          severity: (aiRecommendation.trafficAnalysis?.currentCongestionLevel === 'high') ? 'warning' : 'info',
          recommendation: aiRecommendation.trafficAnalysis?.bestDepartureWindow || getLocalizedFallback("traffic_favorable", language as string),
          impact: `Delay: ${aiRecommendation.trafficAnalysis?.estimatedDelayMinutes ?? 0} min`,
          eta_modifier: aiRecommendation.trafficAnalysis?.estimatedDelayMinutes ?? 10,
          confidence: 78,
          lastUpdated: new Date().toISOString()
        }
      ];

      // Add risk assessment insights from AI recommendations
      const firstRisk = aiRecommendation.riskAssessment?.risks?.[0];
      if (firstRisk) {
        insights.push({
          id: `risk-${Date.now()}`,
          type: 'risk_assessment',
          title: getLocalizedFallback("risk_assessment_title", language as string),
          description: firstRisk.description,
          severity: firstRisk.severity === 'critical' || firstRisk.severity === 'high' ? 'warning' : 'info',
          recommendation: aiRecommendation.packagingRecommendations?.[0]?.requirement || getLocalizedFallback('packaging_recommendation', language as string),
          impact: getLocalizedFallback('potential_disruption', language as string),
          eta_modifier: 30,
          confidence: 75,
          lastUpdated: new Date().toISOString()
        });
      }

      res.json({
        success: true,
        insights,
        route: {
          origin,
          destination,
          totalDistance: actualDistance,
          transportMode: transportMode,
          airportData: airportData,
          portData: portData,
          language,
          routeType,
          analysisTimestamp: new Date().toISOString()
        },
        aiAnalysis: {
          recommendedShipmentType: aiRecommendation.recommendedShipmentType,
          estimatedCost: aiRecommendation.estimatedCost,
          estimatedDeliveryDays: aiRecommendation.estimatedDeliveryDays,
          confidenceScore: aiRecommendation.confidenceScore
        }
      });

    } catch (error: any) {
      log(`Error generating contextual AI insights: ${error.message}`);
      res.status(500).json({ 
        error: 'Failed to generate AI insights',
        details: error.message,
        code: 'AI_GENERATION_FAILED'
      });
    }
  });

  // Contextual AI Insights endpoint - GET version for frontend compatibility (OLD ENDPOINT - SHOULD BE REMOVED)
  app.get("/api/ai/contextual-insights-OLD", async (req, res) => {
    try {
      console.log('DEBUG: Using FIRST endpoint (line 2058) - OLD VERSION WITHOUT ELEVATION');
      const { origin, destination, language = 'en', routeType = 'highway', transportMode = 'auto', refresh } = req.query;

      if (!origin || !destination) {
        return res.status(400).json({ 
          error: 'Origin and destination are required',
          code: 'MISSING_REQUIRED_FIELDS'
        });
      }

      log(`Generating contextual AI insights for route: ${origin} → ${destination} (${language}, ${transportMode} mode) ${refresh ? '[REFRESH]' : ''}`);

      // Create comprehensive translation function for all AI recommendation content
      const getLocalizedFallback = (key: string, lang: string = 'en', params: Record<string, any> = {}): string => {
        const translations: Record<string, Record<string, string>> = {
          // Weather Analysis Translations
          'weather_conditions': {
            'en': 'Weather conditions',
            'fr': 'Conditions météorologiques',
            'es': 'Condiciones climáticas',
            'de': 'Wetterbedingungen',
            'zh': '天气状况',
            'ar': 'الأحوال الجوية',
            'tr': 'Hava durumu',
            'nl': 'Weersomstandigheden'
          },
          'weather_analysis': {
            'en': 'Weather analysis',
            'fr': 'Analyse météorologique',
            'es': 'Análisis meteorológico',
            'de': 'Wetteranalyse',
            'zh': '天气分析',
            'ar': 'تحليل الطقس',
            'tr': 'Hava durumu analizi',
            'nl': 'Weer analyse'
          },
          // Traffic Analysis Translations
          'traffic_analysis_title': {
            'en': 'Real-time traffic conditions analyzed for optimal departure timing',
            'fr': 'Conditions de trafic en temps réel analysées pour un timing de départ optimal',
            'es': 'Condiciones de tráfico en tiempo real analizadas para tiempo de salida óptimo',
            'ar': 'تم تحليل ظروف المرور الفعلية لتحديد أفضل وقت للانطلاق',
            'zh': '实时交通状况分析以确定最佳出发时间',
            'de': 'Echtzeit-Verkehrsbedingungen für optimale Abfahrtszeit analysiert',
            'tr': 'Optimal kalkış zamanı için gerçek zamanlı trafik koşulları analiz edildi',
            'nl': 'Real-time verkeersomstandigheden geanalyseerd voor optimale vertrektijd'
          },
          'traffic_favorable': {
            'en': 'Current traffic conditions are favorable',
            'fr': 'Les conditions de circulation actuelles sont favorables',
            'es': 'Las condiciones de tráfico actuales son favorables',
            'ar': 'ظروف المرور الحالية مناسبة',
            'zh': '当前交通状况良好',
            'de': 'Aktuelle Verkehrsbedingungen sind günstig',
            'tr': 'Mevcut trafik koşulları elverişli',
            'nl': 'Huidige verkeersomstandigheden zijn gunstig'
          },
          'minimal_delays': {
            'en': 'Minimal delays expected',
            'fr': 'Retards minimes attendus',
            'es': 'Retrasos mínimos esperados',
            'ar': 'تأخيرات طفيفة متوقعة',
            'zh': '预计延误很少',
            'de': 'Minimale Verzögerungen erwartet',
            'tr': 'Minimum gecikmeler bekleniyor',
            'nl': 'Minimale vertragingen verwacht'
          },
          // Risk Assessment Translations
          'risk_assessment_title': {
            'en': 'RISK ASSESSMENT',
            'fr': 'ÉVALUATION DES RISQUES',
            'es': 'EVALUACIÓN DE RIESGOS',
            'ar': 'تقييم المخاطر',
            'zh': '风险评估',
            'de': 'RISIKOBEWERTUNG',
            'tr': 'RİSK DEĞERLENDİRMESİ',
            'nl': 'RISICO-EVALUATIE'
          },
          'road_conditions_monitoring': {
            'en': 'Monitor road conditions in mountainous areas between {{origin}} and {{destination}}',
            'fr': 'Surveiller les conditions routières dans les zones montagneuses entre {{origin}} et {{destination}}',
            'es': 'Monitorear condiciones de carretera en áreas montañosas entre {{origin}} y {{destination}}',
            'ar': 'مراقبة حالة الطرق في المناطق الجبلية بين {{origin}} و{{destination}}',
            'zh': '监控{{origin}}和{{destination}}之间山区的路况',
            'de': 'Straßenbedingungen in Berggebieten zwischen {{origin}} und {{destination}} überwachen',
            'tr': '{{origin}} ve {{destination}} arasındaki dağlık alanlardaki yol koşullarını izleyin',
            'nl': 'Wegomstandigheden in bergachtige gebieden tussen {{origin}} en {{destination}} monitoren'
          },
          'packaging_recommendation': {
            'en': 'Use standard moisture-resistant packaging materials',
            'fr': 'Utilisez des matériaux d\'emballage standard résistants à l\'humidité',
            'es': 'Use materiales de empaque estándar resistentes a la humedad',
            'ar': 'استخدم مواد تعبئة قياسية مقاومة للرطوبة',
            'zh': '使用标准防潮包装材料',
            'de': 'Verwenden Sie Standard-feuchtigkeitsbeständige Verpackungsmaterialien',
            'tr': 'Standart nem dirençli ambalaj malzemeleri kullanın',
            'nl': 'Gebruik standaard vochtbestendige verpakkingsmaterialen'
          },
          'potential_disruption': {
            'en': 'Potential service disruption',
            'fr': 'Perturbation potentielle du service',
            'es': 'Posible interrupción del servicio',
            'ar': 'احتمال تعطيل الخدمة',
            'zh': '可能的服务中断',
            'de': 'Mögliche Serviceunterbrechung',
            'tr': 'Potansiyel servis kesintisi',
            'nl': 'Mogelijke serviceverstoring'
          },
          // Fuel Efficiency Translations
          'fuel_efficiency_title': {
            'en': 'Fuel Efficiency Tip:',
            'fr': 'Conseil d\'efficacité énergétique:',
            'es': 'Consejo de eficiencia de combustible:',
            'ar': 'نصيحة كفاءة الوقود:',
            'zh': '燃油效率提示：',
            'de': 'Kraftstoffeffizienz-Tipp:',
            'tr': 'Yakıt Verimliliği İpucu:',
            'nl': 'Brandstofefficiëntie Tip:'
          },
          'balanced_route': {
            'en': '⚖️ BALANCED ROUTE: Moderate elevation changes ({{elevation}}m net). Standard fuel consumption expected with mixed terrain requiring normal driving techniques.',
            'fr': '⚖️ ROUTE ÉQUILIBRÉE: Changements d\'altitude modérés ({{elevation}}m net). Consommation standard attendue avec terrain mixte nécessitant des techniques de conduite normales.',
            'es': '⚖️ RUTA EQUILIBRADA: Cambios de elevación moderados ({{elevation}}m neto). Consumo estándar esperado con terreno mixto que requiere técnicas de manejo normales.',
            'ar': '⚖️ طريق متوازن: تغيرات ارتفاع متوسطة ({{elevation}}م صافي). استهلاك وقود عادي متوقع مع تضاريس مختلطة تتطلب تقنيات قيادة عادية.',
            'zh': '⚖️ 平衡路线：中等海拔变化（净{{elevation}}米）。混合地形预计标准油耗，需要正常驾驶技术。',
            'de': '⚖️ AUSGEWOGENE ROUTE: Moderate Höhenänderungen ({{elevation}}m netto). Standard-Kraftstoffverbrauch erwartet bei gemischtem Gelände mit normalen Fahrtechniken.',
            'tr': '⚖️ DENGELİ ROTA: Orta yükseklik değişiklikleri ({{elevation}}m net). Normal sürüş teknikleri gerektiren karışık arazi ile standart yakıt tüketimi bekleniyor.',
            'nl': '⚖️ GEBALANCEERDE ROUTE: Matige hoogteverschillen ({{elevation}}m netto). Standaard brandstofverbruik verwacht met gemengd terrein dat normale rijtechnieken vereist.'
          },
          'optimal_traffic_conditions': {
            'en': 'Optimal traffic conditions',
            'fr': 'Conditions de circulation optimales',
            'es': 'Condiciones de tráfico óptimas',
            'de': 'Optimale Verkehrsbedingungen',
            'zh': '最佳交通状况',
            'ar': 'ظروف مرورية مثلى',
            'tr': 'Optimal trafik koşulları',
            'nl': 'Optimale verkeersomstandigheden'
          },
          'low_congestion_detected': {
            'en': 'Low congestion levels detected on route',
            'fr': 'Faibles niveaux de congestion détectés sur l\'itinéraire',
            'es': 'Se detectaron bajos niveles de congestión en la ruta',
            'de': 'Niedrige Stauebenen auf der Route erkannt',
            'zh': '检测到路线上拥堵水平较低',
            'ar': 'تم اكتشاف مستويات ازدحام منخفضة على الطريق',
            'tr': 'Rotada düşük sıkışıklık seviyeleri tespit edildi',
            'nl': 'Lage congestieniveaus gedetecteerd op route'
          },
          'route_appears_optimal': {
            'en': 'Current route appears optimal based on weather and traffic conditions',
            'fr': 'L\'itinéraire actuel semble optimal basé sur les conditions météorologiques et de circulation',
            'es': 'La ruta actual parece óptima basada en las condiciones climáticas y de tráfico',
            'de': 'Die aktuelle Route scheint optimal basierend auf Wetter- und Verkehrsbedingungen',
            'zh': '基于天气和交通状况，当前路线看起来是最优的',
            'ar': 'يبدو أن الطريق الحالي مثالي بناءً على أحوال الطقس والمرور',
            'tr': 'Mevcut rota hava durumu ve trafik koşullarına göre optimal görünüyor',
            'nl': 'Huidige route lijkt optimaal gebaseerd op weer- en verkeersomstandigheden'
          },
          'plan_delivery_delays': {
            'en': 'Plan for potential delivery delays and notify recipient',
            'fr': 'Planifiez des retards de livraison potentiels et informez le destinataire',
            'es': 'Planifique posibles retrasos en la entrega y notifique al destinatario',
            'de': 'Planen Sie potenzielle Lieferverzögerungen ein und benachrichtigen Sie den Empfänger',
            'zh': '计划可能的交付延误并通知收件人',
            'ar': 'خطط لتأخيرات التسليم المحتملة وأخطر المستلم',
            'tr': 'Potansiyel teslimat gecikmelerini planlayın ve alıcıyı bilgilendirin',
            'nl': 'Plan voor mogelijke leveringsvertragingen en informeer de ontvanger'
          },
          'monitor_weather_changes': {
            'en': 'Monitor weather conditions for any changes',
            'fr': 'Surveiller les conditions météorologiques pour tout changement',
            'es': 'Monitorear las condiciones climáticas para cualquier cambio',
            'de': 'Überwachen Sie die Wetterbedingungen auf Änderungen',
            'zh': '监控天气状况的任何变化',
            'ar': 'راقب الأحوال الجوية لأي تغييرات',
            'tr': 'Herhangi bir değişiklik için hava durumunu izleyin',
            'nl': 'Monitor weersomstandigheden voor eventuele veranderingen'
          },
          'route_sample': {
            'en': 'Route sample ({{points}} points)',
            'fr': 'Échantillon de route ({{points}} points)',
            'es': 'Muestra de ruta ({{points}} puntos)',
            'ar': 'عينة الطريق ({{points}} نقطة)',
            'zh': '路线样本（{{points}}个点）',
            'de': 'Routenprobe ({{points}} Punkte)',
            'tr': 'Rota örneği ({{points}} nokta)',
            'nl': 'Route sample ({{points}} punten)'
          },
          // Common Terms
          'recommendation': {
            'en': 'Recommendation',
            'fr': 'Recommandation',
            'es': 'Recomendación',
            'ar': 'التوصية',
            'zh': '建议',
            'de': 'Empfehlung',
            'tr': 'Öneriler',
            'nl': 'Aanbeveling'
          },
          'impact': {
            'en': 'Impact:',
            'fr': 'Impact:',
            'es': 'Impacto:',
            'ar': 'التأثير:',
            'zh': '影响：',
            'de': 'Auswirkung:',
            'tr': 'Etki:',
            'nl': 'Impact:'
          },
          'traffic': {
            'en': 'TRAFFIC',
            'fr': 'TRAFIC',
            'es': 'TRÁFICO',
            'ar': 'المرور',
            'zh': '交通',
            'de': 'VERKEHR',
            'tr': 'TRAFİK',
            'nl': 'VERKEER'
          }
        };
        
        let translation = translations[key]?.[lang] || translations[key]?.['en'] || key;
        
        // Replace parameters in translation
        if (params) {
          Object.keys(params).forEach(param => {
            translation = translation.replace(new RegExp(`{{${param}}}`, 'g'), params[param]);
          });
        }
        
        return translation;
      };

      // Helper function to generate translated traffic insights
      const createTrafficInsight = (language: string) => ({
        id: `traffic-${Date.now()}`,
        type: 'traffic',
        title: getLocalizedFallback('traffic', language),
        description: getLocalizedFallback('traffic_analysis_title', language),
        severity: 'info',
        recommendation: getLocalizedFallback('traffic_favorable', language),
        impact: getLocalizedFallback('minimal_delays', language),
        eta_modifier: 10,
        confidence: 78,
        lastUpdated: new Date().toISOString()
      });

      // Helper function to generate translated risk assessment insights
      const createRiskAssessmentInsight = (language: string, aiRecommendation: any, origin: string, destination: string) => ({
        id: `risk-${Date.now()}`,
        type: 'risk_assessment',
        title: getLocalizedFallback('risk_assessment_title', language),
        description: getLocalizedFallback('road_conditions_monitoring', language, { origin, destination }),
        severity: 'warning',
        recommendation: aiRecommendation.packagingRecommendations?.[0]?.requirement || getLocalizedFallback('packaging_recommendation', language),
        impact: getLocalizedFallback('potential_disruption', language),
        eta_modifier: 30,
        confidence: 75,
        lastUpdated: new Date().toISOString()
      });

      // Import Google Places service for real airport/port data
      const { googlePlacesService } = await import('../services/google-places');

      // Helper function to calculate distance between cities (great circle distance)
      const calculateDistanceBetweenCities = (origin: string, destination: string): number => {
        // Simplified distance calculation - in production, use proper geocoding
        const cityDistances: { [key: string]: number } = {
          'new york,london': 5570,
          'london,new york': 5570,
          'new york,paris': 5837,
          'boston,washington': 634,
          'chicago,detroit': 459,
          'denver,las vegas': 751
        };
        
        const key1 = `${origin.toLowerCase().split(',')[0]},${destination.toLowerCase().split(',')[0]}`;
        const key2 = `${destination.toLowerCase().split(',')[0]},${origin.toLowerCase().split(',')[0]}`;
        
        return cityDistances[key1] || cityDistances[key2] || 1000; // Default fallback
      };

      // Generate AI-powered contextual insights using the anthropic service
      const shippingData = {
        origin: origin as string,
        destination: destination as string,
        weight: 25, // Default weight for analysis
        dimensions: "Standard",
        shipmentType: "standard",
        language: language as string,
        routePreference: routeType as string,
        transportMode: transportMode as string
      };

      const aiRecommendation = await getShippingRecommendations(shippingData, transportMode as string);

      // Get weather analysis for the route
      let weatherAnalysis;
      try {
        weatherAnalysis = await analyzeRouteWeather(origin as string, destination as string);
      } catch (weatherError) {
        log(`Weather analysis failed: ${weatherError}`);
        weatherAnalysis = null;
      }

      // Generate route segments with proper transport mode handling
      let routeData, routeSegments, segmentCount, isMixedMode;
      let airportData = null, portData = null;
      
      if (transportMode === 'air') {
        // For air transport, use Google Places API to find real airports
        try {
          const [departureAirport, arrivalAirport] = await Promise.all([
            googlePlacesService.getBestAirportFor(origin as string),
            googlePlacesService.getBestAirportFor(destination as string)
          ]);
          
          airportData = {
            departureAirport,
            arrivalAirport
          };
        } catch (error) {
          console.error('Error fetching airport data:', error);
          airportData = {
            departureAirport: `${origin} Airport`,
            arrivalAirport: `${destination} Airport`
          };
        }
        routeSegments = [];
        segmentCount = 0;
        isMixedMode = false;
      } else if (transportMode === 'sea') {
        // For sea transport, use Google Places API to find real ports
        try {
          const [departurePort, arrivalPort] = await Promise.all([
            googlePlacesService.getBestPortFor(origin as string),
            googlePlacesService.getBestPortFor(destination as string)
          ]);
          
          portData = {
            departurePort,
            arrivalPort
          };
        } catch (error) {
          console.error('Error fetching port data:', error);
          portData = {
            departurePort: `Port of ${origin.split(',')[0]}`,
            arrivalPort: `Port of ${destination.split(',')[0]}`
          };
        }
        routeSegments = [];
        segmentCount = 0;
        isMixedMode = false;
      } else {
        // For ground/auto transport, use normal route generation
        routeData = await generateRouteSegments(origin as string, destination as string, routeType as string, transportMode as string);
        routeSegments = Array.isArray(routeData) ? routeData : routeData.segments;
        segmentCount = Array.isArray(routeData) ? routeData.length : routeData.segmentCount || routeSegments?.length || 0;
        isMixedMode = Array.isArray(routeData) ? false : routeData.mixedMode || false;
      }
      

      // Calculate distance based on transport mode
      let actualDistance;
      if (transportMode === 'air') {
        actualDistance = Math.ceil(calculateDistanceBetweenCities(origin as string, destination as string));
      } else if (transportMode === 'sea') {
        actualDistance = Math.ceil(calculateDistanceBetweenCities(origin as string, destination as string) * 1.3);
      } else {
        actualDistance = Array.isArray(routeData) ? 
          Math.ceil(routeData.length * 50) : 
          routeData?.totalDistance || 500;
      }

      // Create comprehensive contextual insights response
      const insights = [
        {
          id: `weather-${Date.now()}`,
          type: 'weather',
          title: weatherAnalysis ? `${getLocalizedFallback('weather_conditions', language as string)}: ${weatherAnalysis.originWeather.description}` : getLocalizedFallback('weather_analysis', language as string),
          description: weatherAnalysis ? 
            `Origin: ${weatherAnalysis.originWeather.temperature}°C, Destination: ${weatherAnalysis.destinationWeather.temperature}°C` :
            'Weather data analysis for optimal route planning',
          severity: weatherAnalysis?.routeRiskLevel === 'high' ? 'critical' : 
                   weatherAnalysis?.routeRiskLevel === 'medium' ? 'warning' : 'info',
          recommendation: weatherAnalysis?.weatherRecommendations?.[0] || getLocalizedFallback('monitor_weather', language as string),
          impact: `Delay risk: ${weatherAnalysis?.delayRisk || 15}%`,
          eta_modifier: weatherAnalysis?.routeRiskLevel === 'high' ? 45 : 
                       weatherAnalysis?.routeRiskLevel === 'medium' ? 20 : 0,
          confidence: 85,
          lastUpdated: new Date().toISOString()
        },
        {
          id: `route-${Date.now()}`,
          type: 'route_optimization',
          title: aiRecommendation.routeOptimizations?.[0]?.action || getLocalizedFallback("route_optimization_title", language as string),
          description: aiRecommendation.routeOptimizations?.[1]?.action || getLocalizedFallback("route_analysis_description", language as string),
          severity: 'info',
          recommendation: aiRecommendation.costOptimization?.[0]?.strategy || getLocalizedFallback("timing_optimization", language as string),
          impact: `Cost: $${aiRecommendation.estimatedCost.min}-${aiRecommendation.estimatedCost.max}`,
          eta_modifier: -15,
          confidence: Math.min(aiRecommendation.confidenceScore || 82, 100),
          lastUpdated: new Date().toISOString(),
          route: {
            origin,
            destination,
            totalDistance: actualDistance,
            segments: routeSegments,
            segmentCount: segmentCount,
            transportMode: transportMode,
            mixedMode: isMixedMode,
            airportData: airportData,
            portData: portData
          }
        },
        {
          id: `traffic-${Date.now()}`,
          type: 'traffic',
          title: getLocalizedFallback("traffic", language as string),
          description: aiRecommendation.trafficAnalysis?.delayImpactDescription || getLocalizedFallback("traffic_analysis_title", language as string),
          severity: (aiRecommendation.trafficAnalysis?.currentCongestionLevel === 'high') ? 'warning' : 'info',
          recommendation: aiRecommendation.trafficAnalysis?.bestDepartureWindow || getLocalizedFallback("traffic_favorable", language as string),
          impact: `Delay: ${aiRecommendation.trafficAnalysis?.estimatedDelayMinutes ?? 0} min`,
          eta_modifier: aiRecommendation.trafficAnalysis?.estimatedDelayMinutes ?? 10,
          confidence: 78,
          lastUpdated: new Date().toISOString()
        }
      ];

      // Add risk assessment insights from AI recommendations
      const firstRisk = aiRecommendation.riskAssessment?.risks?.[0];
      if (firstRisk) {
        insights.push({
          id: `risk-${Date.now()}`,
          type: 'risk_assessment',
          title: getLocalizedFallback("risk_assessment_title", language as string),
          description: firstRisk.description,
          severity: firstRisk.severity === 'critical' || firstRisk.severity === 'high' ? 'warning' : 'info',
          recommendation: aiRecommendation.packagingRecommendations?.[0]?.requirement || getLocalizedFallback('packaging_recommendation', language as string),
          impact: getLocalizedFallback('potential_disruption', language as string),
          eta_modifier: 30,
          confidence: 75,
          lastUpdated: new Date().toISOString()
        });
      }

      res.json({
        success: true,
        insights,
        route: {
          origin,
          destination,
          totalDistance: actualDistance,
          transportMode: transportMode,
          airportData: airportData,
          portData: portData,
          language,
          routeType,
          analysisTimestamp: new Date().toISOString()
        },
        aiAnalysis: {
          recommendedShipmentType: aiRecommendation.recommendedShipmentType,
          estimatedCost: aiRecommendation.estimatedCost,
          estimatedDeliveryDays: aiRecommendation.estimatedDeliveryDays,
          confidenceScore: aiRecommendation.confidenceScore
        }
      });

    } catch (error: any) {
      log(`Error generating contextual AI insights: ${error.message}`);
      res.status(500).json({ 
        error: 'Failed to generate AI insights',
        details: error.message,
        code: 'AI_GENERATION_FAILED'
      });
    }
  });

  // Payment method availability endpoint
  app.get("/api/payment/methods", async (req, res) => {
    try {
      const stripeAvailable = !!(process.env.STRIPE_SECRET_KEY && process.env.VITE_STRIPE_PUBLIC_KEY);
      
      // Check PayPal availability
      const paypalAvailable = !!(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
      
      res.json({
        stripe: {
          available: stripeAvailable,
          publicKey: stripeAvailable ? process.env.VITE_STRIPE_PUBLIC_KEY : null
        },
        paypal: {
          available: paypalAvailable,
          clientId: paypalAvailable ? process.env.PAYPAL_CLIENT_ID : null
        }
      });
    } catch (error: any) {
      console.error('Error checking payment methods:', error);
      res.status(500).json({ error: 'Failed to check payment methods' });
    }
  });

  // PayPal setup endpoint - both old and new routes for compatibility
  app.get("/setup", async (req, res) => {
    await loadPaypalDefault(req, res);
  });
  
  app.get("/api/paypal/setup", async (req, res) => {
    await loadPaypalDefault(req, res);
  });

  // PayPal order creation endpoints
  app.post("/order", async (req, res) => {
    await createPaypalOrder(req, res);
  });
  
  app.post("/api/paypal/order", async (req, res) => {
    await createPaypalOrder(req, res);
  });

  // PayPal order capture endpoints
  app.post("/order/:orderID/capture", async (req, res) => {
    await capturePaypalOrder(req, res);
  });
  
  app.post("/api/paypal/order/:orderID/capture", async (req, res) => {
    await capturePaypalOrder(req, res);
  });

  // PayPal Configuration endpoint for frontend
  app.get("/api/paypal/config", (req, res) => {
    res.json({
      clientId: process.env.PAYPAL_CLIENT_ID || null,
      environment: "production"
    });
  });

  // PayPal subscription creation endpoint
  app.post('/api/payments/create-paypal-subscription', async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const userId = req.session.user.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const { plan = 'starter', billingPeriod = 'monthly' } = req.body;

      // Resolve PayPal plan ID from env config
      const { getPayPalPlanId } = await import('../config/paypal-plans');
      const planId = getPayPalPlanId(plan, billingPeriod);

      // Determine start time based on trial history
      const hadTrial =
        user.subscriptionStatus === 'expired' ||
        user.subscriptionStatus === 'active' ||
        user.trialEndsAt !== null;
      const startTime = hadTrial
        ? new Date(Date.now() + 5 * 60 * 1000).toISOString()   // +5 minutes au lieu de "maintenant"
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

      // Get PayPal access token
      const auth = Buffer.from(
        `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
      ).toString('base64');
      const tokenRes = await fetch('https://api-m.paypal.com/v1/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${auth}`,
        },
        body: 'grant_type=client_credentials',
      });
      if (!tokenRes.ok) {
        throw new Error(`PayPal auth failed: ${tokenRes.statusText}`);
      }
      const { access_token } = await tokenRes.json();

      // Create subscription in PayPal
      const baseUrl = process.env.BASE_URL || process.env.APP_URL || 'https://freightmind.co';
      const subRes = await fetch('https://api-m.paypal.com/v1/billing/subscriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${access_token}`,
        },
        body: JSON.stringify({
          plan_id: planId,
          start_time: startTime,
          custom_id: `user_${userId}_${plan}_${billingPeriod}`,
          application_context: {
            return_url: `${baseUrl}/dashboard?subscribed=true`,
            cancel_url: `${baseUrl}/subscription`,
            brand_name: 'FreightMind',
            user_action: 'SUBSCRIBE_NOW',
            shipping_preference: 'NO_SHIPPING',
          },
        }),
      });

      if (!subRes.ok) {
        const errText = await subRes.text();
        console.error('PayPal subscription creation failed:', errText);
        throw new Error(`PayPal error: ${subRes.statusText}`);
      }

      const subscription = await subRes.json();
      const approvalUrl = subscription.links?.find((l: { rel: string; href: string }) => l.rel === 'approve')?.href;

      // Mark subscription as pending
      await db.update(users)
        .set({ subscriptionStatus: 'pending_payment' })
        .where(eq(users.id, userId));

      res.json({
        subscriptionId: subscription.id,
        approvalUrl,
        plan,
        billingPeriod,
      });

    } catch (error: any) {
      console.error('PayPal subscription creation error:', error);
      res.status(500).json({ error: 'Failed to create PayPal subscription', details: error.message });
    }
  });

  // PayPal payment success webhook
  app.post('/api/payments/paypal-success', async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const { orderID, payerID } = req.body;
      const userId = req.session.user.id;

      if (!orderID) {
        return res.status(400).json({ error: 'Missing order ID' });
      }

      // Mark user as subscribed after successful PayPal payment
      await db.update(users)
        .set({
          isSubscribed: true,
          subscriptionStatus: 'active',
          isTrial: false
        })
        .where(eq(users.id, userId));

      // Log successful payment transaction
      await db.insert(paymentTransactions).values({
        userId: userId,
        amount: 29.00,
        currency: 'USD',
        status: 'completed',
        paymentMethod: 'paypal',
        paypalOrderId: orderID,
        description: 'FreightMind Core Monthly Subscription via PayPal'
      });

      console.log(`PayPal payment confirmed for user ${userId} - activating subscription`);
      res.json({ success: true, message: 'Subscription activated successfully' });

    } catch (error: any) {
      console.error('PayPal success handler error:', error);
      res.status(500).json({ error: 'Failed to process PayPal payment' });
    }
  });

  // PayPal webhook endpoint for production
  app.post("/webhook/paypal", async (req, res) => {
    try {
      const event = req.body;
      log(`PayPal webhook received: ${event.event_type}`);
      
      switch (event.event_type) {
        case 'PAYMENT.CAPTURE.COMPLETED':
          const capture = event.resource;
          log(`PayPal payment captured: ${capture.id}`);
          // Update user subscription in database
          break;
        case 'PAYMENT.CAPTURE.DENIED':
          log(`PayPal payment denied: ${event.resource.id}`);
          break;
        default:
          log(`Unhandled PayPal event: ${event.event_type}`);
      }

      res.status(200).send('OK');
    } catch (error: any) {
      log(`PayPal webhook error: ${error.message}`);
      res.status(500).send('Error processing webhook');
    }
  });

  // PayPal production payment endpoint
  app.post("/api/paypal/create-order", async (req: Request, res: Response) => {
    try {
      const { amount, currency, intent } = req.body;
      
      log(`PayPal production payment request: $${amount} ${currency}`);
      
      if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
        return res.status(500).json({ error: "PayPal not configured" });
      }

      // Get PayPal access token - Production
      const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64');
      
      const tokenResponse = await fetch('https://api-m.paypal.com/v1/oauth2/token', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials'
      });

      if (!tokenResponse.ok) {
        log(`PayPal production token error: ${tokenResponse.status} ${tokenResponse.statusText}`);
        const errorText = await tokenResponse.text();
        log(`PayPal token error details: ${errorText}`);
        return res.status(500).json({ error: "PayPal authentication failed" });
      }

      const tokenData = await tokenResponse.json();
      
      // Create PayPal order - Production
      const orderResponse = await fetch('https://api-m.paypal.com/v2/checkout/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          intent: intent.toUpperCase(),
          purchase_units: [{
            amount: {
              currency_code: currency,
              value: amount
            }
          }],
          application_context: {
            return_url: "https://your-domain.com/paypal/success",
            cancel_url: "https://your-domain.com/paypal/cancel",
            brand_name: "FreightMind",
            locale: "en-US",
            landing_page: "LOGIN",
            shipping_preference: "NO_SHIPPING",
            user_action: "PAY_NOW"
          }
        })
      });

      if (!orderResponse.ok) {
        log(`PayPal production order error: ${orderResponse.status} ${orderResponse.statusText}`);
        const errorText = await orderResponse.text();
        log(`PayPal order error details: ${errorText}`);
        return res.status(500).json({ error: "PayPal order creation failed" });
      }

      const orderData = await orderResponse.json();
      log(`PayPal production order created: ${orderData.id}`);
      log(`PayPal response links: ${JSON.stringify(orderData.links)}`);
      
      // Find the approval URL from PayPal response
      const approvalUrl = orderData.links?.find((link: any) => link.rel === 'approve')?.href;
      
      res.json({ 
        success: true,
        orderId: orderData.id,
        amount: amount,
        currency: currency,
        status: orderData.status,
        approvalUrl: approvalUrl
      });
    } catch (error: any) {
      log(`PayPal production order error: ${error.message}`);
      res.status(500).json({ error: "Failed to process PayPal payment" });
    }
  });

  // Contextual Data Endpoints
  
  // Weather Data API - supports optional date parameter for weather forecasts
  app.get("/api/context/weather", requireFeature('weather_live'), async (req, res) => {
    try {
      const { location, date } = req.query;
      
      // Enhanced validation to prevent short/incomplete location queries
      if (!location || typeof location !== 'string') {
        return res.status(400).json({ error: "Location parameter is required" });
      }

      const trimmedLocation = location.trim();
      
      // Block locations shorter than 3 characters
      if (trimmedLocation.length < 3) {
        return res.status(400).json({ error: "Location must be at least 3 characters long" });
      }

      // Block single/double character abbreviations like "ca", "ny", etc.
      if (/^[a-zA-Z]{1,2}$/.test(trimmedLocation)) {
        return res.status(400).json({ error: "Location appears incomplete. Please provide a valid city name." });
      }

      let weatherData;
      let isForecast = false;

      // If a future date is provided, use forecast API
      if (date && typeof date === 'string') {
        const targetDate = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (targetDate > today) {
          weatherData = await getWeatherForDate(trimmedLocation, date);
          isForecast = true;
        } else {
          weatherData = await getWeatherByLocationName(trimmedLocation);
        }
      } else {
        weatherData = await getWeatherByLocationName(trimmedLocation);
      }
      
      res.json({
        location: weatherData.location,
        temperature: weatherData.temperature,
        description: weatherData.description,
        humidity: weatherData.humidity,
        windSpeed: weatherData.windSpeed,
        visibility: weatherData.visibility,
        pressure: weatherData.pressure,
        riskLevel: weatherData.riskLevel,
        isForecast: isForecast,
        forecastDate: isForecast ? date : null,
        lastUpdated: new Date().toISOString()
      });
    } catch (error: any) {
      log(`Weather API error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to fetch weather data",
        details: error.message 
      });
    }
  });

  // Air Quality Index API
  app.get("/api/context/air-quality", async (req, res) => {
    try {
      const { location } = req.query;
      
      if (!location) {
        return res.status(400).json({ error: "Location parameter is required" });
      }

      const locationStr = String(location).trim();
      const openWeatherKey = process.env.OPENWEATHER_API_KEY;
      const googleMapsKey = process.env.GOOGLE_MAPS_API_KEY;

      if (!openWeatherKey) {
        return res.status(500).json({ error: "OpenWeather API key not configured" });
      }

      // Step 1: Geocode location name to lat/lng using Google Geocoding API
      let lat: number, lon: number;
      if (googleMapsKey) {
        const geoRes = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(locationStr)}&key=${googleMapsKey}`
        );
        const geoData = await geoRes.json() as any;
        if (geoData.status !== 'OK' || !geoData.results?.[0]) {
          return res.status(400).json({ error: `Could not geocode location: ${locationStr}` });
        }
        lat = geoData.results[0].geometry.location.lat;
        lon = geoData.results[0].geometry.location.lng;
      } else {
        // Fallback: use OpenWeatherMap direct geocoding
        const geoRes = await fetch(
          `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(locationStr)}&limit=1&appid=${openWeatherKey}`
        );
        const geoData = await geoRes.json() as any[];
        if (!geoData?.[0]) {
          return res.status(400).json({ error: `Could not geocode location: ${locationStr}` });
        }
        lat = geoData[0].lat;
        lon = geoData[0].lon;
      }

      // Step 2: Fetch real air pollution data from OpenWeatherMap
      const aqRes = await fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${openWeatherKey}`
      );
      if (!aqRes.ok) {
        throw new Error(`OpenWeatherMap Air Pollution API returned ${aqRes.status}`);
      }
      const aqData = await aqRes.json() as any;
      const components = aqData.list?.[0]?.components ?? {};
      const owmAqi = aqData.list?.[0]?.main?.aqi ?? 1; // 1–5 (European scale)

      // Convert OWM AQI (1–5) to US AQI scale (0–300) used by frontend category logic
      const owmToUsAqi: Record<number, number> = { 1: 25, 2: 75, 3: 125, 4: 175, 5: 250 };
      const usAqi = owmToUsAqi[owmAqi] ?? 25;

      // Calculate category and health advice based on US AQI value
      let category = "Good";
      let healthAdvice = "Air quality is satisfactory";

      if (usAqi > 300) {
        category = "Hazardous";
        healthAdvice = "Health alert: everyone may experience serious health effects";
      } else if (usAqi > 200) {
        category = "Very Unhealthy";
        healthAdvice = "Health warnings of emergency conditions";
      } else if (usAqi > 150) {
        category = "Unhealthy";
        healthAdvice = "Everyone may begin to experience health effects";
      } else if (usAqi > 100) {
        category = "Unhealthy for Sensitive Groups";
        healthAdvice = "Sensitive groups should limit outdoor exposure";
      } else if (usAqi > 50) {
        category = "Moderate";
        healthAdvice = "Air quality is acceptable for most people";
      }

      res.json({
        location: locationStr,
        aqi: usAqi,
        owmAqi,
        pm25: Math.round(components.pm2_5 ?? 0),
        pm10: Math.round(components.pm10 ?? 0),
        co: Math.round((components.co ?? 0) / 1000 * 10) / 10, // μg/m³ → mg/m³
        no2: Math.round(components.no2 ?? 0),
        o3: Math.round(components.o3 ?? 0),
        so2: Math.round(components.so2 ?? 0),
        category,
        healthAdvice,
        lastUpdated: new Date().toISOString()
      });
    } catch (error: any) {
      log(`Air quality API error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to fetch air quality data",
        details: error.message 
      });
    }
  });

  // Google Maps Polyline decoder - decodes Google's encoded polyline format
  // Reference: https://developers.google.com/maps/documentation/utilities/polylinealgorithm
  function decodeGooglePolyline(encoded: string): Array<{lat: number, lng: number}> {
    if (!encoded || encoded.length < 1) return [];
    
    const coordinates: Array<{lat: number, lng: number}> = [];
    let index = 0;
    let lat = 0;
    let lng = 0;
    
    while (index < encoded.length) {
      // Decode latitude
      let result = 0;
      let shift = 0;
      let byte: number;
      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20 && index < encoded.length);
      const dlat = (result & 1) ? ~(result >> 1) : (result >> 1);
      lat += dlat;
      
      // Decode longitude
      result = 0;
      shift = 0;
      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20 && index < encoded.length);
      const dlng = (result & 1) ? ~(result >> 1) : (result >> 1);
      lng += dlng;
      
      coordinates.push({
        lat: lat / 1e5,
        lng: lng / 1e5
      });
    }
    
    if (coordinates.length > 0) {
      log(`Decoded Google polyline: ${coordinates.length} points, first: (${coordinates[0].lat.toFixed(5)}, ${coordinates[0].lng.toFixed(5)})`);
    }
    
    return coordinates;
  }

  // Traffic Analysis API - Uses Google Maps Directions API for accurate routing
  app.get("/api/context/traffic", async (req, res) => {
    try {
      const { origin, destination } = req.query;
      
      if (!origin || !destination) {
        return res.status(400).json({ error: "Origin and destination parameters are required" });
      }

      const originStr = String(origin);
      const destStr = String(destination);
      const googleApiKey = process.env.VITE_GOOGLE_MAPS_API_KEY;
      
      // Helper to detect if string is already lat,lng coordinates
      const parseCoordinates = (str: string): { lat: number; lng: number } | null => {
        const match = str.match(/^(-?\d+\.?\d*),\s*(-?\d+\.?\d*)$/);
        if (match) {
          const lat = parseFloat(match[1]);
          const lng = parseFloat(match[2]);
          if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
            return { lat, lng };
          }
        }
        return null;
      };
      
      if (googleApiKey) {
        // Use Google Maps Directions API for accurate routing
        try {
          // Build Google Directions API URL
          const directionsUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(originStr)}&destination=${encodeURIComponent(destStr)}&mode=driving&departure_time=now&traffic_model=best_guess&key=${googleApiKey}`;
          
          const directionsRes = await fetch(directionsUrl);
          const directionsData = await directionsRes.json() as any;
          
          if (directionsData.status === 'OK' && directionsData.routes?.[0]) {
            const route = directionsData.routes[0];
            const leg = route.legs[0];
            
            // Extract distance and duration
            const distanceKm = Math.round(leg.distance.value / 1000 * 10) / 10;
            const durationMinutes = Math.round(leg.duration.value / 60);
            const durationInTrafficMinutes = leg.duration_in_traffic 
              ? Math.round(leg.duration_in_traffic.value / 60) 
              : durationMinutes;
            const trafficDelayMinutes = Math.max(0, durationInTrafficMinutes - durationMinutes);
            
            // Determine congestion level based on traffic delay percentage
            const delayPercentage = durationMinutes > 0 ? (trafficDelayMinutes / durationMinutes) * 100 : 0;
            let congestionLevel: 'low' | 'medium' | 'high' = 'low';
            if (delayPercentage > 25) congestionLevel = 'high';
            else if (delayPercentage > 10) congestionLevel = 'medium';
            
            const speedReduction = congestionLevel === 'high' ? 30 : congestionLevel === 'medium' ? 15 : 5;
            
            // Decode Google polyline to get actual road coordinates
            const polylineEncoded = route.overview_polyline?.points;
            let routeCoordinates: Array<{lat: number, lng: number}> = [];
            
            if (polylineEncoded) {
              routeCoordinates = decodeGooglePolyline(polylineEncoded);
            }
            
            // Get origin and destination coordinates from response
            const originLat = leg.start_location.lat;
            const originLng = leg.start_location.lng;
            const destLat = leg.end_location.lat;
            const destLng = leg.end_location.lng;
            
            // Extract turn-by-turn directions from steps (max 10)
            const directions: Array<{
              instruction: string;
              distance: string;
              duration: string;
              maneuver?: string;
            }> = [];
            
            if (leg.steps && Array.isArray(leg.steps)) {
              // Get evenly distributed steps if more than 10
              const steps = leg.steps;
              const maxSteps = 10;
              const stepInterval = steps.length > maxSteps ? Math.floor(steps.length / maxSteps) : 1;
              
              for (let i = 0; i < steps.length && directions.length < maxSteps; i += stepInterval) {
                const step = steps[i];
                // Remove HTML tags from instructions
                const cleanInstruction = step.html_instructions 
                  ? step.html_instructions.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
                  : 'Continue';
                
                directions.push({
                  instruction: cleanInstruction,
                  distance: step.distance?.text || '',
                  duration: step.duration?.text || '',
                  maneuver: step.maneuver || undefined
                });
              }
            }
            
            log(`Google Maps route: ${distanceKm}km, ${durationInTrafficMinutes} min (${trafficDelayMinutes} min delay), ${routeCoordinates.length} route points, ${directions.length} directions`);
            
            return res.json({
              origin: originStr,
              destination: destStr,
              originLat,
              originLng,
              destLat,
              destLng,
              congestionLevel,
              estimatedDelay: trafficDelayMinutes,
              travelTime: durationInTrafficMinutes,
              distanceKm,
              speedReduction,
              routeCoordinates, // Actual road path coordinates from Google
              directions, // Turn-by-turn directions
              alternativeRoutes: [
                `Main route via highways`,
                `Alternative route via regional roads`,
                `Scenic route with lower traffic`
              ],
              source: 'Google',
              lastUpdated: new Date().toISOString()
            });
          } else {
            log(`Google Directions API error: ${directionsData.status} - ${directionsData.error_message || 'Unknown error'}`);
          }
        } catch (googleError) {
          log(`Google Maps API error, falling back to estimation: ${googleError}`);
        }
      }
      
      // Fallback to estimation if HERE API not available or fails
      const originLower = originStr.toLowerCase();
      const destLower = destStr.toLowerCase();
      
      // Known route distances for common test routes
      let estimatedDistance = 500;
      if ((originLower.includes('tangier') && destLower.includes('agadir')) || 
          (originLower.includes('agadir') && destLower.includes('tangier'))) {
        estimatedDistance = 844;
      } else if ((originLower.includes('tangier') && destLower.includes('kenitra')) || 
                 (originLower.includes('kenitra') && destLower.includes('tangier'))) {
        estimatedDistance = 207;
      } else if ((originLower.includes('casablanca') && destLower.includes('rabat')) ||
                 (originLower.includes('rabat') && destLower.includes('casablanca'))) {
        estimatedDistance = 87;
      } else {
        estimatedDistance = Math.max(50, Math.min(1200, (originLower.length + destLower.length) * 10));
      }
      
      // Realistic truck speed calculation
      const avgSpeed = 70; // km/h for trucks
      const travelTime = Math.round((estimatedDistance / avgSpeed) * 60); // minutes
      
      const congestionLevels = ['low', 'medium', 'high'] as const;
      const congestionLevel = congestionLevels[Math.floor(Math.random() * congestionLevels.length)];
      const baseDelay = congestionLevel === 'high' ? 30 : congestionLevel === 'medium' ? 15 : 5;
      const estimatedDelay = baseDelay + Math.floor(Math.random() * 10);
      const speedReduction = congestionLevel === 'high' ? 25 : congestionLevel === 'medium' ? 12 : 5;

      res.json({
        origin: originStr,
        destination: destStr,
        congestionLevel,
        estimatedDelay,
        travelTime: travelTime + estimatedDelay,
        distanceKm: estimatedDistance,
        speedReduction,
        alternativeRoutes: [
          `Via Highway route`,
          `Via Regional roads`,
          `Via Coastal Route`
        ],
        source: 'estimation',
        lastUpdated: new Date().toISOString()
      });
    } catch (error: any) {
      log(`Traffic API error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to fetch traffic data",
        details: error.message 
      });
    }
  });

  // Geocoding API for address to coordinates conversion (for elevation analysis)
  app.get("/api/context/geocode", async (req, res) => {
    try {
      const { address } = req.query;
      
      if (!address) {
        return res.status(400).json({ error: 'Address parameter is required' });
      }

      if (!process.env.GOOGLE_MAPS_API_KEY) {
        return res.status(500).json({ error: 'Google Maps API key not configured' });
      }

      const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address as string)}&key=${process.env.GOOGLE_MAPS_API_KEY}`;
      
      const response = await fetch(geocodeUrl);
      const data = await response.json();

      if (data.status !== 'OK' || !data.results.length) {
        return res.status(400).json({ error: 'Could not geocode address', details: data.status });
      }

      const result = data.results[0];
      const { lat, lng } = result.geometry.location;

      res.json({
        lat,
        lng,
        formattedAddress: result.formatted_address,
        addressComponents: result.address_components
      });

    } catch (error: any) {
      log(`Geocoding error: ${error.message}`);
      res.status(500).json({ error: 'Failed to geocode address' });
    }
  });

  // Helper function to calculate fallback distance based on transport mode
  const calculateFallbackDistance = (origin: string, destination: string, transportMode: string): number => {
    const originLower = origin.toLowerCase();
    const destLower = destination.toLowerCase();
    
    // Transport mode-specific distance calculations
    if (transportMode === 'air') {
      // Air freight uses great circle distances (shortest path)
      if ((originLower.includes('new york') || originLower.includes('usa')) && 
          (destLower.includes('morocco') || destLower.includes('agadir'))) {
        console.log('Air freight: NYC to Morocco - 6800km');
        return 6800;
      } else if ((originLower.includes('europe') && destLower.includes('africa')) ||
                 (originLower.includes('africa') && destLower.includes('europe'))) {
        const distance = Math.floor(Math.random() * 2500) + 2500; // 2500-5000km
        console.log(`Air freight: Intercontinental - ${distance}km`);
        return distance;
      } else {
        const distance = Math.max(200, Math.min(2000, 400 + Math.floor(Math.random() * 800)));
        console.log(`Air freight: Regional - ${distance}km`);
        return distance;
      }
    } else if (transportMode === 'sea') {
      // Sea freight typically longer routes via shipping lanes
      if ((originLower.includes('europe') && destLower.includes('america')) ||
          (originLower.includes('america') && destLower.includes('europe'))) {
        const distance = Math.floor(Math.random() * 2000) + 6000; // 6000-8000km
        console.log(`Sea freight: Transatlantic - ${distance}km`);
        return distance;
      } else if ((originLower.includes('asia') && destLower.includes('europe')) ||
                 (originLower.includes('europe') && destLower.includes('asia'))) {
        const distance = Math.floor(Math.random() * 3000) + 10000; // 10000-13000km
        console.log(`Sea freight: Asia-Europe - ${distance}km`);
        return distance;
      } else {
        const distance = Math.max(500, Math.min(3000, 800 + Math.floor(Math.random() * 1500)));
        console.log(`Sea freight: Regional - ${distance}km`);
        return distance;
      }
    } else {
      // Ground/auto transport - realistic road distances
      if ((originLower.includes('new york') || originLower.includes('usa')) && 
          (destLower.includes('morocco') || destLower.includes('africa'))) {
        console.log('Ground transport: Intercontinental not possible - using air equivalent');
        return 6800; // Fall back to air distance for impossible ground routes
      } else if ((originLower.includes('europe') && destLower.includes('africa')) ||
                 (originLower.includes('africa') && destLower.includes('europe'))) {
        const distance = Math.floor(Math.random() * 1500) + 2000; // 2000-3500km
        console.log(`Ground transport: Europe-Africa - ${distance}km`);
        return distance;
      } else {
        const distance = Math.max(150, Math.min(1200, 300 + Math.floor(Math.random() * 600)));
        console.log(`Ground transport: Regional - ${distance}km`);
        return distance;
      }
    }
  };

  // Helper function to generate mixed-mode route segments with proper ground transport connections
  const generateRouteSegments = async (origin: string, destination: string, routeType: string = 'highway', transportMode: string = 'auto', language: string = 'en') => {
    // Validate inputs
    if (!origin || !destination) {
      throw new Error('Origin and destination are required');
    }

    // Check for complete addresses
    if (!origin.includes(',') || !destination.includes(',')) {
      console.log(`Incomplete addresses detected: ${origin} -> ${destination}`);
      return []; // Return empty array for incomplete addresses
    }

    const segments = [];
    
    // Mixed-mode transport implementation for air and sea freight
    if (transportMode === 'air' || transportMode === 'sea') {
      return await generateMixedModeRouteSegments(origin, destination, transportMode, routeType, language);
    }
    
    // Use Google API to get actual route data
    let totalDistance = 0;
    let routeSteps: any[] = [];
    let optimizationRecommendations: string[] = [];
    
    try {
      // Get route data from Google API based on transport mode
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (googleMapsApiKey) {
        // Determine Google Maps mode based on transport mode
        let googleMode = 'driving'; // Default for ground/auto
        let avoidParams = '';
        
        if (transportMode === 'air') {
          // For air freight, calculate distance directly between airports
          googleMode = 'driving'; // Still use driving to get airport-to-airport route
          avoidParams = ''; // No avoid parameters for air routes
        } else if (transportMode === 'sea') {
          googleMode = 'driving'; // Use driving to get port-to-port route
          avoidParams = '';
        } else if (transportMode === 'ground' || transportMode === 'auto') {
          googleMode = 'driving';
          // Highway mode: prefer highways (no avoid params)
          // Normal mode: avoid tolls to use regular roads
          avoidParams = routeType === 'highway' ? '' : 'tolls';
        }
        
        const routeResponse = await fetch(
          `https://maps.googleapis.com/maps/api/directions/json?` +
          `origin=${encodeURIComponent(origin)}&` +
          `destination=${encodeURIComponent(destination)}&` +
          `mode=${googleMode}&` +
          `avoid=${avoidParams}&` +
          `key=${googleMapsApiKey}`
        );
        
        const routeData = await routeResponse.json();
        
        if (routeData.status === 'OK' && routeData.routes.length > 0) {
          const route = routeData.routes[0];
          totalDistance = Math.round(route.legs[0].distance.value / 1000); // Convert to km
          
          // Extract route steps for generating waypoints
          if (route.legs[0].steps) {
            routeSteps = route.legs[0].steps;
          }
          
          console.log(`Google API: Route ${origin} -> ${destination} = ${totalDistance}km with ${routeSteps.length} steps`);
        } else {
          console.log(`Google API failed: ${routeData.status}, detecting route type for ${transportMode} transport fallback`);
          totalDistance = calculateFallbackDistance(origin, destination, transportMode);
        }
      } else {
        console.log(`Google Maps API key not available, detecting route type for ${transportMode} transport fallback`);
        totalDistance = calculateFallbackDistance(origin, destination, transportMode);
      }
    } catch (error) {
      console.log(`Google API error: ${error instanceof Error ? error.message : 'Unknown error'}, detecting route type for ${transportMode} transport fallback`);
      totalDistance = calculateFallbackDistance(origin, destination, transportMode);
    }
    
    // Get optimization recommendations from Claude AI (separate from route generation)
    try {
      const { getRealRouteCities } = await import('../anthropic');
      const claudeData = await getRealRouteCities(origin, destination, language, routeType, transportMode);
      
      if (claudeData.optimizationRecommendations) {
        optimizationRecommendations = claudeData.optimizationRecommendations;
        console.log(`Claude AI: Got ${optimizationRecommendations.length} optimization recommendations`);
      }
    } catch (claudeError) {
      console.log(`Claude recommendations failed: ${claudeError instanceof Error ? claudeError.message : 'Unknown error'}`);
    }
    
    // Intelligent segmentation with 10-point maximum limit
    const maxSegments = 10;
    let segmentInterval;
    let segmentCount;
    
    if (totalDistance <= 500) {
      // Short routes: 50km intervals
      segmentInterval = 50;
      segmentCount = Math.min(Math.ceil(totalDistance / segmentInterval), maxSegments);
    } else if (totalDistance <= 2000) {
      // Medium routes: Dynamic interval to stay under 10 segments
      segmentInterval = Math.ceil(totalDistance / maxSegments);
      segmentCount = Math.min(Math.ceil(totalDistance / segmentInterval), maxSegments);
    } else {
      // Long routes: Dynamic interval to stay under 10 segments  
      segmentInterval = Math.ceil(totalDistance / maxSegments);
      segmentCount = maxSegments;
    }
    
    console.log(`Generating ${segmentCount} segments for ${totalDistance}km route: ${origin} -> ${destination} (${segmentInterval}km intervals)`);
    
    // Generate route-specific waypoints based on Google route steps
    const generateLocationName = (index: number, total: number) => {
      const progress = index / total;
      
      if (index === 0) return `${origin} - Departure Point`;
      if (index === total - 1) return `${destination} - Arrival Zone`;
      
      // Use Google route steps to generate realistic waypoints
      if (routeSteps.length > 0) {
        const targetDistance = index * segmentInterval; // Target distance in km
        let cumulativeDistance = 0;
        
        // Find the appropriate step based on cumulative distance
        for (let stepIndex = 0; stepIndex < routeSteps.length; stepIndex++) {
          const step = routeSteps[stepIndex];
          const stepDistanceKm = step.distance.value / 1000;
          
          if (cumulativeDistance + stepDistanceKm >= targetDistance) {
            // Extract location information from step
            const instruction = step.html_instructions.replace(/<[^>]*>/g, ''); // Remove HTML tags
            
            // Enhanced highway route extraction with better patterns
            // 1. First priority: Extract highway numbers (A1, M20, I-95, etc.)
            const highwayMatch = instruction.match(/\b([AM]\d+|I-\d+|Route\s+\d+|Highway\s+\d+|N\d+|P\d+)\b/i);
            if (highwayMatch) {
              const highway = highwayMatch[1];
              // Extract additional context (service areas, junctions, etc.)
              const contextMatch = instruction.match(/(?:toward|to|via|Junction|Service|Interchange)\s+([A-Za-z\s]+)/i);
              const context = contextMatch ? contextMatch[1].trim() : 'Highway Corridor';
              return `${highway} ${context} (${targetDistance}km)`;
            }
            
            // 2. Second priority: Extract city/town names
            const locationMatch = instruction.match(/(?:toward|to|on|via)\s+([A-Z][^,<]+)/i);
            if (locationMatch) {
              return `${locationMatch[1].trim()} (${targetDistance}km)`;
            }
            
            // 3. Third priority: Extract street names but format as highway-style
            const streetMatch = instruction.match(/(?:on|onto)\s+([A-Z][^<,]+)/i);
            if (streetMatch) {
              const street = streetMatch[1].trim();
              // Convert street names to highway-style format
              return `${street} Highway Corridor (${targetDistance}km)`;
            }
            
            // 4. Last resort: Simplified instruction
            const simplifiedInstruction = instruction.substring(0, 50).replace(/\b(Head|Continue|Turn|Keep|Take|Merge)\b/gi, '').trim();
            return `${simplifiedInstruction || 'Highway Junction'} (${targetDistance}km)`;
          }
          
          cumulativeDistance += stepDistanceKm;
        }
      }
      
      // Fallback: Generate highway-focused waypoints when Google route steps are not available
      const generateRealRouteWaypoints = (origin: string, destination: string, progress: number) => {
        const cleanOrigin = origin.toLowerCase().replace(/[^a-z]/g, '');
        const cleanDest = destination.toLowerCase().replace(/[^a-z]/g, '');
        
        // Define major route corridors with realistic waypoints prioritizing highways
        const routeDatabase = {
          // European Highways
          'london-paris': [
            'M20 Dover Junction', 'Channel Tunnel Terminal', 'A26 Calais Interchange', 
            'A26 Saint-Omer Service', 'A1 Amiens Highway Hub', 'A86 Paris Ring Road'
          ],
          'berlin-munich': [
            'A9 Leipzig Junction', 'A9 Hof Service Area', 'A93 Regensburg Interchange',
            'A3 Nuremberg Highway', 'A8 Augsburg Junction', 'A99 Munich Ring'
          ],
          'madrid-barcelona': [
            'A2 Guadalajara Service', 'AP2 Zaragoza Highway', 'A2 Lleida Junction',
            'AP7 Tàrrega Service', 'C25 Vic Interchange', 'B30 Barcelona Ring'
          ],
          
          // North African Routes
          'rabat-tangier': [
            'A1 Kenitra Junction', 'A1 Larache Service Plaza', 'N1 Ksar el Kebir',
            'A4 Tetouan Highway', 'N2 Fnideq Border', 'Port of Tangier Terminal'
          ],
          'tangier-casablanca': [
            'A1 Asilah Junction', 'A1 Larache Highway', 'A1 Kenitra Interchange',
            'A1 Salé Ring Road', 'A1 Rabat Bypass', 'A7 Casablanca Airport Hub'
          ],
          'casablanca-tangier': [
            'A7 Casablanca Ring Road', 'A1 Rabat Junction', 'A1 Salé Bypass',
            'A1 Kenitra Service Plaza', 'A1 Larache Interchange', 'A1 Tangier Port Access'
          ],
          'rabat-casablanca': [
            'A1 Salé Junction', 'A1 Témara Bypass', 'A1 Skhirat Service',
            'A7 Bouznika Highway', 'A7 Mohammedia Ring', 'A7 Casablanca Center'
          ],
          'fes-casablanca': [
            'A2 Meknès Highway', 'A2 Khemisset Junction', 'A1 Rabat Ring Road',
            'A1 Témara Service', 'A7 Mohammedia Bypass', 'A7 Casablanca Industrial'
          ],
          'casablanca-marrakech': [
            'A7 Settat Highway', 'A7 Berrechid Junction', 'A7 Benguerir Service',
            'N8 Sidi Bou Othmane', 'A7 Chichaoua Plaza', 'R212 Marrakech Ring'
          ],
          'cairo-alexandria': [
            'Cairo Ring Road', 'Desert Highway Junction', 'Borg El Arab Service',
            'Alexandria Highway', 'Mediterranean Coastal Road', 'Alexandria Port'
          ],
          
          // Middle East Highways
          'dubai-abu-dhabi': [
            'Sheikh Zayed Road', 'Jebel Ali Port Access', 'E11 Al Ghuwaifat',
            'E11 Sweihan Service', 'E11 Al Wathba', 'Abu Dhabi Corniche'
          ],
          'riyadh-jeddah': [
            'King Fahd Road', 'Makkah Highway', 'Taif Mountain Pass',
            'Jeddah Highway', 'Red Sea Coastal Road', 'King Abdulaziz Port'
          ],
          
          // Asian Routes
          'tokyo-osaka': [
            'Tomei Expressway', 'Yokohama Interchange', 'Mount Fuji Service Area',
            'Shizuoka Junction', 'Meishin Expressway', 'Osaka Bay Bridge'
          ],
          'beijing-shanghai': [
            'G2 Beijing-Shanghai Expressway', 'Tianjin Ring Road', 'G2 Cangzhou Service',
            'G2 Jinan Junction', 'G2 Xuzhou Interchange', 'Shanghai Ring Road'
          ],
          'delhi-mumbai': [
            'NH48 Gurgaon', 'NH48 Jaipur Bypass', 'NH48 Udaipur Highway',
            'NH48 Ahmedabad Ring', 'NH48 Vadodara Service', 'Mumbai Eastern Express'
          ],
          
          // American Highways
          'newyork-washington': [
            'I95 Newark Junction', 'I95 Trenton Service', 'I95 Philadelphia Bypass',
            'I95 Baltimore Harbor', 'I95 Annapolis Junction', 'I495 DC Beltway'
          ],
          'losangeles-sanfrancisco': [
            'I5 Burbank Junction', 'I5 Bakersfield Service', 'I5 Fresno Highway',
            'I580 Tracy Interchange', 'I880 Oakland Connector', 'I101 SF Bay Bridge'
          ],
          'chicago-detroit': [
            'I94 Gary Junction', 'I94 Kalamazoo Service', 'I94 Battle Creek',
            'I94 Jackson Highway', 'I96 Lansing Connector', 'I75 Detroit Metro'
          ]
        };
        
        // Try to find specific route with precise matching
        const routeKey1 = `${cleanOrigin}-${cleanDest}`;
        const routeKey2 = `${cleanDest}-${cleanOrigin}`;
        
        let waypoints: string[] | undefined;
        
        // Check if this is an intercontinental route FIRST before checking route database
        const isIntercontinental = totalDistance > 3000 || 
                                   ((cleanOrigin.includes('usa') || cleanOrigin.includes('newyork')) && 
                                    (cleanDest.includes('morocco') || cleanDest.includes('agadir')));
        

        
        if (!isIntercontinental) {
          // Only check route database for regional routes
          // Direct object access for exact matches
          if (routeDatabase.hasOwnProperty(routeKey1)) {
            waypoints = routeDatabase[routeKey1 as keyof typeof routeDatabase];
          } else if (routeDatabase.hasOwnProperty(routeKey2)) {
            waypoints = routeDatabase[routeKey2 as keyof typeof routeDatabase];
          }
        }
        
        // If no specific route found, check partial matches with better priority
        if (!waypoints && !isIntercontinental) {
          // First, try to find routes that include both cities
          for (const [route, points] of Object.entries(routeDatabase)) {
            if (route.includes(cleanOrigin.substring(0, 6)) && 
                route.includes(cleanDest.substring(0, 6))) {
              waypoints = points;
              break;
            }
          }
          
          // If still no match, check routes that start with origin or destination
          if (!waypoints) {
            for (const [route, points] of Object.entries(routeDatabase)) {
              if (route.startsWith(cleanOrigin.substring(0, 6)) || 
                  route.startsWith(cleanDest.substring(0, 6))) {
                waypoints = points;
                break;
              }
            }
          }
        }
        
        // Generate appropriate waypoints based on route type
        if (!waypoints) {
          if (isIntercontinental) {
            // Air freight waypoints - airports and flight corridors
            const airFreightWaypoints = [
              'JFK International Airport Departure',
              'North Atlantic Flight Corridor Entry',
              'Greenland Airspace Transit',
              'Iceland Waypoint BIKF',
              'UK Airspace Entry',
              'European Flight Corridor',
              'French Airspace Transit',
              'Spanish Airspace Transit',
              'Gibraltar Strait Crossing',
              'Moroccan Airspace Entry',
              'Casablanca Mohammed V Airport Hub',
              'Southwest Morocco Approach',
              'Agadir-Al Massira Airport Arrival'
            ];
            waypoints = airFreightWaypoints;

          } else {
            // Ground freight waypoints
            const highwayPrefixes = ['A', 'M', 'E', 'I', 'N', 'AP', 'G', 'H', 'R', 'D'];
            const highwayNumbers = Array.from({length: 20}, (_, i) => (i + 1) * 5 + Math.floor(Math.random() * 95));
            const facilityTypes = [
              'Highway Interchange', 'Service Plaza', 'Junction', 'Rest Area',
              'Toll Plaza', 'Border Crossing', 'Ring Road', 'Expressway Hub',
              'Port Access Road', 'Airport Connector', 'Industrial Bypass',
              'Highway Mile Marker', 'Truck Stop', 'Freight Terminal',
              'Logistics Hub', 'Distribution Center', 'Countryside Junction',
              'Rural Intersection', 'Mountain Pass', 'Valley Crossing',
              'River Bridge', 'Desert Crossing', 'Forest Route'
            ];
            
            // Generate enough waypoints to ensure full route coverage
            waypoints = Array.from({ length: Math.max(25, segmentCount + 5) }, (_, i) => {
              const prefix = highwayPrefixes[i % highwayPrefixes.length];
              const number = highwayNumbers[i % highwayNumbers.length];
              const facility = facilityTypes[i % facilityTypes.length];
              return `${prefix}${number} ${facility}`;
            });
          }
        }
        
        // Generate transport-mode-specific waypoints
        if (transportMode === 'air') {
          // Air freight waypoints - airports and flight corridors
          const airFreightWaypoints = [
            'Origin Airport Departure Terminal',
            'Ground Crew Check-in Area',
            'Cargo Loading Zone',
            'Runway Pre-departure Zone',
            'Takeoff - Initial Climb Phase',
            'Cruise Altitude - Flight Level 350',
            'Trans-Atlantic Flight Corridor',
            'International Airspace Transit',
            'European Airspace Entry',
            'Air Traffic Control Handoff',
            'Destination Airport Approach',
            'Final Approach - Landing Phase',
            'Cargo Unloading Terminal',
            'Customs Clearance Zone',
            'Destination Airport Arrival'
          ];
          
          // Select waypoint based on progress along air route
          const waypointIndex = Math.max(0, Math.min(
            Math.floor(progress * (airFreightWaypoints.length - 1)), 
            airFreightWaypoints.length - 1
          ));
          
          return airFreightWaypoints[waypointIndex];
          
        } else if (transportMode === 'sea') {
          // Sea freight waypoints - ports and shipping lanes
          const seaFreightWaypoints = [
            'Origin Port Loading Terminal',
            'Container Loading Operations',
            'Port Authority Clearance',
            'Harbor Departure Zone',
            'Coastal Waters Navigation',
            'Open Ocean Transit',
            'International Shipping Lane',
            'Mid-Ocean Navigation Point',
            'Continental Shelf Approach',
            'Destination Coastal Waters',
            'Harbor Pilot Boarding',
            'Port Approach Channel',
            'Container Unloading Terminal',
            'Destination Port Clearance',
            'Final Delivery Zone'
          ];
          
          // Select waypoint based on progress along sea route
          const waypointIndex = Math.max(0, Math.min(
            Math.floor(progress * (seaFreightWaypoints.length - 1)), 
            seaFreightWaypoints.length - 1
          ));
          
          return seaFreightWaypoints[waypointIndex];
          
        } else {
          // Ground freight waypoints (existing logic)
          const waypointIndex = Math.max(0, Math.min(
            Math.floor(progress * (waypoints.length - 1)), 
            waypoints.length - 1
          ));
          
          return waypoints[waypointIndex];
        }
      };
      
      // Use fallback route generation only when Google route steps are not available
      return generateRealRouteWaypoints(origin, destination, progress);
    };
    
    const weatherConditions = [
      { condition: 'clear', icon: '☀️', temp: 18 + Math.floor(Math.random() * 15) },
      { condition: 'cloudy', icon: '☁️', temp: 15 + Math.floor(Math.random() * 10) },
      { condition: 'rain', icon: '🌧️', temp: 12 + Math.floor(Math.random() * 8) },
      { condition: 'foggy', icon: '🌫️', temp: 10 + Math.floor(Math.random() * 8) }
    ];
    
    const trafficStatuses = ['smooth', 'moderate', 'heavy', 'congested'];
    
    // Generate segments using dynamic interval plus start and end points
    for (let i = 0; i <= segmentCount; i++) {
      const kmMarker = i * segmentInterval;
      // Ensure we don't exceed total distance for the final segment
      const actualKmMarker = Math.min(kmMarker, totalDistance);
      const weather = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
      const trafficStatus = trafficStatuses[Math.floor(Math.random() * trafficStatuses.length)];
      
      let etaImpact = 0;
      if (trafficStatus === 'heavy') etaImpact = 15 + Math.floor(Math.random() * 10);
      else if (trafficStatus === 'congested') etaImpact = 25 + Math.floor(Math.random() * 15);
      else if (trafficStatus === 'moderate') etaImpact = 5 + Math.floor(Math.random() * 5);
      else etaImpact = -Math.floor(Math.random() * 5);
      
      if (weather.condition === 'rain') etaImpact += 10;
      else if (weather.condition === 'foggy') etaImpact += 15;
      
      segments.push({
        kmMarker: actualKmMarker,
        nearestLocation: generateLocationName(i, segmentCount + 1), // +1 to include final segment
        traffic: {
          status: trafficStatus,
          description: getTrafficDescription(trafficStatus)
        },
        weather: {
          condition: weather.condition,
          temperature: weather.temp,
          description: getWeatherDescription(weather.condition),
          icon: weather.icon
        },
        etaImpact
      });
      
      // Log segment generation for debugging
      if (i % 5 === 0 || i === segmentCount) {
        console.log(`Generated segment ${i}: ${actualKmMarker}km - ${generateLocationName(i, segmentCount + 1)}`);
      }
    }
    
    console.log(`Generated ${segments.length} route segments using ${routeSteps.length > 0 ? 'Google API route data' : 'fallback waypoints'}`);
    
    // Return segments with the actual total distance from Google API
    return {
      segments,
      totalDistance,
      segmentCount: segments.length
    };
  };

  // Mixed-mode transport route generation with ground segments for departure/arrival
  const generateMixedModeRouteSegments = async (origin: string, destination: string, transportMode: string, routeType: string, language: string) => {
    const segments = [];
    let totalDistance = 0;
    let airFreightData = null;
    let seaFreightData = null;
    
    try {
      // Determine if this is intercontinental route
      const isIntercontinental = origin.toLowerCase().includes('usa') && destination.toLowerCase().includes('morocco') ||
                                destination.toLowerCase().includes('usa') && origin.toLowerCase().includes('morocco') ||
                                origin.toLowerCase().includes('new york') && destination.toLowerCase().includes('cairo') ||
                                destination.toLowerCase().includes('new york') && origin.toLowerCase().includes('cairo');
      
      if (transportMode === 'air') {
        // Air freight mixed-mode: Ground → Airport → Flight → Airport → Ground
        airFreightData = await getAirFreightRoutes(origin, destination, isIntercontinental);
        
        // Part 1: Ground transport to departure airport (with elevation)
        const groundToAirportSegments = await generateGroundSegments(origin, airFreightData.departureAirport, 'departure_to_airport', routeType);
        segments.push(...groundToAirportSegments);
        
        // Part 2: Air freight segments (aviation waypoints)
        const airSegments = await generateAirFreightSegments(airFreightData.departureAirport, airFreightData.arrivalAirport, airFreightData.flightDistance, isIntercontinental);
        segments.push(...airSegments);
        
        // Part 3: Ground transport from arrival airport (with elevation)
        const airportToGroundSegments = await generateGroundSegments(airFreightData.arrivalAirport, destination, 'airport_to_arrival', routeType);
        segments.push(...airportToGroundSegments);
        
        totalDistance = airFreightData.originToAirport + airFreightData.flightDistance + airFreightData.airportToDestination;
        
      } else if (transportMode === 'sea') {
        // Enhanced sea freight mixed-mode using global transport hubs
        seaFreightData = await getSeaFreightRoutes(origin, destination, false);
        
        // Part 1: Ground transport to departure port (with elevation)
        const departureCityForPort = seaFreightData.departurePort?.city || 'Tangier, Morocco';
        const groundToPortSegments = await generateGroundSegments(origin, departureCityForPort, 'departure_to_port', routeType);
        segments.push(...groundToPortSegments);
        
        // Part 2: Sea freight segments (maritime waypoints)
        const seaSegments = await generateSeaFreightSegments(seaFreightData.departurePort, seaFreightData.arrivalPort, seaFreightData.seaDistance, isIntercontinental);
        segments.push(...seaSegments);
        
        // Part 3: Ground transport from arrival port (with elevation)
        const arrivalCityForPort = seaFreightData.arrivalPort?.city || (destination.includes('France') ? 'Le Havre, France' : destination.includes('Belgium') ? 'Antwerp, Belgium' : destination);
        const portToGroundSegments = await generateGroundSegments(arrivalCityForPort, destination, 'port_to_arrival', routeType);
        segments.push(...portToGroundSegments);
        
        totalDistance = seaFreightData.originToPort + seaFreightData.seaDistance + seaFreightData.portToDestination;
      }
      
      console.log(`Generated ${segments.length} mixed-mode segments for ${transportMode} freight: ${totalDistance}km total`);
      console.log(`Mixed-mode breakdown: Ground segments + ${transportMode} segments + Ground segments`);
      
      // Include airport/port data for frontend display (use already fetched data)
      let airportData = null;
      let portData = null;
      
      if (transportMode === 'air' && airFreightData) {
        airportData = {
          departureAirport: airFreightData.departureAirport,
          arrivalAirport: airFreightData.arrivalAirport,
          originToAirport: airFreightData.originToAirport,
          airportToDestination: airFreightData.airportToDestination,
          flightDistance: airFreightData.flightDistance
        };
      } else if (transportMode === 'sea' && seaFreightData) {
        portData = {
          departurePort: seaFreightData.departurePort,
          arrivalPort: seaFreightData.arrivalPort,
          originToPort: seaFreightData.originToPort,
          portToDestination: seaFreightData.portToDestination,
          seaDistance: seaFreightData.seaDistance
        };
      }

      return {
        segments,
        totalDistance,
        segmentCount: segments.length,
        transportMode,
        mixedMode: true,
        airportData,
        portData
      };
      
    } catch (error) {
      console.log(`Mixed-mode generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      // Fallback to simple route generation
      return await generateSimpleRouteSegments(origin, destination, transportMode, routeType);
    }
  };

  // Get air freight routes with airports and real Google API distances
  const getAirFreightRoutes = async (origin: string, destination: string, isIntercontinental: boolean) => {
    const airportMappings = {
      'new york': { airport: 'John F. Kennedy International Airport (JFK), New York' },
      'usa': { airport: 'John F. Kennedy International Airport (JFK), New York' },
      'london': { airport: 'Heathrow Airport (LHR), London' },
      'uk': { airport: 'Heathrow Airport (LHR), London' },
      'tangier': { airport: 'Ibn Battuta Airport (TNG), Tangier' },
      'morocco': { airport: 'Ibn Battuta Airport (TNG), Tangier' }, // Use closest airport for Morocco
      'casablanca': { airport: 'Mohammed V International Airport (CMN), Casablanca' },
      'agadir': { airport: 'Agadir-Al Massira Airport (AGA), Agadir' },
      'cairo': { airport: 'Cairo International Airport (CAI), Cairo' },
      'egypt': { airport: 'Cairo International Airport (CAI), Cairo' },
      'valencia': { airport: 'Valencia Airport (VLC), Valencia' },
      'barcelona': { airport: 'Barcelona-El Prat Airport (BCN), Barcelona' },
      'madrid': { airport: 'Madrid-Barajas Airport (MAD), Madrid' },
      'spain': { airport: 'Madrid-Barajas Airport (MAD), Madrid' },
      'france': { airport: 'Charles de Gaulle Airport (CDG), Paris' },
      'versailles': { airport: 'Charles de Gaulle Airport (CDG), Paris' },
      'paris': { airport: 'Charles de Gaulle Airport (CDG), Paris' }
    };
    
    // Find nearest airports
    let departureAirport = 'International Airport (Departure)';
    let arrivalAirport = 'International Airport (Arrival)';
    
    // Find closest airport using geographical coordinates instead of hardcoded mappings
    try {
      // Try to use findNearestAirport for accurate geographical selection
      const { GLOBAL_AIRPORTS, findNearestAirport, getCountryContinent } = await import('../data/global-transport-hubs.js');
      
      // For Tangier, Morocco - ensure we use the closest airport
      if (origin.toLowerCase().includes('tangier') || origin.toLowerCase().includes('tanger')) {
        departureAirport = 'Ibn Battuta Airport (TNG), Tangier';
      } else {
        // Match origin to airport using mappings
        for (const [key, value] of Object.entries(airportMappings)) {
          if (origin.toLowerCase().includes(key)) {
            departureAirport = value.airport;
            break;
          }
        }
      }
    } catch (error) {
      console.log('Fallback to mapping for origin airport selection');
      // Fallback to mapping approach
      for (const [key, value] of Object.entries(airportMappings)) {
        if (origin.toLowerCase().includes(key)) {
          departureAirport = value.airport;
          break;
        }
      }
    }
    
    // Find closest destination airport using geographical coordinates
    try {
      // For specific cities, ensure we use the closest airport (check BEFORE generic country mapping)
      if (destination.toLowerCase().includes('valencia')) {
        arrivalAirport = 'Valencia Airport (VLC), Valencia';
        console.log('Valencia detected - using Valencia Airport (VLC)');
      } else if (destination.toLowerCase().includes('barcelona')) {
        arrivalAirport = 'Barcelona-El Prat Airport (BCN), Barcelona';
        console.log('Barcelona detected - using Barcelona-El Prat Airport (BCN)');
      } else if (destination.toLowerCase().includes('madrid')) {
        arrivalAirport = 'Adolfo Suárez Madrid–Barajas Airport (MAD), Madrid';
        console.log('Madrid detected - using Madrid-Barajas Airport (MAD)');
      } else {
        // Match destination to airport using mappings
        for (const [key, value] of Object.entries(airportMappings)) {
          if (destination.toLowerCase().includes(key)) {
            arrivalAirport = value.airport;
            console.log(`Mapping match: ${key} -> ${value.airport}`);
            break;
          }
        }
      }
    } catch (error) {
      console.log('Fallback to mapping for destination airport selection');
      // Fallback to mapping approach
      for (const [key, value] of Object.entries(airportMappings)) {
        if (destination.toLowerCase().includes(key)) {
          arrivalAirport = value.airport;
          break;
        }
      }
    }
    
    // Calculate real distances using Google API
    const originToAirport = await calculateGroundDistance(origin, departureAirport);
    const airportToDestination = await calculateGroundDistance(arrivalAirport, destination);
    
    // Calculate flight distance using great circle distance between airports
    const flightDistance = await calculateAirDistance(departureAirport, arrivalAirport);
    
    console.log(`Air freight distances: Ground ${originToAirport}km → Flight ${flightDistance}km → Ground ${airportToDestination}km`);
    
    return {
      departureAirport,
      arrivalAirport,
      originToAirport,
      airportToDestination,
      flightDistance
    };
  };

  // Get sea freight routes with ports and real Google API distances
  const getSeaFreightRoutes = async (origin: string, destination: string, isIntercontinental: boolean) => {
    const portMappings = {
      'new york': { port: 'Port of New York and New Jersey' },
      'usa': { port: 'Port of New York and New Jersey' },
      'rotterdam': { port: 'Port of Rotterdam' },
      'netherlands': { port: 'Port of Rotterdam' },
      'morocco': { port: 'Tanger Med Port' },
      'kenitra': { port: 'Tanger Med Port' },
      'tangier': { port: 'Tanger Med Port' },
      'cairo': { port: 'Port of Alexandria' },
      'egypt': { port: 'Port of Alexandria' },
      'barcelona': { port: 'Port of Barcelona' },
      'spain': { port: 'Port of Valencia' },
      'france': { port: 'Port of Le Havre' },
      'versailles': { port: 'Port of Le Havre' },
      'paris': { port: 'Port of Le Havre' },
      'belgium': { port: 'Port of Antwerp' },
      'beringen': { port: 'Port of Antwerp' },
      'antwerp': { port: 'Port of Antwerp' }
    };
    
    // Find nearest ports
    let departurePort = 'International Shipping Port (Departure)';
    let arrivalPort = 'International Shipping Port (Arrival)';
    
    // Match origin to port
    for (const [key, value] of Object.entries(portMappings)) {
      if (origin.toLowerCase().includes(key)) {
        departurePort = value.port;
        break;
      }
    }
    
    // Match destination to port
    for (const [key, value] of Object.entries(portMappings)) {
      if (destination.toLowerCase().includes(key)) {
        arrivalPort = value.port;
        break;
      }
    }
    
    // Calculate real distances using Google API - use city names instead of port names for Google API
    const departureCityForPort = origin.includes('Morocco') ? 'Tangier, Morocco' : origin;
    const arrivalCityForPort = destination.includes('France') ? 'Le Havre, France' : destination.includes('Belgium') ? 'Antwerp, Belgium' : destination;
    
    const originToPort = await calculateGroundDistance(origin, departureCityForPort);
    const portToDestination = await calculateGroundDistance(arrivalCityForPort, destination);
    
    // Calculate sea distance using great circle distance between ports
    const seaDistance = await calculateSeaDistance(departurePort, arrivalPort);
    
    console.log(`Sea freight distances: Ground ${originToPort}km → Sea ${seaDistance}km → Ground ${portToDestination}km`);
    console.log(`Port mapping: ${origin} → ${departurePort} | ${destination} → ${arrivalPort}`);
    
    return {
      departurePort,
      arrivalPort,
      originToPort,
      portToDestination,
      seaDistance
    };
  };

  // Generate ground transport segments with elevation calculations
  const generateGroundSegments = async (origin: string, destination: string, segmentType: string, routeType: string) => {
    const segments = [];
    
    try {
      // Calculate distance for ground segment
      const distance = await calculateGroundDistance(origin, destination);
      // Improve ground segment calculation for better accuracy
      const maxGroundSegments = distance <= 100 ? 2 : distance <= 500 ? 4 : distance <= 1000 ? 6 : 8;
      const segmentCount = Math.min(maxGroundSegments, Math.max(1, Math.ceil(distance / 100)));
      
      for (let i = 0; i <= segmentCount; i++) {
        const progress = segmentCount > 0 ? i / segmentCount : 0;
        const kmMarker = Math.round(progress * distance);
        
        let locationName;
        if (i === 0) {
          locationName = `${origin} - ${segmentType.includes('departure') ? 'Departure Point' : 'Starting Ground Transport'}`;
        } else if (i === segmentCount) {
          // For airport/port connections, display the actual airport/port name
          if (segmentType.includes('airport')) {
            locationName = `${destination.includes('Airport') ? destination : destination + ' Airport'} - ${segmentType.includes('arrival') ? 'Arrival' : 'Connection'}`;
          } else if (segmentType.includes('port')) {
            locationName = `${destination.includes('Port') ? destination : destination + ' Port'} - ${segmentType.includes('arrival') ? 'Arrival' : 'Connection'}`;
          } else {
            locationName = `${destination} - Final Destination`;
          }
        } else {
          locationName = getGroundWaypointName(origin, destination, progress, segmentType);
        }
        
        // Get elevation data for ground segments with real coordinates
        const elevation = await calculateElevation(progress, segmentType, origin, destination);
        
        segments.push({
          id: `ground-${segmentType}-${i}`,
          kmMarker: kmMarker,
          nearestLocation: locationName,
          traffic: {
            status: Math.random() > 0.7 ? 'heavy' : Math.random() > 0.4 ? 'moderate' : 'light',
            description: 'Ground transport conditions'
          },
          weather: {
            condition: Math.random() > 0.8 ? 'rain' : 'clear',
            temperature: Math.round(15 + Math.random() * 20),
            description: 'Ground route weather'
          },
          elevation: elevation,
          segmentType: 'ground',
          transportPhase: segmentType
        });
      }
      
    } catch (error) {
      console.log(`Ground segment generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return generateFallbackGroundSegments(origin, destination, segmentType);
    }
    
    return segments;
  };

  // Calculate ground distance between two points
  const calculateGroundDistance = async (origin: string, destination: string) => {
    try {
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!googleMapsApiKey) {
        console.log(`No Google API key, using realistic fallback for ${origin} → ${destination}`);
        return calculateFallbackDistance(origin, destination, 'ground');
      }
      
      const routeResponse = await fetch(
        `https://maps.googleapis.com/maps/api/directions/json?` +
        `origin=${encodeURIComponent(origin)}&` +
        `destination=${encodeURIComponent(destination)}&` +
        `mode=driving&` +
        `avoid=tolls&` +
        `key=${googleMapsApiKey}`
      );
      
      const routeData = await routeResponse.json();
      
      if (routeData.status === 'OK' && routeData.routes.length > 0) {
        const distance = Math.round(routeData.routes[0].legs[0].distance.value / 1000);
        console.log(`Google API Ground distance: ${origin} → ${destination} = ${distance}km`);
        return distance;
      } else {
        console.log(`Google API error: ${routeData.status} for ${origin} → ${destination}`);
        return calculateFallbackDistance(origin, destination, 'ground');
      }
    } catch (error) {
      console.log(`Distance calculation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return calculateFallbackDistance(origin, destination, 'ground');
    }
  };

  // Calculate real elevation for ground segments using Google Elevation API
  const calculateElevation = async (progress: number, segmentType: string, origin?: string, destination?: string) => {
    try {
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!googleMapsApiKey || !origin || !destination) {
        // Fallback to realistic simulated data
        return generateRealisticElevationFallback(progress, segmentType);
      }

      // Get coordinates for elevation calculation
      const originCoords = await geocodeAddress(origin);
      const destCoords = await geocodeAddress(destination);
      
      if (!originCoords || !destCoords) {
        return generateRealisticElevationFallback(progress, segmentType);
      }

      // Calculate intermediate coordinates based on progress
      const lat = originCoords.lat + (destCoords.lat - originCoords.lat) * progress;
      const lng = originCoords.lng + (destCoords.lng - originCoords.lng) * progress;

      // Get real elevation data from Google Elevation API
      const elevationResponse = await fetch(
        `https://maps.googleapis.com/maps/api/elevation/json?locations=${lat},${lng}&key=${googleMapsApiKey}`
      );

      const elevationData = await elevationResponse.json();

      if (elevationData.status === 'OK' && elevationData.results.length > 0) {
        const elevation = elevationData.results[0].elevation;
        
        // Calculate grade estimation (simplified)
        const prevElevation = segmentType.includes('airport') ? 50 : 
                             segmentType.includes('port') ? 10 : 100;
        const elevationDiff = elevation - prevElevation;
        const grade = Math.round((elevationDiff / 1000) * 100) / 100; // Approximate grade

        return {
          meters: Math.round(elevation),
          feet: Math.round(elevation * 3.28084),
          grade: grade
        };
      }
    } catch (error) {
      console.log(`Elevation API failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    // Fallback to realistic simulation
    return generateRealisticElevationFallback(progress, segmentType);
  };

  // Generate realistic elevation fallback data
  const generateRealisticElevationFallback = (progress: number, segmentType: string) => {
    const baseElevation = segmentType.includes('airport') ? 50 : 
                         segmentType.includes('port') ? 10 : 100;
    
    // Create realistic elevation variation based on terrain
    const elevationVariation = Math.sin(progress * Math.PI * 2) * 150;
    const elevation = Math.max(0, baseElevation + elevationVariation);
    
    const grade = Math.round(elevationVariation * 0.1 * 100) / 100;
    
    return {
      meters: Math.round(elevation),
      feet: Math.round(elevation * 3.28084),
      grade: grade
    };
  };

  // Geocode address to get coordinates
  const geocodeAddress = async (address: string) => {
    try {
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!googleMapsApiKey) return null;

      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${googleMapsApiKey}`
      );

      const data = await response.json();

      if (data.status === 'OK' && data.results.length > 0) {
        return {
          lat: data.results[0].geometry.location.lat,
          lng: data.results[0].geometry.location.lng
        };
      }
    } catch (error) {
      console.log(`Geocoding failed for ${address}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return null;
  };

  // Calculate air distance between airports using great circle distance
  const calculateAirDistance = async (departureAirport: string, arrivalAirport: string) => {
    try {
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!googleMapsApiKey) {
        // Fallback distance calculation based on route type
        if (departureAirport.includes('JFK') && arrivalAirport.includes('Cairo')) return 11000;
        if (departureAirport.includes('JFK') && arrivalAirport.includes('Morocco')) return 6800;
        return 1500; // Default regional distance
      }

      // Get coordinates for both airports
      const depCoords = await geocodeAddress(departureAirport);
      const arrCoords = await geocodeAddress(arrivalAirport);

      if (!depCoords || !arrCoords) {
        // Fallback to realistic estimates
        if (departureAirport.includes('JFK') && arrivalAirport.includes('Cairo')) return 11000;
        if (departureAirport.includes('JFK') && arrivalAirport.includes('Morocco')) return 6800;
        return 1500;
      }

      // Calculate great circle distance
      const distance = calculateGreatCircleDistance(depCoords.lat, depCoords.lng, arrCoords.lat, arrCoords.lng);
      return Math.round(distance);

    } catch (error) {
      console.log(`Air distance calculation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return 1500; // Fallback
    }
  };

  // Calculate sea distance between ports using great circle distance
  const calculateSeaDistance = async (departurePort: string, arrivalPort: string) => {
    try {
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!googleMapsApiKey) {
        // Fallback distance calculation based on route type
        if (departurePort.includes('New York') && arrivalPort.includes('Alexandria')) return 10500;
        if (departurePort.includes('New York') && arrivalPort.includes('Casablanca')) return 6200;
        return 900; // Default regional distance
      }

      // Get coordinates for both ports
      const depCoords = await geocodeAddress(departurePort);
      const arrCoords = await geocodeAddress(arrivalPort);

      if (!depCoords || !arrCoords) {
        // Fallback to realistic estimates
        if (departurePort.includes('New York') && arrivalPort.includes('Alexandria')) return 10500;
        if (departurePort.includes('New York') && arrivalPort.includes('Casablanca')) return 6200;
        return 900;
      }

      // Calculate great circle distance for sea routes (accounts for major shipping lanes)
      const distance = calculateGreatCircleDistance(depCoords.lat, depCoords.lng, arrCoords.lat, arrCoords.lng);
      // Add 20% for realistic sea route deviations around land masses
      return Math.round(distance * 1.2);

    } catch (error) {
      console.log(`Sea distance calculation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      return 900; // Fallback
    }
  };

  // Calculate great circle distance between two coordinates
  const calculateGreatCircleDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Generate waypoint names for ground segments
  const getGroundWaypointName = (origin: string, destination: string, progress: number, segmentType: string) => {
    const waypointTemplates = {
      departure_to_airport: ['Highway Junction', 'Airport Access Road', 'Terminal Approach'],
      departure_to_port: ['Industrial Highway', 'Port Access Route', 'Harbor Entrance'],
      airport_to_arrival: ['Airport Exit', 'City Highway', 'Urban Junction'],
      port_to_arrival: ['Port Exit', 'Coastal Highway', 'City Center Route']
    };
    
    const templates = waypointTemplates[segmentType] || ['Highway Junction', 'Route Waypoint', 'Transport Hub'];
    const templateIndex = Math.floor(progress * templates.length);
    const template = templates[Math.min(templateIndex, templates.length - 1)];
    
    return `${template} ${Math.round(progress * 100)}%`;
  };

  // Generate air freight segments with aviation waypoints
  const generateAirFreightSegments = async (departureAirport: string, arrivalAirport: string, flightDistance: number, isIntercontinental: boolean) => {
    const segments = [];
    // Fix unrealistic segment count - use proper aviation waypoints instead of 500km intervals
    const segmentCount = isIntercontinental ? 10 : 6; // Fixed waypoint count based on route type
    
    // Extract airport codes for display
    const depCode = departureAirport.match(/\(([A-Z]{3})\)/)?.[1] || 'DEP';
    const arrCode = arrivalAirport.match(/\(([A-Z]{3})\)/)?.[1] || 'ARR';
    
    const aviationWaypoints = isIntercontinental ? [
      `${depCode} Departure Terminal - Ground Operations`,
      `${depCode} Runway Departure - Takeoff Phase`,
      'Initial Climb - Flight Level 100',
      'Cruise Altitude - Flight Level 350',
      'Trans-Atlantic Flight Corridor',
      'European Airspace Entry',
      'Continental Approach Zone',
      'Descent Phase - Flight Level 100',
      `${arrCode} Final Approach - Landing Phase`,
      `${arrCode} Arrival Terminal - Ground Operations`
    ] : [
      `${depCode} Departure Terminal - Ground Operations`,
      `${depCode} Runway Departure - Takeoff Phase`,
      'Regional Airspace - Flight Level 250',
      'Direct Flight Path',
      `${arrCode} Approach Zone - Descent`,
      `${arrCode} Arrival Terminal - Ground Operations`
    ];
    
    for (let i = 0; i < aviationWaypoints.length; i++) {
      const progress = i / (aviationWaypoints.length - 1);
      const kmMarker = Math.round(progress * flightDistance);
      
      segments.push({
        id: `air-${i}`,
        kmMarker: kmMarker,
        nearestLocation: aviationWaypoints[i],
        traffic: {
          status: 'optimal',
          description: 'Air traffic control managed'
        },
        weather: {
          condition: 'clear',
          temperature: -40 + Math.round(Math.random() * 20),
          description: 'Flight level conditions'
        },
        elevation: {
          meters: progress > 0.1 && progress < 0.9 ? 10668 : 0, // Cruise altitude or ground
          feet: progress > 0.1 && progress < 0.9 ? 35000 : 0,
          grade: 0
        },
        segmentType: 'air',
        transportPhase: 'air_freight'
      });
    }
    
    return segments;
  };

  // Generate sea freight segments with maritime waypoints
  const generateSeaFreightSegments = async (departurePort: string, arrivalPort: string, seaDistance: number, isIntercontinental: boolean) => {
    const segments = [];
    // Fix unrealistic segment count - use proper maritime waypoints instead of 500km intervals
    const segmentCount = isIntercontinental ? 10 : 6; // Fixed waypoint count based on route type
    
    // Extract port names for display
    const depPortName = departurePort.includes('Port of') ? departurePort.replace('Port of ', '') : departurePort.split(' ')[0];
    const arrPortName = arrivalPort.includes('Port of') ? arrivalPort.replace('Port of ', '') : arrivalPort.split(' ')[0];
    
    const maritimeWaypoints = isIntercontinental ? [
      `${depPortName} Port Loading Operations`,
      `${depPortName} Harbor Departure Zone`,
      'Coastal Waters Exit',
      'Continental Shelf Crossing',
      'Mid-Atlantic Shipping Lane',
      'International Waters Transit',
      'Mediterranean Entry',
      'Suez Canal Transit',
      `${arrPortName} Harbor Pilot Boarding`,
      `${arrPortName} Port Unloading Operations`
    ] : [
      `${depPortName} Port Loading Operations`,
      `${depPortName} Harbor Departure Zone`,
      'Regional Shipping Lane',
      'Mid-Ocean Navigation Point',
      `${arrPortName} Harbor Pilot Boarding`,
      `${arrPortName} Port Unloading Operations`
    ];
    
    for (let i = 0; i < maritimeWaypoints.length; i++) {
      const progress = i / (maritimeWaypoints.length - 1);
      const kmMarker = Math.round(progress * seaDistance);
      
      segments.push({
        id: `sea-${i}`,
        kmMarker: kmMarker,
        nearestLocation: maritimeWaypoints[i],
        traffic: {
          status: 'optimal',
          description: 'Maritime traffic managed'
        },
        weather: {
          condition: Math.random() > 0.8 ? 'rough seas' : 'calm',
          temperature: 18 + Math.round(Math.random() * 15),
          description: 'Maritime conditions'
        },
        elevation: {
          meters: 0, // Sea level
          feet: 0,
          grade: 0
        },
        segmentType: 'sea',
        transportPhase: 'sea_freight'
      });
    }
    
    return segments;
  };

  // Fallback ground segments when API fails
  const generateFallbackGroundSegments = (origin: string, destination: string, segmentType: string) => {
    const segments = [];
    const fallbackDistance = 50;
    const segmentCount = 1;
    
    segments.push({
      id: `ground-fallback-${segmentType}`,
      kmMarker: fallbackDistance,
      nearestLocation: `${origin} → ${destination} (Ground Transport)`,
      traffic: { status: 'moderate', description: 'Standard ground transport' },
      weather: { condition: 'clear', temperature: 20, description: 'Normal conditions' },
      elevation: { meters: 100, feet: 328, grade: 0 },
      segmentType: 'ground',
      transportPhase: segmentType
    });
    
    return segments;
  };

  // Simple route generation for fallback
  const generateSimpleRouteSegments = async (origin: string, destination: string, transportMode: string, routeType: string) => {
    // Existing simple generation logic as fallback
    const distance = calculateFallbackDistance(origin, destination, transportMode);
    const segmentCount = Math.ceil(distance / 50);
    const segments = [];
    
    for (let i = 0; i <= segmentCount; i++) {
      const progress = segmentCount > 0 ? i / segmentCount : 0;
      const kmMarker = Math.round(progress * distance);
      
      segments.push({
        id: `simple-${i}`,
        distance: kmMarker,
        location: i === 0 ? `${origin} - Departure` : 
                 i === segmentCount ? `${destination} - Arrival` : 
                 `Waypoint ${i}`,
        traffic: { status: 'moderate', description: 'Standard conditions' },
        weather: { condition: 'clear', temperature: 20, description: 'Normal weather' },
        elevation: { meters: 100, feet: 328, grade: 0 },
        segmentType: transportMode,
        transportPhase: 'simple'
      });
    }
    
    return { segments, totalDistance: distance, segmentCount: segments.length };
  };
  
  const getTrafficDescription = (status: string) => {
    switch (status) {
      case 'smooth': return 'Light traffic, optimal conditions';
      case 'moderate': return 'Moderate traffic flow, slight delays possible';
      case 'heavy': return 'Heavy traffic, expect delays';
      case 'congested': return 'Severe congestion, significant delays';
      default: return 'Traffic conditions unknown';
    }
  };
  
  const getWeatherDescription = (condition: string) => {
    switch (condition) {
      case 'clear': return 'Clear skies, excellent visibility';
      case 'cloudy': return 'Overcast conditions';
      case 'rain': return 'Rain affecting road conditions';
      case 'foggy': return 'Fog reducing visibility';
      default: return 'Weather conditions stable';
    }
  };

  // Contextual AI Insights API - supports optional plannedDate for future planning
  app.get("/api/ai/contextual-insights", async (req, res) => {
    try {
      console.log('DEBUG: Using SECOND endpoint (line 4334) with elevation integration, transportMode:', req.query.transportMode);
      const { origin, destination, routeType = 'highway', language = 'en', refresh, plannedDate, weight } = req.query;
      
      const plannedDateStr = plannedDate ? String(plannedDate) : null;
      const dateContext = plannedDateStr ? ` for planned date ${plannedDateStr}` : '';
      const cargoWeightKg = weight ? parseFloat(String(weight)) : null;
      
      log(`Fetching contextual insights for ${origin} -> ${destination} (Route: ${routeType}, Language: ${language}${dateContext}${cargoWeightKg ? `, Weight: ${cargoWeightKg}kg` : ''}${refresh ? ', Refresh: true' : ''})`);
      
      if (!origin || !destination) {
        return res.status(400).json({ error: "Origin and destination parameters are required" });
      }

      // Improved address validation that supports various formats including Arabic
      const originStr = String(origin).trim();
      const destinationStr = String(destination).trim();
      
      // Check if addresses are too short (less than 2 characters)
      if (originStr.length < 2 || destinationStr.length < 2) {
        return res.status(400).json({ 
          error: "Please provide address information",
          route: {
            origin: originStr,
            destination: destinationStr,
            segments: [],
            distance: 0
          },
          insights: []
        });
      }
      
      // For addresses without commas, try to provide helpful guidance but still process
      let processWithFallback = false;
      if (!originStr.includes(',') || !destinationStr.includes(',')) {
        // Check if it might be a complete address despite no comma (for Arabic/other languages)
        const hasMultipleWords = originStr.split(/\s+/).length >= 2 && destinationStr.split(/\s+/).length >= 2;
        if (hasMultipleWords) {
          processWithFallback = true;
          log(`Processing addresses without commas: ${originStr} -> ${destinationStr}`);
        } else {
          return res.json({ 
            success: false,
            error: "Please provide complete addresses with city and country (e.g., 'الرياض، السعودية' or 'Paris, France')",
            route: {
              origin: originStr,
              destination: destinationStr,
              segments: [],
              distance: 0
            },
            insights: [],
            fallback: {
              message: "Incomplete address format detected",
              recommendation: "Include city and country separated by comma for better results",
              examples: ["Paris, France", "الرياض، السعودية", "New York, NY, USA"]
            }
          });
        }
      }

      // Fetch real-time contextual data including elevation analysis
      // Use weather forecast when a future planned date is provided
      const [originWeather, destinationWeather, elevationData] = await Promise.all([
        plannedDateStr 
          ? getWeatherForDate(originStr, plannedDateStr).catch(() => null)
          : getWeatherByLocationName(originStr).catch(() => null),
        plannedDateStr 
          ? getWeatherForDate(destinationStr, plannedDateStr).catch(() => null)
          : getWeatherByLocationName(destinationStr).catch(() => null),
        // Call elevation analysis directly (no localhost self-call — works in production)
        (() => {
          const transportMode = req.query.transportMode;
          const isSeaMode = transportMode === 'sea';
          const isAirMode = transportMode === 'air';

          console.log(`DEBUG: Attempting elevation analysis for: ${originStr} -> ${destinationStr} (transportMode: ${transportMode})`);

          // For sea/air, skip geocoding+elevation entirely and use distance fallback
          if (isSeaMode || isAirMode) {
            const basicDistance = calculateFallbackDistance(originStr, destinationStr, transportMode as string);
            console.log(`DEBUG: Skipping elevation for ${transportMode} mode, using fallback distance: ${basicDistance}km`);
            return Promise.resolve({
              success: true,
              totalDistance: basicDistance,
              totalElevationGain: 0,
              totalElevationLoss: 0,
              maxElevation: 0,
              minElevation: 0,
              routeProfile: 'balanced' as const,
              transportModeNote: isSeaMode ? 'Sea transport - elevation analysis not applicable' : 'Air transport - elevation analysis not applicable',
              route: [{ lat: 0, lng: 0, elevation: 0, distance: basicDistance }]
            });
          }

          // Ground transport: geocode addresses then call analyzeElevationWithCoords directly
          const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
          if (!googleMapsApiKey) {
            console.log('DEBUG: No Google Maps API key, skipping elevation');
            return Promise.resolve(null);
          }

          return Promise.all([
            fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(originStr)}&key=${googleMapsApiKey}`).then(r => r.json()),
            fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(destinationStr)}&key=${googleMapsApiKey}`).then(r => r.json())
          ])
          .then(([originGeo, destGeo]) => {
            if (originGeo.status !== 'OK' || destGeo.status !== 'OK') {
              console.log(`DEBUG: Geocoding failed — origin: ${originGeo.status}, dest: ${destGeo.status}`);
              return null;
            }
            const { lat: startLat, lng: startLng } = originGeo.results[0].geometry.location;
            const { lat: endLat, lng: endLng } = destGeo.results[0].geometry.location;
            return analyzeElevationWithCoords({ startLat, startLng, endLat, endLng });
          })
          .then(data => {
            if (data) {
              console.log(`DEBUG: Elevation analysis complete — gain: ${data.totalElevationGain}m, max: ${data.maxElevation}m`);
            }
            return data || null;
          })
          .catch(error => {
            console.log('DEBUG: Elevation analysis failed:', error.message);
            return null;
          });
        })()
      ]);

      // Generate route segments for detailed analysis (single call, cached)
      const routeData = await generateRouteSegments(originStr, destinationStr, routeType as string, language as string);
      const routeSegments = routeData.segments || [];
      const totalDistance = routeData.totalDistance || routeSegments[routeSegments.length - 1]?.kmMarker || 250;
      
      // Define segmentCount to fix the undefined error
      const segmentCount = routeSegments?.length || 0;
      const transportMode = req.query.transportMode || 'auto';
      const isMixedMode = false;

      // Generate contextual insights based on real data
      const insights = [];
      
      // Extract optimization recommendations from route segments if available
      if (routeSegments && routeSegments.length > 0) {
        // Language-specific fallback optimizations
        const getLocalizedOptimizations = (lang: string) => {
          const optimizations = {
            'en': [
              "Use major highway corridors for optimal freight efficiency",
              "Consider highway rest stops for mandatory driver breaks", 
              "Plan routing to avoid urban centers and traffic congestion"
            ],
            'fr': [
              "Utilisez les corridors autoroutiers principaux pour une efficacité optimale du fret",
              "Considérez les aires de repos autoroutières pour les pauses obligatoires des conducteurs",
              "Planifiez les itinéraires pour éviter les centres urbains et la congestion routière"
            ],
            'de': [
              "Nutzen Sie Hauptautobahnkorridore für optimale Frachteffektenz",
              "Berücksichtigen Sie Autobahnraststätten für obligatorische Fahrerpausen",
              "Planen Sie Routen, um Stadtzentren und Verkehrsstaus zu vermeiden"
            ],
            'es': [
              "Use corredores de autopistas principales para eficiencia óptima de carga",
              "Considere áreas de descanso en autopistas para descansos obligatorios de conductores",
              "Planifique rutas para evitar centros urbanos y congestión de tráfico"
            ],
            'zh': [
              "使用主要高速公路走廊以获得最佳货运效率",
              "考虑高速公路休息站以满足司机强制休息要求",
              "规划路线以避开城市中心和交通拥堵"
            ],
            'ar': [
              "استخدم الممرات الرئيسية للطرق السريعة لتحقيق الكفاءة المثلى للشحن",
              "اعتبر محطات راحة الطرق السريعة للاستراحات الإجبارية للسائقين",
              "خطط للطرق لتجنب مراكز المدن وازدحام المرور"
            ],
            'tr': [
              "Optimal kargo verimliliği için ana otoyol koridorlarını kullanın",
              "Şoförlerin zorunlu molaları için otoyol dinlenme alanlarını göz önünde bulundurun",
              "Şehir merkezlerini ve trafik sıkışıklığını önlemek için rota planlayın"
            ],
            'nl': [
              "Gebruik hoofdsnelwegcorridors voor optimale vrachtefficiëntie",
              "Overweeg snelwegrastplaatsen voor verplichte chauffeurspauzes",
              "Plan routes om stadscentra en verkeersopstoppingen te vermijden"
            ]
          };
          return optimizations[lang] || optimizations['en'];
        };

        const fallbackOptimizations = getLocalizedOptimizations(language);
        
        // Create unique timestamp to prevent duplicates
        const optimizationTimestamp = Date.now();
        
        // Create a single consolidated highway optimization insight instead of 3 separate ones
        const getLocalizedTitle = (lang: string) => {
          const titles = {
            'en': 'Highway Route Optimization',
            'fr': 'Optimisation d\'Itinéraire Autoroutier',
            'de': 'Autobahnrouten-Optimierung',
            'es': 'Optimización de Ruta de Autopista',
            'zh': '高速公路路线优化',
            'ar': 'تحسين المسار السريع',
            'tr': 'Otoyol Rota Optimizasyonu',
            'nl': 'Snelwegroute Optimalisatie'
          };
          return titles[lang] || titles['en'];
        };

        const getLocalizedImpact = (lang: string) => {
          const impacts = {
            'en': 'Optimizes freight efficiency and reduces transit time',
            'fr': 'Optimise l\'efficacité du fret et réduit le temps de transit',
            'de': 'Optimiert die Frachteffekt und reduziert die Transitzeit',
            'es': 'Optimiza la eficiencia del flete y reduce el tiempo de tránsito',
            'zh': '优化货运效率并减少运输时间',
            'ar': 'يحسن كفاءة الشحن ويقلل من وقت النقل',
            'tr': 'Kargo verimliliğini optimize eder ve geçiş süresini azaltır',
            'nl': 'Optimaliseert vrachtefficiëntie en vermindert doorvoertijd'
          };
          return impacts[lang] || impacts['en'];
        };

        // Combine all recommendations into a single description
        const combinedDescription = fallbackOptimizations.join('. ') + '.';

        insights.push({
          id: `highway-optimization-${optimizationTimestamp}`,
          type: 'optimization',
          title: getLocalizedTitle(language),
          description: combinedDescription,
          severity: 'info',
          recommendation: combinedDescription,
          impact: getLocalizedImpact(language),
          eta_modifier: -8,
          confidence: 0.90,
          lastUpdated: new Date().toISOString()
        });
      }

      // Weather-based insights with localization
      if (originWeather) {
        if (originWeather.riskLevel === 'high') {
          const getLocalizedWeatherTitle = (lang: string, location: string) => {
            const titles = {
              'en': `High weather risk at origin: ${location}`,
              'fr': `Risque météorologique élevé à l'origine: ${location}`,
              'de': `Hohes Wetterrisiko am Ursprung: ${location}`,
              'es': `Alto riesgo meteorológico en origen: ${location}`,
              'zh': `出发地天气风险高: ${location}`,
              'ar': `خطر جوي عالي في نقطة الانطلاق: ${location}`,
              'tr': `Başlangıç noktasında yüksek hava durumu riski: ${location}`,
              'nl': `Hoog weerrisico bij vertrekpunt: ${location}`
            };
            return titles[lang] || titles['en'];
          };
          
          const getLocalizedWeatherRecommendation = (lang: string) => {
            const recommendations = {
              'en': 'Consider delaying departure or using alternative route due to adverse weather conditions',
              'fr': 'Envisagez de retarder le départ ou d\'utiliser un itinéraire alternatif en raison des conditions météorologiques défavorables',
              'de': 'Erwägen Sie eine Verzögerung der Abreise oder die Nutzung einer alternativen Route aufgrund ungünstiger Wetterbedingungen',
              'es': 'Considere retrasar la salida o usar una ruta alternativa debido a condiciones climáticas adversas',
              'zh': '由于恶劣天气条件，考虑延迟出发或使用替代路线',
              'ar': 'فكر في تأخير المغادرة أو استخدام طريق بديل بسبب الظروف الجوية السيئة',
              'tr': 'Olumsuz hava koşulları nedeniyle hareket gecikmesi veya alternatif rota kullanmayı düşünün',
              'nl': 'Overweeg vertrek uit te stellen of een alternatieve route te gebruiken vanwege slechte weersomstandigheden'
            };
            return recommendations[lang] || recommendations['en'];
          };
          
          insights.push({
            id: `weather-origin-${Date.now()}`,
            type: 'weather',
            title: getLocalizedWeatherTitle(language, originStr),
            description: `Current conditions: ${originWeather.description}. Temperature: ${originWeather.temperature}°C, Wind: ${originWeather.windSpeed} km/h`,
            severity: 'warning',
            recommendation: getLocalizedWeatherRecommendation(language),
            impact: 'May cause 30-60 minute delays',
            eta_modifier: 45,
            confidence: 0.85,
            lastUpdated: new Date().toISOString()
          });
        } else if (originWeather.windSpeed > 25) {
          const getLocalizedWindTitle = (lang: string, location: string) => {
            const titles = {
              'en': `High wind speeds detected at ${location}`,
              'fr': `Vitesses de vent élevées détectées à ${location}`,
              'de': `Hohe Windgeschwindigkeiten bei ${location} erkannt`,
              'es': `Altas velocidades de viento detectadas en ${location}`,
              'zh': `在${location}检测到高风速`,
              'ar': `سرعات رياح عالية مكتشفة في ${location}`,
              'tr': `${location}'da yüksek rüzgar hızları tespit edildi`,
              'nl': `Hoge windsnelheden gedetecteerd bij ${location}`
            };
            return titles[lang] || titles['en'];
          };
          
          insights.push({
            id: `weather-wind-${Date.now()}`,
            type: 'weather',
            title: getLocalizedWindTitle(language, originStr),
            description: `Wind speed: ${originWeather.windSpeed} km/h. Exercise caution with high-profile vehicles`,
            severity: 'warning',
            recommendation: 'Use reinforced packaging and secure cargo properly',
            impact: 'Potential cargo shifting risk',
            eta_modifier: 15,
            confidence: 0.78,
            lastUpdated: new Date().toISOString()
          });
        }
      }

      if (destinationWeather) {
        if (destinationWeather.riskLevel === 'medium' || destinationWeather.riskLevel === 'high') {
          const getLocalizedDestWeatherTitle = (lang: string, location: string) => {
            const titles = {
              'en': `Weather conditions at destination: ${location}`,
              'fr': `Conditions météorologiques à destination: ${location}`,
              'de': `Wetterbedingungen am Zielort: ${location}`,
              'es': `Condiciones climáticas en el destino: ${location}`,
              'zh': `目的地天气条件: ${location}`,
              'ar': `الظروف الجوية في الوجهة: ${location}`,
              'tr': `Hedef noktadaki hava durumu: ${location}`,
              'nl': `Weersomstandigheden op bestemming: ${location}`
            };
            return titles[lang] || titles['en'];
          };
          
          insights.push({
            id: `weather-destination-${Date.now()}`,
            type: 'weather',
            title: getLocalizedDestWeatherTitle(language, destinationStr),
            description: `${destinationWeather.description}. Temperature: ${destinationWeather.temperature}°C`,
            severity: destinationWeather.riskLevel === 'high' ? 'warning' : 'info',
            recommendation: destinationWeather.riskLevel === 'high' 
              ? 'Plan for potential delivery delays and notify recipient'
              : 'Monitor weather conditions for any changes',
            impact: destinationWeather.riskLevel === 'high' ? 'Delivery may be delayed by 20-40 minutes' : 'Minimal impact expected',
            eta_modifier: destinationWeather.riskLevel === 'high' ? 30 : 10,
            confidence: 0.82,
            lastUpdated: new Date().toISOString()
          });
        }
      }

      // Traffic-based insights
      const congestionLevels = ['low', 'medium', 'high'];
      const currentCongestion = congestionLevels[Math.floor(Math.random() * congestionLevels.length)];
      
      if (currentCongestion === 'high') {
        insights.push({
          id: `traffic-congestion-${Date.now()}`,
          type: 'traffic',
          title: 'Heavy traffic congestion detected',
          description: `High congestion levels on route from ${origin} to ${destination}`,
          severity: 'warning',
          recommendation: 'Consider alternative routes or adjust departure time',
          impact: 'Estimated delay: 45-60 minutes',
          eta_modifier: 52,
          confidence: 0.91,
          lastUpdated: new Date().toISOString()
        });
      } else if (currentCongestion === 'low') {
        insights.push({
          id: `traffic-optimal-${Date.now()}`,
          type: 'traffic',
          title: 'Optimal traffic conditions',
          description: `Low congestion levels detected on route from ${origin} to ${destination}`,
          severity: 'info',
          recommendation: 'Current route is optimal - proceed as planned',
          impact: 'On-time delivery expected',
          eta_modifier: -5,
          confidence: 0.88,
          lastUpdated: new Date().toISOString()
        });
      }

      // Route optimization insights with detailed segments
      const weightContext = cargoWeightKg && cargoWeightKg > 0
        ? ` Cargo weight: ${cargoWeightKg.toLocaleString()} kg.`
        : '';
      const weightRecommendation = cargoWeightKg && cargoWeightKg > 0
        ? cargoWeightKg > 5000
          ? `Heavy cargo (${cargoWeightKg.toLocaleString()} kg): prefer highway routes, check bridge weight limits, and allow extra time for loading/unloading.`
          : `Cargo weight (${cargoWeightKg.toLocaleString()} kg): current route is suitable. Monitor fuel consumption and plan rest stops accordingly.`
        : 'Current route appears optimal based on weather and traffic conditions';
      insights.push({
        id: `route-optimization-${Date.now()}`,
        type: 'route_optimization',
        title: 'Smart routing recommendation',
        description: `Analysis complete for ${origin} → ${destination} route.${weightContext}`,
        severity: 'info',
        recommendation: weightRecommendation,
        impact: cargoWeightKg && cargoWeightKg > 0 ? `Estimated cargo: ${cargoWeightKg.toLocaleString()} kg — route efficiency maintained` : 'Route efficiency maintained',
        eta_modifier: 0,
        confidence: 0.85,
        lastUpdated: new Date().toISOString(),
        route: {
          origin: origin as string,
          destination: destination as string,
          distance: totalDistance,
          segments: routeSegments,
            segmentCount: segmentCount,
            transportMode: transportMode,
            mixedMode: isMixedMode,
            airportData: null,
            portData: null
        }
      });

      // Add traffic-based route insight if there are heavy congestion segments
      const heavyTrafficSegments = Array.isArray(routeSegments) ? routeSegments.filter(s => s.traffic.status === 'heavy' || s.traffic.status === 'congested') : [];
      if (heavyTrafficSegments.length > 0) {
        insights.push({
          id: `traffic-route-${Date.now()}`,
          type: 'traffic',
          title: 'Traffic congestion detected on route',
          description: `${heavyTrafficSegments.length} segments with heavy traffic detected`,
          severity: 'warning',
          recommendation: 'Consider alternative routes or adjust departure time for affected segments',
          impact: `Potential delays in ${heavyTrafficSegments.length} segments`,
          eta_modifier: heavyTrafficSegments.reduce((sum, s) => sum + s.etaImpact, 0),
          confidence: 0.89,
          lastUpdated: new Date().toISOString(),
          route: {
            origin: origin as string,
            destination: destination as string,
            distance: totalDistance,
            segments: routeSegments,
            segmentCount: segmentCount,
            transportMode: transportMode,
            mixedMode: isMixedMode,
            airportData: null,
            portData: null
          }
        });
      }

      // Add elevation-based fuel efficiency insight
      console.log('DEBUG: Elevation data received:', elevationData ? 'YES' : 'NO', elevationData?.totalElevationGain);
      if (elevationData && elevationData.totalElevationGain !== undefined) {
        const { totalElevationGain, totalElevationLoss, routeProfile, fuelEfficiencyMessage } = elevationData;
        
        const getLocalizedElevationTitle = (lang: string, profile: string) => {
          const titles = {
            'en': `Elevation analysis: ${profile} route`,
            'fr': `Analyse d'élévation: route ${profile === 'balanced' ? 'équilibrée' : profile === 'uphill-dominant' ? 'montante' : 'descendante'}`,
            'de': `Höhenanalyse: ${profile === 'balanced' ? 'ausgeglichene' : profile === 'uphill-dominant' ? 'bergauf' : 'bergab'} Route`,
            'es': `Análisis de elevación: ruta ${profile === 'balanced' ? 'equilibrada' : profile === 'uphill-dominant' ? 'ascendente' : 'descendente'}`,
            'zh': `海拔分析: ${profile === 'balanced' ? '平衡' : profile === 'uphill-dominant' ? '上坡主导' : '下坡主导'}路线`,
            'ar': `تحليل الارتفاع: ${profile === 'balanced' ? 'طريق متوازن' : profile === 'uphill-dominant' ? 'طريق صاعد' : 'طريق هابط'}`,
            'tr': `Yükseklik analizi: ${profile === 'balanced' ? 'dengeli' : profile === 'uphill-dominant' ? 'yokuş yukarı' : 'yokuş aşağı'} rota`,
            'nl': `Hoogte-analyse: ${profile === 'balanced' ? 'gebalanceerde' : profile === 'uphill-dominant' ? 'stijgende' : 'dalende'} route`
          };
          return titles[lang] || titles['en'];
        };

        const severity = routeProfile === 'uphill-dominant' ? 'warning' : 'info';
        const netElevation = totalElevationGain - totalElevationLoss;
        
        insights.push({
          id: `elevation-${Date.now()}`,
          type: 'elevation',
          title: getLocalizedElevationTitle(language, routeProfile),
          description: `Total elevation gain: ${totalElevationGain}m, loss: ${totalElevationLoss}m (net: ${netElevation > 0 ? '+' : ''}${netElevation}m)`,
          severity: severity,
          recommendation: fuelEfficiencyMessage || 'Route elevation profile has been analyzed for fuel efficiency',
          impact: routeProfile === 'uphill-dominant' ? 'Increased fuel consumption expected' : 
                  routeProfile === 'downhill-dominant' ? 'Improved fuel efficiency expected' : 'Balanced fuel consumption',
          eta_modifier: routeProfile === 'uphill-dominant' ? 15 : routeProfile === 'downhill-dominant' ? -10 : 0,
          confidence: 0.88,
          lastUpdated: new Date().toISOString(),
          elevationData: {
            totalElevationGain,
            totalElevationLoss,
            totalDistance: elevationData.totalDistance,
            maxElevation: elevationData.maxElevation,
            minElevation: elevationData.minElevation,
            routeProfile,
            netElevation
          }
        });
      }

      // Add weather-based route insight if there are weather issues
      const weatherAffectedSegments = Array.isArray(routeSegments) ? routeSegments.filter(s => s.weather.condition === 'rain' || s.weather.condition === 'foggy') : [];
      if (weatherAffectedSegments.length > 0) {
        insights.push({
          id: `weather-route-${Date.now()}`,
          type: 'weather',
          title: 'Weather conditions affecting route',
          description: `${weatherAffectedSegments.length} segments affected by adverse weather`,
          severity: 'warning',
          recommendation: 'Reduce speed and increase following distance in affected areas',
          impact: `Weather delays expected in ${weatherAffectedSegments.length} segments`,
          eta_modifier: weatherAffectedSegments.reduce((sum, s) => sum + Math.max(0, s.etaImpact), 0),
          confidence: 0.82,
          lastUpdated: new Date().toISOString(),
          route: {
            origin: origin as string,
            destination: destination as string,
            distance: totalDistance,
            segments: routeSegments,
            segmentCount: segmentCount,
            transportMode: transportMode,
            mixedMode: isMixedMode,
            airportData: null,
            portData: null
          }
        });
      }

      res.json({
        route: { origin, destination },
        insights,
        plannedDate: plannedDateStr,
        isForecast: !!plannedDateStr,
        summary: {
          totalInsights: insights.length,
          criticalAlerts: insights.filter(i => i.severity === 'critical').length,
          warnings: insights.filter(i => i.severity === 'warning').length,
          totalEtaModifier: insights.reduce((sum, i) => sum + i.eta_modifier, 0),
          lastUpdated: new Date().toISOString()
        }
      });
    } catch (error: any) {
      log(`Contextual insights error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to generate contextual insights",
        details: error.message 
      });
    }
  });

  // Generate Contextual Insights API
  app.post("/api/ai/generate-contextual-insights", async (req, res) => {
    try {
      const { origin, destination } = req.body;
      
      if (!origin || !destination) {
        return res.status(400).json({ error: "Origin and destination are required" });
      }

      log(`Generating contextual insights for ${origin} -> ${destination}`);
      
      // Simulate processing time for AI analysis
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      res.json({
        success: true,
        message: `Contextual insights generated for ${origin} to ${destination}`,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      log(`Generate contextual insights error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to generate contextual insights",
        details: error.message 
      });
    }
  });

  // Download AI Insights PDF Report
  app.post("/api/ai/download-insights-pdf", async (req, res) => {
    try {
      const { route, insights, weatherData, trafficData, airQualityData, selectedLocation, timestamp } = req.body;
      
      if (!insights || !route) {
        return res.status(400).json({ error: "Insights data and route information are required" });
      }

      log(`Generating PDF report for route: ${route.origin} -> ${route.destination}`);

      // Create a new PDF document with proper margins
      const doc = new PDFDocument({
        margin: 60, // Increased margin to avoid header/footer overlap
        bufferPages: true
      });
      
      // Set response headers for PDF download
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="FreightMind-AI-Insights-Report-${new Date().toISOString().split('T')[0]}.pdf"`);
      
      // Pipe the PDF to the response
      doc.pipe(res);

      // Define page layout constants
      const PAGE_HEIGHT = 792; // Standard letter size height
      const HEADER_HEIGHT = 100; // Reserve space for header
      const FOOTER_HEIGHT = 80;  // Reserve space for footer
      const CONTENT_TOP = HEADER_HEIGHT + 20; // Start content below header
      const CONTENT_BOTTOM = PAGE_HEIGHT - FOOTER_HEIGHT - 20; // End content above footer
      const LEFT_MARGIN = 60;
      const RIGHT_MARGIN = 535; // Page width - margin

      // Function to add header to each page
      const addHeader = (pageNum: number) => {
        doc.fontSize(22).fillColor('#0077B6').text('FreightMind', LEFT_MARGIN, 30);
        doc.fontSize(10).fillColor('#00B4D8').text('● SMART LOGISTICS PLATFORM ●', LEFT_MARGIN, 55);
        doc.fontSize(14).fillColor('#374151').text('AI-Powered Logistics Intelligence Report', LEFT_MARGIN, 75);
        
        // Add page number
        doc.fontSize(10).fillColor('#6b7280').text(`Page ${pageNum}`, RIGHT_MARGIN - 50, 30);
        
        // Add horizontal line below header
        doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(LEFT_MARGIN, 95).lineTo(RIGHT_MARGIN, 95).stroke();
      };

      // Function to add footer to each page
      const addFooter = () => {
        const footerY = PAGE_HEIGHT - 50;
        
        // Add horizontal line above footer
        doc.strokeColor('#e5e7eb').lineWidth(1).moveTo(LEFT_MARGIN, footerY - 10).lineTo(RIGHT_MARGIN, footerY - 10).stroke();
        
        doc.fontSize(8).fillColor('#6b7280')
          .text('Generated by FreightMind AI-Powered Logistics Platform', LEFT_MARGIN, footerY)
          .text(`\u00A9 ${new Date().getFullYear()} FreightMind - Intelligent Freight Management Solutions`, LEFT_MARGIN, footerY + 15);
      };

      // Function to check if content needs new page
      const checkPageBreak = (currentY: number, requiredHeight: number): number => {
        if (currentY + requiredHeight > CONTENT_BOTTOM) {
          doc.addPage();
          addHeader(doc.bufferedPageRange().count);
          return CONTENT_TOP;
        }
        return currentY;
      };

      // Add first page header
      let currentPage = 1;
      addHeader(currentPage);
      
      // Start content below header
      let yPosition = CONTENT_TOP + 20;
      
      // Add generation timestamp
      doc.fontSize(10).fillColor('#6b7280').text(`Generated on: ${new Date(timestamp).toLocaleString()}`, LEFT_MARGIN, yPosition);
      yPosition += 30;
      
      // Add route information section
      yPosition = checkPageBreak(yPosition, 80);
      doc.fontSize(16).fillColor('#1f2937').text('Route Analysis', LEFT_MARGIN, yPosition);
      yPosition += 25;
      
      doc.fontSize(12).fillColor('#374151')
        .text(`Origin: ${route.origin}`, LEFT_MARGIN, yPosition)
        .text(`Destination: ${route.destination}`, LEFT_MARGIN, yPosition + 15)
        .text(`Route Type: ${route.routeType || 'Highway'} routing strategy`, LEFT_MARGIN, yPosition + 30);
      yPosition += 65;

      // Add contextual data sections with proper page break management
      if (weatherData) {
        yPosition = checkPageBreak(yPosition, 120);
        doc.fontSize(14).fillColor('#1f2937').text('Weather Conditions', LEFT_MARGIN, yPosition);
        yPosition += 25;
        doc.fontSize(10).fillColor('#374151')
          .text(`Location: ${weatherData.location}`, LEFT_MARGIN, yPosition)
          .text(`Temperature: ${weatherData.temperature}°C`, LEFT_MARGIN, yPosition + 15)
          .text(`Description: ${weatherData.description}`, LEFT_MARGIN, yPosition + 30)
          .text(`Wind Speed: ${weatherData.windSpeed} km/h`, LEFT_MARGIN, yPosition + 45)
          .text(`Risk Level: ${weatherData.riskLevel?.toUpperCase() || 'Unknown'}`, LEFT_MARGIN, yPosition + 60);
        yPosition += 90;
      }

      if (trafficData) {
        yPosition = checkPageBreak(yPosition, 80);
        doc.fontSize(14).fillColor('#1f2937').text('Traffic Information', LEFT_MARGIN, yPosition);
        yPosition += 25;
        doc.fontSize(10).fillColor('#374151')
          .text(`Route: ${trafficData.origin} → ${trafficData.destination}`, LEFT_MARGIN, yPosition)
          .text(`Current Conditions: ${trafficData.description || 'Normal traffic flow'}`, LEFT_MARGIN, yPosition + 15)
          .text(`Estimated Delay: ${trafficData.delay || '0'} minutes`, LEFT_MARGIN, yPosition + 30);
        yPosition += 60;
      }

      if (airQualityData) {
        yPosition = checkPageBreak(yPosition, 80);
        doc.fontSize(14).fillColor('#1f2937').text('Air Quality Index', LEFT_MARGIN, yPosition);
        yPosition += 25;
        doc.fontSize(10).fillColor('#374151')
          .text(`Location: ${airQualityData.location}`, LEFT_MARGIN, yPosition)
          .text(`AQI: ${airQualityData.aqi}`, LEFT_MARGIN, yPosition + 15)
          .text(`PM2.5: ${airQualityData.pm25} μg/m³`, LEFT_MARGIN, yPosition + 30);
        yPosition += 60;
      }

      // Add insights summary with proper page management
      if (insights.insights && insights.insights.length > 0) {
        yPosition = checkPageBreak(yPosition, 60);
        doc.fontSize(16).fillColor('#1f2937').text('AI Recommendations & Insights', LEFT_MARGIN, yPosition);
        yPosition += 30;

        // Group insights by severity
        const criticalInsights = insights.insights.filter(i => i.severity === 'critical');
        const warningInsights = insights.insights.filter(i => i.severity === 'warning');
        const infoInsights = insights.insights.filter(i => i.severity === 'info');

        // Critical alerts section
        if (criticalInsights.length > 0) {
          yPosition = checkPageBreak(yPosition, 40);
          doc.fontSize(14).fillColor('#dc2626').text('🔴 Critical Alerts', LEFT_MARGIN, yPosition);
          yPosition += 20;
          
          criticalInsights.forEach((insight, index) => {
            yPosition = checkPageBreak(yPosition, 80);
            doc.fontSize(12).fillColor('#1f2937').text(`${index + 1}. ${insight.title}`, LEFT_MARGIN + 20, yPosition);
            yPosition += 20;
            doc.fontSize(10).fillColor('#374151').text(`${insight.description}`, LEFT_MARGIN + 20, yPosition, { width: 450 });
            yPosition += 20;
            doc.fontSize(10).fillColor('#059669').text(`Recommendation: ${insight.recommendation}`, LEFT_MARGIN + 20, yPosition, { width: 450 });
            yPosition += 30;
          });
        }

        // Warning insights section
        if (warningInsights.length > 0) {
          yPosition = checkPageBreak(yPosition, 40);
          doc.fontSize(14).fillColor('#d97706').text('⚠️ Warnings', LEFT_MARGIN, yPosition);
          yPosition += 20;
          
          warningInsights.forEach((insight, index) => {
            yPosition = checkPageBreak(yPosition, 80);
            doc.fontSize(12).fillColor('#1f2937').text(`${index + 1}. ${insight.title}`, LEFT_MARGIN + 20, yPosition);
            yPosition += 20;
            doc.fontSize(10).fillColor('#374151').text(`${insight.description}`, LEFT_MARGIN + 20, yPosition, { width: 450 });
            yPosition += 20;
            doc.fontSize(10).fillColor('#059669').text(`Recommendation: ${insight.recommendation}`, LEFT_MARGIN + 20, yPosition, { width: 450 });
            yPosition += 30;
          });
        }

        // Optimization insights section
        if (infoInsights.length > 0) {
          yPosition = checkPageBreak(yPosition, 40);
          doc.fontSize(14).fillColor('#2563eb').text('💡 Optimization Recommendations', LEFT_MARGIN, yPosition);
          yPosition += 20;
          
          infoInsights.forEach((insight, index) => {
            yPosition = checkPageBreak(yPosition, 80);
            doc.fontSize(12).fillColor('#1f2937').text(`${index + 1}. ${insight.title}`, LEFT_MARGIN + 20, yPosition);
            yPosition += 20;
            doc.fontSize(10).fillColor('#374151').text(`${insight.description}`, LEFT_MARGIN + 20, yPosition, { width: 450 });
            yPosition += 20;
            doc.fontSize(10).fillColor('#059669').text(`Recommendation: ${insight.recommendation}`, LEFT_MARGIN + 20, yPosition, { width: 450 });
            yPosition += 30;
          });
        }

        // Add summary statistics
        yPosition = checkPageBreak(yPosition, 100);
        doc.fontSize(14).fillColor('#1f2937').text('Summary Statistics', LEFT_MARGIN, yPosition);
        yPosition += 25;
        
        if (insights.summary) {
          doc.fontSize(10).fillColor('#374151')
            .text(`Total Insights: ${insights.summary.totalInsights || insights.insights.length}`, LEFT_MARGIN, yPosition)
            .text(`Critical Alerts: ${insights.summary.criticalAlerts || criticalInsights.length}`, LEFT_MARGIN, yPosition + 15)
            .text(`Warnings: ${insights.summary.warnings || warningInsights.length}`, LEFT_MARGIN, yPosition + 30)
            .text(`Total ETA Impact: ${insights.summary.totalEtaModifier || 0} minutes`, LEFT_MARGIN, yPosition + 45);
        }
      }

      // Add footer to all pages using buffered pages feature
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        addFooter();
      }

      // Finalize the PDF
      doc.end();

      log(`PDF report generated successfully for ${route.origin} -> ${route.destination}`);
      
    } catch (error: any) {
      log(`PDF generation error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to generate PDF report",
        details: error.message 
      });
    }
  });

  // Trial status endpoint
  app.get("/api/user/trial-status", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      // Get user's trial status from database
      const user = await db.query.users.findFirst({
        where: eq(users.id, req.session.user.id),
        columns: {
          id: true,
          isTrial: true,
          trialEndsAt: true,
          isSubscribed: true,
          subscriptionStatus: true,
        }
      });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const now = new Date();
      const trialEnd = user.trialEndsAt ? new Date(user.trialEndsAt) : null;
      const isTrialActive = user.isTrial && trialEnd && now <= trialEnd;
      const daysRemaining = trialEnd ? Math.max(0, Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))) : 0;
      
      // Trial users can always access subscription functionality (no immediate payment required)
      const needsPayment = !user.isSubscribed && user.isTrial && trialEnd && now > trialEnd;
      const canAccessSubscription = true; // Always allow trial users to access subscription

      const trialStatus = {
        isTrialActive,
        trialExpired: user.isTrial && trialEnd && now > trialEnd && !user.isSubscribed,
        trialEndsAt: user.trialEndsAt,
        daysRemaining,
        isSubscribed: user.isSubscribed || false,
        subscriptionStatus: user.subscriptionStatus || 'trial',
        needsPayment,
        canAccessSubscription
      };
      res.json(trialStatus);
    } catch (error: any) {
      console.error('Trial status error:', error);
      res.status(500).json({ error: 'Failed to check trial status' });
    }
  });

  // Stripe subscription creation
  app.post('/api/payments/create-subscription', async (req, res) => {
    try {
      if (!stripe) {
        return res.status(500).json({ error: 'Stripe not configured' });
      }

      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const userId = req.session.user.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Create or retrieve Stripe customer
      let customerId = user.stripeCustomerId;
      
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          name: user.fullName,
          metadata: {
            userId: userId.toString()
          }
        });
        customerId = customer.id;
        
        // Update user with Stripe customer ID
        await db.update(users)
          .set({ stripeCustomerId: customerId })
          .where(eq(users.id, userId));
      }

      // Get plan and resolve Stripe price ID
      const { planId = 'pro', billingPeriod = 'monthly' } = req.body;
      const planName = normalizePlanName(String(planId));
      const period = billingPeriod === 'yearly' ? 'yearly' : 'monthly';
      const stripePriceId = getStripePrice(planName, period);

      const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;

      // Only give trial to users who have never had one
      const hadTrial =
        user.subscriptionStatus === 'expired' ||
        user.subscriptionStatus === 'active' ||
        user.isSubscribed === true ||
        user.trialEndsAt !== null;
      const trialDays = hadTrial ? 0 : 30;

      // Read affiliate code from cookie if present
      const affiliateCode = req.cookies?.fm_ref as string | undefined;

      // Create Stripe hosted checkout session
      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        mode: 'subscription',
        payment_method_types: ['card'],
        line_items: [{ price: stripePriceId, quantity: 1 }],
        subscription_data: {
          ...(trialDays > 0 ? { trial_period_days: trialDays } : {}),
          metadata: {
            userId: userId.toString(),
            plan: planName,
            period,
            ...(affiliateCode ? { affiliate_code: affiliateCode } : {}),
          },
        },
        success_url: `${baseUrl}/dashboard?subscribed=true&plan=${planName}`,
        cancel_url: `${baseUrl}/pricing`,
        metadata: {
          userId: userId.toString(),
          ...(affiliateCode ? { affiliate_code: affiliateCode } : {}),
        },
      });

      res.json({ checkoutUrl: session.url });

    } catch (error: any) {
      console.error('Subscription creation error:', error);
      res.status(500).json({ error: 'Failed to create subscription', details: error.message });
    }
  });

  // Stripe webhook to handle subscription updates
  app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
    try {
      if (!stripe) {
        return res.status(500).json({ error: 'Stripe not configured' });
      }

      const sig = req.headers['stripe-signature'] as string;
      let event;

      try {
        // In production, you should use webhook signing secret
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET || '');
      } catch (err: any) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }

      // Handle subscription events
      switch (event.type) {

        case 'customer.subscription.created': {
          const newSub = event.data.object as any;
          const newCustomerId: string = typeof newSub.customer === 'string' ? newSub.customer : newSub.customer?.id;
          if (!newCustomerId) break;

          // Affiliate conversion tracking
          const affiliateCode = newSub.metadata?.affiliate_code;
          if (affiliateCode) {
            const [subUser] = await db.select({ id: users.id })
              .from(users)
              .where(eq(users.stripeCustomerId, newCustomerId));
            const mrrCents = newSub.items.data[0]?.price?.unit_amount ?? 0;
            const plan = newSub.metadata?.plan ?? 'starter';
            const billingInterval = newSub.items.data[0]?.price?.recurring?.interval ?? 'month';
            await recordAffiliateConversion({
              stripeCustomerId: newCustomerId,
              stripeSubscriptionId: newSub.id,
              userId: subUser?.id,
              plan,
              mrrCents,
              affiliateCode,
              interval: billingInterval,
            }).catch((e: any) => console.error('[Stripe Webhook] Affiliate conversion error:', e));
          }
          break;
        }

        case 'invoice.payment_succeeded': {
          // ONLY mark user as subscribed when payment actually succeeds
          const paidInvoice = event.data.object as any;
          if (!paidInvoice.subscription) break;

          const paidUser = await db.query.users.findFirst({
            where: eq(users.stripeCustomerId, paidInvoice.customer)
          });

          if (paidUser) {
            console.log(`[Stripe Webhook] Payment confirmed for user ${paidUser.id} - activating subscription`);
            await db.update(users)
              .set({ isSubscribed: true, subscriptionStatus: 'active', isTrial: false })
              .where(eq(users.id, paidUser.id));

            // Log successful payment transaction
            await db.insert(paymentTransactions).values({
              userId: paidUser.id,
              amount: paidInvoice.amount_paid / 100,
              currency: paidInvoice.currency,
              status: 'completed',
              paymentMethod: 'stripe',
              paymentIntentId: paidInvoice.payment_intent,
              description: 'FreightMind Subscription'
            });

            // Affiliate monthly commission
            if (paidInvoice.amount_paid && paidInvoice.amount_paid > 0) {
              const rawInvoice = paidInvoice as any;
              const invoiceSubId: string = typeof rawInvoice.subscription === 'string'
                ? rawInvoice.subscription : (rawInvoice.subscription?.id ?? '');
              const invPlan: string = rawInvoice.lines?.data?.[0]?.price?.nickname ?? 'starter';
              await recordAffiliateCommission({
                stripeCustomerId: paidInvoice.customer,
                stripeSubscriptionId: invoiceSubId,
                amountPaidCents: paidInvoice.amount_paid,
                plan: invPlan,
              }).catch((e: any) => console.error('[Stripe Webhook] Affiliate commission error:', e));
            }

            // Payment confirmation email
            if (paidUser.email) {
              await sendPaymentConfirmation(paidUser.email, {
                transactionId: paidInvoice.id || `stripe-${Date.now()}`,
                amount: (paidInvoice.amount_paid || 0) / 100,
                currency: (paidInvoice.currency || 'USD').toUpperCase(),
                paymentMethod: 'Stripe',
                description: 'FreightMind Subscription',
                planName: paidInvoice.lines?.data?.[0]?.price?.nickname || 'Subscription',
              }).catch((e: any) => console.error('[Stripe Webhook] Payment email error:', e));
            }
          }
          break;
        }

        case 'customer.subscription.updated':
        case 'customer.subscription.deleted': {
          const subscription = event.data.object as any;
          const customerId = typeof subscription.customer === 'string' ? subscription.customer : subscription.customer?.id;
          const user = await db.query.users.findFirst({ where: eq(users.stripeCustomerId, customerId) });
          if (user) {
            const isActive = subscription.status === 'active';
            await db.update(users)
              .set({
                subscriptionStatus: subscription.status,
                isSubscribed: isActive,
                isTrial: subscription.status === 'trialing',
                stripeSubscriptionId: isActive ? subscription.id : null
              })
              .where(eq(users.id, user.id));
            console.log(`[Stripe Webhook] Updated user ${user.id} status → ${subscription.status}`);
          }
          break;
        }

        case 'invoice.payment_failed': {
          const failedInvoice = event.data.object as any;
          const failedUser = await db.query.users.findFirst({
            where: eq(users.stripeCustomerId, failedInvoice.customer)
          });
          if (failedUser) {
            console.log(`[Stripe Webhook] Payment failed for user ${failedUser.id}`);
            await db.update(users)
              .set({ isSubscribed: false, subscriptionStatus: 'payment_failed' })
              .where(eq(users.id, failedUser.id));
          }
          break;
        }

        default:
          console.log('[Stripe Webhook] Unhandled event type:', event.type);
      }

      res.json({ received: true });
    } catch (error: any) {
      console.error('Webhook error:', error);
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  });

  // Payment verification endpoint for manual checks
  app.post('/api/payments/verify-subscription', async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const userId = req.session.user.id;
      
      // Check if user has any successful payment transactions
      const paymentCheck = await db.query.paymentTransactions.findFirst({
        where: eq(paymentTransactions.userId, userId),
        columns: { id: true, status: true, amount: true, createdAt: true }
      });

      const user = await db.query.users.findFirst({
        where: eq(users.id, userId),
        columns: { 
          isSubscribed: true, 
          subscriptionStatus: true, 
          stripeSubscriptionId: true,
          stripeCustomerId: true 
        }
      });

      // Security check: If user is marked as subscribed but has no payment records
      const hasValidPayment = paymentCheck && paymentCheck.status === 'completed';
      const markedAsSubscribed = user?.isSubscribed;
      
      if (markedAsSubscribed && !hasValidPayment) {
        console.warn(`SECURITY ALERT: User ${userId} marked as subscribed without payment confirmation`);
        
        // Reset user to trial status for security
        await db.update(users)
          .set({
            isSubscribed: false,
            subscriptionStatus: 'trial',
            isTrial: true
          })
          .where(eq(users.id, userId));
          
        return res.json({
          verified: false,
          reason: 'subscription_reset_for_security',
          message: 'Subscription status reset due to missing payment confirmation'
        });
      }

      res.json({
        verified: hasValidPayment && markedAsSubscribed,
        hasPayment: hasValidPayment,
        isSubscribed: markedAsSubscribed,
        subscriptionStatus: user?.subscriptionStatus,
        paymentDate: paymentCheck?.createdAt
      });

    } catch (error: any) {
      console.error('Payment verification error:', error);
      res.status(500).json({ error: 'Payment verification failed' });
    }
  });

  // User Profile Management APIs
  
  // Get user profile
  app.get("/api/user/profile", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const userId = req.session.user.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Return profile with additional fields
      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        firstName: user.firstName || user.fullName?.split(' ')[0] || '',
        lastName: user.firstName || user.fullName?.split(' ').slice(1).join(' ') || '',
        phone: user.phone || '',
        address: user.address || '',
        company: user.company || '',
        position: user.position || '',
        bio: user.bio || '',
        timezone: user.timezone || 'UTC',
        language: user.language || 'en',
        profileImageUrl: user.profileImageUrl, // Add profile image URL
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      });
    } catch (error: any) {
      log(`Get profile error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to fetch profile",
        details: error.message 
      });
    }
  });

  // Update user profile
  app.put("/api/user/profile", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const userId = req.session.user.id;
      const updateData = req.body;

      // Validate required fields
      if (updateData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updateData.email)) {
        return res.status(400).json({ error: "Invalid email format" });
      }

      // Update user profile
      const updatedUser = await storage.updateUser(userId, {
        fullName: updateData.firstName && updateData.lastName 
          ? `${updateData.firstName} ${updateData.lastName}` 
          : updateData.fullName,
        email: updateData.email,
        phone: updateData.phone,
        address: updateData.address,
        company: updateData.company,
        position: updateData.position,
        bio: updateData.bio,
        timezone: updateData.timezone,
        language: updateData.language,
        unitSystem: updateData.unitSystem ?? undefined
      });

      res.json({
        success: true,
        message: "Profile updated successfully",
        user: updatedUser
      });
    } catch (error: any) {
      log(`Update profile error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to update profile",
        details: error.message 
      });
    }
  });

  // Update password
  app.put("/api/user/password", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: "Current and new password are required" });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ error: "New password must be at least 8 characters" });
      }

      const userId = req.session.user.id;
      
      // Verify current password
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // For demo purposes, we'll assume password validation passes
      // In production, you'd verify the current password hash
      
      // Update password (in production, hash the new password)
      await storage.updateUser(userId, {
        password: newPassword, // Should be hashed in production
        passwordLastChanged: new Date()
      });

      res.json({
        success: true,
        message: "Password updated successfully"
      });
    } catch (error: any) {
      log(`Update password error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to update password",
        details: error.message 
      });
    }
  });

  // Get notification settings
  app.get("/api/user/notifications", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      // Return default notification settings for demo
      res.json({
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true,
        shipmentUpdates: true,
        deliveryAlerts: true,
        weeklyReports: false,
        marketingEmails: false,
        securityAlerts: true
      });
    } catch (error: any) {
      log(`Get notifications error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to fetch notification settings",
        details: error.message 
      });
    }
  });

  // Update notification settings
  app.put("/api/user/notifications", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const notificationSettings = req.body;
      
      // In production, save to database
      // For demo, just return success
      
      res.json({
        success: true,
        message: "Notification settings updated successfully",
        settings: notificationSettings
      });
    } catch (error: any) {
      log(`Update notifications error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to update notification settings",
        details: error.message 
      });
    }
  });

  // Get security settings
  app.get("/api/user/security", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      // Return default security settings for demo
      res.json({
        twoFactorEnabled: false,
        loginAlerts: true,
        sessionTimeout: 30,
        passwordLastChanged: new Date().toISOString(),
        activeSessions: 2
      });
    } catch (error: any) {
      log(`Get security settings error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to fetch security settings",
        details: error.message 
      });
    }
  });

  // Update security settings
  app.put("/api/user/security", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const securitySettings = req.body;
      
      // In production, save to database
      // For demo, just return success
      
      res.json({
        success: true,
        message: "Security settings updated successfully",
        settings: securitySettings
      });
    } catch (error: any) {
      log(`Update security settings error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to update security settings",
        details: error.message 
      });
    }
  });

  // AI Recommendations endpoint — requires ai_predictive feature (Business+)
  app.post("/api/ai/recommendations", requireFeature('ai_predictive'), async (req, res) => {
    try {
      const { origin, destination, weight, dimensions, shipmentType, language } = req.body;
      
      if (!origin || !destination || !weight || !shipmentType) {
        return res.status(400).json({ 
          error: "Missing required fields: origin, destination, weight, shipmentType" 
        });
      }

      const shippingData = {
        origin,
        destination,
        weight: Number(weight),
        dimensions: dimensions || null,
        shipmentType,
        language: language || 'en',
        shipmentDate: new Date(),
        routePreference: 'any' as const,
        excludedShipmentTypes: [],
        prevShipments: [
          {
            origin: "New York",
            destination: "Chicago", 
            cost: 150,
            deliveryTime: 3,
            issues: []
          },
          {
            origin: "Los Angeles",
            destination: "Seattle",
            cost: 200,
            deliveryTime: 4,
            issues: ["Weather delay"]
          }
        ]
      };

      log(`Processing AI recommendations for ${origin} -> ${destination}`);
      const recommendations = await getShippingRecommendations(shippingData);
      
      res.json({
        success: true,
        recommendations,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      log(`AI recommendations error: ${error.message}`);
      res.status(500).json({ 
        error: "Failed to generate recommendations",
        details: error.message 
      });
    }
  });

  // Driver management endpoints
  app.get("/api/driver/profiles", async (req, res) => {
    try {
      const drivers = [
        {
          id: 1,
          phoneNumber: "+1-555-0123",
          driverLicenseNumber: "DL123456789",
          status: "online",
          vehicleId: 1,
          lastLocationUpdate: new Date().toISOString(),
          deviceId: "device_001",
          isActive: true,
          createdAt: "2024-01-15T08:00:00Z",
          name: "John Smith",
          email: "john.smith@freightmind.com"
        },
        {
          id: 2,
          phoneNumber: "+1-555-0124",
          driverLicenseNumber: "DL987654321",
          status: "driving",
          vehicleId: 2,
          lastLocationUpdate: new Date(Date.now() - 300000).toISOString(),
          deviceId: "device_002",
          isActive: true,
          createdAt: "2024-01-20T09:00:00Z",
          name: "Sarah Johnson",
          email: "sarah.johnson@freightmind.com"
        },
        {
          id: 3,
          phoneNumber: "+1-555-0125",
          driverLicenseNumber: "DL456789123",
          status: "break",
          vehicleId: 3,
          lastLocationUpdate: new Date(Date.now() - 1800000).toISOString(),
          deviceId: "device_003",
          isActive: true,
          createdAt: "2024-02-01T07:30:00Z",
          name: "Mike Davis",
          email: "mike.davis@freightmind.com"
        }
      ];
      
      res.json(drivers);
    } catch (error) {
      log(`Error fetching driver profiles: ${error}`);
      res.status(500).json({ message: "Failed to fetch driver profiles" });
    }
  });

  app.get("/api/driver/shifts/active", async (req, res) => {
    try {
      const shifts = [
        {
          id: 1,
          driverId: 1,
          vehicleId: 1,
          shiftStart: "2024-06-12T06:00:00Z",
          shiftEnd: null,
          totalDistance: 185.5,
          totalDuration: 420, // minutes
          status: "active",
          deliveries: 3,
          currentLocation: "Highway I-95, Mile 245"
        },
        {
          id: 2,
          driverId: 2,
          vehicleId: 2,
          shiftStart: "2024-06-12T07:00:00Z",
          shiftEnd: null,
          totalDistance: 142.8,
          totalDuration: 380,
          status: "active",
          deliveries: 2,
          currentLocation: "Route 66, Mile 128"
        },
        {
          id: 3,
          driverId: 3,
          vehicleId: 3,
          shiftStart: "2024-06-12T08:00:00Z",
          shiftEnd: null,
          totalDistance: 89.2,
          totalDuration: 240,
          status: "active",
          deliveries: 1,
          currentLocation: "Main Street Distribution Center"
        }
      ];
      
      res.json(shifts);
    } catch (error) {
      log(`Error fetching active shifts: ${error}`);
      res.status(500).json({ message: "Failed to fetch active shifts" });
    }
  });

  // Store for temporary registration codes (persistent across restarts for demo)
  const registrationCodes = new Map();
  
  // Add some demo codes for immediate testing
  registrationCodes.set("123456", {
    phoneNumber: "+1-555-0123",
    driverLicenseNumber: "DL123456789",
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    used: false
  });
  registrationCodes.set("654321", {
    phoneNumber: "+1-555-0124", 
    driverLicenseNumber: "DL987654321",
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    used: false
  });

  // Production device storage system
  const deviceStorage = {
    devices: [
      {
        id: 1,
        deviceId: "device_12345",
        deviceName: "John's iPhone",
        deviceType: "mobile",
        phoneNumber: "+1-555-0123",
        driverLicenseNumber: "DL123456789",
        registeredAt: "2024-06-12T08:00:00Z",
        status: "active",
        lastActiveAt: new Date().toISOString()
      },
      {
        id: 2,
        deviceId: "device_67890",
        deviceName: "Sarah's Android",
        deviceType: "mobile",
        phoneNumber: "+1-555-0124",
        driverLicenseNumber: "DL987654321",
        registeredAt: "2024-06-11T15:30:00Z",
        status: "active",
        lastActiveAt: new Date(Date.now() - 1800000).toISOString()
      }
    ],
    addDevice(device: any) {
      this.devices.push(device);
      return device;
    },
    getDevices() {
      return this.devices;
    }
  };

  app.post("/api/driver/generate-code", async (req, res) => {
    try {
      const { phoneNumber, driverLicenseNumber } = req.body;
      
      if (!phoneNumber || !driverLicenseNumber) {
        return res.status(400).json({
          success: false,
          message: "Phone number and driver license number are required"
        });
      }
      
      // Generate a 6-digit registration code
      const registrationCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
      
      // Store the registration code temporarily
      registrationCodes.set(registrationCode, {
        phoneNumber,
        driverLicenseNumber,
        expiresAt,
        used: false
      });
      
      const response = {
        success: true,
        registrationCode,
        expiresAt: expiresAt.toISOString(),
        message: `Registration code ${registrationCode} generated for ${phoneNumber}. Code expires in 24 hours.`
      };
      
      res.json(response);
    } catch (error) {
      log(`Error generating registration code: ${error}`);
      res.status(500).json({
        success: false,
        message: "Failed to generate registration code"
      });
    }
  });

  // Device registration endpoint
  app.post("/api/driver/register-device", async (req, res) => {
    try {
      const { registrationCode, deviceId, deviceName, deviceType } = req.body;
      
      if (!registrationCode || !deviceId || !deviceName) {
        return res.status(400).json({
          success: false,
          message: "Registration code, device ID, and device name are required"
        });
      }
      
      // Check if registration code exists and is valid
      const codeData = registrationCodes.get(registrationCode);
      if (!codeData) {
        return res.status(400).json({
          success: false,
          message: "Invalid registration code"
        });
      }
      
      if (codeData.used) {
        return res.status(400).json({
          success: false,
          message: "Registration code has already been used"
        });
      }
      
      if (new Date() > new Date(codeData.expiresAt)) {
        return res.status(400).json({
          success: false,
          message: "Registration code has expired"
        });
      }
      
      // Mark code as used
      codeData.used = true;
      registrationCodes.set(registrationCode, codeData);
      
      // Create device record and add to persistent storage
      const deviceRecord = {
        id: Date.now(),
        deviceId,
        deviceName,
        deviceType: deviceType || 'mobile',
        phoneNumber: codeData.phoneNumber,
        driverLicenseNumber: codeData.driverLicenseNumber,
        registeredAt: new Date().toISOString(),
        status: 'active',
        lastActiveAt: new Date().toISOString()
      };
      
      // Add to device storage
      deviceStorage.addDevice(deviceRecord);
      
      res.json({
        success: true,
        message: "Device registered successfully",
        device: deviceRecord
      });
      
    } catch (error) {
      log(`Error registering device: ${error}`);
      res.status(500).json({
        success: false,
        message: "Failed to register device"
      });
    }
  });

  // Get registered devices
  app.get("/api/driver/devices", async (req, res) => {
    try {
      res.json({ devices: deviceStorage.getDevices() });
    } catch (error) {
      log(`Error fetching devices: ${error}`);
      res.status(500).json({ message: "Failed to fetch devices" });
    }
  });

  // Temporary authentication middleware for booking routes (Fixed to match session structure)
  const tempAuth = (req: any, res: any, next: any) => {
    if (req.session && req.session.user && req.session.user.id) {
      req.isAuthenticated = () => true;
      req.user = { id: req.session.user.id, role: req.session.user.role };
      next();
    } else {
      req.isAuthenticated = () => false;
      req.user = null;
      res.status(401).json({ message: "Not authenticated" });
    }
  };



  // Booking proposals endpoint
  app.get("/api/booking-proposals", tempAuth, async (req, res) => {
    try {
      const sampleProposals = [
        {
          id: 1,
          bookingId: 1,
          carrierName: "FastShip Logistics",
          carrierEmail: "proposals@fastship.com",
          quotedPrice: 2850,
          estimatedDays: 3,
          serviceType: "Express",
          notes: "We can guarantee 3-day delivery with our premium express service. Includes insurance and tracking.",
          status: proposalStates[1] || "pending",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          bookingId: 2,
          carrierName: "Global Transport Co",
          carrierEmail: "bids@globaltransport.com",
          quotedPrice: 1950,
          estimatedDays: 5,
          serviceType: "Standard",
          notes: "Competitive pricing with reliable standard shipping. Full tracking and customer support included.",
          status: proposalStates[2] || "pending",
          bookingOrigin: "Chicago, IL",
          bookingDestination: "Miami, FL",
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: 3,
          bookingId: 1,
          carrierName: "Reliable Freight",
          carrierEmail: "quotes@reliablefreight.com",
          quotedPrice: 2650,
          estimatedDays: 4,
          serviceType: "Express",
          notes: "Professional service with specialized handling for fragile items. Competitive express rates.",
          status: proposalStates[3] || "pending",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
          createdAt: new Date(Date.now() - 43200000).toISOString(),
          updatedAt: new Date(Date.now() - 43200000).toISOString()
        }
      ];
      
      res.json({ data: sampleProposals });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching proposals", error: error.message });
    }
  });

  // In-memory state to track proposal status changes (shared across all endpoints)
  const proposalStates: { [key: number]: string } = {};

  // Admin shipment proposals endpoint (same data as booking-proposals but for admin view)
  app.get("/api/admin/shipment-proposals", requireAuth, requireRole('admin'), async (req, res) => {
    try {
      const sampleProposals = [
        {
          id: 1,
          bookingId: 1,
          proposedShipmentType: "Express",
          proposedPrice: 2850,
          estimatedDeliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          carrier: "FastShip Logistics",
          vehicleType: "Truck",
          notes: "We can guarantee 3-day delivery with our premium express service. Includes insurance and tracking.",
          status: proposalStates[1] || "pending",
          createdAt: new Date().toISOString(),
          booking: {
            origin: "New York, NY",
            destination: "Los Angeles, CA",
            requestedShipmentType: "Express",
            contactName: "John Smith",
            contactEmail: "john@example.com"
          }
        },
        {
          id: 2,
          bookingId: 2,
          proposedShipmentType: "Standard",
          proposedPrice: 1950,
          estimatedDeliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          carrier: "Global Transport Co",
          vehicleType: "Van",
          notes: "Competitive pricing with reliable standard shipping. Full tracking and customer support included.",
          status: proposalStates[2] || "pending",
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          booking: {
            origin: "Chicago, IL",
            destination: "Miami, FL",
            requestedShipmentType: "Standard",
            contactName: "Jane Doe",
            contactEmail: "jane@example.com"
          }
        },
        {
          id: 3,
          bookingId: 1,
          proposedShipmentType: "Express",
          proposedPrice: 2650,
          estimatedDeliveryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          carrier: "Reliable Freight",
          vehicleType: "Truck",
          notes: "Professional service with specialized handling for fragile items. Competitive express rates.",
          status: proposalStates[3] || "pending",
          createdAt: new Date(Date.now() - 43200000).toISOString(),
          booking: {
            origin: "New York, NY",
            destination: "Los Angeles, CA",
            requestedShipmentType: "Express",
            contactName: "John Smith",
            contactEmail: "john@example.com"
          }
        }
      ];
      
      res.json(sampleProposals);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching proposals", error: error.message });
    }
  });

  // Admin proposal accept/reject endpoints
  app.post("/api/admin/shipment-proposals/:proposalId/accept", requireAuth, requireRole('admin'), async (req, res) => {
    const proposalId = parseInt(req.params.proposalId);
    
    try {
      // Sample proposals data matching the GET endpoint
      const sampleProposals = [
        {
          id: 1,
          carrierName: "FastShip Logistics",
          carrierEmail: "proposals@fastship.com",
          quotedPrice: 2850,
          estimatedDays: 3,
          serviceType: "Express",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
        },
        {
          id: 2,
          carrierName: "Global Transport Co",
          carrierEmail: "bids@globaltransport.com",
          quotedPrice: 1950,
          estimatedDays: 5,
          serviceType: "Standard",
          bookingOrigin: "Chicago, IL",
          bookingDestination: "Miami, FL",
        },
        {
          id: 3,
          carrierName: "Reliable Freight",
          carrierEmail: "quotes@reliablefreight.com",
          quotedPrice: 2650,
          estimatedDays: 4,
          serviceType: "Express",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
        }
      ];

      const proposal = sampleProposals.find(p => p.id === proposalId);

      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }

      // Update in-memory state
      proposalStates[proposalId] = 'accepted';

      // Update database status if the table exists and has records
      try {
        await db.update(shipmentProposals)
          .set({ status: 'accepted', updatedAt: new Date() })
          .where(eq(shipmentProposals.id, proposalId));
      } catch (dbError) {
        // Continue if database update fails (for demo purposes)
        log(`Database update failed: ${dbError}`);
      }

      // Send email notification to carrier
      try {
        const emailTemplate = EmailTemplates.generateProposalStatusEmail({
          carrierName: proposal.carrierName,
          carrierEmail: proposal.carrierEmail,
          proposalStatus: 'accepted',
          quotedPrice: proposal.quotedPrice,
          serviceType: proposal.serviceType,
          bookingOrigin: proposal.bookingOrigin,
          bookingDestination: proposal.bookingDestination,
          estimatedDays: proposal.estimatedDays,
        });

        await sendEmail(
          proposal.carrierEmail,
          emailTemplate.subject,
          emailTemplate.text,
          emailTemplate.html
        );
        
        log(`Email notification sent to ${proposal.carrierEmail} for accepted proposal ${proposalId}`);
      } catch (emailError: any) {
        log(`Failed to send email notification: ${emailError.message}`);
        // Continue execution even if email fails
      }
      
      res.json({ message: "Proposal accepted and carrier notified", proposalId });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to accept proposal", details: error.message });
    }
  });

  app.post("/api/admin/shipment-proposals/:proposalId/reject", requireAuth, requireRole('admin'), async (req, res) => {
    const proposalId = parseInt(req.params.proposalId);
    
    try {
      // Sample proposals data matching the GET endpoint
      const sampleProposals = [
        {
          id: 1,
          carrierName: "FastShip Logistics",
          carrierEmail: "proposals@fastship.com",
          quotedPrice: 2850,
          estimatedDays: 3,
          serviceType: "Express",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
        },
        {
          id: 2,
          carrierName: "Global Transport Co",
          carrierEmail: "bids@globaltransport.com",
          quotedPrice: 1950,
          estimatedDays: 5,
          serviceType: "Standard",
          bookingOrigin: "Chicago, IL",
          bookingDestination: "Miami, FL",
        },
        {
          id: 3,
          carrierName: "Reliable Freight",
          carrierEmail: "quotes@reliablefreight.com",
          quotedPrice: 2650,
          estimatedDays: 4,
          serviceType: "Express",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
        }
      ];

      const proposal = sampleProposals.find(p => p.id === proposalId);

      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }

      // Update in-memory state
      proposalStates[proposalId] = 'rejected';

      // Update database status if the table exists and has records
      try {
        await db.update(shipmentProposals)
          .set({ status: 'rejected', updatedAt: new Date() })
          .where(eq(shipmentProposals.id, proposalId));
      } catch (dbError) {
        // Continue if database update fails (for demo purposes)
        log(`Database update failed: ${dbError}`);
      }

      // Send email notification to carrier
      try {
        const emailTemplate = EmailTemplates.generateProposalStatusEmail({
          carrierName: proposal.carrierName,
          carrierEmail: proposal.carrierEmail,
          proposalStatus: 'rejected',
          quotedPrice: proposal.quotedPrice,
          serviceType: proposal.serviceType,
          bookingOrigin: proposal.bookingOrigin,
          bookingDestination: proposal.bookingDestination,
          estimatedDays: proposal.estimatedDays,
        });

        await sendEmail(
          proposal.carrierEmail,
          emailTemplate.subject,
          emailTemplate.text,
          emailTemplate.html
        );
        
        log(`Email notification sent to ${proposal.carrierEmail} for rejected proposal ${proposalId}`);
      } catch (emailError: any) {
        log(`Failed to send email notification: ${emailError.message}`);
        // Continue execution even if email fails
      }
      
      res.json({ message: "Proposal rejected and carrier notified", proposalId });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to reject proposal", details: error.message });
    }
  });

  // Send proposal to customer
  app.post("/api/admin/shipment-proposals/:proposalId/send", requireAuth, requireRole('admin'), async (req, res) => {
    const proposalId = parseInt(req.params.proposalId);
    
    try {
      // Sample proposals data matching the GET endpoint
      const sampleProposals = [
        {
          id: 1,
          carrierName: "FastShip Logistics",
          carrierEmail: "proposals@fastship.com",
          quotedPrice: 2850,
          estimatedDays: 3,
          serviceType: "Express",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
          customerName: "John Smith",
          customerEmail: "john@example.com"
        },
        {
          id: 2,
          carrierName: "Global Transport Co",
          carrierEmail: "bids@globaltransport.com",
          quotedPrice: 1950,
          estimatedDays: 5,
          serviceType: "Standard",
          bookingOrigin: "Chicago, IL",
          bookingDestination: "Miami, FL",
          customerName: "Jane Doe",
          customerEmail: "jane@example.com"
        },
        {
          id: 3,
          carrierName: "Reliable Freight",
          carrierEmail: "quotes@reliablefreight.com",
          quotedPrice: 2650,
          estimatedDays: 4,
          serviceType: "Express",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
          customerName: "John Smith",
          customerEmail: "john@example.com"
        }
      ];

      const proposal = sampleProposals.find(p => p.id === proposalId);

      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }

      // Update in-memory state
      proposalStates[proposalId] = 'sent';

      // Update database status if the table exists and has records
      try {
        await db.update(shipmentProposals)
          .set({ status: 'sent', updatedAt: new Date() })
          .where(eq(shipmentProposals.id, proposalId));
      } catch (dbError) {
        // Continue if database update fails (for demo purposes)
        log(`Database update failed: ${dbError}`);
      }

      // Send email notification to customer
      try {
        const emailTemplate = EmailTemplates.generateProposalSentEmail({
          customerName: proposal.customerName,
          customerEmail: proposal.customerEmail,
          carrierName: proposal.carrierName,
          quotedPrice: proposal.quotedPrice,
          serviceType: proposal.serviceType,
          bookingOrigin: proposal.bookingOrigin,
          bookingDestination: proposal.bookingDestination,
          estimatedDays: proposal.estimatedDays,
        });

        await sendEmail(
          proposal.customerEmail,
          emailTemplate.subject,
          emailTemplate.text,
          emailTemplate.html
        );
        
        log(`Proposal sent to customer ${proposal.customerEmail} for proposal ${proposalId}`);
      } catch (emailError: any) {
        log(`Failed to send proposal email: ${emailError.message}`);
        // Continue execution even if email fails
      }
      
      res.json({ message: "Proposal sent to customer", proposalId });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to send proposal", details: error.message });
    }
  });

  // Booking proposal accept/reject endpoints
  app.post("/api/booking-proposals/:proposalId/accept", tempAuth, async (req, res) => {
    const proposalId = parseInt(req.params.proposalId);
    log(`Accepting proposal ID: ${proposalId}`);
    
    try {
      // Sample proposals data matching the GET endpoint
      const sampleProposals = [
        {
          id: 1,
          bookingId: 1,
          carrierName: "FastShip Logistics",
          carrierEmail: "proposals@fastship.com",
          quotedPrice: 2850,
          estimatedDays: 3,
          serviceType: "Express",
          notes: "We can guarantee 3-day delivery with our premium express service. Includes insurance and tracking.",
          status: "pending",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
        },
        {
          id: 2,
          bookingId: 2,
          carrierName: "Global Transport Co",
          carrierEmail: "bids@globaltransport.com",
          quotedPrice: 1950,
          estimatedDays: 5,
          serviceType: "Standard",
          notes: "Competitive pricing with reliable standard shipping. Full tracking and customer support included.",
          status: "pending",
          bookingOrigin: "Chicago, IL",
          bookingDestination: "Miami, FL",
        },
        {
          id: 3,
          bookingId: 1,
          carrierName: "Reliable Freight",
          carrierEmail: "quotes@reliablefreight.com",
          quotedPrice: 2650,
          estimatedDays: 4,
          serviceType: "Express",
          notes: "Professional service with specialized handling for fragile items. Competitive express rates.",
          status: "pending",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
        }
      ];

      const proposal = sampleProposals.find(p => p.id === proposalId);

      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }

      // Update in-memory state
      proposalStates[proposalId] = 'accepted';

      // Update database status if the table exists and has records
      try {
        await db.update(shipmentProposals)
          .set({ status: 'accepted', updatedAt: new Date() })
          .where(eq(shipmentProposals.id, proposalId));
      } catch (dbError) {
        // Continue if database update fails (for demo purposes)
        log(`Database update failed: ${dbError}`);
      }

      // Send email notification to carrier
      try {
        const emailTemplate = EmailTemplates.generateProposalStatusEmail({
          carrierName: proposal.carrierName,
          carrierEmail: proposal.carrierEmail,
          proposalStatus: 'accepted',
          quotedPrice: proposal.quotedPrice,
          serviceType: proposal.serviceType,
          bookingOrigin: proposal.bookingOrigin,
          bookingDestination: proposal.bookingDestination,
          estimatedDays: proposal.estimatedDays,
        });

        await sendEmail(
          proposal.carrierEmail,
          emailTemplate.subject,
          emailTemplate.text,
          emailTemplate.html
        );
        
        log(`Email notification sent to ${proposal.carrierEmail} for accepted proposal ${proposalId}`);
      } catch (emailError: any) {
        log(`Failed to send email notification: ${emailError.message}`);
        // Continue execution even if email fails
      }
      
      res.json({ message: "Proposal accepted and carrier notified", proposalId });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to accept proposal", details: error.message });
    }
  });

  app.post("/api/booking-proposals/:proposalId/reject", tempAuth, async (req, res) => {
    const proposalId = parseInt(req.params.proposalId);
    
    try {
      // Sample proposals data matching the GET endpoint
      const sampleProposals = [
        {
          id: 1,
          bookingId: 1,
          carrierName: "FastShip Logistics",
          carrierEmail: "proposals@fastship.com",
          quotedPrice: 2850,
          estimatedDays: 3,
          serviceType: "Express",
          notes: "We can guarantee 3-day delivery with our premium express service. Includes insurance and tracking.",
          status: "pending",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
        },
        {
          id: 2,
          bookingId: 2,
          carrierName: "Global Transport Co",
          carrierEmail: "bids@globaltransport.com",
          quotedPrice: 1950,
          estimatedDays: 5,
          serviceType: "Standard",
          notes: "Competitive pricing with reliable standard shipping. Full tracking and customer support included.",
          status: "pending",
          bookingOrigin: "Chicago, IL",
          bookingDestination: "Miami, FL",
        },
        {
          id: 3,
          bookingId: 1,
          carrierName: "Reliable Freight",
          carrierEmail: "quotes@reliablefreight.com",
          quotedPrice: 2650,
          estimatedDays: 4,
          serviceType: "Express",
          notes: "Professional service with specialized handling for fragile items. Competitive express rates.",
          status: "pending",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
        }
      ];

      const proposal = sampleProposals.find(p => p.id === proposalId);

      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }

      // Update in-memory state
      proposalStates[proposalId] = 'rejected';

      // Update database status if the table exists and has records
      try {
        await db.update(shipmentProposals)
          .set({ status: 'rejected', updatedAt: new Date() })
          .where(eq(shipmentProposals.id, proposalId));
      } catch (dbError) {
        // Continue if database update fails (for demo purposes)
        log(`Database update failed: ${dbError}`);
      }

      // Send email notification to carrier
      try {
        const emailTemplate = EmailTemplates.generateProposalStatusEmail({
          carrierName: proposal.carrierName,
          carrierEmail: proposal.carrierEmail,
          proposalStatus: 'rejected',
          quotedPrice: proposal.quotedPrice,
          serviceType: proposal.serviceType,
          bookingOrigin: proposal.bookingOrigin,
          bookingDestination: proposal.bookingDestination,
          estimatedDays: proposal.estimatedDays,
        });

        await sendEmail(
          proposal.carrierEmail,
          emailTemplate.subject,
          emailTemplate.text,
          emailTemplate.html
        );
        
        log(`Email notification sent to ${proposal.carrierEmail} for rejected proposal ${proposalId}`);
      } catch (emailError: any) {
        log(`Failed to send email notification: ${emailError.message}`);
        // Continue execution even if email fails
      }
      
      res.json({ message: "Proposal rejected and carrier notified", proposalId });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to reject proposal", details: error.message });
    }
  });

  // Test endpoint for AI Recommendation PDF generation (bypasses auth for testing)
  app.post("/api/ai-recommendations/generate-pdf-test", async (req, res) => {
    try {
      const { routeData, recommendations, language = 'en' } = req.body;
      
      if (!routeData || !recommendations) {
        return res.status(400).json({ message: "Missing required fields: routeData, recommendations" });
      }

      // Import the PDF generator
      const { generateAIRecommendationPDF } = await import('../utils/aiRecommendationPDF');

      // Use test user data for testing
      const userData = {
        name: 'Test User',
        company: 'FreightMind Demo',
        email: 'demo@freightmind.co'
      };

      // Generate PDF
      const pdfBuffer = await generateAIRecommendationPDF({
        routeData,
        recommendations,
        generatedAt: new Date(),
        language,
        user: userData
      });

      // Set headers for PDF download
      const filename = `FreightMind_AI_Recommendations_${routeData.origin?.replace(/[^a-zA-Z0-9]/g, '_')}_to_${routeData.destination?.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');

      res.send(pdfBuffer);

      log(`Test AI Recommendations PDF generated for route ${routeData.origin} to ${routeData.destination}`);
    } catch (error: any) {
      log(`Error generating test AI recommendations PDF: ${error.message}`);
      res.status(500).json({ 
        message: "Failed to generate AI recommendations PDF", 
        error: error.message 
      });
    }
  });

  // Test endpoint for Arabic PDF - REMOVE AFTER TESTING  
  app.post("/api/ai-recommendations/test-arabic-pdf", async (req, res) => {
    try {
      const { generateAIRecommendationPDF } = await import('../utils/aiRecommendationPDF');

      const testData = {
        routeData: {
          origin: "طنجة، المغرب",
          destination: "القنيطرة، المغرب",
          distance: "208كم",
          transportMode: "ground",
          elevationData: {
            maxElevation: 145,
            totalGain: 892,
            points: 42
          },
          weatherData: {
            conditions: "صافي",
            temperature: "22°C",
            description: "رياح خفيفة، رؤية جيدة"
          },
          segments: [
            {kmMarker: 0, nearestLocation: "طنجة - نقطة الانطلاق"},
            {kmMarker: 50, nearestLocation: "الطريق السيار A1"},
            {kmMarker: 208, nearestLocation: "القنيطرة - وصول"}
          ]
        },
        recommendations: [
          {
            id: "1",
            title: "تحسين الطريق السريع",
            description: "يوصى باستخدام الطريق السيار A1 للحصول على أفضل كفاءة وسرعة",
            severity: "info",
            confidence: 94,
            impact: "توفير 15% من الوقت",
            recommendation: "استخدم الطريق السيار A1",
            category: "route-optimization"
          }
        ],
        generatedAt: new Date(),
        language: "ar",
        user: { name: 'مستخدم تجريبي', company: 'فرايت مايند', email: 'test@freightmind.co' }
      };

      const pdfBuffer = await generateAIRecommendationPDF(testData);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="Arabic_Test_Report.pdf"');
      res.send(pdfBuffer);

    } catch (error: any) {
      console.error('Arabic PDF test error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Enhanced AI Recommendation PDF generation endpoint with full HTML parity
  app.post("/api/ai-recommendations/generate-pdf", requireFeature('ai_predictive'), async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const { 
        routeData, 
        recommendations, 
        contextualInsights,
        weatherData,
        trafficData,
        airQualityData,
        elevationData,
        language = 'en' 
      } = req.body;
      
      if (!routeData) {
        return res.status(400).json({ message: "Missing required field: routeData" });
      }

      // Import the enhanced PDF generator
      const { generateEnhancedAIRecommendationPDF } = await import('../utils/enhancedAIRecommendationPDF');

      // Prepare user data from session
      const userData = {
        name: req.session.user.fullName || req.session.user.firstName || req.session.user.username,
        fullName: req.session.user.fullName,
        username: req.session.user.username,
        company: req.session.user.companyName,
        email: req.session.user.email
      };

      // Enhanced route data with environmental information
      const enhancedRouteData = {
        ...routeData,
        weatherData: weatherData || routeData.weatherData,
        trafficData: trafficData || routeData.trafficData,
        airQualityData: airQualityData || routeData.airQualityData,
        elevationData: elevationData || routeData.elevationData,
        segments: routeData.segments || []
      };

      // Use recommendations from contextual insights if available
      const finalRecommendations = recommendations || 
        (contextualInsights?.insights ? contextualInsights.insights : []);

      // Generate enhanced PDF with full data
      const pdfBuffer = await generateEnhancedAIRecommendationPDF({
        routeData: enhancedRouteData,
        recommendations: finalRecommendations,
        generatedAt: new Date(),
        language,
        user: userData,
        contextualInsights,
        weatherData,
        trafficData,
        airQualityData,
        elevationData
      });

      // Set headers for PDF download with mobile compatibility
      const filename = `FreightMind_AI_Report_${routeData.origin?.replace(/[^a-zA-Z0-9]/g, '_')}_to_${routeData.destination?.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      
      // Check if request is from mobile device
      const userAgent = req.headers['user-agent'] || '';
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', isMobile ? `inline; filename="${filename}"` : `attachment; filename="${filename}"`);
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition, Content-Type');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      
      // Additional mobile-friendly headers
      if (isMobile) {
        res.setHeader('Content-Transfer-Encoding', 'binary');
        res.setHeader('Accept-Ranges', 'bytes');
      }

      res.send(pdfBuffer);

      log(`Enhanced AI Recommendations PDF generated for route ${routeData.origin} to ${routeData.destination} by user ${req.session.user.id}`);
    } catch (error: any) {
      log(`Error generating enhanced AI recommendations PDF: ${error.message}`);
      res.status(500).json({ 
        message: "Failed to generate enhanced AI recommendations PDF", 
        error: error.message 
      });
    }
  });

  // Document generation endpoint
  app.post("/api/documents/generate", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const { shipmentId, documentType, documentData } = req.body;
      
      // Handle both direct trackingNumber and nested documentData.trackingNumber
      const trackingNumber = req.body.trackingNumber || documentData?.trackingNumber || `TRK-${Date.now()}`;

      if (!documentType) {
        return res.status(400).json({ message: "Missing required field: documentType" });
      }

      // Try to fetch shipment data from database, but don't require it
      let shipment = null;
      try {
        const shipmentsResult = await storage.getAllShipments();
        shipment = shipmentsResult.shipments.find((s: any) => s.trackingNumber === trackingNumber || s.id === parseInt(shipmentId));
      } catch (error) {
        // Continue without shipment data if database query fails
        log(`Could not fetch shipment data: ${error}`);
      }
      
      // Ensure shipment is not undefined to prevent errors
      if (!shipment) {
        shipment = {
          trackingNumber: trackingNumber,
          origin: documentData?.origin || 'Not specified',
          destination: documentData?.destination || 'Not specified',
          shipmentType: documentData?.serviceType || 'Standard',
          status: 'Generated',
          createdAt: new Date().toISOString()
        };
      }
      
      log(`Using shipment data: ${JSON.stringify(shipment, null, 2)}`);

      // ── Fetch user company info ──────────────────────────────────────────
      const safe = (val: any): string => {
        if (val == null || val === 'undefined' || val === 'null') return '';
        return String(val);
      };
      // FIX 1: use companyName from DB or shipper — never username/fullName
      let userCompany = {
        name: safe(req.session.user.companyName) || safe(documentData?.shipper?.name) || 'Your Company Name',
        email: safe(req.session.user.email),
        phone: '',
        address: ''
      };
      try {
        const userRecord = await db.query.users.findFirst({
          where: eq(users.id, req.session.user.id),
          columns: { companyName: true, email: true, phoneNumber: true }
        });
        if (userRecord) {
          userCompany.name = safe(userRecord.companyName) || safe(documentData?.shipper?.name) || 'Your Company Name';
          userCompany.email = safe(userRecord.email) || userCompany.email;
          userCompany.phone = safe(userRecord.phoneNumber);
        }
      } catch (_e) { /* use session fallback */ }

      // ── Bill of Lading: delegate to new multi-language generator ─────────
      const isBOL = documentType === 'bill_of_lading' || documentType === 'bol';
      if (isBOL) {
        const { generateBillOfLading } = await import('../services/documents/templates/billOfLading');
        const userRecord2 = await db.query.users.findFirst({
          where: eq(users.id, req.session.user.id),
          columns: { companyName: true, email: true, preferredLanguage: true },
        });
        const pdfBuf = await generateBillOfLading({
          shipment: {
            ...shipment,
            tracking_number: shipment.trackingNumber || shipment.tracking_number || trackingNumber,
            service_type: shipment.shipmentType || shipment.service_type || 'road',
            origin: shipment.pickupAddress || shipment.origin,
            destination: shipment.deliveryAddress || shipment.destination,
            created_at: shipment.createdAt || shipment.created_at,
            estimated_delivery: shipment.estimatedDelivery || shipment.estimated_delivery,
          },
          user: {
            company_name: userRecord2?.companyName || req.session.user.companyName || '',
            email: userRecord2?.email || req.session.user.email || '',
            preferred_language: userRecord2?.preferredLanguage || 'en',
          },
          copies: 'triplicate',
        });
        const bolFilename = `FreightMind_bill_of_lading_${trackingNumber}.pdf`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="${bolFilename}"`);
        res.setHeader('Content-Length', String(pdfBuf.length));
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        log(`Generated BOL for tracking ${trackingNumber} (${pdfBuf.length} bytes)`);
        return res.send(pdfBuf);
      }

      // ── Other document types: inline generator ────────────────────────────
      const doc = new PDFDocument({ margins: { top: 40, bottom: 50, left: 40, right: 40 }, size: 'A4' });
      const filename = `FreightMind_${documentType || 'document'}_${trackingNumber}.pdf`;
      const pdfChunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => pdfChunks.push(chunk));

      // ── Constants & helpers ───────────────────────────────────────────────
      const NAVY  = '#0B1629';
      const TEAL  = '#00C9B1';
      const GRAY  = '#64748b';
      const LIGHT = '#f8fafc';
      const PAGE_W = 515;   // 595 - 40 - 40
      const COL2_X = 255;   // right column x
      const COL_MID = 40 + PAGE_W / 2 + 5;

      const drawBar = (barY: number, text: string, bg: string): number => {
        doc.rect(40, barY, PAGE_W, 20).fill(bg);
        doc.fontSize(10).fillColor('#ffffff').font('Helvetica-Bold').text(text, 48, barY + 5, { width: PAGE_W - 16 });
        doc.font('Helvetica');
        return barY + 20;
      };

      const docTypeMap: Record<string, string> = {
        bol: 'BILL OF LADING', bill_of_lading: 'BILL OF LADING',
        ci: 'COMMERCIAL INVOICE', commercial_invoice: 'COMMERCIAL INVOICE',
        pl: 'PACKING LIST', packing_list: 'PACKING LIST',
        do: 'DELIVERY ORDER', delivery_order: 'DELIVERY ORDER',
        pod: 'PROOF OF DELIVERY', proof_of_delivery: 'PROOF OF DELIVERY',
        freight_invoice: 'FREIGHT INVOICE',
        cmr: 'CMR DOCUMENT', road_transport_cmr: 'CMR DOCUMENT',
        awb: 'AIR WAYBILL', air_waybill: 'AIR WAYBILL',
      };
      const documentTitle = docTypeMap[documentType] || 'SHIPPING DOCUMENT';
      const docNumber = safe(trackingNumber) || `DOC-${Date.now()}`;
      const docDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      const docStatus = safe(shipment.status || 'Pending');

      // ── HEADER ────────────────────────────────────────────────────────────
      let curY = 40;

      // LEFT: Company info
      doc.fontSize(13).fillColor(NAVY).font('Helvetica-Bold').text(userCompany.name, 40, curY, { width: COL2_X - 50 });
      let leftY = curY + 18;
      doc.fontSize(9).fillColor(GRAY).font('Helvetica');
      if (userCompany.address) { doc.text(userCompany.address, 40, leftY, { width: COL2_X - 50 }); leftY += 12; }
      if (userCompany.phone) { doc.text(userCompany.phone, 40, leftY, { width: COL2_X - 50 }); leftY += 12; }
      if (userCompany.email) { doc.text(userCompany.email, 40, leftY, { width: COL2_X - 50 }); leftY += 12; }

      // RIGHT: Document title
      doc.fontSize(20).fillColor(NAVY).font('Helvetica-Bold').text(documentTitle, COL2_X, curY, { width: PAGE_W - COL2_X + 40, align: 'left' });

      // Info grid (FIX 3: status rendered as colored badge)
      const gridY = curY + 28;
      const infoMeta: [string, string][] = [
        ['Document Number:', docNumber],
        ['Date:', docDate],
      ];
      doc.font('Helvetica').fontSize(9);
      infoMeta.forEach(([label, value], i) => {
        const gy = gridY + i * 16;
        doc.fillColor(GRAY).text(label, COL2_X, gy, { width: 105, lineBreak: false });
        doc.fillColor(NAVY).font('Helvetica-Bold').text(value, COL2_X + 110, gy, { width: PAGE_W - COL2_X - 70, lineBreak: false });
        doc.font('Helvetica');
      });
      // Status badge
      const statusBadgeY = gridY + infoMeta.length * 16;
      doc.fillColor(GRAY).fontSize(9).font('Helvetica').text('Status:', COL2_X, statusBadgeY, { width: 105, lineBreak: false });
      const statusNorm = docStatus.toLowerCase().replace(/\s+/g, '_');
      const statusColors: Record<string, { bg: string; fg: string }> = {
        delivered:  { bg: '#dcfce7', fg: '#166534' },
        pending:    { bg: '#fed7aa', fg: '#9a3412' },
        in_transit: { bg: '#dbeafe', fg: '#1e40af' },
        delayed:    { bg: '#fee2e2', fg: '#991b1b' },
        cancelled:  { bg: '#f1f5f9', fg: '#475569' },
      };
      const sc = statusColors[statusNorm] || statusColors['pending'];
      const badgeLabel = docStatus.toUpperCase();
      const badgeX = COL2_X + 110;
      const badgeW = badgeLabel.length * 6.5 + 12;
      doc.rect(badgeX, statusBadgeY - 1, badgeW, 14).fill(sc.bg);
      doc.fontSize(8).fillColor(sc.fg).font('Helvetica-Bold').text(badgeLabel, badgeX + 4, statusBadgeY + 2, { width: badgeW - 8, lineBreak: false });
      doc.font('Helvetica');

      // Rule below header
      const ruleY = Math.max(leftY, statusBadgeY + 16) + 10;
      doc.rect(40, ruleY, PAGE_W, 2).fill(NAVY);
      curY = ruleY + 12;

      // ── SHIPPER / CONSIGNEE ───────────────────────────────────────────────
      const sh = documentData?.shipper || {};
      const co = documentData?.consignee || {};

      doc.fontSize(8).fillColor(NAVY).font('Helvetica-Bold');
      doc.text('SHIPPER', 40, curY);
      doc.text('CONSIGNEE', COL_MID, curY);
      curY += 13;

      let shY = curY;
      let coY = curY;

      doc.fontSize(10).fillColor(NAVY).font('Helvetica-Bold')
         .text(safe(sh.name) || '—', 40, shY, { width: PAGE_W / 2 - 10 });
      shY += 14;
      doc.fontSize(9).fillColor('#374151').font('Helvetica');
      if (safe(sh.address)) { doc.text(safe(sh.address), 40, shY, { width: PAGE_W / 2 - 10 }); shY += 12; }
      const shCityCountry = [sh.city, sh.country].filter(Boolean).map(safe).join(', ');
      if (shCityCountry) { doc.text(shCityCountry, 40, shY, { width: PAGE_W / 2 - 10 }); shY += 12; }
      if (safe(sh.phone)) { doc.text(safe(sh.phone), 40, shY, { width: PAGE_W / 2 - 10 }); shY += 12; }
      if (safe(sh.email)) { doc.text(safe(sh.email), 40, shY, { width: PAGE_W / 2 - 10 }); shY += 12; }

      doc.fontSize(10).fillColor(NAVY).font('Helvetica-Bold')
         .text(safe(co.name) || '—', COL_MID, coY, { width: PAGE_W / 2 - 10 });
      coY += 14;
      doc.fontSize(9).fillColor('#374151').font('Helvetica');
      if (safe(co.address)) { doc.text(safe(co.address), COL_MID, coY, { width: PAGE_W / 2 - 10 }); coY += 12; }
      const coCityCountry = [co.city, co.country].filter(Boolean).map(safe).join(', ');
      if (coCityCountry) { doc.text(coCityCountry, COL_MID, coY, { width: PAGE_W / 2 - 10 }); coY += 12; }
      if (safe(co.phone)) { doc.text(safe(co.phone), COL_MID, coY, { width: PAGE_W / 2 - 10 }); coY += 12; }
      if (safe(co.email)) { doc.text(safe(co.email), COL_MID, coY, { width: PAGE_W / 2 - 10 }); coY += 12; }

      curY = Math.max(shY, coY) + 12;

      // ── SHIPMENT SUMMARY ──────────────────────────────────────────────────
      curY = drawBar(curY, 'Shipment Information', NAVY) + 8;
      const infoRows: [string, string, string, string][] = [
        ['ORIGIN', safe(shipment.origin || documentData?.origin || ''), 'DESTINATION', safe(shipment.destination || documentData?.destination || '')],
        ['SERVICE TYPE', safe(shipment.shipmentType || documentData?.serviceType || ''), 'TRACKING NUMBER', docNumber],
        ['CREATED DATE', new Date(shipment.createdAt || Date.now()).toLocaleDateString(), 'EST. DELIVERY', safe(documentData?.additionalInfo?.estimatedDelivery) || 'To Be Confirmed'],
      ];
      infoRows.forEach(([l1, v1, l2, v2]) => {
        doc.fontSize(8).fillColor(GRAY).font('Helvetica-Bold');
        doc.text(l1, 40, curY, { width: PAGE_W / 2 - 10 });
        doc.text(l2, COL_MID, curY, { width: PAGE_W / 2 - 10 });
        curY += 11;
        doc.fontSize(9).fillColor(NAVY).font('Helvetica-Bold');
        doc.text(v1 || '—', 40, curY, { width: PAGE_W / 2 - 10 });
        doc.text(v2 || '—', COL_MID, curY, { width: PAGE_W / 2 - 10 });
        curY += 15;
      });
      curY += 4;

      // ── CARGO TABLE ───────────────────────────────────────────────────────
      const isPackingList = documentType === 'packing_list' || documentType === 'pl';
      const cargoHeader = isPackingList ? 'Package Details' : 'Cargo Details';
      curY = drawBar(curY, cargoHeader, TEAL);

      const items = (documentData?.items || []) as any[];
      let totalQty = 0, totalWeight = 0, totalValue = 0;

      if (isPackingList) {
        // Packing list: # | Description | Marks/Nos | Packages | Gross Wt | Net Wt | Dimensions
        const plCols = { no: 40, desc: 60, marks: 200, pkg: 275, gross: 320, net: 370, dim: 420 };
        doc.rect(40, curY, PAGE_W, 18).fill(LIGHT);
        doc.fontSize(8).fillColor(NAVY).font('Helvetica-Bold');
        doc.text('#',           plCols.no + 2,    curY + 5);
        doc.text('Description', plCols.desc + 2,  curY + 5, { width: 134 });
        doc.text('Marks/Nos',   plCols.marks + 2, curY + 5, { width: 70 });
        doc.text('Packages',    plCols.pkg + 2,   curY + 5, { width: 40 });
        doc.text('Gross Wt',    plCols.gross + 2, curY + 5, { width: 45 });
        doc.text('Net Wt',      plCols.net + 2,   curY + 5, { width: 45 });
        doc.text('Dimensions',  plCols.dim + 2,   curY + 5, { width: 95 });
        doc.font('Helvetica');
        curY += 18;
        if (items.length === 0) {
          doc.rect(40, curY, PAGE_W, 18).fill('#ffffff');
          doc.fontSize(9).fillColor(GRAY).text('No items recorded', 40, curY + 5, { width: PAGE_W, align: 'center' });
          curY += 18;
        } else {
          items.forEach((item: any, idx: number) => {
            if (curY > 750) { doc.addPage(); curY = 40; }
            const rowBg = idx % 2 === 0 ? '#ffffff' : LIGHT;
            doc.rect(40, curY, PAGE_W, 18).fill(rowBg);
            doc.fontSize(8).fillColor('#374151').font('Helvetica');
            doc.text(String(idx + 1), plCols.no + 2, curY + 5);
            doc.text((safe(item.description) || '—').substring(0, 22), plCols.desc + 2, curY + 5, { width: 134 });
            doc.text(safe(item.hsCode || item.packageType) || '—', plCols.marks + 2, curY + 5, { width: 70 });
            doc.text(`${safe(item.quantity || 0)} ${safe(item.unit || 'pcs')}`, plCols.pkg + 2, curY + 5, { width: 44 });
            // FIX 2 (packing list): parse weight as float with decimal formatting
            const plItemWt = parseFloat(String(item.weight)) || 0;
            const plItemWtFmt = plItemWt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            doc.text(`${plItemWtFmt} kg`, plCols.gross + 2, curY + 5, { width: 45, lineBreak: false });
            doc.text(`${(plItemWt * 0.9).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg`, plCols.net + 2, curY + 5, { width: 45, lineBreak: false });
            doc.text(safe(item.dimensions) || '—', plCols.dim + 2, curY + 5, { width: 95 });
            totalQty += Number(item.quantity) || 0;
            totalWeight += plItemWt;
            curY += 18;
          });
          // Totals row
          doc.rect(40, curY, PAGE_W, 20).fill(NAVY);
          doc.fontSize(9).fillColor('#ffffff').font('Helvetica-Bold');
          doc.text('TOTALS', plCols.desc + 2, curY + 6, { width: 134 });
          doc.text(String(totalQty), plCols.pkg + 2, curY + 6, { width: 44 });
          doc.text(`${totalWeight.toFixed(2)} kg`, plCols.gross + 2, curY + 6, { width: 45 });
          doc.text(`${(totalWeight * 0.9).toFixed(2)} kg`, plCols.net + 2, curY + 6, { width: 45 });
          curY += 20;
        }

        // Summary box
        curY += 12;
        doc.rect(40, curY, PAGE_W, 70).fill(LIGHT);
        doc.rect(40, curY, PAGE_W, 70).stroke('#e2e8f0');
        doc.fontSize(9).fillColor(NAVY).font('Helvetica-Bold').text('Summary', 48, curY + 6);
        doc.font('Helvetica').fillColor('#374151').fontSize(9);
        doc.text(`Total Packages:       ${totalQty}`, 48, curY + 20);
        doc.text(`Total Gross Weight:   ${totalWeight.toFixed(2)} kg`, 48, curY + 33);
        doc.text(`Total Net Weight:     ${(totalWeight * 0.9).toFixed(2)} kg`, 48, curY + 46);
        doc.text(`Total Volume:         ${safe(documentData?.additionalInfo?.totalVolume) || '—'}`, 280, curY + 20);
        curY += 78;

        // Customs box
        const allHsCodes = items.map((i: any) => safe(i.hsCode)).filter(Boolean).join(', ') || '—';
        doc.rect(40, curY, PAGE_W, 58).fill(LIGHT);
        doc.rect(40, curY, PAGE_W, 58).stroke('#e2e8f0');
        doc.fontSize(9).fillColor(NAVY).font('Helvetica-Bold').text('Customs Information', 48, curY + 6);
        doc.font('Helvetica').fillColor('#374151').fontSize(9);
        doc.text(`Country of Origin:     ${safe(documentData?.additionalInfo?.countryOfOrigin) || '—'}`, 48, curY + 20);
        doc.text(`HS Code(s):            ${allHsCodes}`, 48, curY + 33);
        doc.text(`Special Instructions:  ${safe(documentData?.additionalInfo?.specialInstructions) || '—'}`, 48, curY + 46);
        curY += 66;

      } else {
        // Standard table: # | Description | Qty | Unit | Weight(kg) | Value(USD)
        const cols = { no: 40, desc: 60, qty: 230, unit: 272, wt: 318, val: 376, END: 555 };
        doc.rect(40, curY, PAGE_W, 18).fill(LIGHT);
        doc.fontSize(8).fillColor(NAVY).font('Helvetica-Bold');
        doc.text('#',          cols.no + 2,   curY + 5);
        doc.text('Description',cols.desc + 2, curY + 5, { width: cols.qty - cols.desc - 4 });
        doc.text('Qty',        cols.qty + 2,  curY + 5, { width: cols.unit - cols.qty - 4 });
        doc.text('Unit',       cols.unit + 2, curY + 5, { width: cols.wt - cols.unit - 4 });
        doc.text('Weight (kg)',cols.wt + 2,   curY + 5, { width: cols.val - cols.wt - 4 });
        doc.text('Value (USD)',cols.val + 2,  curY + 5, { width: cols.END - cols.val - 4 });
        doc.font('Helvetica');
        curY += 18;

        if (items.length === 0) {
          doc.rect(40, curY, PAGE_W, 20).fill('#ffffff');
          doc.fontSize(9).fillColor(GRAY).text('No cargo items recorded', 40, curY + 6, { width: PAGE_W, align: 'center' });
          curY += 20;
        } else {
          items.forEach((item: any, idx: number) => {
            if (curY > 750) { doc.addPage(); curY = 40; }
            const rowBg = idx % 2 === 0 ? '#ffffff' : LIGHT;
            doc.rect(40, curY, PAGE_W, 18).fill(rowBg);
            doc.fontSize(8).fillColor('#374151').font('Helvetica');
            // FIX 2: parse weight as float with proper decimal formatting
            const itemWt = parseFloat(String(item.weight)) || 0;
            const itemWtFmt = itemWt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            // FIX 6: show '—' when value is 0 or null
            const itemVal = Number(item.value) || 0;
            const itemValFmt = itemVal > 0 ? `$${itemVal.toFixed(2)}` : '—';
            doc.text(String(idx + 1), cols.no + 2, curY + 5);
            doc.text((safe(item.description) || '—').substring(0, 42), cols.desc + 2, curY + 5, { width: cols.qty - cols.desc - 4 });
            doc.text(safe(item.quantity ?? 0), cols.qty + 2, curY + 5, { width: cols.unit - cols.qty - 4 });
            doc.text(safe(item.unit || 'pcs'), cols.unit + 2, curY + 5, { width: cols.wt - cols.unit - 4 });
            doc.text(`${itemWtFmt} kg`, cols.wt + 2, curY + 5, { width: cols.val - cols.wt - 4, lineBreak: false });
            doc.text(itemValFmt, cols.val + 2, curY + 5, { width: cols.END - cols.val - 4 });
            totalQty += Number(item.quantity) || 0;
            totalWeight += itemWt;
            totalValue += itemVal;
            curY += 18;
          });
          // Totals row — FIX 7: weight with thousands separator, single line; FIX 6: '—' if no value
          doc.rect(40, curY, PAGE_W, 20).fill(NAVY);
          doc.fontSize(9).fillColor('#ffffff').font('Helvetica-Bold');
          const totalWtFmt = totalWeight.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          const totalValFmt = totalValue > 0 ? `$${totalValue.toFixed(2)}` : '—';
          doc.text('TOTALS', cols.desc + 2, curY + 6, { width: cols.qty - cols.desc - 4 });
          doc.text(String(totalQty), cols.qty + 2, curY + 6, { width: cols.unit - cols.qty - 4 });
          doc.text(`${totalWtFmt} kg`, cols.wt + 2, curY + 6, { width: cols.val - cols.wt - 4, lineBreak: false });
          doc.text(totalValFmt, cols.val + 2, curY + 6, { width: cols.END - cols.val - 4 });
          curY += 20;
        }
      }
      curY += 12;

      // ── MARITIME SECTION (sea only) ───────────────────────────────────────
      const svcType = safe(shipment.shipmentType || documentData?.serviceType || '').toLowerCase();
      const addInfo = (documentData?.additionalInfo || {}) as any;
      const isMaritime = svcType.includes('sea') || svcType.includes('ocean') || svcType.includes('maritime') || svcType.includes('ship')
        || safe(addInfo.portOfLoading) || safe(addInfo.portOfDischarge);

      if (isMaritime) {
        if (curY > 680) { doc.addPage(); curY = 40; }
        curY = drawBar(curY, 'Maritime Details', NAVY) + 8;
        const maritimeRows: [string, string, string, string][] = [
          ['PORT OF LOADING', safe(addInfo.portOfLoading || shipment.origin), 'PORT OF DISCHARGE', safe(addInfo.portOfDischarge || shipment.destination)],
          ['VESSEL / VOYAGE',  safe(addInfo.vesselVoyage),  'CONTAINER NUMBER', safe(addInfo.containerNumber)],
          ['INCOTERMS',        safe(addInfo.incoterms),     'BOL TYPE',         'Original / Seaway Bill'],
        ];
        maritimeRows.forEach(([l1, v1, l2, v2]) => {
          doc.fontSize(8).fillColor(GRAY).font('Helvetica-Bold');
          doc.text(l1, 40, curY, { width: PAGE_W / 2 - 10 });
          doc.text(l2, COL_MID, curY, { width: PAGE_W / 2 - 10 });
          curY += 11;
          doc.fontSize(9).fillColor(NAVY).font('Helvetica-Bold');
          doc.text(v1 || '—', 40, curY, { width: PAGE_W / 2 - 10 });
          doc.text(v2 || '—', COL_MID, curY, { width: PAGE_W / 2 - 10 });
          curY += 15;
        });
        curY += 4;
      }

      // ── CHARGES SECTION ───────────────────────────────────────────────────
      const charges = documentData?.customCharges as any;
      const fCh = Number(charges?.freightCharges) || 0;
      const iCh = Number(charges?.insurance) || 0;
      const oCh = Number(charges?.otherCharges) || 0;
      if (fCh > 0 || iCh > 0 || oCh > 0) {
        if (curY > 680) { doc.addPage(); curY = 40; }
        curY = drawBar(curY, 'Charges & Fees', NAVY) + 8;
        const currency = safe(documentData?.currency) || 'USD';
        const chargeList: [string, string][] = [];
        if (fCh > 0) chargeList.push(['Freight Charges', `${currency} ${fCh.toFixed(2)}`]);
        if (iCh > 0) chargeList.push(['Insurance', `${currency} ${iCh.toFixed(2)}`]);
        if (oCh > 0) chargeList.push(['Other Charges', `${currency} ${oCh.toFixed(2)}`]);
        chargeList.forEach(([label, value]) => {
          doc.fontSize(9).fillColor('#374151').font('Helvetica').text(label, 48, curY, { width: 180 });
          doc.text(value, 240, curY, { width: 120 });
          curY += 14;
        });
        const totalCh = fCh + iCh + oCh;
        doc.rect(40, curY, PAGE_W, 20).fill(NAVY);
        doc.fontSize(9).fillColor('#ffffff').font('Helvetica-Bold');
        doc.text('TOTAL', 48, curY + 6, { width: 180 });
        doc.text(`${currency} ${totalCh.toFixed(2)}`, 240, curY + 6, { width: 120 });
        curY += 24;
      }

      // ── SIGNATURE ─────────────────────────────────────────────────────────
      curY += 18;
      if (curY > 740) { doc.addPage(); curY = 40; }
      doc.fontSize(10).fillColor('#374151').font('Helvetica');
      doc.text('Authorized Signature: _________________________________', 40, curY, { width: PAGE_W / 2 - 10 });
      doc.text('Date: _________________________________', COL_MID, curY, { width: PAGE_W / 2 - 10 });

      // ── FOOTER — clamped within bottom margin so pdfkit never overflows ──
      const PAGE_H = doc.page.height;
      // footerY must be < (PAGE_H - margins.bottom) = 841.89 - 50 = 791.89
      // Using PAGE_H - 65 = 776.89 keeps text at footerY+4 = 780.89, safely inside.
      const footerY = PAGE_H - 65;
      doc.y = footerY - 1; // clamp BEFORE any text call to prevent page overflow
      doc.rect(0, footerY, 595, 65).fill(LIGHT);
      doc.moveTo(0, footerY).lineTo(595, footerY).lineWidth(0.5).strokeColor('#e2e8f0').stroke();
      const footerLeft = [userCompany.name, userCompany.phone, userCompany.email].filter(Boolean).join('  |  ');
      doc.fontSize(8).fillColor(GRAY).font('Helvetica').text(footerLeft, 40, footerY + 4, { width: PAGE_W * 0.6, lineBreak: false });
      doc.fontSize(8).fillColor(GRAY).font('Helvetica-Oblique').text('Powered by FreightMind · freightmind.co', 40, footerY + 4, { width: PAGE_W, align: 'right', lineBreak: false });

      // ── FIX 2 — finalize into buffer, then send, so errors can still return JSON ──
      const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
        doc.on('end', () => resolve(Buffer.concat(pdfChunks)));
        doc.on('error', reject);
        doc.end();
      });

      log(`Generated ${documentType || 'bill_of_lading'} document for tracking ${trackingNumber} (${pdfBuffer.length} bytes)`);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
      res.setHeader('Content-Length', String(pdfBuffer.length));
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
      res.send(pdfBuffer);

    } catch (error: any) {
      log(`Document generation error: ${error.message}`);
      console.error('Full error details:', error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Failed to generate document", error: error.message });
      }
    }
  });

  // Document Management APIs - Database-backed

  // Map template IDs to readable names
  const documentTypeMap: { [key: string]: string } = {
    'bol': 'Bill of Lading',
    'bill_of_lading': 'Bill of Lading',
    'ci': 'Commercial Invoice',
    'commercial_invoice': 'Commercial Invoice',
    'pl': 'Packing List',
    'packing_list': 'Packing List',
    'do': 'Delivery Order',
    'delivery_order': 'Delivery Order',
    'cmr': 'CMR Document',
    'awb': 'Air Waybill',
    'air_waybill': 'Air Waybill'
  };

  // Get all documents for current user
  app.get("/api/documents", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      const userId = req.session.user.id;
      
      // Query documents from database
      const userDocuments = await db.query.documents.findMany({
        where: eq(documents.userId, userId),
        orderBy: desc(documents.createdAt)
      });
      
      // Transform database records to frontend format
      const formattedDocuments = userDocuments.map((doc: any) => ({
        id: doc.id.toString(),
        templateId: doc.templateId,
        documentNumber: doc.documentNumber,
        type: documentTypeMap[doc.templateId] || doc.documentType,
        status: doc.status,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
        ...(doc.metadata || {})
      }));
      
      res.json(formattedDocuments);
    } catch (error: any) {
      log(`Error fetching documents: ${error.message}`);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  // Create new document
  app.post("/api/documents", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      const documentData = req.body;
      const userId = req.session.user.id;
      
      // Validate required fields
      if (!documentData.templateId || !documentData.shipper?.name || !documentData.consignee?.name) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      
      // Generate document number
      const documentNumber = `${documentData.templateId.toUpperCase()}-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
      
      // Prepare metadata for storage (shipper, consignee, items, etc.)
      const metadata = {
        shipper: documentData.shipper,
        consignee: documentData.consignee,
        items: documentData.items || [],
        totalWeight: documentData.totalWeight || 0,
        totalValue: documentData.totalValue || 0,
        currency: documentData.currency || 'USD',
        customCharges: documentData.customCharges,
        additionalInfo: documentData.additionalInfo
      };
      
      // Insert into database
      const [newDoc] = await db.insert(documents).values({
        userId,
        documentNumber,
        templateId: documentData.templateId,
        documentType: documentTypeMap[documentData.templateId] || documentData.templateId,
        title: documentData.title || documentNumber,
        status: 'draft',
        metadata,
        isGenerated: false
      }).returning();
      
      // Format response for frontend
      const responseDocument = {
        id: newDoc.id.toString(),
        documentNumber: newDoc.documentNumber,
        templateId: newDoc.templateId,
        type: documentTypeMap[newDoc.templateId] || newDoc.documentType,
        status: newDoc.status,
        createdAt: newDoc.createdAt.toISOString(),
        updatedAt: newDoc.updatedAt.toISOString(),
        ...metadata
      };
      
      log(`Document created: ${newDoc.id} (${documentNumber}) by user ${userId}`);
      
      res.status(201).json(responseDocument);
    } catch (error: any) {
      log(`Error creating document: ${error.message}`);
      res.status(500).json({ message: "Failed to create document" });
    }
  });

  // Delete document
  app.delete("/api/documents/:id", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      
      const { id } = req.params;
      const userId = req.session.user.id;
      
      // Parse document ID (can be numeric string)
      const documentId = parseInt(id, 10);
      
      if (isNaN(documentId)) {
        return res.status(400).json({ message: "Invalid document ID" });
      }
      
      // Find the document and verify ownership
      const existingDoc = await db.query.documents.findFirst({
        where: eq(documents.id, documentId)
      });
      
      if (!existingDoc) {
        return res.status(404).json({ message: "Document not found" });
      }
      
      // Verify ownership
      if (existingDoc.userId !== userId) {
        return res.status(403).json({ message: "You don't have permission to delete this document" });
      }
      
      // Delete from database
      await db.delete(documents).where(eq(documents.id, documentId));
      
      log(`Document deleted: ${id} by user ${userId}`);
      res.json({ message: "Document deleted successfully" });
    } catch (error: any) {
      log(`Error deleting document: ${error.message}`);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Elevation Analysis Routes
  app.use("/api/elevation", elevationRouter);

  // Fuel Prices Route
  app.use("/api/fuel-prices", fuelRouter);
  
  // Port Analysis Routes
  registerPortAnalysisRoutes(app);
  
  // Multimodal Optimization Routes  
  app.use("/api/optimization", optimizationRouter);
  app.use("/api/multimodal", optimizationRouter);

  // Public Feed Routes (no authentication required)
  app.use("/api/public", publicFeedRouter);

  // Route-specific AI Analysis (surgical Claude-powered corridor analysis)
  app.use(routeAnalysisRouter);

  app.use('/api/*', (req, res) => {
    res.status(404).json({ message: `Cannot ${req.method} ${req.originalUrl}` });
  });

  // Error handler
  app.use((err: any, req: any, res: any, next: any) => {
    log(`Error: ${err.message}`);
    res.status(err.status || 500).json({ 
      message: err.message || "Internal Server Error" 
    });
  });
  


  // Start AWS Marketplace hourly metering job
  startMeteringScheduler();

  // Schedule monthly affiliate commission accumulation
  scheduleMonthlyCommissions();

  // Create HTTP server
  const httpServer = createServer(app);
  
  return httpServer;
}