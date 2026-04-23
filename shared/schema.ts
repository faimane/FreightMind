import { pgTable, text, serial, integer, boolean, timestamp, date, decimal, real, uuid, index, json, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Route Segments for detailed route information
export const routeSegments = pgTable("route_segments", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").notNull().references(() => shipments.id, { onDelete: "cascade" }),
  seq: integer("seq").notNull(),
  startLat: real("start_lat").notNull(),
  startLng: real("start_lng").notNull(),
  endLat: real("end_lat").notNull(),
  endLng: real("end_lng").notNull(),
  distanceM: integer("distance_m").notNull(),
  durationS: integer("duration_s").notNull(),
  trafficDelayS: integer("traffic_delay_s").default(0),
  elevationGainM: integer("elevation_gain_m").default(0),
  elevationLossM: integer("elevation_loss_m").default(0),
  weather: jsonb("weather"), // {tempK, wind, precip, description}
  polyline: text("polyline"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  shipmentSeqIdx: index("idx_route_segments_shipment_seq").on(table.shipmentId, table.seq),
}));

export const insertRouteSegmentSchema = createInsertSchema(routeSegments);
export type RouteSegment = typeof routeSegments.$inferSelect;
export type InsertRouteSegment = z.infer<typeof insertRouteSegmentSchema>;

// Invoices for billing
export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").references(() => shipments.id, { onDelete: "set null" }),
  paypalOrderId: text("paypal_order_id"),
  invoiceNumber: text("invoice_number").unique(),
  amountCents: integer("amount_cents").notNull(),
  currency: text("currency").notNull(),
  taxCents: integer("tax_cents").default(0),
  totalCents: integer("total_cents").notNull(),
  s3Key: text("s3_key"),
  status: text("status").notNull().default("issued"), // issued, void, refunded
  issuedAt: timestamp("issued_at").defaultNow(),
  customerEmail: text("customer_email"),
  customerName: text("customer_name"),
}, (table) => ({
  paypalOrderIdx: index("idx_invoices_order").on(table.paypalOrderId),
}));

export const insertInvoiceSchema = createInsertSchema(invoices);
export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;

// Users & Authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password"), // Allow null for Firebase users
  email: text("email").notNull().unique(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("admin"), // admin (future: warehouse_staff, driver, client)
  firebaseUid: text("firebase_uid").unique(), // Firebase User ID for Google Auth
  
  // Extended profile fields
  companyName: text("company_name"),
  businessType: text("business_type"), // importer, exporter, carrier, broker, manufacturer, retailer
  phoneNumber: text("phone_number"),
  countryCode: text("country_code").default("+1"),
  preferredLanguage: text("preferred_language").default("en"),
  timeZone: text("time_zone").default("UTC"),
  currencyPreference: text("currency_preference").default("USD"),
  unitSystem: text("unit_system").default("metric"), // metric | imperial
  profileImageUrl: text("profile_image_url"), // User profile image URL
  
  // Notification preferences
  emailNotifications: boolean("email_notifications").default(true),
  smsNotifications: boolean("sms_notifications").default(false),
  pushNotifications: boolean("push_notifications").default(true),
  
  // Security settings
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
  emailVerified: boolean("email_verified").default(false),
  phoneVerified: boolean("phone_verified").default(false),
  
  // API access
  apiKey: text("api_key"),
  apiKeyCreatedAt: timestamp("api_key_created_at"),
  
  // Password reset
  resetPasswordToken: text("reset_password_token"),
  resetPasswordExpires: timestamp("reset_password_expires"),
  
  // Subscription & Trial Management
  isTrial: boolean("is_trial").default(true).notNull(), // Is user on free trial
  trialEndsAt: timestamp("trial_ends_at"), // When the trial expires
  reminderSent5d: timestamp("reminder_sent_5d"), // When 5-day reminder was sent
  reminderSent2d: timestamp("reminder_sent_2d"), // When 2-day reminder was sent
  reminderSentExpired: timestamp("reminder_sent_expired"), // When expiry email was sent
  isSubscribed: boolean("is_subscribed").default(false).notNull(), // Active subscription status
  stripeCustomerId: text("stripe_customer_id"), // Stripe customer ID
  stripeSubscriptionId: text("stripe_subscription_id"), // Stripe subscription ID
  subscriptionStatus: text("subscription_status").default("trial"), // trial, active, canceled, past_due
  subscriptionPlan: text("subscription_plan").default("starter"), // starter, pro, business, enterprise
  planFeatures: jsonb("plan_features"), // cached features snapshot
  subscriptionSource: text("subscription_source").default("direct"), // direct, stripe, paypal, aws_marketplace
  
  // AWS Marketplace Integration
  awsCustomerId: text("aws_customer_id"), // AWS Marketplace customer identifier
  awsProductCode: text("aws_product_code"), // AWS Marketplace product code
  awsAccountId: text("aws_account_id"), // AWS customer account ID
  awsFulfillmentStatus: text("aws_fulfillment_status"), // pending, fulfilled, cancelled

  // Acquisition & UTM tracking
  acquisitionSource: text("acquisition_source").default("organic"), // affiliate, aws_marketplace, linkedin, organic, referral, direct
  acquisitionDetail: text("acquisition_detail"),
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  referrerUrl: text("referrer_url"),

  isDeleted: boolean("is_deleted").default(false).notNull(), // Soft delete flag
  deletedAt: timestamp("deleted_at"), // When the user was soft-deleted
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Base schema using Drizzle
const baseInsertUserSchema = createInsertSchema(users, {
  username: (schema) => schema.min(3, "Username must be at least 3 characters"),
  password: (schema) => schema.min(6, "Password must be at least 6 characters").optional(),
  email: (schema) => schema.email("Must provide a valid email"),
  fullName: (schema) => schema.min(2, "Full name must be at least 2 characters"),
});

// Extended schema with invitation token
export const insertUserSchema = baseInsertUserSchema.extend({
  // Add invitation token for registration via invitation
  invitationToken: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Sessions table for express-session PostgreSQL store
export const sessions = pgTable("sessions", {
  sid: text("sid").primaryKey(),
  sess: jsonb("sess").notNull(),
  expire: timestamp("expire").notNull(),
}, (table) => ({
  expireIdx: index("idx_sessions_expire").on(table.expire),
}));

// Monthly Usage Tracking
export const userUsage = pgTable("user_usage", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  subscriptionId: integer("subscription_id"), // References userSubscriptions.id but without FK constraint to avoid circular dependency
  month: integer("month").notNull(), // 1-12
  year: integer("year").notNull(), // 2024, 2025, etc.
  shipmentsUsed: integer("shipments_used").notNull().default(0),
  shipmentsIncluded: integer("shipments_included").notNull(), // Cached from plan
  extraShipmentsPurchased: integer("extra_shipments_purchased").notNull().default(0),
  extraShipmentsUsed: integer("extra_shipments_used").notNull().default(0),
  warningNotificationSent: boolean("warning_notification_sent").notNull().default(false), // 80% quota
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUserUsageSchema = createInsertSchema(userUsage);

export type UserUsage = typeof userUsage.$inferSelect;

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
});

export type InsertWarehouse = z.infer<typeof insertWarehouseSchema>;
export type Warehouse = typeof warehouses.$inferSelect;

// Locations for geocoding and map integration
export const locations = pgTable("locations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  street: text("street"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  country: text("country"),
  postalCode: text("postal_code"),
  formattedAddress: text("formatted_address"),
  latitude: real("lat"),
  longitude: real("lng"),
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
  latitude: (schema) => schema.refine((val: number | null | undefined) => val === null || val === undefined || (val >= -90 && val <= 90), "Latitude must be between -90 and 90"),
  longitude: (schema) => schema.refine((val: number | null | undefined) => val === null || val === undefined || (val >= -180 && val <= 180), "Longitude must be between -180 and 180"),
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

// Inventory Items - matching actual database structure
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
  category: (schema) => schema.optional(),
});

export type InsertInventoryItem = z.infer<typeof insertInventoryItemSchema>;
export type InventoryItem = typeof inventoryItems.$inferSelect;

// Shipment Bookings (booking requests from regular users)
export const shipmentBookings = pgTable("shipment_bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(), // user who created the booking
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  // Location references
  originLocationId: integer("origin_location_id").references(() => locations.id),
  destinationLocationId: integer("destination_location_id").references(() => locations.id),
  requestedShipmentType: text("requested_shipment_type").notNull().default("standard"), // standard, express, priority, etc.
  weight: real("weight"), // in kg
  dimensions: text("dimensions"), // stored as JSON string "length,width,height"
  items: text("items"), // Description of items to be shipped
  specialRequirements: text("special_requirements"),
  requestedPickupDate: date("requested_pickup_date"),
  requestedDeliveryDate: date("requested_delivery_date"),
  status: text("status").notNull().default("pending"), // pending, approved, rejected, converted
  estimatedValue: real("estimated_value"), // Value of the shipment for insurance purposes
  // Contact information
  contactName: text("contact_name"),
  contactPhone: text("contact_phone"),
  contactEmail: text("contact_email"),
  // Budget constraints
  budgetRange: text("budget_range"), // JSON string with min and max budget
  // Timestamps
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    statusIdx: index("idx_shipment_bookings_status").on(table.status),
    userIdIdx: index("idx_shipment_bookings_user_id").on(table.userId),
    // Performance indices for booking feed ordering and pagination
    createdAtDescIdx: index("idx_shipment_bookings_created_at_desc").on(table.createdAt.desc(), table.id.desc()),
    userCreatedAtIdx: index("idx_shipment_bookings_user_created_at").on(table.userId, table.createdAt.desc(), table.id.desc()),
    statusCreatedAtIdx: index("idx_shipment_bookings_status_created_at").on(table.status, table.createdAt.desc()),
  };
});

export const insertShipmentBookingSchema = createInsertSchema(shipmentBookings, {
  origin: (schema) => schema.min(2, "Origin must be at least 2 characters"),
  destination: (schema) => schema.min(2, "Destination must be at least 2 characters"),
  requestedShipmentType: (schema) => schema.min(1, "Shipment type is required"),
  weight: (schema) => schema.optional(),
  dimensions: (schema) => schema.optional(),
  items: (schema) => schema.min(2, "Please describe the items to be shipped"),
  specialRequirements: (schema) => schema.optional(),
  requestedPickupDate: (schema) => schema.optional(),
  requestedDeliveryDate: (schema) => schema.optional(),
});

export type InsertShipmentBooking = z.infer<typeof insertShipmentBookingSchema>;
export type ShipmentBooking = typeof shipmentBookings.$inferSelect;

