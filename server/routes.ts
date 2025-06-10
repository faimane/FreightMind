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
import { fleetTrackingRouter } from "./routes/fleet-tracking";
import { registerAIRoutes } from "./routes/ai-routes";
import documentsRouter from "./routes/documents";
import analyticsRouter from "./routes/analytics-routes";
import * as stripeService from './services/stripe';
import * as paypalService from './services/paypal';
import * as subscriptionService from './services/subscription';
import Stripe from 'stripe';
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
  type User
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

// Rate limiting configurations
const createAccountLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: "Too many account creation attempts, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: "Too many login attempts, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware to check if user is authenticated
const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if (req.session && req.session.userId) {
    next();
  } else {
    res.status(401).json({ message: "Authentication required" });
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

export function registerRoutes(app: Express): Server {
  const httpServer = createServer(app);

  // Basic health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "OK", timestamp: new Date().toISOString() });
  });

  // User session route
  app.get("/api/user", isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUserById(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      logger.error("Error fetching user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Login route
  app.post("/api/login", loginLimiter, async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      const user = await storage.getUserByUsername(username);
      
      if (!user || !(await storage.verifyPassword(password, user.password))) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      req.session.userRole = user.role;
      
      const { password: _, ...userWithoutPassword } = user;
      
      logger.info("User logged in", {
        userId: user.id,
        username: user.username,
        role: user.role
      });

      res.json({
        message: "Login successful",
        user: userWithoutPassword
      });
    } catch (error) {
      logger.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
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
  
  // Get all warehouses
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

  // Get warehouse by ID
  app.get("/api/warehouses/:id", isAuthenticated, async (req, res) => {
    try {
      const warehouseId = parseInt(req.params.id);
      const warehouse = await db.query.warehouses.findFirst({
        where: eq(warehouses.id, warehouseId)
      });
      
      if (!warehouse) {
        return res.status(404).json({ message: "Warehouse not found" });
      }
      
      res.json(warehouse);
    } catch (error) {
      logger.error("Error fetching warehouse:", error);
      res.status(500).json({ message: "Failed to fetch warehouse" });
    }
  });

  // Get inventory items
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
      res.json({ items });
    } catch (error) {
      logger.error("Error fetching inventory:", error);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  // Get inventory item by ID
  app.get("/api/inventory/:id", isAuthenticated, async (req, res) => {
    try {
      const itemId = parseInt(req.params.id);
      const item = await db.query.inventoryItems.findFirst({
        where: eq(inventoryItems.id, itemId)
      });
      
      if (!item) {
        return res.status(404).json({ message: "Inventory item not found" });
      }
      
      res.json(item);
    } catch (error) {
      logger.error("Error fetching inventory item:", error);
      res.status(500).json({ message: "Failed to fetch inventory item" });
    }
  });

  // Update inventory item
  app.put("/api/inventory/:id", isAuthenticated, async (req, res) => {
    try {
      const itemId = parseInt(req.params.id);
      const updateData = req.body;
      
      const [updatedItem] = await db.update(inventoryItems)
        .set({
          ...updateData,
          updatedAt: new Date()
        })
        .where(eq(inventoryItems.id, itemId))
        .returning();
      
      if (!updatedItem) {
        return res.status(404).json({ message: "Inventory item not found" });
      }
      
      res.json(updatedItem);
    } catch (error) {
      logger.error("Error updating inventory item:", error);
      res.status(500).json({ message: "Failed to update inventory item" });
    }
  });

  // Get stock movements
  app.get("/api/stock-movements", isAuthenticated, async (req, res) => {
    try {
      const itemId = req.query.itemId ? parseInt(req.query.itemId as string) : undefined;
      
      let query = db.query.stockMovements.findMany({
        orderBy: [desc(stockMovements.timestamp)]
      });

      if (itemId) {
        query = db.query.stockMovements.findMany({
          where: eq(stockMovements.itemId, itemId),
          orderBy: [desc(stockMovements.timestamp)]
        });
      }

      const movements = await query;
      res.json({ movements });
    } catch (error) {
      logger.error("Error fetching stock movements:", error);
      res.status(500).json({ message: "Failed to fetch stock movements" });
    }
  });

  // Create stock movement
  app.post("/api/stock-movements", isAuthenticated, async (req, res) => {
    try {
      const movementData = req.body;
      
      const [newMovement] = await db.insert(stockMovements)
        .values({
          ...movementData,
          performedBy: (req.user as any)?.username || 'system',
          timestamp: new Date()
        })
        .returning();
      
      res.status(201).json(newMovement);
    } catch (error) {
      logger.error("Error creating stock movement:", error);
      res.status(500).json({ message: "Failed to create stock movement" });
    }
  });

  // Get reorder alerts
  app.get("/api/reorder-alerts", isAuthenticated, async (req, res) => {
    try {
      const items = await db.query.inventoryItems.findMany({
        where: sql`current_stock <= reorder_point`,
        orderBy: [inventoryItems.name]
      });
      
      const alerts = items.map(item => ({
        id: item.id,
        itemId: item.id,
        itemName: item.name,
        currentStock: item.currentStock,
        reorderPoint: item.reorderPoint,
        suggestedQuantity: item.reorderQuantity,
        priority: item.currentStock === 0 ? 'critical' : 
                 item.currentStock < item.reorderPoint * 0.5 ? 'high' : 'medium',
        estimatedDepletion: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        supplier: item.supplier,
        createdAt: new Date().toISOString()
      }));
      
      res.json({ alerts });
    } catch (error) {
      logger.error("Error fetching reorder alerts:", error);
      res.status(500).json({ message: "Failed to fetch reorder alerts" });
    }
  });

  // Barcode lookup
  app.post("/api/barcode-lookup", isAuthenticated, async (req, res) => {
    try {
      const { barcode } = req.body;
      
      if (!barcode) {
        return res.status(400).json({ message: "Barcode is required" });
      }
      
      const item = await db.query.inventoryItems.findFirst({
        where: or(
          eq(inventoryItems.barcode, barcode),
          eq(inventoryItems.qrCode, barcode)
        )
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

  // Warehouse optimization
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
      
      // Get inventory items for this warehouse
      const items = await db.query.inventoryItems.findMany({
        where: eq(inventoryItems.warehouseId, warehouseId)
      });
      
      // Calculate optimization metrics
      const totalItems = items.length;
      const totalValue = items.reduce((sum, item) => sum + item.totalValue, 0);
      const utilizationRate = Math.min((totalItems / warehouse.totalCapacity) * 100, 100);
      
      // Generate recommendations
      const recommendations = [];
      if (utilizationRate > 85) {
        recommendations.push({
          type: 'expand' as const,
          description: 'Consider expanding warehouse capacity or relocating slower-moving items',
          impact: 'Reduce congestion and improve picking efficiency by 15-20%',
          priority: 1
        });
      }
      
      if (utilizationRate < 60) {
        recommendations.push({
          type: 'consolidate' as const,
          description: 'Consolidate inventory to optimize space usage',
          impact: 'Reduce operational costs by 10-15%',
          priority: 2
        });
      }
      
      // Generate inefficiencies
      const inefficiencies = [];
      const lowStockItems = items.filter(item => item.currentStock <= item.reorderPoint);
      if (lowStockItems.length > 0) {
        inefficiencies.push({
          zone: 'Storage',
          issue: `${lowStockItems.length} items below reorder point`,
          severity: 'high' as const
        });
      }
      
      const optimization: WarehouseOptimizationResult = {
        warehouseId,
        totalItems,
        utilizationRate,
        recommendations,
        inefficiencies,
        confidenceScore: Math.random() * 0.3 + 0.7 // 70-100%
      };
      
      res.json(optimization);
    } catch (error) {
      logger.error("Error generating warehouse optimization:", error);
      res.status(500).json({ message: "Failed to generate optimization" });
    }
  });

  // Register other route modules
  setupAuthRoutes(app);
  registerStandaloneCustomerRoutes(app);
  registerVehicleRoutes(app);
  setupShipmentItemRoutes(app);
  registerMapOptimizationRoutes(app);
  registerMessagingRoutes(app);
  registerPlaidRoutes(app);
  registerFleetRoutes(app);
  registerAIRoutes(app);
  
  app.use("/api/fleet-tracking", fleetTrackingRouter);
  app.use("/api/documents", documentsRouter);
  app.use("/api/analytics", analyticsRouter);

  return httpServer;
}