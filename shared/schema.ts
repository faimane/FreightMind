import { pgTable, text, serial, integer, boolean, timestamp, date, decimal, real, uuid, index } from "drizzle-orm/pg-core";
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
  isDeleted: boolean("is_deleted").default(false).notNull(), // Soft delete flag
  deletedAt: timestamp("deleted_at"), // When the user was soft-deleted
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

// Locations for geocoding and map integration
export const locations = pgTable("locations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state"),
  country: text("country").notNull(),
  postalCode: text("postal_code"),
  formattedAddress: text("formatted_address").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  placeId: text("place_id"),
  locationType: text("location_type").notNull().default("geocoded"), // geocoded, warehouse, office, etc.
  isActive: boolean("is_active").notNull().default(true),
  metadata: text("metadata"), // Additional location data in JSON format
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertLocationSchema = createInsertSchema(locations, {
  name: (schema) => schema.min(2, "Name must be at least 2 characters"),
  address: (schema) => schema.min(3, "Address must be at least 3 characters"),
  city: (schema) => schema.min(2, "City must be at least 2 characters"),
  country: (schema) => schema.min(2, "Country must be at least 2 characters"),
  lat: (schema) => schema.refine(val => val >= -90 && val <= 90, "Latitude must be between -90 and 90"),
  lng: (schema) => schema.refine(val => val >= -180 && val <= 180, "Longitude must be between -180 and 180"),
});

export type InsertLocation = z.infer<typeof insertLocationSchema>;
export type Location = typeof locations.$inferSelect;

// Map routes for transit paths
export const mapRoutes = pgTable("map_routes", {
  id: serial("id").primaryKey(),
  originLocationId: integer("origin_location_id").references(() => locations.id).notNull(),
  destinationLocationId: integer("destination_location_id").references(() => locations.id).notNull(),
  distance: real("distance"), // in km
  duration: integer("duration"), // in seconds
  polyline: text("polyline"), // Encoded polyline string for the route
  transportMode: text("transport_mode").notNull().default("driving"), // driving, walking, transit, etc.
  isActive: boolean("is_active").notNull().default(true),
  metadata: text("metadata"), // Additional route data in JSON format
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertMapRouteSchema = createInsertSchema(mapRoutes);
export type InsertMapRoute = z.infer<typeof insertMapRouteSchema>;
export type MapRoute = typeof mapRoutes.$inferSelect;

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
}, (table) => {
  return {
    // Add indexes for frequently queried fields
    warehouseIdIdx: index("idx_inventory_items_warehouse_id").on(table.warehouseId),
    categoryIdx: index("idx_inventory_items_category").on(table.category),
    nameIdx: index("idx_inventory_items_name").on(table.name),
  };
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
  // New location references
  originLocationId: integer("origin_location_id").references(() => locations.id),
  destinationLocationId: integer("destination_location_id").references(() => locations.id),
  status: text("status").notNull().default("pending"), // pending, in_transit, delivered, delayed, cancelled
  estimatedDelivery: date("estimated_delivery"),
  actualDelivery: date("actual_delivery"),
  shipmentType: text("shipment_type").notNull().default("standard"), // standard, express, priority, maritime, airfreight
  weight: real("weight"), // in kg
  dimensions: text("dimensions"), // stored as JSON string "length,width,height"
  notes: text("notes"),
  userId: integer("user_id").references(() => users.id).notNull(), // shipment creator/owner
  originWarehouseId: integer("origin_warehouse_id").references(() => warehouses.id),
  destinationWarehouseId: integer("destination_warehouse_id").references(() => warehouses.id),
  // Map route reference
  mapRouteId: integer("map_route_id").references(() => mapRoutes.id),
  isDeleted: boolean("is_deleted").default(false).notNull(), // Soft delete flag
  deletedAt: timestamp("deleted_at"), // When the shipment was soft-deleted
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    // Add indexes for frequently queried fields
    statusIdx: index("idx_shipments_status").on(table.status),
    userIdIdx: index("idx_shipments_user_id").on(table.userId),
    originLocationIdIdx: index("idx_shipments_origin_location_id").on(table.originLocationId),
    destinationLocationIdIdx: index("idx_shipments_destination_location_id").on(table.destinationLocationId),
    isDeletedIdx: index("idx_shipments_is_deleted").on(table.isDeleted),
  };
});