// Shipment Proposals (price quotes from admins/warehouse staff)
export const shipmentProposals = pgTable("shipment_proposals", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").references(() => shipmentBookings.id).notNull(),
  createdByUserId: integer("created_by_user_id").references(() => users.id).notNull(), // admin or warehouse staff who created the proposal
  proposedShipmentType: text("proposed_shipment_type").notNull(),
  proposedPrice: real("proposed_price").notNull(),
  estimatedPickupDate: date("estimated_pickup_date"),
  estimatedDeliveryDate: date("estimated_delivery_date").notNull(),
  carrier: text("carrier"), // Proposed carrier for the shipment
  vehicleType: text("vehicle_type"), // Proposed vehicle type
  notes: text("notes"), // Additional notes for the customer
  expiresAt: timestamp("expires_at"), // When the proposal expires
  status: text("status").notNull().default("pending"), // pending, accepted, rejected, expired
  acceptedAt: timestamp("accepted_at"),
  rejectedAt: timestamp("rejected_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    bookingIdIdx: index("idx_shipment_proposals_booking_id").on(table.bookingId),
    statusIdx: index("idx_shipment_proposals_status").on(table.status),
    createdByUserIdIdx: index("idx_shipment_proposals_created_by_user_id").on(table.createdByUserId),
  };
});

export const insertShipmentProposalSchema = createInsertSchema(shipmentProposals, {
  proposedShipmentType: (schema) => schema.min(1, "Proposed shipment type is required"),
  proposedPrice: (schema) => schema.positive("Price must be a positive number"),
  estimatedDeliveryDate: (schema) => schema.transform((val) => {
    if (typeof val === 'string') {
      const date = new Date(val);
      if (!isNaN(date.getTime())) return date;
    }
    return val;
  }),
  estimatedPickupDate: (schema) => schema.transform((val) => {
    if (typeof val === 'string') {
      const date = new Date(val);
      if (!isNaN(date.getTime())) return date;
    }
    return val;
  }).optional(),
  carrier: (schema) => schema.optional(),
  vehicleType: (schema) => schema.optional(),
  notes: (schema) => schema.optional(),
  expiresAt: (schema) => schema.optional(),
});

export type InsertShipmentProposal = z.infer<typeof insertShipmentProposalSchema>;
export type ShipmentProposal = typeof shipmentProposals.$inferSelect;

// Booking Likes
export const bookingLikes = pgTable("booking_likes", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").references(() => shipmentBookings.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => {
  return {
    bookingUserIdx: index("idx_booking_likes_booking_user").on(table.bookingId, table.userId),
  };
});

export const insertBookingLikeSchema = createInsertSchema(bookingLikes);
export type InsertBookingLike = z.infer<typeof insertBookingLikeSchema>;
export type BookingLike = typeof bookingLikes.$inferSelect;

// Booking Comments
export const bookingComments = pgTable("booking_comments", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").references(() => shipmentBookings.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    bookingIdIdx: index("idx_booking_comments_booking_id").on(table.bookingId),
  };
});

export const insertBookingCommentSchema = createInsertSchema(bookingComments, {
  content: (schema) => schema.min(1, "Comment content is required"),
});
export type InsertBookingComment = z.infer<typeof insertBookingCommentSchema>;
export type BookingComment = typeof bookingComments.$inferSelect;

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
  
  // Customer information fields
  customerName: text("customer_name"),
  customerEmail: text("customer_email"),
  customerPhone: text("customer_phone"),
  reference: text("reference"),
  
  // Detailed address fields
  originAddress: text("origin_address"),
  originCity: text("origin_city"),
  originCountry: text("origin_country"),
  destinationAddress: text("destination_address"),
  destinationCity: text("destination_city"),
  destinationCountry: text("destination_country"),
  
  // Additional shipment fields
  description: text("description"),
  declaredValue: real("declared_value"),
  priority: text("priority").default("medium"), // low, medium, high, urgent
  specialInstructions: text("special_instructions"),
  
  // Sea and Air Transport Port/Airport Information
  departurePort: text("departure_port"), // IATA code for airports, UN/LOCODE for seaports
  arrivalPort: text("arrival_port"), // IATA code for airports, UN/LOCODE for seaports
  transportMode: text("transport_mode").default("ground"), // ground, air, sea, multimodal
  
  userId: integer("user_id").references(() => users.id).notNull(), // shipment creator/owner
  customerId: integer("customer_id").references(() => customers.id), // customer reference
  originWarehouseId: integer("origin_warehouse_id").references(() => warehouses.id),
  destinationWarehouseId: integer("destination_warehouse_id").references(() => warehouses.id),
  // Map route reference
  mapRouteId: integer("map_route_id").references(() => mapRoutes.id),
  // Integration fields
  externalId: text("external_id"), // ID in the external system
  externalData: json("external_data"), // All other data from the external system
  // Vehicle & driver info
  vehicleType: text("vehicle_type"), // car, truck, motorcycle
  vehicleId: integer("vehicle_id"), // Specific vehicle ID if known
  assignedVehicleId: integer("assigned_vehicle_id").references(() => vehicles.id), // Currently assigned vehicle
  driverName: text("driver_name"), // Driver responsible for the shipment
  deliveryInstructions: text("delivery_instructions"), // Special instructions for the driver
  estimatedValue: real("estimated_value"), // Value of the shipment for insurance
  // Customer reference has already been defined above (line 257)
  // Booking reference - temporarily commented out due to missing columns in DB
  // bookingId: integer("booking_id").references(() => shipmentBookings.id), // If created from a booking
  // proposalId: integer("proposal_id").references(() => shipmentProposals.id), // If created from a proposal
  // price: real("price"), // Final agreed price - commented out as it doesn't exist in the DB
  // Schedule info for routes
  scheduledDate: timestamp("scheduled_date"),  // When the route is scheduled to begin
  // Delivery proof fields
  pickupProofUrl: text("pickup_proof_url"),
  pickupConfirmedAt: timestamp("pickup_confirmed_at"),
  pickupNotes: text("pickup_notes"),
  deliveryProofUrl: text("delivery_proof_url"),
  deliveryConfirmedAt: timestamp("delivery_confirmed_at"),
  deliveryRecipientName: text("delivery_recipient_name"),
  deliveryNotes: text("delivery_notes"),
  // Driver token — for secure, passwordless driver link sharing
  driverToken: text("driver_token"),
  driverTokenExpiresAt: timestamp("driver_token_expires_at"),
  // Real-time driver GPS tracking
  driverLat: decimal("driver_lat", { precision: 10, scale: 8 }),
  driverLng: decimal("driver_lng", { precision: 11, scale: 8 }),
  driverLastSeen: timestamp("driver_last_seen"),
  // Tracking fields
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
    customerIdIdx: index("idx_shipments_customer_id").on(table.customerId)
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
  customerId: (schema) => schema.optional(),
  status: (schema) => schema.default("pending"),
  actualDelivery: (schema) => schema.optional(),
  departurePort: (schema) => schema.optional(),
  arrivalPort: (schema) => schema.optional(),
  transportMode: (schema) => schema.optional(),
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

// Customer Metadata to store additional customer information
export const customerMetadata = pgTable("customer_metadata", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull().unique(),
  phone: text("phone"),
  city: text("city"),
  country: text("country"),
  companyName: text("company_name"),
  address: text("address"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index("idx_customer_metadata_user_id").on(table.userId),
  };
});

export const insertCustomerMetadataSchema = createInsertSchema(customerMetadata, {
  phone: (schema) => schema.nullable(),
  city: (schema) => schema.nullable(),
  country: (schema) => schema.nullable(),
  companyName: (schema) => schema.nullable(),
  address: (schema) => schema.nullable(),
  notes: (schema) => schema.nullable(),
});

export type InsertCustomerMetadata = z.infer<typeof insertCustomerMetadataSchema>;
export type CustomerMetadata = typeof customerMetadata.$inferSelect;

// Customers table for standalone customer entities (not just users)
export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  company: text("company"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  country: text("country"),
  postalCode: text("postal_code"),
  contactPerson: text("contact_person"),
  type: text("type").notNull().default("individual"), // individual, business, etc.
  notes: text("notes"),
  userId: integer("user_id").references(() => users.id), // Associated user account (optional)
  isActive: boolean("is_active").notNull().default(true),
  externalId: text("external_id"), // ID in external system
  externalSystemId: integer("external_system_id").references(() => integrationSystems.id), // Reference to the external system
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    nameIdx: index("idx_customers_name").on(table.name),
    emailIdx: index("idx_customers_email").on(table.email),
    userIdIdx: index("idx_customers_user_id").on(table.userId),
    externalIdIdx: index("idx_customers_external_id").on(table.externalId),
  };
});

export const insertCustomerSchema = createInsertSchema(customers, {
  name: (schema) => schema.min(2, "Name must be at least 2 characters"),
  email: (schema) => schema.email("Must provide a valid email").optional(),
  phone: (schema) => schema.optional(),
  company: (schema) => schema.optional(),
  address: (schema) => schema.optional(),
  city: (schema) => schema.optional(),
  state: (schema) => schema.optional(),
  country: (schema) => schema.optional(),
  postalCode: (schema) => schema.optional(),
  contactPerson: (schema) => schema.optional(),
  notes: (schema) => schema.optional(),
  userId: (schema) => schema.optional(),
  externalId: (schema) => schema.optional(),
  externalSystemId: (schema) => schema.optional(),
});

export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;

// Customer relations
export const customersRelations = relations(customers, ({ one, many }) => ({
  user: one(users, {
    fields: [customers.userId],
    references: [users.id],
  }),
  shipments: many(shipments),
}));

// User devices for device linking
export const devices = pgTable("devices", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  type: text("type").notNull(), // mobile, desktop, tablet, etc.
  osName: text("os_name").notNull(),
  osVersion: text("os_version").notNull(),
  browserName: text("browser_name"),
  browserVersion: text("browser_version"),
  ipAddress: text("ip_address").notNull(),
  verified: boolean("verified").default(false).notNull(),
  verifiedAt: timestamp("verified_at"),
  lastUsedAt: timestamp("last_used_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertDeviceSchema = createInsertSchema(devices, {
  name: (schema) => schema.min(1, "Device name is required"),
  type: (schema) => schema.min(1, "Device type is required"),
  osName: (schema) => schema.min(1, "OS name is required"),
  osVersion: (schema) => schema.min(1, "OS version is required"),
});

export type InsertDevice = z.infer<typeof insertDeviceSchema>;
export type Device = typeof devices.$inferSelect;

