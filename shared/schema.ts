import { pgTable, text, serial, integer, boolean, timestamp, date, decimal, real, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Users & Authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("user"), // admin, warehouse_staff, driver, user
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users, {
  username: (schema) => schema.min(3, "Username must be at least 3 characters"),
  password: (schema) => schema.min(6, "Password must be at least 6 characters"),
  email: (schema) => schema.email("Must provide a valid email"),
  fullName: (schema) => schema.min(2, "Full name must be at least 2 characters"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Warehouses
export const warehouses = pgTable("warehouses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  capacity: real("capacity").notNull(), // in cubic meters
  usedSpace: real("used_space").notNull().default(0), // in cubic meters
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertWarehouseSchema = createInsertSchema(warehouses, {
  name: (schema) => schema.min(2, "Name must be at least 2 characters"),
  location: (schema) => schema.min(2, "Location must be at least 2 characters"),
  capacity: (schema) => schema.positive("Capacity must be a positive number"),
});

export type InsertWarehouse = z.infer<typeof insertWarehouseSchema>;
export type Warehouse = typeof warehouses.$inferSelect;

// Inventory Items
export const inventoryItems = pgTable("inventory_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"),
  quantity: integer("quantity").notNull().default(0),
  unitWeight: real("unit_weight"), // in kg
  dimensions: text("dimensions"), // stored as JSON string "length,width,height"
  warehouseId: integer("warehouse_id").references(() => warehouses.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertInventoryItemSchema = createInsertSchema(inventoryItems, {
  name: (schema) => schema.min(2, "Name must be at least 2 characters"),
  quantity: (schema) => schema.nonnegative("Quantity must not be negative"),
});

export type InsertInventoryItem = z.infer<typeof insertInventoryItemSchema>;
export type InventoryItem = typeof inventoryItems.$inferSelect;

// Shipments
export const shipments = pgTable("shipments", {
  id: serial("id").primaryKey(),
  trackingNumber: text("tracking_number").notNull().unique(),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  status: text("status").notNull().default("pending"), // pending, in_transit, delivered, delayed, cancelled
  estimatedDelivery: date("estimated_delivery"),
  actualDelivery: date("actual_delivery"),
  shipmentType: text("shipment_type").notNull().default("standard"), // standard, express, priority
  weight: real("weight"), // in kg
  dimensions: text("dimensions"), // stored as JSON string "length,width,height"
  notes: text("notes"),
  userId: integer("user_id").references(() => users.id).notNull(), // shipment creator/owner
  originWarehouseId: integer("origin_warehouse_id").references(() => warehouses.id),
  destinationWarehouseId: integer("destination_warehouse_id").references(() => warehouses.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertShipmentSchema = createInsertSchema(shipments, {
  origin: (schema) => schema.min(2, "Origin must be at least 2 characters"),
  destination: (schema) => schema.min(2, "Destination must be at least 2 characters"),
});

export type InsertShipment = z.infer<typeof insertShipmentSchema>;
export type Shipment = typeof shipments.$inferSelect;

// Shipment Items
export const shipmentItems = pgTable("shipment_items", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
  inventoryItemId: integer("inventory_item_id").references(() => inventoryItems.id).notNull(),
  quantity: integer("quantity").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertShipmentItemSchema = createInsertSchema(shipmentItems, {
  quantity: (schema) => schema.positive("Quantity must be a positive number"),
});

export type InsertShipmentItem = z.infer<typeof insertShipmentItemSchema>;
export type ShipmentItem = typeof shipmentItems.$inferSelect;

// Shipment Status Updates
export const shipmentStatusUpdates = pgTable("shipment_status_updates", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
  status: text("status").notNull(),
  location: text("location"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertShipmentStatusUpdateSchema = createInsertSchema(shipmentStatusUpdates, {
  status: (schema) => schema.min(2, "Status must be at least 2 characters"),
});

export type InsertShipmentStatusUpdate = z.infer<typeof insertShipmentStatusUpdateSchema>;
export type ShipmentStatusUpdate = typeof shipmentStatusUpdates.$inferSelect;

// Activities
export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // shipment_created, shipment_updated, inventory_added, etc.
  description: text("description").notNull(),
  entityId: integer("entity_id"), // ID of the related entity (shipment, inventory item, etc.)
  entityType: text("entity_type"), // shipment, inventory, warehouse, etc.
  userId: integer("user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertActivitySchema = createInsertSchema(activities, {
  type: (schema) => schema.min(2, "Type must be at least 2 characters"),
  description: (schema) => schema.min(2, "Description must be at least 2 characters"),
});

export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;

// Define all relations after all tables are defined to avoid circular dependencies
export const usersRelations = relations(users, ({ many }) => ({
  shipments: many(shipments),
}));

export const warehousesRelations = relations(warehouses, ({ many }) => ({
  inventoryItems: many(inventoryItems),
  originShipments: many(shipments, { relationName: "originWarehouse" }),
  destinationShipments: many(shipments, { relationName: "destinationWarehouse" }),
}));

export const inventoryItemsRelations = relations(inventoryItems, ({ one, many }) => ({
  warehouse: one(warehouses, {
    fields: [inventoryItems.warehouseId],
    references: [warehouses.id],
  }),
  shipmentItems: many(shipmentItems),
}));

export const shipmentsRelations = relations(shipments, ({ one, many }) => ({
  user: one(users, {
    fields: [shipments.userId],
    references: [users.id],
  }),
  originWarehouse: one(warehouses, {
    fields: [shipments.originWarehouseId],
    references: [warehouses.id],
    relationName: "originWarehouse",
  }),
  destinationWarehouse: one(warehouses, {
    fields: [shipments.destinationWarehouseId],
    references: [warehouses.id],
    relationName: "destinationWarehouse",
  }),
  shipmentItems: many(shipmentItems),
  statusUpdates: many(shipmentStatusUpdates),
}));

export const shipmentItemsRelations = relations(shipmentItems, ({ one }) => ({
  shipment: one(shipments, {
    fields: [shipmentItems.shipmentId],
    references: [shipments.id],
  }),
  inventoryItem: one(inventoryItems, {
    fields: [shipmentItems.inventoryItemId],
    references: [inventoryItems.id],
  }),
}));

export const shipmentStatusUpdatesRelations = relations(shipmentStatusUpdates, ({ one }) => ({
  shipment: one(shipments, {
    fields: [shipmentStatusUpdates.shipmentId],
    references: [shipments.id],
  }),
}));

export const activitiesRelations = relations(activities, ({ one }) => ({
  user: one(users, {
    fields: [activities.userId],
    references: [users.id],
  }),
}));