export const insertShipmentSchema = createInsertSchema(shipments, {
  origin: (schema) => schema.min(2, "Origin must be at least 2 characters"),
  destination: (schema) => schema.min(2, "Destination must be at least 2 characters"),
  shipmentType: (schema) => schema.min(1, "Shipment type is required"),
  estimatedDelivery: (schema) => schema.transform((val) => {
    if (typeof val === 'string') {
      // Convert string date to Date object
      const date = new Date(val);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }
    return val; // Return as is if already a Date or invalid string
  }).optional(),
  weight: (schema) => schema.optional(),
  dimensions: (schema) => schema.optional(),
  notes: (schema) => schema.optional(),
  originWarehouseId: (schema) => schema.optional(),
  destinationWarehouseId: (schema) => schema.optional(),
  originLocationId: (schema) => schema.optional(),
  destinationLocationId: (schema) => schema.optional(),
  mapRouteId: (schema) => schema.optional(),
  status: (schema) => schema.default("pending"),
  actualDelivery: (schema) => schema.optional(),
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
  locationId: integer("location_id").references(() => locations.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => {
  return {
    // Add indexes for frequently queried fields
    shipmentIdIdx: index("idx_shipment_status_updates_shipment_id").on(table.shipmentId),
    statusIdx: index("idx_shipment_status_updates_status").on(table.status),
    locationIdIdx: index("idx_shipment_status_updates_location_id").on(table.locationId),
    createdAtIdx: index("idx_shipment_status_updates_created_at").on(table.createdAt),
  };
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
}, (table) => {
  return {
    // Add indexes for frequently queried fields
    userIdIdx: index("idx_activities_user_id").on(table.userId),
    entityTypeIdx: index("idx_activities_entity_type").on(table.entityType),
    createdAtIdx: index("idx_activities_created_at").on(table.createdAt),
    // Composite index for efficiently querying by entity type and ID together
    entityIdx: index("idx_activities_entity").on(table.entityType, table.entityId),
  };
});

export const insertActivitySchema = createInsertSchema(activities, {
  type: (schema) => schema.min(2, "Type must be at least 2 characters"),
  description: (schema) => schema.min(2, "Description must be at least 2 characters"),
});

export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;

// User devices for device linking
export const userDevices = pgTable("user_devices", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  deviceId: text("device_id").notNull(),
  deviceName: text("device_name").notNull(),
  deviceType: text("device_type").notNull(), // mobile, desktop, tablet, etc.
  browser: text("browser"),
  os: text("os"),
  ipAddress: text("ip_address"),
  lastLogin: timestamp("last_login").defaultNow().notNull(),
  isVerified: boolean("is_verified").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUserDeviceSchema = createInsertSchema(userDevices, {
  deviceId: (schema) => schema.min(1, "Device ID is required"),
  deviceName: (schema) => schema.min(1, "Device name is required"),
  deviceType: (schema) => schema.min(1, "Device type is required"),
});

export type InsertUserDevice = z.infer<typeof insertUserDeviceSchema>;
export type UserDevice = typeof userDevices.$inferSelect;

// Tokens for email verification, password reset, and device linking
export const tokens = pgTable("tokens", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  token: text("token").notNull().unique(),
  type: text("type").notNull(), // verification, password_reset, device_linking
  expires: timestamp("expires").notNull(),
  deviceId: text("device_id"), // Only for device linking tokens
  used: boolean("used").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTokenSchema = createInsertSchema(tokens, {
  token: (schema) => schema.min(10, "Token must be at least 10 characters"),
  type: (schema) => schema.refine(
    val => ['verification', 'password_reset', 'device_linking'].includes(val),
    "Type must be one of: verification, password_reset, device_linking"
  ),
});

export type InsertToken = z.infer<typeof insertTokenSchema>;
export type Token = typeof tokens.$inferSelect;

// Shipment Location Updates for real-time tracking
export const shipmentLocationUpdates = pgTable("shipment_location_updates", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").notNull().references(() => shipments.id),
  userId: integer("user_id").references(() => users.id),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  accuracy: real("accuracy"),
  altitude: real("altitude"),
  heading: real("heading"),
  speed: real("speed"),
  locationSource: text("location_source").default("manual"), // manual, device_gps, tracking_device
  deviceId: text("device_id"), // For tracking specific devices
  notes: text("notes"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
}, table => ({
  shipmentIdIdx: index("idx_shipment_location_updates_shipment_id").on(table.shipmentId),
  userIdIdx: index("idx_shipment_location_updates_user_id").on(table.userId),
  timestampIdx: index("idx_shipment_location_updates_timestamp").on(table.timestamp),
}));

export const insertShipmentLocationUpdateSchema = createInsertSchema(shipmentLocationUpdates, {
  latitude: (schema) => schema.refine(val => val >= -90 && val <= 90, "Latitude must be between -90 and 90"),
  longitude: (schema) => schema.refine(val => val >= -180 && val <= 180, "Longitude must be between -180 and 180"),
});

export type InsertShipmentLocationUpdate = z.infer<typeof insertShipmentLocationUpdateSchema>;
export type ShipmentLocationUpdate = typeof shipmentLocationUpdates.$inferSelect;

// Define all relations after all tables are defined to avoid circular dependencies
export const usersRelations = relations(users, ({ many }) => ({
  shipments: many(shipments),
  devices: many(userDevices),
  tokens: many(tokens),
  locationUpdates: many(shipmentLocationUpdates),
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
  originLocation: one(locations, {
    fields: [shipments.originLocationId],
    references: [locations.id],
  }),
  destinationLocation: one(locations, {
    fields: [shipments.destinationLocationId],
    references: [locations.id],
  }),
  mapRoute: one(mapRoutes, {
    fields: [shipments.mapRouteId],
    references: [mapRoutes.id],
  }),
  shipmentItems: many(shipmentItems),
  statusUpdates: many(shipmentStatusUpdates),
  locationUpdates: many(shipmentLocationUpdates),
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
  location: one(locations, {
    fields: [shipmentStatusUpdates.locationId],
    references: [locations.id],
  }),
}));

export const activitiesRelations = relations(activities, ({ one }) => ({
  user: one(users, {
    fields: [activities.userId],
    references: [users.id],
  }),
}));

export const userDevicesRelations = relations(userDevices, ({ one }) => ({
  user: one(users, {
    fields: [userDevices.userId],
    references: [users.id],
  }),
}));

export const tokensRelations = relations(tokens, ({ one }) => ({
  user: one(users, {
    fields: [tokens.userId],
    references: [users.id],
  }),
}));

export const locationsRelations = relations(locations, ({ many }) => ({
  originRoutes: many(mapRoutes, { relationName: "originLocation" }),
  destinationRoutes: many(mapRoutes, { relationName: "destinationLocation" }),
  originShipments: many(shipments, { relationName: "originLocation" }),
  destinationShipments: many(shipments, { relationName: "destinationLocation" }),
  statusUpdates: many(shipmentStatusUpdates, { relationName: "location" }),
}));

export const mapRoutesRelations = relations(mapRoutes, ({ one, many }) => ({
  originLocation: one(locations, {
    fields: [mapRoutes.originLocationId],
    references: [locations.id],
    relationName: "originLocation",
  }),
  destinationLocation: one(locations, {
    fields: [mapRoutes.destinationLocationId],
    references: [locations.id],
    relationName: "destinationLocation",
  }),
  shipments: many(shipments),
}));

export const shipmentLocationUpdatesRelations = relations(shipmentLocationUpdates, ({ one }) => ({
  shipment: one(shipments, {
    fields: [shipmentLocationUpdates.shipmentId],
    references: [shipments.id],
  }),
  user: one(users, {
    fields: [shipmentLocationUpdates.userId],
    references: [users.id],
  }),
}));