// Device verification tokens for email verification
export const deviceVerificationTokens = pgTable("device_verification_tokens", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  token: text("token").notNull().unique(),
  deviceInfo: text("device_info").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDeviceTokenSchema = createInsertSchema(deviceVerificationTokens, {
  token: (schema) => schema.min(10, "Token must be at least 10 characters"),
  deviceInfo: (schema) => schema.min(1, "Device info is required"),
});

export type InsertDeviceToken = z.infer<typeof insertDeviceTokenSchema>;
export type DeviceToken = typeof deviceVerificationTokens.$inferSelect;

// Verification tokens for email verification, password reset, and device linking
export const verificationTokens = pgTable("verification_tokens", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  token: text("token").notNull().unique(),
  type: text("type").notNull(), // verification, password_reset, device_linking
  expires: timestamp("expires").notNull(),
  used: boolean("used").default(false).notNull(),
  usedAt: timestamp("used_at"),
  deviceId: integer("device_id"), // For device linking tokens
  metadata: json("metadata"), // Additional data as needed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertVerificationTokenSchema = createInsertSchema(verificationTokens, {
  token: (schema) => schema.min(10, "Token must be at least 10 characters"),
  type: (schema) => schema.refine(
    val => ['email_verification', 'password_reset', 'device_verification'].includes(val),
    "Type must be one of: email_verification, password_reset, device_verification"
  ),
});

export type InsertVerificationToken = z.infer<typeof insertVerificationTokenSchema>;
export type VerificationToken = typeof verificationTokens.$inferSelect;

// User invitations for admin-controlled onboarding
export const invitations = pgTable("invitations", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  invitationToken: text("invitation_token").notNull().unique(),
  invitedBy: integer("invited_by").references(() => users.id),
  role: text("role").notNull().default("user"), // The role to assign upon accepting invitation
  expires: timestamp("expires").notNull(),
  used: boolean("used").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInvitationSchema = createInsertSchema(invitations, {
  email: (schema) => schema.email("Must provide a valid email"),
  invitationToken: (schema) => schema.min(20, "Token must be at least 20 characters"),
  role: (schema) => schema.refine(
    val => ['user', 'admin', 'warehouse_staff', 'driver'].includes(val),
    "Role must be one of: user, admin, warehouse_staff, driver"
  ),
});

export type InsertInvitation = z.infer<typeof insertInvitationSchema>;
export type Invitation = typeof invitations.$inferSelect;

// Shipment Location Updates for real-time tracking
export const shipmentLocationUpdates = pgTable("shipment_location_updates", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").notNull().references(() => shipments.id),
  userId: integer("user_id").references(() => users.id),
  vehicleId: integer("vehicle_id").references(() => carrierVehicles.id), // The vehicle providing the update
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  accuracy: real("accuracy"),
  altitude: real("altitude"),
  heading: real("heading"),
  speed: real("speed"),
  locationSource: text("location_source").default("manual"), // manual, device_gps, tracking_device
  deviceId: text("device_id"), // For tracking specific devices
  notes: text("notes"),
  metadata: json("metadata"), // Additional location data in JSON format
  timestamp: timestamp("timestamp").defaultNow().notNull(),
}, table => ({
  shipmentIdIdx: index("idx_shipment_location_updates_shipment_id").on(table.shipmentId),
  userIdIdx: index("idx_shipment_location_updates_user_id").on(table.userId),
  vehicleIdIdx: index("idx_shipment_location_updates_vehicle_id").on(table.vehicleId),
  timestampIdx: index("idx_shipment_location_updates_timestamp").on(table.timestamp),
}));

export const insertShipmentLocationUpdateSchema = createInsertSchema(shipmentLocationUpdates, {
  latitude: (schema) => schema.refine(val => val >= -90 && val <= 90, "Latitude must be between -90 and 90"),
  longitude: (schema) => schema.refine(val => val >= -180 && val <= 180, "Longitude must be between -180 and 180"),
});

export type InsertShipmentLocationUpdate = z.infer<typeof insertShipmentLocationUpdateSchema>;
export type ShipmentLocationUpdate = typeof shipmentLocationUpdates.$inferSelect;

// Carriers
export const carriers = pgTable("carriers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  contactEmail: text("contact_email").notNull(),
  contactPhone: text("contact_phone"),
  companySize: text("company_size"), // small, medium, large
  fleetSize: integer("fleet_size"),
  basedLocationId: integer("based_location_id").references(() => locations.id),
  serviceAreas: text("service_areas"), // Stored as JSON string of location IDs or region names
  serviceTypes: text("service_types"), // Stored as JSON string: ["ltl", "ftl", "express", "international"]
  specialities: text("specialities"), // Stored as JSON string: ["refrigerated", "hazardous", "oversized"]
  availabilityStatus: text("availability_status").notNull().default("available"), // available, limited, unavailable
  ratingAverage: real("rating_average").default(0),
  ratingCount: integer("rating_count").default(0),
  userId: integer("user_id").references(() => users.id), // If carrier has a user account
  isVerified: boolean("is_verified").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  metadata: json("metadata"), // Additional carrier data in JSON format
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, table => ({
  nameIdx: index("idx_carriers_name").on(table.name),
  availabilityStatusIdx: index("idx_carriers_availability_status").on(table.availabilityStatus),
  serviceTypesIdx: index("idx_carriers_service_types").on(table.serviceTypes),
  basedLocationIdIdx: index("idx_carriers_based_location_id").on(table.basedLocationId),
  userIdIdx: index("idx_carriers_user_id").on(table.userId),
}));

export const insertCarrierSchema = createInsertSchema(carriers, {
  name: (schema) => schema.min(2, "Name must be at least 2 characters"),
  contactEmail: (schema) => schema.email("Must provide a valid email"),
  availabilityStatus: (schema) => schema.default("available"),
});

export type InsertCarrier = z.infer<typeof insertCarrierSchema>;
export type Carrier = typeof carriers.$inferSelect;

