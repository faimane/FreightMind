import type { Express, Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import { logger } from "./middleware/logger";
import { db } from "../db";
import { inventoryItems, warehouses } from "../shared/schema";
import { eq, desc, sql } from "drizzle-orm";

// Middleware to check if user is authenticated
const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if (req.session && req.session.userId) {
    next();
  } else {
    res.status(401).json({ message: "Authentication required" });
  }
};

export function registerWarehouseRoutes(app: Express) {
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

  // Create new warehouse
  app.post("/api/warehouses", isAuthenticated, async (req, res) => {
    try {
      const { name, location, capacity, manager, contact, description } = req.body;
      
      if (!name || !location) {
        return res.status(400).json({ message: "Name and location are required" });
      }
      
      const [newWarehouse] = await db.insert(warehouses).values({
        name,
        location,
        capacity: capacity ? parseInt(capacity) : null,
        manager: manager || null,
        contact: contact || null,
        description: description || null,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      }).returning();
      
      res.status(201).json(newWarehouse);
    } catch (error) {
      logger.error("Error creating warehouse:", error);
      res.status(500).json({ message: "Failed to create warehouse" });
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
      
      // Transform the data to match expected format
      const transformedItems = items.map(item => ({
        ...item,
        currentStock: item.quantity || 0,
        reorderPoint: 10, // Default values for advanced features
        reorderQuantity: 50,
        totalValue: item.quantity * 25.99, // Calculated total value
        supplier: "Default Supplier",
        status: item.quantity > 10 ? 'in_stock' : item.quantity > 0 ? 'low_stock' : 'out_of_stock',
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

  // Get stock movements (mock data for now)
  app.get("/api/stock-movements", isAuthenticated, async (req, res) => {
    try {
      const itemId = req.query.itemId ? parseInt(req.query.itemId as string) : undefined;
      
      // Mock stock movements data
      const movements = [
        {
          id: 1,
          itemId: itemId || 1,
          type: "in",
          quantity: 50,
          previousStock: 0,
          newStock: 50,
          reason: "Initial stock",
          performedBy: "System",
          timestamp: new Date(),
          batchNumber: "B001",
          documentNumber: "DOC001"
        }
      ];
      
      res.json({ movements });
    } catch (error) {
      logger.error("Error fetching stock movements:", error);
      res.status(500).json({ message: "Failed to fetch stock movements" });
    }
  });

  // Create stock movement (mock for now)
  app.post("/api/stock-movements", isAuthenticated, async (req, res) => {
    try {
      const movementData = req.body;
      
      // Mock response
      const newMovement = {
        id: Date.now(),
        ...movementData,
        performedBy: "Current User",
        timestamp: new Date()
      };
      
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
        where: sql`quantity <= 10`, // Using existing quantity field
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

  // Barcode lookup
  app.post("/api/barcode-lookup", isAuthenticated, async (req, res) => {
    try {
      const { barcode } = req.body;
      
      if (!barcode) {
        return res.status(400).json({ message: "Barcode is required" });
      }
      
      // For now, find by ID extracted from barcode format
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
      const utilizationRate = Math.min((totalItems / (warehouse.capacity || 1000)) * 100, 100);
      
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
      const lowStockItems = items.filter(item => item.quantity <= 10);
      if (lowStockItems.length > 0) {
        inefficiencies.push({
          zone: 'Storage',
          issue: `${lowStockItems.length} items below reorder point`,
          severity: 'high' as const
        });
      }
      
      const optimization = {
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
}