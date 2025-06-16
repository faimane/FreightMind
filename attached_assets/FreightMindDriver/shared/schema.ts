import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  decimal,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Session storage table - mandatory for Replit Auth
export const sessions = pgTable("sessions", {
  sid: varchar("sid").primaryKey(),
  sess: jsonb("sess").notNull(),
  expire: timestamp("expire").notNull(),
});

// User storage table - mandatory for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  driverLicense: varchar("driver_license"),
  phoneNumber: varchar("phone_number"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Driver profiles extending users
export const drivers = pgTable("drivers", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  vehicleType: varchar("vehicle_type"),
  vehicleNumber: varchar("vehicle_number"),
  licenseNumber: varchar("license_number"),
  phone: varchar("phone"),
  status: varchar("status").default("active"),
  currentLat: decimal("current_lat"),
  currentLng: decimal("current_lng"),
  currentLocation: jsonb("current_location"), // {lat, lng, timestamp}
  isOnDuty: boolean("is_on_duty").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Shipments table
export const shipments = pgTable("shipments", {
  id: serial("id").primaryKey(),
  shipmentId: varchar("shipment_id").unique().notNull(),
  driverId: integer("driver_id").references(() => drivers.id),
  origin: varchar("origin").notNull(),
  destination: varchar("destination").notNull(),
  pickupDate: timestamp("pickup_date"),
  deliveryDate: timestamp("delivery_date"),
  estimatedDelivery: timestamp("estimated_delivery"),
  status: varchar("status").default("assigned"), // assigned, picked_up, in_transit, delivered, cancelled
  cargo: jsonb("cargo"), // {description, weight, dimensions, value}
  route: jsonb("route"), // Google Maps route data
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// GPS tracking table
export const gpsTracking = pgTable("gps_tracking", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").references(() => drivers.id).notNull(),
  shipmentId: integer("shipment_id").references(() => shipments.id),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  speed: decimal("speed", { precision: 5, scale: 2 }),
  heading: decimal("heading", { precision: 5, scale: 2 }),
  accuracy: decimal("accuracy", { precision: 5, scale: 2 }),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Documents table
export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
  driverId: integer("driver_id").references(() => drivers.id),
  documentType: varchar("document_type").notNull(), // bill_of_lading, commercial_invoice, etc.
  fileName: varchar("file_name").notNull(),
  filePath: varchar("file_path").notNull(),
  fileSize: integer("file_size"),
  mimeType: varchar("mime_type"),
  metadata: jsonb("metadata"), // Document-specific data
  createdAt: timestamp("created_at").defaultNow(),
});

// Proof of Delivery table
export const proofOfDelivery = pgTable("proof_of_delivery", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
  driverId: integer("driver_id").references(() => drivers.id).notNull(),
  imagePath: varchar("image_path"),
  signaturePath: varchar("signature_path"),
  recipientName: varchar("recipient_name"),
  recipientTitle: varchar("recipient_title"),
  deliveryNotes: text("delivery_notes"),
  deliveredAt: timestamp("delivered_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one }) => ({
  driver: one(drivers, {
    fields: [users.id],
    references: [drivers.userId],
  }),
}));

export const driversRelations = relations(drivers, ({ one, many }) => ({
  user: one(users, {
    fields: [drivers.userId],
    references: [users.id],
  }),
  shipments: many(shipments),
  gpsTracking: many(gpsTracking),
  documents: many(documents),
  proofOfDelivery: many(proofOfDelivery),
}));

export const shipmentsRelations = relations(shipments, ({ one, many }) => ({
  driver: one(drivers, {
    fields: [shipments.driverId],
    references: [drivers.id],
  }),
  documents: many(documents),
  gpsTracking: many(gpsTracking),
  proofOfDelivery: many(proofOfDelivery),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  shipment: one(shipments, {
    fields: [documents.shipmentId],
    references: [shipments.id],
  }),
  driver: one(drivers, {
    fields: [documents.driverId],
    references: [drivers.id],
  }),
}));

export const gpsTrackingRelations = relations(gpsTracking, ({ one }) => ({
  driver: one(drivers, {
    fields: [gpsTracking.driverId],
    references: [drivers.id],
  }),
  shipment: one(shipments, {
    fields: [gpsTracking.shipmentId],
    references: [shipments.id],
  }),
}));

export const proofOfDeliveryRelations = relations(proofOfDelivery, ({ one }) => ({
  shipment: one(shipments, {
    fields: [proofOfDelivery.shipmentId],
    references: [shipments.id],
  }),
  driver: one(drivers, {
    fields: [proofOfDelivery.driverId],
    references: [drivers.id],
  }),
}));

// Type exports
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type Driver = typeof drivers.$inferSelect;
export type InsertDriver = typeof drivers.$inferInsert;
export type Shipment = typeof shipments.$inferSelect;
export type InsertShipment = typeof shipments.$inferInsert;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;
export type GpsTracking = typeof gpsTracking.$inferSelect;
export type InsertGpsTracking = typeof gpsTracking.$inferInsert;
export type ProofOfDelivery = typeof proofOfDelivery.$inferSelect;
export type InsertProofOfDelivery = typeof proofOfDelivery.$inferInsert;