// Vehicle Categories
export const vehicleCategories = pgTable("vehicle_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
  maxCapacity: real("max_capacity"), // Default capacity in cubic meters
  maxWeight: real("max_weight"), // Default max weight in kg
  features: text("features"), // Default features as JSON string
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertVehicleCategorySchema = createInsertSchema(vehicleCategories, {
  name: (schema) => schema.min(2, "Name must be at least 2 characters"),
});

export type InsertVehicleCategory = z.infer<typeof insertVehicleCategorySchema>;
export type VehicleCategory = typeof vehicleCategories.$inferSelect;

// Carrier Vehicles
export const carrierVehicles = pgTable("carrier_vehicles", {
  id: serial("id").primaryKey(),
  carrierId: integer("carrier_id").references(() => carriers.id).notNull(),
  adminUserId: integer("admin_user_id").references(() => users.id), // Reference to admin user who manages this vehicle
  categoryId: integer("category_id").references(() => vehicleCategories.id), // Reference to vehicle category
  type: text("type").notNull(), // truck, van, container, trailer, etc.
  model: text("model"),
  capacity: real("capacity"), // in cubic meters
  maxWeight: real("max_weight"), // in kg
  licensePlate: text("license_plate"),
  manufacturingYear: integer("manufacturing_year"),
  features: text("features"), // Stored as JSON string: ["gps", "refrigeration", "liftgate"]
  status: text("status").notNull().default("active"), // active, maintenance, inactive
  currentLocationId: integer("current_location_id").references(() => locations.id),
  lastLocationUpdateTime: timestamp("last_location_update_time"),
  metadata: json("metadata"), // Additional vehicle data in JSON format
  trackingEnabled: boolean("tracking_enabled").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, table => ({
  carrierIdIdx: index("idx_carrier_vehicles_carrier_id").on(table.carrierId),
  adminUserIdIdx: index("idx_carrier_vehicles_admin_user_id").on(table.adminUserId),
  categoryIdIdx: index("idx_carrier_vehicles_category_id").on(table.categoryId),
  statusIdx: index("idx_carrier_vehicles_status").on(table.status),
  typeIdx: index("idx_carrier_vehicles_type").on(table.type),
  currentLocationIdIdx: index("idx_carrier_vehicles_current_location_id").on(table.currentLocationId),
}));

export const insertCarrierVehicleSchema = createInsertSchema(carrierVehicles, {
  type: (schema) => schema.min(2, "Type must be at least 2 characters"),
});

export type InsertCarrierVehicle = z.infer<typeof insertCarrierVehicleSchema>;
export type CarrierVehicle = typeof carrierVehicles.$inferSelect;

// Shipment Vehicle Assignments
export const shipmentVehicleAssignments = pgTable("shipment_vehicle_assignments", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
  vehicleId: integer("vehicle_id").references(() => carrierVehicles.id).notNull(),
  assignedBy: integer("assigned_by").references(() => users.id).notNull(), // Admin user who assigned
  assignedAt: timestamp("assigned_at").defaultNow().notNull(),
  status: text("status").notNull().default("active"), // active, completed, cancelled
  priority: integer("priority").default(0), // Higher numbers indicate higher priority
  startTime: timestamp("start_time"), // When vehicle started carrying the shipment
  endTime: timestamp("end_time"), // When vehicle finished carrying the shipment
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, table => ({
  shipmentIdIdx: index("idx_shipment_vehicle_assignments_shipment_id").on(table.shipmentId),
  vehicleIdIdx: index("idx_shipment_vehicle_assignments_vehicle_id").on(table.vehicleId),
  statusIdx: index("idx_shipment_vehicle_assignments_status").on(table.status),
  assignedByIdx: index("idx_shipment_vehicle_assignments_assigned_by").on(table.assignedBy),
}));

export const insertShipmentVehicleAssignmentSchema = createInsertSchema(shipmentVehicleAssignments);
export type InsertShipmentVehicleAssignment = z.infer<typeof insertShipmentVehicleAssignmentSchema>;
export type ShipmentVehicleAssignment = typeof shipmentVehicleAssignments.$inferSelect;



// Carrier Reviews
export const carrierReviews = pgTable("carrier_reviews", {
  id: serial("id").primaryKey(),
  carrierId: integer("carrier_id").references(() => carriers.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
  rating: integer("rating").notNull(), // 1-5 stars
  review: text("review"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, table => ({
  carrierIdIdx: index("idx_carrier_reviews_carrier_id").on(table.carrierId),
  userIdIdx: index("idx_carrier_reviews_user_id").on(table.userId),
  shipmentIdIdx: index("idx_carrier_reviews_shipment_id").on(table.shipmentId),
}));

export const insertCarrierReviewSchema = createInsertSchema(carrierReviews, {
  rating: (schema) => schema.min(1, "Rating must be at least 1").max(5, "Rating cannot exceed 5"),
});

export type InsertCarrierReview = z.infer<typeof insertCarrierReviewSchema>;
export type CarrierReview = typeof carrierReviews.$inferSelect;

// Define all relations after all tables are defined to avoid circular dependencies
// Integration systems for LMS (Logistics Management Systems) and CRM
export const integrationSystems = pgTable("integration_systems", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // LMS (Logistics Management System) or CRM
  description: text("description"),
  logoUrl: text("logo_url"),
  apiBaseUrl: text("api_base_url"),
  apiDocUrl: text("api_doc_url"),
  requiresSubdomain: boolean("requires_subdomain").default(false),
  active: boolean("active").default(true),
  config: json("config"), // Configuration settings specific to this integration system
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});

export const integrationCredentials = pgTable("integration_credentials", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  systemId: integer("system_id").references(() => integrationSystems.id).notNull(),
  apiKey: text("api_key").notNull(),
  apiSecret: text("api_secret"),
  subdomain: text("subdomain"),
  customEndpoint: text("custom_endpoint"),
  active: boolean("active").default(true),
  lastSyncedAt: timestamp("last_synced_at"),
  settings: json("settings"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});

// Data from external systems
export const externalShipments = pgTable("external_shipments", {
  id: serial("id").primaryKey(),
  externalId: text("external_id").notNull(),
  systemId: integer("system_id").references(() => integrationSystems.id).notNull(),
  shipmentId: integer("shipment_id").references(() => shipments.id),
  data: json("data").notNull(),
  synced: boolean("synced").default(false),
  lastSyncedAt: timestamp("last_synced_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (table) => {
  return {
    uniqueExternalIdIdx: index("idx_external_shipments_external_id_system").on(table.externalId, table.systemId),
    shipmentIdIdx: index("idx_external_shipments_shipment_id").on(table.shipmentId),
  };
});

export const externalCustomers = pgTable("external_customers", {
  id: serial("id").primaryKey(),
  externalId: text("external_id").notNull(),
  systemId: integer("system_id").references(() => integrationSystems.id).notNull(),
  userId: integer("user_id").references(() => users.id),
  data: json("data").notNull(),
  synced: boolean("synced").default(false),
  lastSyncedAt: timestamp("last_synced_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (table) => {
  return {
    uniqueExternalIdIdx: index("idx_external_customers_external_id_system").on(table.externalId, table.systemId),
    userIdIdx: index("idx_external_customers_user_id").on(table.userId),
  };
});

// Sync logs for troubleshooting
export const syncLogs = pgTable("sync_logs", {
  id: serial("id").primaryKey(),
  credentialId: integer("credential_id").references(() => integrationCredentials.id).notNull(),
  action: text("action").notNull(), // import_shipments, export_shipments, import_customers, etc.
  status: text("status").notNull(), // success, failed
  message: text("message"),
  recordsProcessed: integer("records_processed"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

// Driver Management Tables for FreightMind Driver App Integration
export const drivers = pgTable("drivers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  vehicleType: text("vehicle_type"),
  vehicleNumber: text("vehicle_number"),
  licenseNumber: text("license_number"),
  phone: text("phone"),
  status: text("status").default("active"), // active, inactive, suspended
  currentLat: decimal("current_lat", { precision: 10, scale: 8 }),
  currentLng: decimal("current_lng", { precision: 11, scale: 8 }),
  currentLocation: jsonb("current_location"), // {lat, lng, timestamp, address}
  isOnDuty: boolean("is_on_duty").default(false),
  lastLocationUpdate: timestamp("last_location_update"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_drivers_user_id").on(table.userId),
  statusIdx: index("idx_drivers_status").on(table.status),
  isOnDutyIdx: index("idx_drivers_is_on_duty").on(table.isOnDuty),
}));

// GPS Tracking for real-time location monitoring
export const gpsTracking = pgTable("gps_tracking", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").references(() => drivers.id).notNull(),
  shipmentId: integer("shipment_id").references(() => shipments.id),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  speed: decimal("speed", { precision: 5, scale: 2 }), // km/h
  heading: decimal("heading", { precision: 5, scale: 2 }), // degrees
  accuracy: decimal("accuracy", { precision: 5, scale: 2 }), // meters
  altitude: decimal("altitude", { precision: 7, scale: 2 }), // meters
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  batteryLevel: integer("battery_level"), // percentage
  isMoving: boolean("is_moving").default(false),
}, (table) => ({
  driverIdIdx: index("idx_gps_tracking_driver_id").on(table.driverId),
  shipmentIdIdx: index("idx_gps_tracking_shipment_id").on(table.shipmentId),
  timestampIdx: index("idx_gps_tracking_timestamp").on(table.timestamp),
}));

// Documents for shipments (bills of lading, invoices, etc.)
export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(), // Document owner
  shipmentId: integer("shipment_id").references(() => shipments.id), // Optional - can be created without shipment
  driverId: integer("driver_id").references(() => drivers.id),
  documentNumber: text("document_number").notNull(), // e.g., DOC-2024-001
  templateId: text("template_id").notNull(), // bol, commercial_invoice, cmr, etc.
  documentType: text("document_type").notNull(), // bill_of_lading, commercial_invoice, cmr, air_waybill, etc.
  title: text("title"), // Document title/name
  status: text("status").default("draft").notNull(), // draft, generated, sent, signed
  fileName: text("file_name"),
  filePath: text("file_path"),
  fileSize: integer("file_size"),
  mimeType: text("mime_type"),
  metadata: jsonb("metadata"), // Document-specific data (shipper, consignee, items, etc.)
  isGenerated: boolean("is_generated").default(false), // true if auto-generated
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("idx_documents_user_id").on(table.userId),
  shipmentIdIdx: index("idx_documents_shipment_id").on(table.shipmentId),
  driverIdIdx: index("idx_documents_driver_id").on(table.driverId),
  documentTypeIdx: index("idx_documents_document_type").on(table.documentType),
  documentNumberIdx: index("idx_documents_document_number").on(table.documentNumber),
}));

// Proof of Delivery with digital signatures and photos
export const proofOfDelivery = pgTable("proof_of_delivery", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
  driverId: integer("driver_id").references(() => drivers.id).notNull(),
  imagePath: text("image_path"),
  signaturePath: text("signature_path"),
  recipientName: text("recipient_name"),
  recipientTitle: text("recipient_title"),
  recipientId: text("recipient_id"), // ID document number
  deliveryNotes: text("delivery_notes"),
  gpsLocation: jsonb("gps_location"), // {lat, lng, accuracy}
  deliveredAt: timestamp("delivered_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  shipmentIdIdx: index("idx_proof_of_delivery_shipment_id").on(table.shipmentId),
  driverIdIdx: index("idx_proof_of_delivery_driver_id").on(table.driverId),
  deliveredAtIdx: index("idx_proof_of_delivery_delivered_at").on(table.deliveredAt),
}));

// Driver assignments to shipments
export const driverAssignments = pgTable("driver_assignments", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").references(() => drivers.id).notNull(),
  shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
  assignedAt: timestamp("assigned_at").defaultNow().notNull(),
  assignedBy: integer("assigned_by").references(() => users.id), // admin who assigned
  status: text("status").default("assigned"), // assigned, accepted, started, completed, cancelled
  acceptedAt: timestamp("accepted_at"),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  notes: text("notes"),
}, (table) => ({
  driverIdIdx: index("idx_driver_assignments_driver_id").on(table.driverId),
  shipmentIdIdx: index("idx_driver_assignments_shipment_id").on(table.shipmentId),
  statusIdx: index("idx_driver_assignments_status").on(table.status),
  uniqueAssignment: index("idx_driver_assignments_unique").on(table.driverId, table.shipmentId),
}));

// Create schemas for validation
export const insertDriverSchema = createInsertSchema(drivers, {
  vehicleType: (schema) => schema.optional(),
  vehicleNumber: (schema) => schema.optional(),
  licenseNumber: (schema) => schema.optional(),
  phone: (schema) => schema.optional(),
});

export const insertGpsTrackingSchema = createInsertSchema(gpsTracking, {
  latitude: (schema) => schema.transform(val => parseFloat(val as string)),
  longitude: (schema) => schema.transform(val => parseFloat(val as string)),
  speed: (schema) => schema.optional(),
  heading: (schema) => schema.optional(),
  accuracy: (schema) => schema.optional(),
});

export const insertDocumentSchema = createInsertSchema(documents, {
  documentType: (schema) => schema.min(1, "Document type is required"),
  fileName: (schema) => schema.min(1, "File name is required"),
  filePath: (schema) => schema.min(1, "File path is required"),
});

export const insertProofOfDeliverySchema = createInsertSchema(proofOfDelivery, {
  recipientName: (schema) => schema.optional(),
  deliveryNotes: (schema) => schema.optional(),
});

export const insertDriverAssignmentSchema = createInsertSchema(driverAssignments);

// Type exports
export type Driver = typeof drivers.$inferSelect;
export type InsertDriver = z.infer<typeof insertDriverSchema>;
export type GpsTracking = typeof gpsTracking.$inferSelect;
export type InsertGpsTracking = z.infer<typeof insertGpsTrackingSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type ProofOfDelivery = typeof proofOfDelivery.$inferSelect;
export type InsertProofOfDelivery = z.infer<typeof insertProofOfDeliverySchema>;
export type DriverAssignment = typeof driverAssignments.$inferSelect;
export type InsertDriverAssignment = z.infer<typeof insertDriverAssignmentSchema>;

// Create schemas for validation
export const integrationSystemsInsertSchema = createInsertSchema(integrationSystems, {
  name: (schema) => schema.min(2, "Name must be at least 2 characters"),
  type: (schema) => schema.refine(
    val => ['LMS', 'CRM'].includes(val),
    "Type must be one of: LMS, CRM"
  ),
});

// Define relations for integration systems
export const integrationSystemsRelations = relations(integrationSystems, ({ many }) => ({
  credentials: many(integrationCredentials),
  externalShipments: many(externalShipments),
  externalCustomers: many(externalCustomers)
}));

export const integrationCredentialsRelations = relations(integrationCredentials, ({ one, many }) => ({
  user: one(users, {
    fields: [integrationCredentials.userId],
    references: [users.id],
  }),
  system: one(integrationSystems, {
    fields: [integrationCredentials.systemId],
    references: [integrationSystems.id],
  }),
  syncLogs: many(syncLogs)
}));

export const externalShipmentsRelations = relations(externalShipments, ({ one }) => ({
  system: one(integrationSystems, {
    fields: [externalShipments.systemId],
    references: [integrationSystems.id],
  }),
  shipment: one(shipments, {
    fields: [externalShipments.shipmentId],
    references: [shipments.id],
  }),
}));

export const externalCustomersRelations = relations(externalCustomers, ({ one }) => ({
  system: one(integrationSystems, {
    fields: [externalCustomers.systemId],
    references: [integrationSystems.id],
  }),
  user: one(users, {
    fields: [externalCustomers.userId],
    references: [users.id],
  }),
}));

// Social sharing tables
export const socialShareTemplates = pgTable("social_share_templates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  platform: text("platform").notNull(), // twitter, facebook, linkedin, etc.
  templateText: text("template_text").notNull(),
  milestoneType: text("milestone_type").notNull(), // shipment_created, shipment_in_transit, shipment_delivered, etc.
  isDefault: boolean("is_default").notNull().default(false),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const socialShareHistory = pgTable("social_share_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  shipmentId: integer("shipment_id").notNull().references(() => shipments.id),
  templateId: integer("template_id").references(() => socialShareTemplates.id),
  platform: text("platform").notNull(),
  milestoneType: text("milestone_type").notNull(),
  shareMessage: text("share_message").notNull(),
  shareUrl: text("share_url"),
  shareStatus: text("share_status").notNull().default("success"),
  errorMessage: text("error_message"),
  sharedAt: timestamp("shared_at").defaultNow().notNull(),
});

// Create schemas for validation
export const socialShareTemplateInsertSchema = createInsertSchema(socialShareTemplates, {
  name: (schema) => schema.min(2, "Name must be at least 2 characters"),
  templateText: (schema) => schema.min(10, "Template text must be at least 10 characters"),
});

export const socialShareHistoryInsertSchema = createInsertSchema(socialShareHistory, {
  shareMessage: (schema) => schema.min(5, "Share message must be at least 5 characters"),
});

// Define types
export type SocialShareTemplate = typeof socialShareTemplates.$inferSelect;
export type InsertSocialShareTemplate = z.infer<typeof socialShareTemplateInsertSchema>;

export type SocialShareHistory = typeof socialShareHistory.$inferSelect;
export type InsertSocialShareHistory = z.infer<typeof socialShareHistoryInsertSchema>;

// Define relations
export const socialShareTemplatesRelations = relations(socialShareTemplates, ({ one }) => ({
  creator: one(users, {
    fields: [socialShareTemplates.createdBy],
    references: [users.id],
  }),
}));

export const socialShareHistoryRelations = relations(socialShareHistory, ({ one }) => ({
  user: one(users, {
    fields: [socialShareHistory.userId],
    references: [users.id],
  }),
  shipment: one(shipments, {
    fields: [socialShareHistory.shipmentId],
    references: [shipments.id],
  }),
  template: one(socialShareTemplates, {
    fields: [socialShareHistory.templateId],
    references: [socialShareTemplates.id],
  }),
}));

export const syncLogsRelations = relations(syncLogs, ({ one }) => ({
  credential: one(integrationCredentials, {
    fields: [syncLogs.credentialId],
    references: [integrationCredentials.id],
  }),
}));

export const integrationCredentialsInsertSchema = createInsertSchema(integrationCredentials, {
  apiKey: (schema) => schema.min(5, "API Key must be at least 5 characters"),
});

export const syncLogsInsertSchema = createInsertSchema(syncLogs);

// Export types
export type IntegrationSystem = typeof integrationSystems.$inferSelect;
export type InsertIntegrationSystem = z.infer<typeof integrationSystemsInsertSchema>;

export type IntegrationCredential = typeof integrationCredentials.$inferSelect;
export type InsertIntegrationCredential = z.infer<typeof integrationCredentialsInsertSchema>;

export type ExternalShipment = typeof externalShipments.$inferSelect;
export type ExternalCustomer = typeof externalCustomers.$inferSelect;
export type SyncLog = typeof syncLogs.$inferSelect;
export type InsertSyncLog = z.infer<typeof syncLogsInsertSchema>;

// Chat and Messaging
export const chatChannels = pgTable("chat_channels", {
  id: serial("id").primaryKey(),
  name: text("name"),
  type: text("type").notNull(), // direct, group, shipment, booking, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  metadata: jsonb("metadata"), // Additional information based on channel type
  lastMessageAt: timestamp("last_message_at"),
  isActive: boolean("is_active").default(true).notNull(),
}, (table) => {
  return {
    nameIdx: index("idx_chat_channels_name").on(table.name),
    typeIdx: index("idx_chat_channels_type").on(table.type),
    lastMessageAtIdx: index("idx_chat_channels_last_message_at").on(table.lastMessageAt),
  };
});

export const chatChannelMembers = pgTable("chat_channel_members", {
  id: serial("id").primaryKey(),
  channelId: integer("channel_id").references(() => chatChannels.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  role: text("role").default("member").notNull(), // admin, member
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
  lastReadAt: timestamp("last_read_at"),
  isActive: boolean("is_active").default(true).notNull(),
}, (table) => {
  return {
    channelUserIdx: index("idx_chat_channel_members_channel_user").on(table.channelId, table.userId),
    userIdx: index("idx_chat_channel_members_user").on(table.userId),
  };
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  channelId: integer("channel_id").references(() => chatChannels.id).notNull(),
  senderId: integer("sender_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
  isEdited: boolean("is_edited").default(false).notNull(),
  editedAt: timestamp("edited_at"),
  attachmentUrl: text("attachment_url"),
  attachmentType: text("attachment_type"), // image, document, etc.
  metadata: jsonb("metadata"), // Additional message metadata
  isDeleted: boolean("is_deleted").default(false).notNull(),
}, (table) => {
  return {
    channelIdx: index("idx_chat_messages_channel").on(table.channelId),
    senderIdx: index("idx_chat_messages_sender").on(table.senderId),
    sentAtIdx: index("idx_chat_messages_sent_at").on(table.sentAt),
  };
});

// Create schemas
export const chatChannelInsertSchema = createInsertSchema(chatChannels);
export const chatChannelMemberInsertSchema = createInsertSchema(chatChannelMembers);
export const chatMessageInsertSchema = createInsertSchema(chatMessages, {
  content: (schema) => schema.min(1, "Message content cannot be empty"),
});

// Define types
export type ChatChannel = typeof chatChannels.$inferSelect;
export type InsertChatChannel = z.infer<typeof chatChannelInsertSchema>;

export type ChatChannelMember = typeof chatChannelMembers.$inferSelect;
export type InsertChatChannelMember = z.infer<typeof chatChannelMemberInsertSchema>;

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof chatMessageInsertSchema>;

// Define relations
export const chatChannelsRelations = relations(chatChannels, ({ many }) => ({
  members: many(chatChannelMembers),
  messages: many(chatMessages),
}));

export const chatChannelMembersRelations = relations(chatChannelMembers, ({ one }) => ({
  channel: one(chatChannels, {
    fields: [chatChannelMembers.channelId],
    references: [chatChannels.id],
  }),
  user: one(users, {
    fields: [chatChannelMembers.userId],
    references: [users.id],
  }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  channel: one(chatChannels, {
    fields: [chatMessages.channelId],
    references: [chatChannels.id],
  }),
  sender: one(users, {
    fields: [chatMessages.senderId],
    references: [users.id],
  }),
}));

// Driver Management Relations
export const driversRelations = relations(drivers, ({ one, many }) => ({
  user: one(users, {
    fields: [drivers.userId],
    references: [users.id],
  }),
  gpsTracking: many(gpsTracking),
  documents: many(documents),
  proofOfDelivery: many(proofOfDelivery),
  assignments: many(driverAssignments),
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

export const driverAssignmentsRelations = relations(driverAssignments, ({ one }) => ({
  driver: one(drivers, {
    fields: [driverAssignments.driverId],
    references: [drivers.id],
  }),
  shipment: one(shipments, {
    fields: [driverAssignments.shipmentId],
    references: [shipments.id],
  }),
  assignedByUser: one(users, {
    fields: [driverAssignments.assignedBy],
    references: [users.id],
  }),
}));

// Driver profiles for mobile app users
export const driverProfiles = pgTable('driver_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  driverLicenseNumber: text('driver_license_number').notNull(),
  phoneNumber: text('phone_number').notNull().unique(),
  vehicleId: integer('vehicle_id').references(() => vehicles.id),
  status: text('status').notNull().default('offline'), // offline, online, driving, break
  isActive: boolean('is_active').notNull().default(true),
  lastLocationUpdate: timestamp('last_location_update'),
  registrationCode: text('registration_code').unique(), // For mobile app pairing
  registrationCodeExpiry: timestamp('registration_code_expiry'),
  deviceId: text('device_id'), // Mobile device identifier
  fcmToken: text('fcm_token'), // For push notifications
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Real-time driver location tracking
export const driverLocationHistory = pgTable('driver_location_history', {
  id: serial('id').primaryKey(),
  driverId: integer('driver_id').references(() => driverProfiles.id).notNull(),
  latitude: decimal('latitude', { precision: 10, scale: 8 }).notNull(),
  longitude: decimal('longitude', { precision: 11, scale: 8 }).notNull(),
  accuracy: decimal('accuracy', { precision: 8, scale: 2 }), // GPS accuracy in meters
  speed: decimal('speed', { precision: 8, scale: 2 }), // Speed in km/h
  heading: decimal('heading', { precision: 5, scale: 2 }), // Direction in degrees
  altitude: decimal('altitude', { precision: 8, scale: 2 }), // Altitude in meters
  batteryLevel: integer('battery_level'), // Device battery percentage
  timestamp: timestamp('timestamp').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// Driver duty status and shift management
export const driverShifts = pgTable('driver_shifts', {
  id: serial('id').primaryKey(),
  driverId: integer('driver_id').references(() => driverProfiles.id).notNull(),
  vehicleId: integer('vehicle_id').references(() => vehicles.id),
  shiftStart: timestamp('shift_start').notNull(),
  shiftEnd: timestamp('shift_end'),
  totalDistance: decimal('total_distance', { precision: 10, scale: 2 }), // km
  totalDuration: integer('total_duration'), // minutes
  status: text('status').notNull().default('active'), // active, completed, interrupted
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Mobile app sessions for security and analytics
export const driverSessions = pgTable('driver_sessions', {
  id: serial('id').primaryKey(),
  driverId: integer('driver_id').references(() => driverProfiles.id).notNull(),
  sessionToken: text('session_token').notNull().unique(),
  deviceInfo: text('device_info'), // JSON with device details
  appVersion: text('app_version'),
  loginTime: timestamp('login_time').notNull(),
  lastActivity: timestamp('last_activity').notNull(),
  logoutTime: timestamp('logout_time'),
  ipAddress: text('ip_address'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// Driver notifications and alerts
export const driverNotifications = pgTable('driver_notifications', {
  id: serial('id').primaryKey(),
  driverId: integer('driver_id').references(() => driverProfiles.id).notNull(),
  type: text('type').notNull(), // route_update, emergency, system, delivery
  title: text('title').notNull(),
  message: text('message').notNull(),
  priority: text('priority').notNull().default('normal'), // low, normal, high, urgent
  isRead: boolean('is_read').notNull().default(false),
  readAt: timestamp('read_at'),
  actionRequired: boolean('action_required').notNull().default(false),
  actionData: text('action_data'), // JSON with action details
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// Vehicles table
export const vehicles = pgTable('vehicles', {
  id: serial('id').primaryKey(),
  licensePlate: text('license_plate').notNull().unique(),
  make: text('make'), // brand like Volvo, Ford, etc.
  model: text('model'), // specific model
  year: integer('year'),
  type: text('type').notNull(), // truck, van, car, motorcycle, drone, boat, aircraft
  status: text('status').notNull().default('active'), // active, maintenance, inactive
  capacity: text('capacity'), // capacity as text to handle different units
  mileage: integer('mileage').default(0),
  vin: text('vin'), // Vehicle Identification Number
  registrationDate: timestamp('registration_date'),
  insuranceExpiry: timestamp('insurance_expiry'),
  lastMaintenanceDate: timestamp('last_maintenance_date'),
  nextMaintenanceDate: timestamp('next_maintenance_date'),
  trackingEnabled: boolean('tracking_enabled').notNull().default(true),
  driverName: text('driver_name'), // assigned driver
  currentLocation: text('current_location'), // current location text
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const insertVehicleSchema = createInsertSchema(vehicles, {
  licensePlate: (schema) => schema.min(2, "License plate must be specified"),
  type: (schema) => schema.min(2, "Vehicle type must be specified"),
  make: (schema) => schema.optional(),
  model: (schema) => schema.optional(),
});

export type InsertVehicle = z.infer<typeof insertVehicleSchema>;
export type Vehicle = typeof vehicles.$inferSelect;

// Stock Movements table
export const stockMovements = pgTable("stock_movements", {
  id: serial("id").primaryKey(),
  itemId: integer("item_id").references(() => inventoryItems.id).notNull(),
  type: text("type").notNull(), // in, out, transfer, adjustment
  quantity: integer("quantity").notNull(),
  previousStock: integer("previous_stock").notNull(),
  newStock: integer("new_stock").notNull(),
  reason: text("reason").notNull(),
  performedBy: text("performed_by").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  batchNumber: text("batch_number"),
  documentNumber: text("document_number"),
  notes: text("notes"),
}, (table) => {
  return {
    itemIdIdx: index("idx_stock_movements_item_id").on(table.itemId),
    typeIdx: index("idx_stock_movements_type").on(table.type),
    timestampIdx: index("idx_stock_movements_timestamp").on(table.timestamp),
  };
});

export const insertStockMovementSchema = createInsertSchema(stockMovements, {
  type: (schema) => schema.refine(
    val => ['in', 'out', 'transfer', 'adjustment'].includes(val),
    "Type must be one of: in, out, transfer, adjustment"
  ),
  reason: (schema) => schema.min(2, "Reason must be specified"),
  performedBy: (schema) => schema.min(2, "Performed by must be specified"),
});

export type InsertStockMovement = z.infer<typeof insertStockMovementSchema>;
export type StockMovement = typeof stockMovements.$inferSelect;

export const usersRelations = relations(users, ({ many, one }) => ({
  shipments: many(shipments),
  devices: many(devices),
  channelMemberships: many(chatChannelMembers),
  sentMessages: many(chatMessages, { relationName: "sender" }),
  verificationTokens: many(verificationTokens),
  locationUpdates: many(shipmentLocationUpdates),
  carrierProfiles: many(carriers),
  carrierReviews: many(carrierReviews),
  managedVehicles: many(carrierVehicles, { relationName: "adminUser" }),
  vehicleAssignments: many(shipmentVehicleAssignments, { relationName: "assignedByUser" }),
  integrationCredentials: many(integrationCredentials),
  subscriptions: many(userSubscriptions),
  driverProfile: one(driverProfiles, {
    fields: [users.id],
    references: [driverProfiles.userId]
  })
}));

// Driver tracking relations
export const driverProfilesRelations = relations(driverProfiles, ({ one, many }) => ({
  user: one(users, { fields: [driverProfiles.userId], references: [users.id] }),
  vehicle: one(vehicles, { fields: [driverProfiles.vehicleId], references: [vehicles.id] }),
  locationHistory: many(driverLocationHistory),
  shifts: many(driverShifts),
  sessions: many(driverSessions),
  notifications: many(driverNotifications)
}));

export const driverLocationHistoryRelations = relations(driverLocationHistory, ({ one }) => ({
  driver: one(driverProfiles, { fields: [driverLocationHistory.driverId], references: [driverProfiles.id] })
}));

export const driverShiftsRelations = relations(driverShifts, ({ one }) => ({
  driver: one(driverProfiles, { fields: [driverShifts.driverId], references: [driverProfiles.id] }),
  vehicle: one(vehicles, { fields: [driverShifts.vehicleId], references: [vehicles.id] })
}));

export const driverSessionsRelations = relations(driverSessions, ({ one }) => ({
  driver: one(driverProfiles, { fields: [driverSessions.driverId], references: [driverProfiles.id] })
}));

export const driverNotificationsRelations = relations(driverNotifications, ({ one }) => ({
  driver: one(driverProfiles, { fields: [driverNotifications.driverId], references: [driverProfiles.id] })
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
  customer: one(customers, {
    fields: [shipments.customerId],
    references: [customers.id],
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
  // NOTE: booking relation temporarily disabled due to missing column
  // booking: one(shipmentBookings, {
  //   fields: [shipments.bookingId],
  //   references: [shipmentBookings.id],
  // }),
  // NOTE: proposal relation temporarily disabled due to missing column
  // proposal: one(shipmentProposals, {
  //   fields: [shipments.proposalId],
  //   references: [shipmentProposals.id],
  // }),
  shipmentItems: many(shipmentItems),
  statusUpdates: many(shipmentStatusUpdates),
  locationUpdates: many(shipmentLocationUpdates),
  carrierReviews: many(carrierReviews),
  vehicleAssignments: many(shipmentVehicleAssignments),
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

export const devicesRelations = relations(devices, ({ one }) => ({
  user: one(users, {
    fields: [devices.userId],
    references: [users.id],
  }),
}));

export const verificationTokensRelations = relations(verificationTokens, ({ one }) => ({
  user: one(users, {
    fields: [verificationTokens.userId],
    references: [users.id],
  }),
}));

export const locationsRelations = relations(locations, ({ many }) => ({
  originRoutes: many(mapRoutes, { relationName: "originLocation" }),
  destinationRoutes: many(mapRoutes, { relationName: "destinationLocation" }),
  originShipments: many(shipments, { relationName: "originLocation" }),
  destinationShipments: many(shipments, { relationName: "destinationLocation" }),
  statusUpdates: many(shipmentStatusUpdates, { relationName: "location" }),
  basedCarriers: many(carriers, { relationName: "basedLocation" }),
  currentVehicles: many(carrierVehicles, { relationName: "currentLocation" }),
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
  vehicle: one(carrierVehicles, {
    fields: [shipmentLocationUpdates.vehicleId],
    references: [carrierVehicles.id],
  }),
}));

// Carrier relations
export const carriersRelations = relations(carriers, ({ one, many }) => ({
  user: one(users, {
    fields: [carriers.userId],
    references: [users.id],
  }),
  basedLocation: one(locations, {
    fields: [carriers.basedLocationId],
    references: [locations.id],
  }),
  vehicles: many(carrierVehicles),
  reviews: many(carrierReviews),
}));

// Vehicle Category relations
export const vehicleCategoriesRelations = relations(vehicleCategories, ({ many }) => ({
  vehicles: many(carrierVehicles),
}));

// Carrier Vehicle relations
export const carrierVehiclesRelations = relations(carrierVehicles, ({ one, many }) => ({
  carrier: one(carriers, {
    fields: [carrierVehicles.carrierId],
    references: [carriers.id],
  }),
  adminUser: one(users, {
    fields: [carrierVehicles.adminUserId],
    references: [users.id],
  }),
  category: one(vehicleCategories, {
    fields: [carrierVehicles.categoryId],
    references: [vehicleCategories.id],
  }),
  currentLocation: one(locations, {
    fields: [carrierVehicles.currentLocationId],
    references: [locations.id],
  }),
  shipmentAssignments: many(shipmentVehicleAssignments),
}));

// Shipment Vehicle Assignment relations
export const shipmentVehicleAssignmentsRelations = relations(shipmentVehicleAssignments, ({ one }) => ({
  shipment: one(shipments, {
    fields: [shipmentVehicleAssignments.shipmentId],
    references: [shipments.id],
  }),
  vehicle: one(carrierVehicles, {
    fields: [shipmentVehicleAssignments.vehicleId],
    references: [carrierVehicles.id],
  }),
  assignedByUser: one(users, {
    fields: [shipmentVehicleAssignments.assignedBy],
    references: [users.id],
  }),
}));



// Carrier Review relations
export const carrierReviewsRelations = relations(carrierReviews, ({ one }) => ({
  carrier: one(carriers, {
    fields: [carrierReviews.carrierId],
    references: [carriers.id],
  }),
  user: one(users, {
    fields: [carrierReviews.userId],
    references: [users.id],
  }),
  shipment: one(shipments, {
    fields: [carrierReviews.shipmentId],
    references: [shipments.id],
  }),
}));

// Driver Location Tracking Tables

// Update existing shipmentLocationUpdates table to add vehicleId for tracking
export const shipmentLocationUpdatesExtended = {
  vehicleId: integer("vehicle_id").references(() => carrierVehicles.id), // The vehicle providing the update
  metadata: json("metadata"), // Additional location data in JSON format
};

// Driver Location Updates for real-time tracking
export const driverLocationUpdates = pgTable("driver_location_updates", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id), // The driver
  vehicleId: integer("vehicle_id").references(() => carrierVehicles.id), // The vehicle
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  accuracy: real("accuracy"),
  altitude: real("altitude"),
  heading: real("heading"),
  speed: real("speed"),
  locationSource: text("location_source").default("device_gps"), // device_gps, manual, tracking_device
  deviceId: text("device_id"), // For tracking specific devices
  notes: text("notes"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
}, table => ({
  vehicleIdIdx: index("idx_driver_location_updates_vehicle_id").on(table.vehicleId),
  userIdIdx: index("idx_driver_location_updates_user_id").on(table.userId),
  timestampIdx: index("idx_driver_location_updates_timestamp").on(table.timestamp),
}));

export const insertDriverLocationUpdateSchema = createInsertSchema(driverLocationUpdates, {
  latitude: (schema) => schema.refine(val => val >= -90 && val <= 90, "Latitude must be between -90 and 90"),
  longitude: (schema) => schema.refine(val => val >= -180 && val <= 180, "Longitude must be between -180 and 180"),
});

export type InsertDriverLocationUpdate = z.infer<typeof insertDriverLocationUpdateSchema>;
export type DriverLocationUpdate = typeof driverLocationUpdates.$inferSelect;

// Driver Location Configuration
export const driver_location_configs = pgTable("driver_location_configs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull().unique(), // The driver user
  vehicleId: integer("vehicle_id").references(() => carrierVehicles.id), // The assigned vehicle
  updateInterval: integer("update_interval").notNull().default(120), // Interval in seconds (default: 2 minutes)
  isActive: boolean("is_active").notNull().default(true),
  lastConfigUpdate: timestamp("last_config_update").defaultNow().notNull(), // When the config was last updated
  configVersion: integer("config_version").notNull().default(1), // Version for tracking config changes
  configData: json("config_data"), // Additional configuration data in JSON format
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index("idx_driver_location_configs_user_id").on(table.userId),
    vehicleIdIdx: index("idx_driver_location_configs_vehicle_id").on(table.vehicleId),
    isActiveIdx: index("idx_driver_location_configs_is_active").on(table.isActive),
  };
});

export const insertDriverLocationConfigSchema = createInsertSchema(driver_location_configs, {
  updateInterval: (schema) => schema.refine(val => val >= 30, "Update interval must be at least 30 seconds"),
});
export type InsertDriverLocationConfig = z.infer<typeof insertDriverLocationConfigSchema>;
export type DriverLocationConfig = typeof driver_location_configs.$inferSelect;

// Relations for Driver Location Tracking

// Driver Location Configs relations
export const driverLocationConfigsRelations = relations(driver_location_configs, ({ one }) => ({
  user: one(users, {
    fields: [driver_location_configs.userId],
    references: [users.id],
  }),
  vehicle: one(carrierVehicles, {
    fields: [driver_location_configs.vehicleId],
    references: [carrierVehicles.id],
  }),
}));

// Driver Location Updates relations
export const driverLocationUpdatesRelations = relations(driverLocationUpdates, ({ one }) => ({
  user: one(users, {
    fields: [driverLocationUpdates.userId],
    references: [users.id],
  }),
  vehicle: one(carrierVehicles, {
    fields: [driverLocationUpdates.vehicleId],
    references: [carrierVehicles.id],
  }),
}));

// Subscription and Payment Schema

// Plans table
export const subscriptionPlans = pgTable("subscription_plans", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // Basic, Pro, Enterprise
  description: text("description").notNull(),
  monthlyPrice: real("monthly_price").notNull(), // Base price in USD
  yearlyPrice: real("yearly_price"), // Optional yearly price (null for enterprise/custom)
  features: json("features").notNull(), // JSON array of included features
  isActive: boolean("is_active").notNull().default(true),
  // Ces champs n'existent pas dans la base de données réelle
  // baseDrivers: integer("base_drivers").default(0), // Number of drivers included in base price
  // baseWarehouses: integer("base_warehouses").default(0), // Number of warehouses included in base price
  // baseShipmentsPerMonth: integer("base_shipments_per_month").default(0), // Number of shipments included in base price
  maxDrivers: integer("max_drivers"), // Maximum number of drivers allowed, null for unlimited
  maxWarehouses: integer("max_warehouses"), // Maximum number of warehouses, null for unlimited
  maxShipmentsPerMonth: integer("max_shipments_per_month"), // Shipment limit, null for unlimited
  maxIntegrations: integer("max_integrations"), // Integration limit, null for unlimited
  maxCrmCustomers: integer("max_crm_customers"), // CRM customer limit, null for unlimited
  includesAiRecommendations: boolean("includes_ai_recommendations").notNull().default(false),
  includesDeviceTracking: boolean("includes_device_tracking").notNull().default(false),
  includesApiSyncing: boolean("includes_api_syncing").notNull().default(false),
  includesAdminDashboard: boolean("includes_admin_dashboard").notNull().default(false),
  stripeProductId: text("stripe_product_id"), // Stripe product ID for this plan
  stripePriceId: text("stripe_price_id"), // Stripe price ID for this plan
  paypalPlanId: text("paypal_plan_id"), // PayPal plan ID for this plan
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    nameIdx: index("idx_subscription_plans_name").on(table.name),
    isActiveIdx: index("idx_subscription_plans_is_active").on(table.isActive),
  };
});

// Subscription Add-ons table
export const subscriptionAddons = pgTable("subscription_addons", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // "Additional Vehicle", "Additional Shipment", etc.
  description: text("description").notNull(),
  type: text("type").notNull(), // "vehicle", "shipment", "warehouse", etc.
  unitPrice: real("unit_price").notNull(), // Price per unit in USD
  isActive: boolean("is_active").notNull().default(true),
  stripeProductId: text("stripe_product_id"), // Stripe product ID for this add-on
  stripePriceId: text("stripe_price_id"), // Stripe price ID for this add-on
  paypalPlanId: text("paypal_plan_id"), // PayPal plan ID for this add-on
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    nameIdx: index("idx_subscription_addons_name").on(table.name),
    typeIdx: index("idx_subscription_addons_type").on(table.type),
    isActiveIdx: index("idx_subscription_addons_is_active").on(table.isActive),
  };
});

export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans, {
  name: (schema) => schema.min(2, "Name must be at least 2 characters"),
  description: (schema) => schema.min(5, "Description must be at least 5 characters"),
  monthlyPrice: (schema) => schema.nonnegative("Monthly price must not be negative"),
});

export const insertSubscriptionAddonSchema = createInsertSchema(subscriptionAddons, {
  name: (schema) => schema.min(2, "Name must be at least 2 characters"),
  description: (schema) => schema.min(5, "Description must be at least 5 characters"),
  unitPrice: (schema) => schema.nonnegative("Unit price must not be negative"),
  type: (schema) => schema.refine(
    val => ['vehicle', 'shipment', 'warehouse'].includes(val),
    "Type must be one of: vehicle, shipment, warehouse"
  ),
});

export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type InsertSubscriptionAddon = z.infer<typeof insertSubscriptionAddonSchema>;
export type SubscriptionAddon = typeof subscriptionAddons.$inferSelect;

// User Subscriptions table
export const userSubscriptions = pgTable("user_subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  planId: integer("plan_id").references(() => subscriptionPlans.id).notNull(),
  status: text("status").notNull().default("active"), // active, canceled, past_due, trialing, etc.
  currentPeriodStart: timestamp("current_period_start").notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  canceledAt: timestamp("canceled_at"),
  billingCycle: text("billing_cycle").notNull().default("monthly"), // monthly, yearly
  paymentMethod: text("payment_method").default("stripe"), // stripe, paypal, plaid
  
  // Custom add-on quantities
  additionalVehicles: integer("additional_vehicles").notNull().default(0),
  additionalShipments: integer("additional_shipments").notNull().default(0),
  additionalWarehouses: integer("additional_warehouses").notNull().default(0),
  
  // Total price
  basePrice: real("base_price").notNull(), // Base price for the plan
  addonsPrice: real("addons_price").notNull().default(0), // Price for all add-ons
  totalPrice: real("total_price").notNull(), // Total subscription price (base + add-ons)
  
  // Stripe payment fields
  stripeCustomerId: text("stripe_customer_id"), // Stripe customer ID
  stripeSubscriptionId: text("stripe_subscription_id"), // Stripe subscription ID
  
  // PayPal payment fields
  paypalSubscriptionId: text("paypal_subscription_id"), // PayPal subscription ID
  
  // Plaid payment fields (for ACH bank transfers)
  plaidAccessToken: text("plaid_access_token"), // Plaid access token
  plaidItemId: text("plaid_item_id"), // Plaid item ID
  plaidAccountId: text("plaid_account_id"), // Plaid account ID
  
  // Usage tracking fields
  usedDriverCount: integer("used_driver_count").notNull().default(0),
  usedWarehouseCount: integer("used_warehouse_count").notNull().default(0),
  usedShipmentCount: integer("used_shipment_count").notNull().default(0),
  usedIntegrationCount: integer("used_integration_count").notNull().default(0),
  usedAiCallCount: integer("used_ai_call_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index("idx_user_subscriptions_user_id").on(table.userId),
    planIdIdx: index("idx_user_subscriptions_plan_id").on(table.planId),
    statusIdx: index("idx_user_subscriptions_status").on(table.status),
    stripeCustomerIdIdx: index("idx_user_subscriptions_stripe_customer_id").on(table.stripeCustomerId),
    stripeSubscriptionIdIdx: index("idx_user_subscriptions_stripe_subscription_id").on(table.stripeSubscriptionId),
    paypalSubscriptionIdIdx: index("idx_user_subscriptions_paypal_subscription_id").on(table.paypalSubscriptionId),
  };
});

// User Subscription Add-ons table to track which add-ons a user has
export const userSubscriptionAddons = pgTable("user_subscription_addons", {
  id: serial("id").primaryKey(),
  subscriptionId: integer("subscription_id").references(() => userSubscriptions.id).notNull(),
  addonId: integer("addon_id").references(() => subscriptionAddons.id).notNull(),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: real("unit_price").notNull(), // Price per unit at time of purchase
  totalPrice: real("total_price").notNull(), // Total price for this add-on (quantity * unitPrice)
  stripeItemId: text("stripe_item_id"), // Stripe subscription item ID for this add-on
  paypalItemId: text("paypal_item_id"), // PayPal subscription item ID for this add-on
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    subscriptionIdIdx: index("idx_user_subscription_addons_subscription_id").on(table.subscriptionId),
    addonIdIdx: index("idx_user_subscription_addons_addon_id").on(table.addonId),
  };
});

export const insertUserSubscriptionSchema = createInsertSchema(userSubscriptions, {
  currentPeriodStart: (schema) => schema.transform((val) => {
    if (typeof val === 'string') {
      const date = new Date(val);
      if (!isNaN(date.getTime())) return date;
    }
    return val;
  }),
  currentPeriodEnd: (schema) => schema.transform((val) => {
    if (typeof val === 'string') {
      const date = new Date(val);
      if (!isNaN(date.getTime())) return date;
    }
    return val;
  }),
  additionalVehicles: (schema) => schema.nonnegative("Additional vehicles count must not be negative"),
  additionalShipments: (schema) => schema.nonnegative("Additional shipments count must not be negative"),
  additionalWarehouses: (schema) => schema.nonnegative("Additional warehouses count must not be negative"),
});

export const insertUserSubscriptionAddonSchema = createInsertSchema(userSubscriptionAddons, {
  quantity: (schema) => schema.positive("Quantity must be a positive number"),
  unitPrice: (schema) => schema.nonnegative("Unit price must not be negative"),
  totalPrice: (schema) => schema.nonnegative("Total price must not be negative"),
});

export type InsertUserSubscription = z.infer<typeof insertUserSubscriptionSchema>;
export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type InsertUserSubscriptionAddon = z.infer<typeof insertUserSubscriptionAddonSchema>;
export type UserSubscriptionAddon = typeof userSubscriptionAddons.$inferSelect;

// Payment Transactions table
export const paymentTransactions = pgTable("payment_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  subscriptionId: integer("subscription_id").references(() => userSubscriptions.id),
  amount: real("amount").notNull(),
  currency: text("currency").notNull().default("USD"),
  status: text("status").notNull(), // succeeded, failed, pending, refunded
  paymentMethod: text("payment_method").notNull(), // stripe, paypal
  paymentIntentId: text("payment_intent_id"), // Stripe payment intent ID
  paypalOrderId: text("paypal_order_id"), // PayPal order ID
  description: text("description"),
  metadata: json("metadata"), // Any additional payment metadata
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index("idx_payment_transactions_user_id").on(table.userId),
    subscriptionIdIdx: index("idx_payment_transactions_subscription_id").on(table.subscriptionId),
    statusIdx: index("idx_payment_transactions_status").on(table.status),
  };
});

export const insertPaymentTransactionSchema = createInsertSchema(paymentTransactions);
export type InsertPaymentTransaction = z.infer<typeof insertPaymentTransactionSchema>;
export type PaymentTransaction = typeof paymentTransactions.$inferSelect;

// Subscription Usage Tracking
export const subscriptionUsage = pgTable("subscription_usage", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  month: integer("month").notNull(), // 1-12
  year: integer("year").notNull(),
  shipmentsUsed: integer("shipments_used").notNull().default(0),
  extraShipmentsUsed: integer("extra_shipments_used").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index("idx_subscription_usage_user_id").on(table.userId),
    monthYearIdx: index("idx_subscription_usage_month_year").on(table.month, table.year),
  };
});

export const insertSubscriptionUsageSchema = createInsertSchema(subscriptionUsage);
export type InsertSubscriptionUsage = z.infer<typeof insertSubscriptionUsageSchema>;
export type SubscriptionUsage = typeof subscriptionUsage.$inferSelect;

// Extra Shipment Purchases
export const extraShipmentPurchases = pgTable("extra_shipment_purchases", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  quantity: integer("quantity").notNull(), // Number of extra shipments purchased
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(), // Amount paid
  currency: text("currency").notNull().default("USD"),
  status: text("status").notNull(), // pending, completed, failed
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  month: integer("month").notNull(), // Month when purchased
  year: integer("year").notNull(), // Year when purchased
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index("idx_extra_shipment_purchases_user_id").on(table.userId),
    statusIdx: index("idx_extra_shipment_purchases_status").on(table.status),
  };
});

export const insertExtraShipmentPurchaseSchema = createInsertSchema(extraShipmentPurchases);
export type InsertExtraShipmentPurchase = z.infer<typeof insertExtraShipmentPurchaseSchema>;
export type ExtraShipmentPurchase = typeof extraShipmentPurchases.$inferSelect;

// Booking and Proposal Relations
export const shipmentBookingsRelations = relations(shipmentBookings, ({ one, many }) => ({
  user: one(users, {
    fields: [shipmentBookings.userId],
    references: [users.id],
  }),
  proposals: many(shipmentProposals),
}));

export const shipmentProposalsRelations = relations(shipmentProposals, ({ one }) => ({
  booking: one(shipmentBookings, {
    fields: [shipmentProposals.bookingId],
    references: [shipmentBookings.id],
  }),
  createdByUser: one(users, {
    fields: [shipmentProposals.createdByUserId],
    references: [users.id],
  }),
}));

// Booking Publications - for making bookings public on the feed
export const bookingPublications = pgTable("booking_publications", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").references(() => shipmentBookings.id, { onDelete: "cascade" }).notNull().unique(),
  publicSlug: text("public_slug").notNull().unique(),
  headline: text("headline"),
  summary: text("summary"),
  heroImageUrl: text("hero_image_url"),
  isFeatured: boolean("is_featured").notNull().default(false),
  visibilityStatus: text("visibility_status").notNull().default("public"), // public, unlisted, private
  likesCount: integer("likes_count").notNull().default(0),
  commentsCount: integer("comments_count").notNull().default(0),
  sharesCount: integer("shares_count").notNull().default(0),
  publishedAt: timestamp("published_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  slugIdx: index("idx_booking_publications_slug").on(table.publicSlug),
  visibilityIdx: index("idx_booking_publications_visibility").on(table.visibilityStatus),
  featuredIdx: index("idx_booking_publications_featured").on(table.isFeatured),
  publishedAtIdx: index("idx_booking_publications_published_at").on(table.publishedAt.desc()),
}));

export const insertBookingPublicationSchema = createInsertSchema(bookingPublications, {
  publicSlug: (schema) => schema.min(3, "Slug must be at least 3 characters"),
});
export type InsertBookingPublication = z.infer<typeof insertBookingPublicationSchema>;
export type BookingPublication = typeof bookingPublications.$inferSelect;

// Relations for booking publications (using existing bookingComments and bookingLikes tables)
export const bookingPublicationsRelations = relations(bookingPublications, ({ one }) => ({
  booking: one(shipmentBookings, {
    fields: [bookingPublications.bookingId],
    references: [shipmentBookings.id],
  }),
}));

// Extended relations for bookingComments to include user
export const bookingCommentsRelations = relations(bookingComments, ({ one }) => ({
  booking: one(shipmentBookings, {
    fields: [bookingComments.bookingId],
    references: [shipmentBookings.id],
  }),
  user: one(users, {
    fields: [bookingComments.userId],
    references: [users.id],
  }),
}));

// Extended relations for bookingLikes to include user
export const bookingLikesRelations = relations(bookingLikes, ({ one }) => ({
  booking: one(shipmentBookings, {
    fields: [bookingLikes.bookingId],
    references: [shipmentBookings.id],
  }),
  user: one(users, {
    fields: [bookingLikes.userId],
    references: [users.id],
  }),
}));

// ---------------------------------------------------------------------------
// Enterprise Leads (Contact Sales form submissions)
// ---------------------------------------------------------------------------
export const enterpriseLeads = pgTable("enterprise_leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  company: text("company").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  fleetSize: text("fleet_size"),
  country: text("country"),
  message: text("message"),
  status: text("status").default("new"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertEnterpriseLeadSchema = createInsertSchema(enterpriseLeads, {
  name: (schema) => schema.min(2, "Name is required"),
  company: (schema) => schema.min(2, "Company is required"),
  email: (schema) => schema.email("Valid email is required"),
});
export type InsertEnterpriseLead = z.infer<typeof insertEnterpriseLeadSchema>;
export type EnterpriseLead = typeof enterpriseLeads.$inferSelect;

// ---------------------------------------------------------------------------
// White Label Config (Enterprise plan only)
// ---------------------------------------------------------------------------
export const whiteLabelConfig = pgTable("white_label_config", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  companyName: text("company_name"),
  logoUrl: text("logo_url"),
  primaryColor: text("primary_color").default("#0EA5E9"),
  secondaryColor: text("secondary_color").default("#F97316"),
  customDomain: text("custom_domain"),
  isActive: boolean("is_active").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertWhiteLabelConfigSchema = createInsertSchema(whiteLabelConfig);
export type InsertWhiteLabelConfig = z.infer<typeof insertWhiteLabelConfigSchema>;
export type WhiteLabelConfig = typeof whiteLabelConfig.$inferSelect;

export const whiteLabelConfigRelations = relations(whiteLabelConfig, ({ one }) => ({
  user: one(users, { fields: [whiteLabelConfig.userId], references: [users.id] }),
}));

// ─── Affiliate System ────────────────────────────────────────────────────────

export const affiliates = pgTable("affiliates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  code: text("code").notNull().unique(),
  status: text("status").notNull().default("pending"), // pending, active, suspended
  linkedinUrl: text("linkedin_url"),
  message: text("message"),
  paypalEmail: text("paypal_email"),
  wiseEmail: text("wise_email"),
  payoutPreference: text("payout_preference").default("paypal"),
  totalEarned: text("total_earned").default("0.00"),
  totalPaid: text("total_paid").default("0.00"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertAffiliateSchema = createInsertSchema(affiliates, {
  name: (s) => s.min(2, "Name must be at least 2 characters"),
  email: (s) => s.email("Must be a valid email"),
  code: (s) => s.min(3, "Code must be at least 3 characters").regex(/^[a-z0-9-]+$/, "Code must be lowercase alphanumeric with dashes"),
});
export type InsertAffiliate = z.infer<typeof insertAffiliateSchema>;
export type Affiliate = typeof affiliates.$inferSelect;

export const affiliateReferrals = pgTable("affiliate_referrals", {
  id: serial("id").primaryKey(),
  affiliateId: integer("affiliate_id").references(() => affiliates.id).notNull(),
  userId: integer("user_id").references(() => users.id),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  plan: text("plan").default("starter"),
  mrr: text("mrr").default("0.00"),
  commissionRate: text("commission_rate").default("0.17"),
  commissionAmount: text("commission_amount").default("0.00"),
  status: text("status").notNull().default("pending"), // pending, active, cancelled, churned
  convertedAt: timestamp("converted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertAffiliateReferralSchema = createInsertSchema(affiliateReferrals);
export type InsertAffiliateReferral = z.infer<typeof insertAffiliateReferralSchema>;
export type AffiliateReferral = typeof affiliateReferrals.$inferSelect;

export const affiliatePayouts = pgTable("affiliate_payouts", {
  id: serial("id").primaryKey(),
  affiliateId: integer("affiliate_id").references(() => affiliates.id).notNull(),
  amount: text("amount").notNull(),
  period: text("period").notNull(), // YYYY-MM
  status: text("status").notNull().default("pending"), // pending, paid
  method: text("method").default("paypal"),
  reference: text("reference"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAffiliatePayoutSchema = createInsertSchema(affiliatePayouts);
export type InsertAffiliatePayout = z.infer<typeof insertAffiliatePayoutSchema>;
export type AffiliatePayout = typeof affiliatePayouts.$inferSelect;

export const affiliatesRelations = relations(affiliates, ({ many }) => ({
  referrals: many(affiliateReferrals),
  payouts: many(affiliatePayouts),
}));

export const affiliateReferralsRelations = relations(affiliateReferrals, ({ one }) => ({
  affiliate: one(affiliates, { fields: [affiliateReferrals.affiliateId], references: [affiliates.id] }),
  user: one(users, { fields: [affiliateReferrals.userId], references: [users.id] }),
}));

export const affiliatePayoutsRelations = relations(affiliatePayouts, ({ one }) => ({
  affiliate: one(affiliates, { fields: [affiliatePayouts.affiliateId], references: [affiliates.id] }),
}));

export const routeAnalysisCache = pgTable("route_analysis_cache", {
  id: serial("id").primaryKey(),
  cacheKey: text("cache_key").unique().notNull(),
  origin: text("origin"),
  destination: text("destination"),
  vehicleType: text("vehicle_type"),
  analysis: jsonb("analysis"),
  fuelPrices: jsonb("fuel_prices"),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
}, (table) => ({
  cacheKeyIdx: index("idx_route_analysis_cache_key").on(table.cacheKey),
  expiresIdx: index("idx_route_analysis_cache_expires").on(table.expiresAt),
}));

export const insertRouteAnalysisCacheSchema = createInsertSchema(routeAnalysisCache);
export type RouteAnalysisCache = typeof routeAnalysisCache.$inferSelect;
export type InsertRouteAnalysisCache = z.infer<typeof insertRouteAnalysisCacheSchema>;

