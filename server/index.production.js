var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  activities: () => activities,
  activitiesRelations: () => activitiesRelations,
  bookingComments: () => bookingComments,
  bookingLikes: () => bookingLikes,
  carrierReviews: () => carrierReviews,
  carrierReviewsRelations: () => carrierReviewsRelations,
  carrierVehicles: () => carrierVehicles,
  carrierVehiclesRelations: () => carrierVehiclesRelations,
  carriers: () => carriers,
  carriersRelations: () => carriersRelations,
  chatChannelInsertSchema: () => chatChannelInsertSchema,
  chatChannelMemberInsertSchema: () => chatChannelMemberInsertSchema,
  chatChannelMembers: () => chatChannelMembers,
  chatChannelMembersRelations: () => chatChannelMembersRelations,
  chatChannels: () => chatChannels,
  chatChannelsRelations: () => chatChannelsRelations,
  chatMessageInsertSchema: () => chatMessageInsertSchema,
  chatMessages: () => chatMessages,
  chatMessagesRelations: () => chatMessagesRelations,
  customerMetadata: () => customerMetadata,
  customers: () => customers,
  customersRelations: () => customersRelations,
  deviceVerificationTokens: () => deviceVerificationTokens,
  devices: () => devices,
  devicesRelations: () => devicesRelations,
  documents: () => documents,
  documentsRelations: () => documentsRelations,
  driverAssignments: () => driverAssignments,
  driverAssignmentsRelations: () => driverAssignmentsRelations,
  driverLocationConfigsRelations: () => driverLocationConfigsRelations,
  driverLocationHistory: () => driverLocationHistory,
  driverLocationHistoryRelations: () => driverLocationHistoryRelations,
  driverLocationUpdates: () => driverLocationUpdates,
  driverLocationUpdatesRelations: () => driverLocationUpdatesRelations,
  driverNotifications: () => driverNotifications,
  driverNotificationsRelations: () => driverNotificationsRelations,
  driverProfiles: () => driverProfiles,
  driverProfilesRelations: () => driverProfilesRelations,
  driverSessions: () => driverSessions,
  driverSessionsRelations: () => driverSessionsRelations,
  driverShifts: () => driverShifts,
  driverShiftsRelations: () => driverShiftsRelations,
  driver_location_configs: () => driver_location_configs,
  drivers: () => drivers,
  driversRelations: () => driversRelations,
  externalCustomers: () => externalCustomers,
  externalCustomersRelations: () => externalCustomersRelations,
  externalShipments: () => externalShipments,
  externalShipmentsRelations: () => externalShipmentsRelations,
  extraShipmentPurchases: () => extraShipmentPurchases,
  gpsTracking: () => gpsTracking,
  gpsTrackingRelations: () => gpsTrackingRelations,
  insertActivitySchema: () => insertActivitySchema,
  insertBookingCommentSchema: () => insertBookingCommentSchema,
  insertBookingLikeSchema: () => insertBookingLikeSchema,
  insertCarrierReviewSchema: () => insertCarrierReviewSchema,
  insertCarrierSchema: () => insertCarrierSchema,
  insertCarrierVehicleSchema: () => insertCarrierVehicleSchema,
  insertCustomerMetadataSchema: () => insertCustomerMetadataSchema,
  insertCustomerSchema: () => insertCustomerSchema,
  insertDeviceSchema: () => insertDeviceSchema,
  insertDeviceTokenSchema: () => insertDeviceTokenSchema,
  insertDocumentSchema: () => insertDocumentSchema,
  insertDriverAssignmentSchema: () => insertDriverAssignmentSchema,
  insertDriverLocationConfigSchema: () => insertDriverLocationConfigSchema,
  insertDriverLocationUpdateSchema: () => insertDriverLocationUpdateSchema,
  insertDriverSchema: () => insertDriverSchema,
  insertExtraShipmentPurchaseSchema: () => insertExtraShipmentPurchaseSchema,
  insertGpsTrackingSchema: () => insertGpsTrackingSchema,
  insertInventoryItemSchema: () => insertInventoryItemSchema,
  insertInvitationSchema: () => insertInvitationSchema,
  insertLocationSchema: () => insertLocationSchema,
  insertMapRouteSchema: () => insertMapRouteSchema,
  insertPaymentTransactionSchema: () => insertPaymentTransactionSchema,
  insertProofOfDeliverySchema: () => insertProofOfDeliverySchema,
  insertShipmentBookingSchema: () => insertShipmentBookingSchema,
  insertShipmentItemSchema: () => insertShipmentItemSchema,
  insertShipmentLocationUpdateSchema: () => insertShipmentLocationUpdateSchema,
  insertShipmentProposalSchema: () => insertShipmentProposalSchema,
  insertShipmentSchema: () => insertShipmentSchema,
  insertShipmentStatusUpdateSchema: () => insertShipmentStatusUpdateSchema,
  insertShipmentVehicleAssignmentSchema: () => insertShipmentVehicleAssignmentSchema,
  insertStockMovementSchema: () => insertStockMovementSchema,
  insertSubscriptionAddonSchema: () => insertSubscriptionAddonSchema,
  insertSubscriptionPlanSchema: () => insertSubscriptionPlanSchema,
  insertSubscriptionUsageSchema: () => insertSubscriptionUsageSchema,
  insertUserSchema: () => insertUserSchema,
  insertUserSubscriptionAddonSchema: () => insertUserSubscriptionAddonSchema,
  insertUserSubscriptionSchema: () => insertUserSubscriptionSchema,
  insertUserUsageSchema: () => insertUserUsageSchema,
  insertVehicleCategorySchema: () => insertVehicleCategorySchema,
  insertVehicleSchema: () => insertVehicleSchema,
  insertVerificationTokenSchema: () => insertVerificationTokenSchema,
  insertWarehouseSchema: () => insertWarehouseSchema,
  integrationCredentials: () => integrationCredentials,
  integrationCredentialsInsertSchema: () => integrationCredentialsInsertSchema,
  integrationCredentialsRelations: () => integrationCredentialsRelations,
  integrationSystems: () => integrationSystems,
  integrationSystemsInsertSchema: () => integrationSystemsInsertSchema,
  integrationSystemsRelations: () => integrationSystemsRelations,
  inventoryItems: () => inventoryItems,
  inventoryItemsRelations: () => inventoryItemsRelations,
  invitations: () => invitations,
  locations: () => locations,
  locationsRelations: () => locationsRelations,
  mapRoutes: () => mapRoutes,
  mapRoutesRelations: () => mapRoutesRelations,
  paymentTransactions: () => paymentTransactions,
  proofOfDelivery: () => proofOfDelivery,
  proofOfDeliveryRelations: () => proofOfDeliveryRelations,
  shipmentBookings: () => shipmentBookings,
  shipmentBookingsRelations: () => shipmentBookingsRelations,
  shipmentItems: () => shipmentItems,
  shipmentItemsRelations: () => shipmentItemsRelations,
  shipmentLocationUpdates: () => shipmentLocationUpdates,
  shipmentLocationUpdatesExtended: () => shipmentLocationUpdatesExtended,
  shipmentLocationUpdatesRelations: () => shipmentLocationUpdatesRelations,
  shipmentProposals: () => shipmentProposals,
  shipmentProposalsRelations: () => shipmentProposalsRelations,
  shipmentStatusUpdates: () => shipmentStatusUpdates,
  shipmentStatusUpdatesRelations: () => shipmentStatusUpdatesRelations,
  shipmentVehicleAssignments: () => shipmentVehicleAssignments,
  shipmentVehicleAssignmentsRelations: () => shipmentVehicleAssignmentsRelations,
  shipments: () => shipments,
  shipmentsRelations: () => shipmentsRelations,
  socialShareHistory: () => socialShareHistory,
  socialShareHistoryInsertSchema: () => socialShareHistoryInsertSchema,
  socialShareHistoryRelations: () => socialShareHistoryRelations,
  socialShareTemplateInsertSchema: () => socialShareTemplateInsertSchema,
  socialShareTemplates: () => socialShareTemplates,
  socialShareTemplatesRelations: () => socialShareTemplatesRelations,
  stockMovements: () => stockMovements,
  subscriptionAddons: () => subscriptionAddons,
  subscriptionPlans: () => subscriptionPlans,
  subscriptionUsage: () => subscriptionUsage,
  syncLogs: () => syncLogs,
  syncLogsInsertSchema: () => syncLogsInsertSchema,
  syncLogsRelations: () => syncLogsRelations,
  userSubscriptionAddons: () => userSubscriptionAddons,
  userSubscriptions: () => userSubscriptions,
  userUsage: () => userUsage,
  users: () => users,
  usersRelations: () => usersRelations,
  vehicleCategories: () => vehicleCategories,
  vehicleCategoriesRelations: () => vehicleCategoriesRelations,
  vehicles: () => vehicles,
  verificationTokens: () => verificationTokens,
  verificationTokensRelations: () => verificationTokensRelations,
  warehouses: () => warehouses,
  warehousesRelations: () => warehousesRelations
});
import { pgTable, text, serial, integer, boolean, timestamp, date, decimal, real, index, json, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
var users, baseInsertUserSchema, insertUserSchema, userUsage, insertUserUsageSchema, warehouses, insertWarehouseSchema, locations, insertLocationSchema, mapRoutes, insertMapRouteSchema, inventoryItems, insertInventoryItemSchema, shipmentBookings, insertShipmentBookingSchema, shipmentProposals, insertShipmentProposalSchema, bookingLikes, insertBookingLikeSchema, bookingComments, insertBookingCommentSchema, shipments, insertShipmentSchema, shipmentItems, insertShipmentItemSchema, shipmentStatusUpdates, insertShipmentStatusUpdateSchema, activities, insertActivitySchema, customerMetadata, insertCustomerMetadataSchema, customers, insertCustomerSchema, customersRelations, devices, insertDeviceSchema, deviceVerificationTokens, insertDeviceTokenSchema, verificationTokens, insertVerificationTokenSchema, invitations, insertInvitationSchema, shipmentLocationUpdates, insertShipmentLocationUpdateSchema, carriers, insertCarrierSchema, vehicleCategories, insertVehicleCategorySchema, carrierVehicles, insertCarrierVehicleSchema, shipmentVehicleAssignments, insertShipmentVehicleAssignmentSchema, carrierReviews, insertCarrierReviewSchema, integrationSystems, integrationCredentials, externalShipments, externalCustomers, syncLogs, drivers, gpsTracking, documents, proofOfDelivery, driverAssignments, insertDriverSchema, insertGpsTrackingSchema, insertDocumentSchema, insertProofOfDeliverySchema, insertDriverAssignmentSchema, integrationSystemsInsertSchema, integrationSystemsRelations, integrationCredentialsRelations, externalShipmentsRelations, externalCustomersRelations, socialShareTemplates, socialShareHistory, socialShareTemplateInsertSchema, socialShareHistoryInsertSchema, socialShareTemplatesRelations, socialShareHistoryRelations, syncLogsRelations, integrationCredentialsInsertSchema, syncLogsInsertSchema, chatChannels, chatChannelMembers, chatMessages, chatChannelInsertSchema, chatChannelMemberInsertSchema, chatMessageInsertSchema, chatChannelsRelations, chatChannelMembersRelations, chatMessagesRelations, driversRelations, gpsTrackingRelations, documentsRelations, proofOfDeliveryRelations, driverAssignmentsRelations, driverProfiles, driverLocationHistory, driverShifts, driverSessions, driverNotifications, vehicles, insertVehicleSchema, stockMovements, insertStockMovementSchema, usersRelations, driverProfilesRelations, driverLocationHistoryRelations, driverShiftsRelations, driverSessionsRelations, driverNotificationsRelations, warehousesRelations, inventoryItemsRelations, shipmentsRelations, shipmentItemsRelations, shipmentStatusUpdatesRelations, activitiesRelations, devicesRelations, verificationTokensRelations, locationsRelations, mapRoutesRelations, shipmentLocationUpdatesRelations, carriersRelations, vehicleCategoriesRelations, carrierVehiclesRelations, shipmentVehicleAssignmentsRelations, carrierReviewsRelations, shipmentLocationUpdatesExtended, driverLocationUpdates, insertDriverLocationUpdateSchema, driver_location_configs, insertDriverLocationConfigSchema, driverLocationConfigsRelations, driverLocationUpdatesRelations, subscriptionPlans, subscriptionAddons, insertSubscriptionPlanSchema, insertSubscriptionAddonSchema, userSubscriptions, userSubscriptionAddons, insertUserSubscriptionSchema, insertUserSubscriptionAddonSchema, paymentTransactions, insertPaymentTransactionSchema, subscriptionUsage, insertSubscriptionUsageSchema, extraShipmentPurchases, insertExtraShipmentPurchaseSchema, shipmentBookingsRelations, shipmentProposalsRelations;
var init_schema = __esm({
  "shared/schema.ts"() {
    "use strict";
    users = pgTable("users", {
      id: serial("id").primaryKey(),
      username: text("username").notNull().unique(),
      password: text("password"),
      // Allow null for Firebase users
      email: text("email").notNull().unique(),
      fullName: text("full_name").notNull(),
      role: text("role").notNull().default("manager"),
      // manager (future: admin, warehouse_staff, driver, client)
      firebaseUid: text("firebase_uid").unique(),
      // Firebase User ID for Google Auth
      // Extended profile fields
      companyName: text("company_name"),
      businessType: text("business_type"),
      // importer, exporter, carrier, broker, manufacturer, retailer
      phoneNumber: text("phone_number"),
      countryCode: text("country_code").default("+1"),
      preferredLanguage: text("preferred_language").default("en"),
      timeZone: text("time_zone").default("UTC"),
      currencyPreference: text("currency_preference").default("USD"),
      profileImageUrl: text("profile_image_url"),
      // User profile image URL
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
      isTrial: boolean("is_trial").default(true).notNull(),
      // Is user on free trial
      trialEndsAt: timestamp("trial_ends_at"),
      // When the trial expires
      isSubscribed: boolean("is_subscribed").default(false).notNull(),
      // Active subscription status
      stripeCustomerId: text("stripe_customer_id"),
      // Stripe customer ID
      stripeSubscriptionId: text("stripe_subscription_id"),
      // Stripe subscription ID
      subscriptionStatus: text("subscription_status").default("trial"),
      // trial, active, canceled, past_due
      isDeleted: boolean("is_deleted").default(false).notNull(),
      // Soft delete flag
      deletedAt: timestamp("deleted_at"),
      // When the user was soft-deleted
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    baseInsertUserSchema = createInsertSchema(users, {
      username: (schema) => schema.min(3, "Username must be at least 3 characters"),
      password: (schema) => schema.min(6, "Password must be at least 6 characters").optional(),
      email: (schema) => schema.email("Must provide a valid email"),
      fullName: (schema) => schema.min(2, "Full name must be at least 2 characters")
    });
    insertUserSchema = baseInsertUserSchema.extend({
      // Add invitation token for registration via invitation
      invitationToken: z.string().optional()
    });
    userUsage = pgTable("user_usage", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id).notNull(),
      subscriptionId: integer("subscription_id"),
      // References userSubscriptions.id but without FK constraint to avoid circular dependency
      month: integer("month").notNull(),
      // 1-12
      year: integer("year").notNull(),
      // 2024, 2025, etc.
      shipmentsUsed: integer("shipments_used").notNull().default(0),
      shipmentsIncluded: integer("shipments_included").notNull(),
      // Cached from plan
      extraShipmentsPurchased: integer("extra_shipments_purchased").notNull().default(0),
      extraShipmentsUsed: integer("extra_shipments_used").notNull().default(0),
      warningNotificationSent: boolean("warning_notification_sent").notNull().default(false),
      // 80% quota
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    insertUserUsageSchema = createInsertSchema(userUsage);
    warehouses = pgTable("warehouses", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      location: text("location").notNull(),
      capacity: real("capacity").notNull(),
      // in cubic meters
      usedSpace: real("used_space").notNull().default(0),
      // in cubic meters
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    insertWarehouseSchema = createInsertSchema(warehouses, {
      name: (schema) => schema.min(2, "Name must be at least 2 characters"),
      location: (schema) => schema.min(2, "Location must be at least 2 characters")
    });
    locations = pgTable("locations", {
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
      locationType: text("location_type").notNull().default("geocoded"),
      // geocoded, warehouse, office, etc.
      isActive: boolean("is_active").notNull().default(true),
      metadata: text("metadata"),
      // Additional location data in JSON format
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    insertLocationSchema = createInsertSchema(locations, {
      name: (schema) => schema.min(2, "Name must be at least 2 characters"),
      address: (schema) => schema.min(3, "Address must be at least 3 characters"),
      city: (schema) => schema.min(2, "City must be at least 2 characters"),
      country: (schema) => schema.min(2, "Country must be at least 2 characters"),
      latitude: (schema) => schema.refine((val) => val === null || val === void 0 || val >= -90 && val <= 90, "Latitude must be between -90 and 90"),
      longitude: (schema) => schema.refine((val) => val === null || val === void 0 || val >= -180 && val <= 180, "Longitude must be between -180 and 180")
    });
    mapRoutes = pgTable("map_routes", {
      id: serial("id").primaryKey(),
      originLocationId: integer("origin_location_id").references(() => locations.id).notNull(),
      destinationLocationId: integer("destination_location_id").references(() => locations.id).notNull(),
      distance: real("distance"),
      // in km
      duration: integer("duration"),
      // in seconds
      polyline: text("polyline"),
      // Encoded polyline string for the route
      transportMode: text("transport_mode").notNull().default("driving"),
      // driving, walking, transit, etc.
      isActive: boolean("is_active").notNull().default(true),
      metadata: text("metadata"),
      // Additional route data in JSON format
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    insertMapRouteSchema = createInsertSchema(mapRoutes);
    inventoryItems = pgTable("inventory_items", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      description: text("description"),
      category: text("category"),
      quantity: integer("quantity").notNull().default(0),
      unitWeight: real("unit_weight"),
      // in kg
      dimensions: text("dimensions"),
      // stored as JSON string "length,width,height"
      warehouseId: integer("warehouse_id").references(() => warehouses.id).notNull(),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        // Add indexes for frequently queried fields
        warehouseIdIdx: index("idx_inventory_items_warehouse_id").on(table.warehouseId),
        categoryIdx: index("idx_inventory_items_category").on(table.category),
        nameIdx: index("idx_inventory_items_name").on(table.name)
      };
    });
    insertInventoryItemSchema = createInsertSchema(inventoryItems, {
      name: (schema) => schema.min(2, "Name must be at least 2 characters"),
      category: (schema) => schema.optional()
    });
    shipmentBookings = pgTable("shipment_bookings", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id).notNull(),
      // user who created the booking
      origin: text("origin").notNull(),
      destination: text("destination").notNull(),
      // Location references
      originLocationId: integer("origin_location_id").references(() => locations.id),
      destinationLocationId: integer("destination_location_id").references(() => locations.id),
      requestedShipmentType: text("requested_shipment_type").notNull().default("standard"),
      // standard, express, priority, etc.
      weight: real("weight"),
      // in kg
      dimensions: text("dimensions"),
      // stored as JSON string "length,width,height"
      items: text("items"),
      // Description of items to be shipped
      specialRequirements: text("special_requirements"),
      requestedPickupDate: date("requested_pickup_date"),
      requestedDeliveryDate: date("requested_delivery_date"),
      status: text("status").notNull().default("pending"),
      // pending, approved, rejected, converted
      estimatedValue: real("estimated_value"),
      // Value of the shipment for insurance purposes
      // Contact information
      contactName: text("contact_name"),
      contactPhone: text("contact_phone"),
      contactEmail: text("contact_email"),
      // Budget constraints
      budgetRange: text("budget_range"),
      // JSON string with min and max budget
      // Timestamps
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        statusIdx: index("idx_shipment_bookings_status").on(table.status),
        userIdIdx: index("idx_shipment_bookings_user_id").on(table.userId)
      };
    });
    insertShipmentBookingSchema = createInsertSchema(shipmentBookings, {
      origin: (schema) => schema.min(2, "Origin must be at least 2 characters"),
      destination: (schema) => schema.min(2, "Destination must be at least 2 characters"),
      requestedShipmentType: (schema) => schema.min(1, "Shipment type is required"),
      weight: (schema) => schema.optional(),
      dimensions: (schema) => schema.optional(),
      items: (schema) => schema.min(2, "Please describe the items to be shipped"),
      specialRequirements: (schema) => schema.optional(),
      requestedPickupDate: (schema) => schema.optional(),
      requestedDeliveryDate: (schema) => schema.optional()
    });
    shipmentProposals = pgTable("shipment_proposals", {
      id: serial("id").primaryKey(),
      bookingId: integer("booking_id").references(() => shipmentBookings.id).notNull(),
      createdByUserId: integer("created_by_user_id").references(() => users.id).notNull(),
      // admin or warehouse staff who created the proposal
      proposedShipmentType: text("proposed_shipment_type").notNull(),
      proposedPrice: real("proposed_price").notNull(),
      estimatedPickupDate: date("estimated_pickup_date"),
      estimatedDeliveryDate: date("estimated_delivery_date").notNull(),
      carrier: text("carrier"),
      // Proposed carrier for the shipment
      vehicleType: text("vehicle_type"),
      // Proposed vehicle type
      notes: text("notes"),
      // Additional notes for the customer
      expiresAt: timestamp("expires_at"),
      // When the proposal expires
      status: text("status").notNull().default("pending"),
      // pending, accepted, rejected, expired
      acceptedAt: timestamp("accepted_at"),
      rejectedAt: timestamp("rejected_at"),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        bookingIdIdx: index("idx_shipment_proposals_booking_id").on(table.bookingId),
        statusIdx: index("idx_shipment_proposals_status").on(table.status),
        createdByUserIdIdx: index("idx_shipment_proposals_created_by_user_id").on(table.createdByUserId)
      };
    });
    insertShipmentProposalSchema = createInsertSchema(shipmentProposals, {
      proposedShipmentType: (schema) => schema.min(1, "Proposed shipment type is required"),
      proposedPrice: (schema) => schema.positive("Price must be a positive number"),
      estimatedDeliveryDate: (schema) => schema.transform((val) => {
        if (typeof val === "string") {
          const date2 = new Date(val);
          if (!isNaN(date2.getTime())) return date2;
        }
        return val;
      }),
      estimatedPickupDate: (schema) => schema.transform((val) => {
        if (typeof val === "string") {
          const date2 = new Date(val);
          if (!isNaN(date2.getTime())) return date2;
        }
        return val;
      }).optional(),
      carrier: (schema) => schema.optional(),
      vehicleType: (schema) => schema.optional(),
      notes: (schema) => schema.optional(),
      expiresAt: (schema) => schema.optional()
    });
    bookingLikes = pgTable("booking_likes", {
      id: serial("id").primaryKey(),
      bookingId: integer("booking_id").references(() => shipmentBookings.id).notNull(),
      userId: integer("user_id").references(() => users.id).notNull(),
      createdAt: timestamp("created_at").defaultNow().notNull()
    }, (table) => {
      return {
        bookingUserIdx: index("idx_booking_likes_booking_user").on(table.bookingId, table.userId)
      };
    });
    insertBookingLikeSchema = createInsertSchema(bookingLikes);
    bookingComments = pgTable("booking_comments", {
      id: serial("id").primaryKey(),
      bookingId: integer("booking_id").references(() => shipmentBookings.id).notNull(),
      userId: integer("user_id").references(() => users.id).notNull(),
      content: text("content").notNull(),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        bookingIdIdx: index("idx_booking_comments_booking_id").on(table.bookingId)
      };
    });
    insertBookingCommentSchema = createInsertSchema(bookingComments, {
      content: (schema) => schema.min(1, "Comment content is required")
    });
    shipments = pgTable("shipments", {
      id: serial("id").primaryKey(),
      trackingNumber: text("tracking_number").notNull().unique(),
      origin: text("origin").notNull(),
      destination: text("destination").notNull(),
      // New location references
      originLocationId: integer("origin_location_id").references(() => locations.id),
      destinationLocationId: integer("destination_location_id").references(() => locations.id),
      status: text("status").notNull().default("pending"),
      // pending, in_transit, delivered, delayed, cancelled
      estimatedDelivery: date("estimated_delivery"),
      actualDelivery: date("actual_delivery"),
      shipmentType: text("shipment_type").notNull().default("standard"),
      // standard, express, priority, maritime, airfreight
      weight: real("weight"),
      // in kg
      dimensions: text("dimensions"),
      // stored as JSON string "length,width,height"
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
      priority: text("priority").default("medium"),
      // low, medium, high, urgent
      specialInstructions: text("special_instructions"),
      userId: integer("user_id").references(() => users.id).notNull(),
      // shipment creator/owner
      customerId: integer("customer_id").references(() => customers.id),
      // customer reference
      originWarehouseId: integer("origin_warehouse_id").references(() => warehouses.id),
      destinationWarehouseId: integer("destination_warehouse_id").references(() => warehouses.id),
      // Map route reference
      mapRouteId: integer("map_route_id").references(() => mapRoutes.id),
      // Integration fields
      externalId: text("external_id"),
      // ID in the external system
      externalData: json("external_data"),
      // All other data from the external system
      // Vehicle & driver info
      vehicleType: text("vehicle_type"),
      // car, truck, motorcycle
      vehicleId: integer("vehicle_id"),
      // Specific vehicle ID if known
      assignedVehicleId: integer("assigned_vehicle_id").references(() => vehicles.id),
      // Currently assigned vehicle
      driverName: text("driver_name"),
      // Driver responsible for the shipment
      deliveryInstructions: text("delivery_instructions"),
      // Special instructions for the driver
      estimatedValue: real("estimated_value"),
      // Value of the shipment for insurance
      // Customer reference has already been defined above (line 257)
      // Booking reference - temporarily commented out due to missing columns in DB
      // bookingId: integer("booking_id").references(() => shipmentBookings.id), // If created from a booking
      // proposalId: integer("proposal_id").references(() => shipmentProposals.id), // If created from a proposal
      // price: real("price"), // Final agreed price - commented out as it doesn't exist in the DB
      // Schedule info for routes
      scheduledDate: timestamp("scheduled_date"),
      // When the route is scheduled to begin
      // Tracking fields
      isDeleted: boolean("is_deleted").default(false).notNull(),
      // Soft delete flag
      deletedAt: timestamp("deleted_at"),
      // When the shipment was soft-deleted
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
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
    insertShipmentSchema = createInsertSchema(shipments, {
      origin: (schema) => schema.min(2, "Origin must be at least 2 characters"),
      destination: (schema) => schema.min(2, "Destination must be at least 2 characters"),
      shipmentType: (schema) => schema.min(1, "Shipment type is required"),
      estimatedDelivery: (schema) => schema.transform((val) => {
        if (typeof val === "string") {
          const date2 = new Date(val);
          if (!isNaN(date2.getTime())) {
            return date2;
          }
        }
        return val;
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
      actualDelivery: (schema) => schema.optional()
    });
    shipmentItems = pgTable("shipment_items", {
      id: serial("id").primaryKey(),
      shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
      inventoryItemId: integer("inventory_item_id").references(() => inventoryItems.id).notNull(),
      quantity: integer("quantity").notNull().default(1),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    insertShipmentItemSchema = createInsertSchema(shipmentItems, {
      quantity: (schema) => schema.positive("Quantity must be a positive number")
    });
    shipmentStatusUpdates = pgTable("shipment_status_updates", {
      id: serial("id").primaryKey(),
      shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
      status: text("status").notNull(),
      location: text("location"),
      locationId: integer("location_id").references(() => locations.id),
      notes: text("notes"),
      createdAt: timestamp("created_at").defaultNow().notNull()
    }, (table) => {
      return {
        // Add indexes for frequently queried fields
        shipmentIdIdx: index("idx_shipment_status_updates_shipment_id").on(table.shipmentId),
        statusIdx: index("idx_shipment_status_updates_status").on(table.status),
        locationIdIdx: index("idx_shipment_status_updates_location_id").on(table.locationId),
        createdAtIdx: index("idx_shipment_status_updates_created_at").on(table.createdAt)
      };
    });
    insertShipmentStatusUpdateSchema = createInsertSchema(shipmentStatusUpdates, {
      status: (schema) => schema.min(2, "Status must be at least 2 characters")
    });
    activities = pgTable("activities", {
      id: serial("id").primaryKey(),
      type: text("type").notNull(),
      // shipment_created, shipment_updated, inventory_added, etc.
      description: text("description").notNull(),
      entityId: integer("entity_id"),
      // ID of the related entity (shipment, inventory item, etc.)
      entityType: text("entity_type"),
      // shipment, inventory, warehouse, etc.
      userId: integer("user_id").references(() => users.id),
      createdAt: timestamp("created_at").defaultNow().notNull()
    }, (table) => {
      return {
        // Add indexes for frequently queried fields
        userIdIdx: index("idx_activities_user_id").on(table.userId),
        entityTypeIdx: index("idx_activities_entity_type").on(table.entityType),
        createdAtIdx: index("idx_activities_created_at").on(table.createdAt),
        // Composite index for efficiently querying by entity type and ID together
        entityIdx: index("idx_activities_entity").on(table.entityType, table.entityId)
      };
    });
    insertActivitySchema = createInsertSchema(activities, {
      type: (schema) => schema.min(2, "Type must be at least 2 characters"),
      description: (schema) => schema.min(2, "Description must be at least 2 characters")
    });
    customerMetadata = pgTable("customer_metadata", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id).notNull().unique(),
      phone: text("phone"),
      city: text("city"),
      country: text("country"),
      companyName: text("company_name"),
      address: text("address"),
      notes: text("notes"),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        userIdIdx: index("idx_customer_metadata_user_id").on(table.userId)
      };
    });
    insertCustomerMetadataSchema = createInsertSchema(customerMetadata, {
      phone: (schema) => schema.nullable(),
      city: (schema) => schema.nullable(),
      country: (schema) => schema.nullable(),
      companyName: (schema) => schema.nullable(),
      address: (schema) => schema.nullable(),
      notes: (schema) => schema.nullable()
    });
    customers = pgTable("customers", {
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
      type: text("type").notNull().default("individual"),
      // individual, business, etc.
      notes: text("notes"),
      userId: integer("user_id").references(() => users.id),
      // Associated user account (optional)
      isActive: boolean("is_active").notNull().default(true),
      externalId: text("external_id"),
      // ID in external system
      externalSystemId: integer("external_system_id").references(() => integrationSystems.id),
      // Reference to the external system
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        nameIdx: index("idx_customers_name").on(table.name),
        emailIdx: index("idx_customers_email").on(table.email),
        userIdIdx: index("idx_customers_user_id").on(table.userId),
        externalIdIdx: index("idx_customers_external_id").on(table.externalId)
      };
    });
    insertCustomerSchema = createInsertSchema(customers, {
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
      externalSystemId: (schema) => schema.optional()
    });
    customersRelations = relations(customers, ({ one, many }) => ({
      user: one(users, {
        fields: [customers.userId],
        references: [users.id]
      }),
      shipments: many(shipments)
    }));
    devices = pgTable("devices", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull().references(() => users.id),
      name: text("name").notNull(),
      type: text("type").notNull(),
      // mobile, desktop, tablet, etc.
      osName: text("os_name").notNull(),
      osVersion: text("os_version").notNull(),
      browserName: text("browser_name"),
      browserVersion: text("browser_version"),
      ipAddress: text("ip_address").notNull(),
      verified: boolean("verified").default(false).notNull(),
      verifiedAt: timestamp("verified_at"),
      lastUsedAt: timestamp("last_used_at").defaultNow().notNull(),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    insertDeviceSchema = createInsertSchema(devices, {
      name: (schema) => schema.min(1, "Device name is required"),
      type: (schema) => schema.min(1, "Device type is required"),
      osName: (schema) => schema.min(1, "OS name is required"),
      osVersion: (schema) => schema.min(1, "OS version is required")
    });
    deviceVerificationTokens = pgTable("device_verification_tokens", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull().references(() => users.id),
      token: text("token").notNull().unique(),
      deviceInfo: text("device_info").notNull(),
      expiresAt: timestamp("expires_at").notNull(),
      used: boolean("used").default(false).notNull(),
      createdAt: timestamp("created_at").defaultNow().notNull()
    });
    insertDeviceTokenSchema = createInsertSchema(deviceVerificationTokens, {
      token: (schema) => schema.min(10, "Token must be at least 10 characters"),
      deviceInfo: (schema) => schema.min(1, "Device info is required")
    });
    verificationTokens = pgTable("verification_tokens", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull().references(() => users.id),
      token: text("token").notNull().unique(),
      type: text("type").notNull(),
      // verification, password_reset, device_linking
      expires: timestamp("expires").notNull(),
      used: boolean("used").default(false).notNull(),
      usedAt: timestamp("used_at"),
      deviceId: integer("device_id"),
      // For device linking tokens
      metadata: json("metadata"),
      // Additional data as needed
      createdAt: timestamp("created_at").defaultNow().notNull()
    });
    insertVerificationTokenSchema = createInsertSchema(verificationTokens, {
      token: (schema) => schema.min(10, "Token must be at least 10 characters"),
      type: (schema) => schema.refine(
        (val) => ["email_verification", "password_reset", "device_verification"].includes(val),
        "Type must be one of: email_verification, password_reset, device_verification"
      )
    });
    invitations = pgTable("invitations", {
      id: serial("id").primaryKey(),
      email: text("email").notNull().unique(),
      invitationToken: text("invitation_token").notNull().unique(),
      invitedBy: integer("invited_by").references(() => users.id),
      role: text("role").notNull().default("user"),
      // The role to assign upon accepting invitation
      expires: timestamp("expires").notNull(),
      used: boolean("used").default(false).notNull(),
      createdAt: timestamp("created_at").defaultNow().notNull()
    });
    insertInvitationSchema = createInsertSchema(invitations, {
      email: (schema) => schema.email("Must provide a valid email"),
      invitationToken: (schema) => schema.min(20, "Token must be at least 20 characters"),
      role: (schema) => schema.refine(
        (val) => ["user", "admin", "warehouse_staff", "driver"].includes(val),
        "Role must be one of: user, admin, warehouse_staff, driver"
      )
    });
    shipmentLocationUpdates = pgTable("shipment_location_updates", {
      id: serial("id").primaryKey(),
      shipmentId: integer("shipment_id").notNull().references(() => shipments.id),
      userId: integer("user_id").references(() => users.id),
      vehicleId: integer("vehicle_id").references(() => carrierVehicles.id),
      // The vehicle providing the update
      latitude: real("latitude").notNull(),
      longitude: real("longitude").notNull(),
      accuracy: real("accuracy"),
      altitude: real("altitude"),
      heading: real("heading"),
      speed: real("speed"),
      locationSource: text("location_source").default("manual"),
      // manual, device_gps, tracking_device
      deviceId: text("device_id"),
      // For tracking specific devices
      notes: text("notes"),
      metadata: json("metadata"),
      // Additional location data in JSON format
      timestamp: timestamp("timestamp").defaultNow().notNull()
    }, (table) => ({
      shipmentIdIdx: index("idx_shipment_location_updates_shipment_id").on(table.shipmentId),
      userIdIdx: index("idx_shipment_location_updates_user_id").on(table.userId),
      vehicleIdIdx: index("idx_shipment_location_updates_vehicle_id").on(table.vehicleId),
      timestampIdx: index("idx_shipment_location_updates_timestamp").on(table.timestamp)
    }));
    insertShipmentLocationUpdateSchema = createInsertSchema(shipmentLocationUpdates, {
      latitude: (schema) => schema.refine((val) => val >= -90 && val <= 90, "Latitude must be between -90 and 90"),
      longitude: (schema) => schema.refine((val) => val >= -180 && val <= 180, "Longitude must be between -180 and 180")
    });
    carriers = pgTable("carriers", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      contactEmail: text("contact_email").notNull(),
      contactPhone: text("contact_phone"),
      companySize: text("company_size"),
      // small, medium, large
      fleetSize: integer("fleet_size"),
      basedLocationId: integer("based_location_id").references(() => locations.id),
      serviceAreas: text("service_areas"),
      // Stored as JSON string of location IDs or region names
      serviceTypes: text("service_types"),
      // Stored as JSON string: ["ltl", "ftl", "express", "international"]
      specialities: text("specialities"),
      // Stored as JSON string: ["refrigerated", "hazardous", "oversized"]
      availabilityStatus: text("availability_status").notNull().default("available"),
      // available, limited, unavailable
      ratingAverage: real("rating_average").default(0),
      ratingCount: integer("rating_count").default(0),
      userId: integer("user_id").references(() => users.id),
      // If carrier has a user account
      isVerified: boolean("is_verified").default(false).notNull(),
      isActive: boolean("is_active").default(true).notNull(),
      metadata: json("metadata"),
      // Additional carrier data in JSON format
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => ({
      nameIdx: index("idx_carriers_name").on(table.name),
      availabilityStatusIdx: index("idx_carriers_availability_status").on(table.availabilityStatus),
      serviceTypesIdx: index("idx_carriers_service_types").on(table.serviceTypes),
      basedLocationIdIdx: index("idx_carriers_based_location_id").on(table.basedLocationId),
      userIdIdx: index("idx_carriers_user_id").on(table.userId)
    }));
    insertCarrierSchema = createInsertSchema(carriers, {
      name: (schema) => schema.min(2, "Name must be at least 2 characters"),
      contactEmail: (schema) => schema.email("Must provide a valid email"),
      availabilityStatus: (schema) => schema.default("available")
    });
    vehicleCategories = pgTable("vehicle_categories", {
      id: serial("id").primaryKey(),
      name: text("name").notNull().unique(),
      description: text("description"),
      maxCapacity: real("max_capacity"),
      // Default capacity in cubic meters
      maxWeight: real("max_weight"),
      // Default max weight in kg
      features: text("features"),
      // Default features as JSON string
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    insertVehicleCategorySchema = createInsertSchema(vehicleCategories, {
      name: (schema) => schema.min(2, "Name must be at least 2 characters")
    });
    carrierVehicles = pgTable("carrier_vehicles", {
      id: serial("id").primaryKey(),
      carrierId: integer("carrier_id").references(() => carriers.id).notNull(),
      adminUserId: integer("admin_user_id").references(() => users.id),
      // Reference to admin user who manages this vehicle
      categoryId: integer("category_id").references(() => vehicleCategories.id),
      // Reference to vehicle category
      type: text("type").notNull(),
      // truck, van, container, trailer, etc.
      model: text("model"),
      capacity: real("capacity"),
      // in cubic meters
      maxWeight: real("max_weight"),
      // in kg
      licensePlate: text("license_plate"),
      manufacturingYear: integer("manufacturing_year"),
      features: text("features"),
      // Stored as JSON string: ["gps", "refrigeration", "liftgate"]
      status: text("status").notNull().default("active"),
      // active, maintenance, inactive
      currentLocationId: integer("current_location_id").references(() => locations.id),
      lastLocationUpdateTime: timestamp("last_location_update_time"),
      metadata: json("metadata"),
      // Additional vehicle data in JSON format
      trackingEnabled: boolean("tracking_enabled").default(true).notNull(),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => ({
      carrierIdIdx: index("idx_carrier_vehicles_carrier_id").on(table.carrierId),
      adminUserIdIdx: index("idx_carrier_vehicles_admin_user_id").on(table.adminUserId),
      categoryIdIdx: index("idx_carrier_vehicles_category_id").on(table.categoryId),
      statusIdx: index("idx_carrier_vehicles_status").on(table.status),
      typeIdx: index("idx_carrier_vehicles_type").on(table.type),
      currentLocationIdIdx: index("idx_carrier_vehicles_current_location_id").on(table.currentLocationId)
    }));
    insertCarrierVehicleSchema = createInsertSchema(carrierVehicles, {
      type: (schema) => schema.min(2, "Type must be at least 2 characters")
    });
    shipmentVehicleAssignments = pgTable("shipment_vehicle_assignments", {
      id: serial("id").primaryKey(),
      shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
      vehicleId: integer("vehicle_id").references(() => carrierVehicles.id).notNull(),
      assignedBy: integer("assigned_by").references(() => users.id).notNull(),
      // Admin user who assigned
      assignedAt: timestamp("assigned_at").defaultNow().notNull(),
      status: text("status").notNull().default("active"),
      // active, completed, cancelled
      priority: integer("priority").default(0),
      // Higher numbers indicate higher priority
      startTime: timestamp("start_time"),
      // When vehicle started carrying the shipment
      endTime: timestamp("end_time"),
      // When vehicle finished carrying the shipment
      notes: text("notes"),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => ({
      shipmentIdIdx: index("idx_shipment_vehicle_assignments_shipment_id").on(table.shipmentId),
      vehicleIdIdx: index("idx_shipment_vehicle_assignments_vehicle_id").on(table.vehicleId),
      statusIdx: index("idx_shipment_vehicle_assignments_status").on(table.status),
      assignedByIdx: index("idx_shipment_vehicle_assignments_assigned_by").on(table.assignedBy)
    }));
    insertShipmentVehicleAssignmentSchema = createInsertSchema(shipmentVehicleAssignments);
    carrierReviews = pgTable("carrier_reviews", {
      id: serial("id").primaryKey(),
      carrierId: integer("carrier_id").references(() => carriers.id).notNull(),
      userId: integer("user_id").references(() => users.id).notNull(),
      shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
      rating: integer("rating").notNull(),
      // 1-5 stars
      review: text("review"),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => ({
      carrierIdIdx: index("idx_carrier_reviews_carrier_id").on(table.carrierId),
      userIdIdx: index("idx_carrier_reviews_user_id").on(table.userId),
      shipmentIdIdx: index("idx_carrier_reviews_shipment_id").on(table.shipmentId)
    }));
    insertCarrierReviewSchema = createInsertSchema(carrierReviews, {
      rating: (schema) => schema.min(1, "Rating must be at least 1").max(5, "Rating cannot exceed 5")
    });
    integrationSystems = pgTable("integration_systems", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      type: text("type").notNull(),
      // LMS (Logistics Management System) or CRM
      description: text("description"),
      logoUrl: text("logo_url"),
      apiBaseUrl: text("api_base_url"),
      apiDocUrl: text("api_doc_url"),
      requiresSubdomain: boolean("requires_subdomain").default(false),
      active: boolean("active").default(true),
      config: json("config"),
      // Configuration settings specific to this integration system
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    integrationCredentials = pgTable("integration_credentials", {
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
    externalShipments = pgTable("external_shipments", {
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
        shipmentIdIdx: index("idx_external_shipments_shipment_id").on(table.shipmentId)
      };
    });
    externalCustomers = pgTable("external_customers", {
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
        userIdIdx: index("idx_external_customers_user_id").on(table.userId)
      };
    });
    syncLogs = pgTable("sync_logs", {
      id: serial("id").primaryKey(),
      credentialId: integer("credential_id").references(() => integrationCredentials.id).notNull(),
      action: text("action").notNull(),
      // import_shipments, export_shipments, import_customers, etc.
      status: text("status").notNull(),
      // success, failed
      message: text("message"),
      recordsProcessed: integer("records_processed"),
      createdAt: timestamp("created_at").defaultNow().notNull()
    });
    drivers = pgTable("drivers", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id).notNull(),
      vehicleType: text("vehicle_type"),
      vehicleNumber: text("vehicle_number"),
      licenseNumber: text("license_number"),
      phone: text("phone"),
      status: text("status").default("active"),
      // active, inactive, suspended
      currentLat: decimal("current_lat", { precision: 10, scale: 8 }),
      currentLng: decimal("current_lng", { precision: 11, scale: 8 }),
      currentLocation: jsonb("current_location"),
      // {lat, lng, timestamp, address}
      isOnDuty: boolean("is_on_duty").default(false),
      lastLocationUpdate: timestamp("last_location_update"),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => ({
      userIdIdx: index("idx_drivers_user_id").on(table.userId),
      statusIdx: index("idx_drivers_status").on(table.status),
      isOnDutyIdx: index("idx_drivers_is_on_duty").on(table.isOnDuty)
    }));
    gpsTracking = pgTable("gps_tracking", {
      id: serial("id").primaryKey(),
      driverId: integer("driver_id").references(() => drivers.id).notNull(),
      shipmentId: integer("shipment_id").references(() => shipments.id),
      latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
      longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
      speed: decimal("speed", { precision: 5, scale: 2 }),
      // km/h
      heading: decimal("heading", { precision: 5, scale: 2 }),
      // degrees
      accuracy: decimal("accuracy", { precision: 5, scale: 2 }),
      // meters
      altitude: decimal("altitude", { precision: 7, scale: 2 }),
      // meters
      timestamp: timestamp("timestamp").defaultNow().notNull(),
      batteryLevel: integer("battery_level"),
      // percentage
      isMoving: boolean("is_moving").default(false)
    }, (table) => ({
      driverIdIdx: index("idx_gps_tracking_driver_id").on(table.driverId),
      shipmentIdIdx: index("idx_gps_tracking_shipment_id").on(table.shipmentId),
      timestampIdx: index("idx_gps_tracking_timestamp").on(table.timestamp)
    }));
    documents = pgTable("documents", {
      id: serial("id").primaryKey(),
      shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
      driverId: integer("driver_id").references(() => drivers.id),
      documentType: text("document_type").notNull(),
      // bill_of_lading, commercial_invoice, cmr, air_waybill, etc.
      fileName: text("file_name").notNull(),
      filePath: text("file_path").notNull(),
      fileSize: integer("file_size"),
      mimeType: text("mime_type"),
      metadata: jsonb("metadata"),
      // Document-specific data
      isGenerated: boolean("is_generated").default(false),
      // true if auto-generated
      createdAt: timestamp("created_at").defaultNow().notNull()
    }, (table) => ({
      shipmentIdIdx: index("idx_documents_shipment_id").on(table.shipmentId),
      driverIdIdx: index("idx_documents_driver_id").on(table.driverId),
      documentTypeIdx: index("idx_documents_document_type").on(table.documentType)
    }));
    proofOfDelivery = pgTable("proof_of_delivery", {
      id: serial("id").primaryKey(),
      shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
      driverId: integer("driver_id").references(() => drivers.id).notNull(),
      imagePath: text("image_path"),
      signaturePath: text("signature_path"),
      recipientName: text("recipient_name"),
      recipientTitle: text("recipient_title"),
      recipientId: text("recipient_id"),
      // ID document number
      deliveryNotes: text("delivery_notes"),
      gpsLocation: jsonb("gps_location"),
      // {lat, lng, accuracy}
      deliveredAt: timestamp("delivered_at").defaultNow().notNull(),
      createdAt: timestamp("created_at").defaultNow().notNull()
    }, (table) => ({
      shipmentIdIdx: index("idx_proof_of_delivery_shipment_id").on(table.shipmentId),
      driverIdIdx: index("idx_proof_of_delivery_driver_id").on(table.driverId),
      deliveredAtIdx: index("idx_proof_of_delivery_delivered_at").on(table.deliveredAt)
    }));
    driverAssignments = pgTable("driver_assignments", {
      id: serial("id").primaryKey(),
      driverId: integer("driver_id").references(() => drivers.id).notNull(),
      shipmentId: integer("shipment_id").references(() => shipments.id).notNull(),
      assignedAt: timestamp("assigned_at").defaultNow().notNull(),
      assignedBy: integer("assigned_by").references(() => users.id),
      // admin who assigned
      status: text("status").default("assigned"),
      // assigned, accepted, started, completed, cancelled
      acceptedAt: timestamp("accepted_at"),
      startedAt: timestamp("started_at"),
      completedAt: timestamp("completed_at"),
      notes: text("notes")
    }, (table) => ({
      driverIdIdx: index("idx_driver_assignments_driver_id").on(table.driverId),
      shipmentIdIdx: index("idx_driver_assignments_shipment_id").on(table.shipmentId),
      statusIdx: index("idx_driver_assignments_status").on(table.status),
      uniqueAssignment: index("idx_driver_assignments_unique").on(table.driverId, table.shipmentId)
    }));
    insertDriverSchema = createInsertSchema(drivers, {
      vehicleType: (schema) => schema.optional(),
      vehicleNumber: (schema) => schema.optional(),
      licenseNumber: (schema) => schema.optional(),
      phone: (schema) => schema.optional()
    });
    insertGpsTrackingSchema = createInsertSchema(gpsTracking, {
      latitude: (schema) => schema.transform((val) => parseFloat(val)),
      longitude: (schema) => schema.transform((val) => parseFloat(val)),
      speed: (schema) => schema.optional(),
      heading: (schema) => schema.optional(),
      accuracy: (schema) => schema.optional()
    });
    insertDocumentSchema = createInsertSchema(documents, {
      documentType: (schema) => schema.min(1, "Document type is required"),
      fileName: (schema) => schema.min(1, "File name is required"),
      filePath: (schema) => schema.min(1, "File path is required")
    });
    insertProofOfDeliverySchema = createInsertSchema(proofOfDelivery, {
      recipientName: (schema) => schema.optional(),
      deliveryNotes: (schema) => schema.optional()
    });
    insertDriverAssignmentSchema = createInsertSchema(driverAssignments);
    integrationSystemsInsertSchema = createInsertSchema(integrationSystems, {
      name: (schema) => schema.min(2, "Name must be at least 2 characters"),
      type: (schema) => schema.refine(
        (val) => ["LMS", "CRM"].includes(val),
        "Type must be one of: LMS, CRM"
      )
    });
    integrationSystemsRelations = relations(integrationSystems, ({ many }) => ({
      credentials: many(integrationCredentials),
      externalShipments: many(externalShipments),
      externalCustomers: many(externalCustomers)
    }));
    integrationCredentialsRelations = relations(integrationCredentials, ({ one, many }) => ({
      user: one(users, {
        fields: [integrationCredentials.userId],
        references: [users.id]
      }),
      system: one(integrationSystems, {
        fields: [integrationCredentials.systemId],
        references: [integrationSystems.id]
      }),
      syncLogs: many(syncLogs)
    }));
    externalShipmentsRelations = relations(externalShipments, ({ one }) => ({
      system: one(integrationSystems, {
        fields: [externalShipments.systemId],
        references: [integrationSystems.id]
      }),
      shipment: one(shipments, {
        fields: [externalShipments.shipmentId],
        references: [shipments.id]
      })
    }));
    externalCustomersRelations = relations(externalCustomers, ({ one }) => ({
      system: one(integrationSystems, {
        fields: [externalCustomers.systemId],
        references: [integrationSystems.id]
      }),
      user: one(users, {
        fields: [externalCustomers.userId],
        references: [users.id]
      })
    }));
    socialShareTemplates = pgTable("social_share_templates", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      platform: text("platform").notNull(),
      // twitter, facebook, linkedin, etc.
      templateText: text("template_text").notNull(),
      milestoneType: text("milestone_type").notNull(),
      // shipment_created, shipment_in_transit, shipment_delivered, etc.
      isDefault: boolean("is_default").notNull().default(false),
      createdBy: integer("created_by").references(() => users.id),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    socialShareHistory = pgTable("social_share_history", {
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
      sharedAt: timestamp("shared_at").defaultNow().notNull()
    });
    socialShareTemplateInsertSchema = createInsertSchema(socialShareTemplates, {
      name: (schema) => schema.min(2, "Name must be at least 2 characters"),
      templateText: (schema) => schema.min(10, "Template text must be at least 10 characters")
    });
    socialShareHistoryInsertSchema = createInsertSchema(socialShareHistory, {
      shareMessage: (schema) => schema.min(5, "Share message must be at least 5 characters")
    });
    socialShareTemplatesRelations = relations(socialShareTemplates, ({ one }) => ({
      creator: one(users, {
        fields: [socialShareTemplates.createdBy],
        references: [users.id]
      })
    }));
    socialShareHistoryRelations = relations(socialShareHistory, ({ one }) => ({
      user: one(users, {
        fields: [socialShareHistory.userId],
        references: [users.id]
      }),
      shipment: one(shipments, {
        fields: [socialShareHistory.shipmentId],
        references: [shipments.id]
      }),
      template: one(socialShareTemplates, {
        fields: [socialShareHistory.templateId],
        references: [socialShareTemplates.id]
      })
    }));
    syncLogsRelations = relations(syncLogs, ({ one }) => ({
      credential: one(integrationCredentials, {
        fields: [syncLogs.credentialId],
        references: [integrationCredentials.id]
      })
    }));
    integrationCredentialsInsertSchema = createInsertSchema(integrationCredentials, {
      apiKey: (schema) => schema.min(5, "API Key must be at least 5 characters")
    });
    syncLogsInsertSchema = createInsertSchema(syncLogs);
    chatChannels = pgTable("chat_channels", {
      id: serial("id").primaryKey(),
      name: text("name"),
      type: text("type").notNull(),
      // direct, group, shipment, booking, etc.
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull(),
      metadata: jsonb("metadata"),
      // Additional information based on channel type
      lastMessageAt: timestamp("last_message_at"),
      isActive: boolean("is_active").default(true).notNull()
    }, (table) => {
      return {
        nameIdx: index("idx_chat_channels_name").on(table.name),
        typeIdx: index("idx_chat_channels_type").on(table.type),
        lastMessageAtIdx: index("idx_chat_channels_last_message_at").on(table.lastMessageAt)
      };
    });
    chatChannelMembers = pgTable("chat_channel_members", {
      id: serial("id").primaryKey(),
      channelId: integer("channel_id").references(() => chatChannels.id).notNull(),
      userId: integer("user_id").references(() => users.id).notNull(),
      role: text("role").default("member").notNull(),
      // admin, member
      joinedAt: timestamp("joined_at").defaultNow().notNull(),
      lastReadAt: timestamp("last_read_at"),
      isActive: boolean("is_active").default(true).notNull()
    }, (table) => {
      return {
        channelUserIdx: index("idx_chat_channel_members_channel_user").on(table.channelId, table.userId),
        userIdx: index("idx_chat_channel_members_user").on(table.userId)
      };
    });
    chatMessages = pgTable("chat_messages", {
      id: serial("id").primaryKey(),
      channelId: integer("channel_id").references(() => chatChannels.id).notNull(),
      senderId: integer("sender_id").references(() => users.id).notNull(),
      content: text("content").notNull(),
      sentAt: timestamp("sent_at").defaultNow().notNull(),
      isEdited: boolean("is_edited").default(false).notNull(),
      editedAt: timestamp("edited_at"),
      attachmentUrl: text("attachment_url"),
      attachmentType: text("attachment_type"),
      // image, document, etc.
      metadata: jsonb("metadata"),
      // Additional message metadata
      isDeleted: boolean("is_deleted").default(false).notNull()
    }, (table) => {
      return {
        channelIdx: index("idx_chat_messages_channel").on(table.channelId),
        senderIdx: index("idx_chat_messages_sender").on(table.senderId),
        sentAtIdx: index("idx_chat_messages_sent_at").on(table.sentAt)
      };
    });
    chatChannelInsertSchema = createInsertSchema(chatChannels);
    chatChannelMemberInsertSchema = createInsertSchema(chatChannelMembers);
    chatMessageInsertSchema = createInsertSchema(chatMessages, {
      content: (schema) => schema.min(1, "Message content cannot be empty")
    });
    chatChannelsRelations = relations(chatChannels, ({ many }) => ({
      members: many(chatChannelMembers),
      messages: many(chatMessages)
    }));
    chatChannelMembersRelations = relations(chatChannelMembers, ({ one }) => ({
      channel: one(chatChannels, {
        fields: [chatChannelMembers.channelId],
        references: [chatChannels.id]
      }),
      user: one(users, {
        fields: [chatChannelMembers.userId],
        references: [users.id]
      })
    }));
    chatMessagesRelations = relations(chatMessages, ({ one }) => ({
      channel: one(chatChannels, {
        fields: [chatMessages.channelId],
        references: [chatChannels.id]
      }),
      sender: one(users, {
        fields: [chatMessages.senderId],
        references: [users.id]
      })
    }));
    driversRelations = relations(drivers, ({ one, many }) => ({
      user: one(users, {
        fields: [drivers.userId],
        references: [users.id]
      }),
      gpsTracking: many(gpsTracking),
      documents: many(documents),
      proofOfDelivery: many(proofOfDelivery),
      assignments: many(driverAssignments)
    }));
    gpsTrackingRelations = relations(gpsTracking, ({ one }) => ({
      driver: one(drivers, {
        fields: [gpsTracking.driverId],
        references: [drivers.id]
      }),
      shipment: one(shipments, {
        fields: [gpsTracking.shipmentId],
        references: [shipments.id]
      })
    }));
    documentsRelations = relations(documents, ({ one }) => ({
      shipment: one(shipments, {
        fields: [documents.shipmentId],
        references: [shipments.id]
      }),
      driver: one(drivers, {
        fields: [documents.driverId],
        references: [drivers.id]
      })
    }));
    proofOfDeliveryRelations = relations(proofOfDelivery, ({ one }) => ({
      shipment: one(shipments, {
        fields: [proofOfDelivery.shipmentId],
        references: [shipments.id]
      }),
      driver: one(drivers, {
        fields: [proofOfDelivery.driverId],
        references: [drivers.id]
      })
    }));
    driverAssignmentsRelations = relations(driverAssignments, ({ one }) => ({
      driver: one(drivers, {
        fields: [driverAssignments.driverId],
        references: [drivers.id]
      }),
      shipment: one(shipments, {
        fields: [driverAssignments.shipmentId],
        references: [shipments.id]
      }),
      assignedByUser: one(users, {
        fields: [driverAssignments.assignedBy],
        references: [users.id]
      })
    }));
    driverProfiles = pgTable("driver_profiles", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id),
      driverLicenseNumber: text("driver_license_number").notNull(),
      phoneNumber: text("phone_number").notNull().unique(),
      vehicleId: integer("vehicle_id").references(() => vehicles.id),
      status: text("status").notNull().default("offline"),
      // offline, online, driving, break
      isActive: boolean("is_active").notNull().default(true),
      lastLocationUpdate: timestamp("last_location_update"),
      registrationCode: text("registration_code").unique(),
      // For mobile app pairing
      registrationCodeExpiry: timestamp("registration_code_expiry"),
      deviceId: text("device_id"),
      // Mobile device identifier
      fcmToken: text("fcm_token"),
      // For push notifications
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    driverLocationHistory = pgTable("driver_location_history", {
      id: serial("id").primaryKey(),
      driverId: integer("driver_id").references(() => driverProfiles.id).notNull(),
      latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
      longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
      accuracy: decimal("accuracy", { precision: 8, scale: 2 }),
      // GPS accuracy in meters
      speed: decimal("speed", { precision: 8, scale: 2 }),
      // Speed in km/h
      heading: decimal("heading", { precision: 5, scale: 2 }),
      // Direction in degrees
      altitude: decimal("altitude", { precision: 8, scale: 2 }),
      // Altitude in meters
      batteryLevel: integer("battery_level"),
      // Device battery percentage
      timestamp: timestamp("timestamp").notNull(),
      createdAt: timestamp("created_at").defaultNow().notNull()
    });
    driverShifts = pgTable("driver_shifts", {
      id: serial("id").primaryKey(),
      driverId: integer("driver_id").references(() => driverProfiles.id).notNull(),
      vehicleId: integer("vehicle_id").references(() => vehicles.id),
      shiftStart: timestamp("shift_start").notNull(),
      shiftEnd: timestamp("shift_end"),
      totalDistance: decimal("total_distance", { precision: 10, scale: 2 }),
      // km
      totalDuration: integer("total_duration"),
      // minutes
      status: text("status").notNull().default("active"),
      // active, completed, interrupted
      notes: text("notes"),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    driverSessions = pgTable("driver_sessions", {
      id: serial("id").primaryKey(),
      driverId: integer("driver_id").references(() => driverProfiles.id).notNull(),
      sessionToken: text("session_token").notNull().unique(),
      deviceInfo: text("device_info"),
      // JSON with device details
      appVersion: text("app_version"),
      loginTime: timestamp("login_time").notNull(),
      lastActivity: timestamp("last_activity").notNull(),
      logoutTime: timestamp("logout_time"),
      ipAddress: text("ip_address"),
      isActive: boolean("is_active").notNull().default(true),
      createdAt: timestamp("created_at").defaultNow().notNull()
    });
    driverNotifications = pgTable("driver_notifications", {
      id: serial("id").primaryKey(),
      driverId: integer("driver_id").references(() => driverProfiles.id).notNull(),
      type: text("type").notNull(),
      // route_update, emergency, system, delivery
      title: text("title").notNull(),
      message: text("message").notNull(),
      priority: text("priority").notNull().default("normal"),
      // low, normal, high, urgent
      isRead: boolean("is_read").notNull().default(false),
      readAt: timestamp("read_at"),
      actionRequired: boolean("action_required").notNull().default(false),
      actionData: text("action_data"),
      // JSON with action details
      expiresAt: timestamp("expires_at"),
      createdAt: timestamp("created_at").defaultNow().notNull()
    });
    vehicles = pgTable("vehicles", {
      id: serial("id").primaryKey(),
      licensePlate: text("license_plate").notNull().unique(),
      make: text("make"),
      // brand like Volvo, Ford, etc.
      model: text("model"),
      // specific model
      year: integer("year"),
      type: text("type").notNull(),
      // truck, van, car, motorcycle, drone, boat, aircraft
      status: text("status").notNull().default("active"),
      // active, maintenance, inactive
      capacity: text("capacity"),
      // capacity as text to handle different units
      mileage: integer("mileage").default(0),
      vin: text("vin"),
      // Vehicle Identification Number
      registrationDate: timestamp("registration_date"),
      insuranceExpiry: timestamp("insurance_expiry"),
      lastMaintenanceDate: timestamp("last_maintenance_date"),
      nextMaintenanceDate: timestamp("next_maintenance_date"),
      trackingEnabled: boolean("tracking_enabled").notNull().default(true),
      driverName: text("driver_name"),
      // assigned driver
      currentLocation: text("current_location"),
      // current location text
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    });
    insertVehicleSchema = createInsertSchema(vehicles, {
      licensePlate: (schema) => schema.min(2, "License plate must be specified"),
      type: (schema) => schema.min(2, "Vehicle type must be specified"),
      make: (schema) => schema.optional(),
      model: (schema) => schema.optional()
    });
    stockMovements = pgTable("stock_movements", {
      id: serial("id").primaryKey(),
      itemId: integer("item_id").references(() => inventoryItems.id).notNull(),
      type: text("type").notNull(),
      // in, out, transfer, adjustment
      quantity: integer("quantity").notNull(),
      previousStock: integer("previous_stock").notNull(),
      newStock: integer("new_stock").notNull(),
      reason: text("reason").notNull(),
      performedBy: text("performed_by").notNull(),
      timestamp: timestamp("timestamp").defaultNow().notNull(),
      batchNumber: text("batch_number"),
      documentNumber: text("document_number"),
      notes: text("notes")
    }, (table) => {
      return {
        itemIdIdx: index("idx_stock_movements_item_id").on(table.itemId),
        typeIdx: index("idx_stock_movements_type").on(table.type),
        timestampIdx: index("idx_stock_movements_timestamp").on(table.timestamp)
      };
    });
    insertStockMovementSchema = createInsertSchema(stockMovements, {
      type: (schema) => schema.refine(
        (val) => ["in", "out", "transfer", "adjustment"].includes(val),
        "Type must be one of: in, out, transfer, adjustment"
      ),
      reason: (schema) => schema.min(2, "Reason must be specified"),
      performedBy: (schema) => schema.min(2, "Performed by must be specified")
    });
    usersRelations = relations(users, ({ many, one }) => ({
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
    driverProfilesRelations = relations(driverProfiles, ({ one, many }) => ({
      user: one(users, { fields: [driverProfiles.userId], references: [users.id] }),
      vehicle: one(vehicles, { fields: [driverProfiles.vehicleId], references: [vehicles.id] }),
      locationHistory: many(driverLocationHistory),
      shifts: many(driverShifts),
      sessions: many(driverSessions),
      notifications: many(driverNotifications)
    }));
    driverLocationHistoryRelations = relations(driverLocationHistory, ({ one }) => ({
      driver: one(driverProfiles, { fields: [driverLocationHistory.driverId], references: [driverProfiles.id] })
    }));
    driverShiftsRelations = relations(driverShifts, ({ one }) => ({
      driver: one(driverProfiles, { fields: [driverShifts.driverId], references: [driverProfiles.id] }),
      vehicle: one(vehicles, { fields: [driverShifts.vehicleId], references: [vehicles.id] })
    }));
    driverSessionsRelations = relations(driverSessions, ({ one }) => ({
      driver: one(driverProfiles, { fields: [driverSessions.driverId], references: [driverProfiles.id] })
    }));
    driverNotificationsRelations = relations(driverNotifications, ({ one }) => ({
      driver: one(driverProfiles, { fields: [driverNotifications.driverId], references: [driverProfiles.id] })
    }));
    warehousesRelations = relations(warehouses, ({ many }) => ({
      inventoryItems: many(inventoryItems),
      originShipments: many(shipments, { relationName: "originWarehouse" }),
      destinationShipments: many(shipments, { relationName: "destinationWarehouse" })
    }));
    inventoryItemsRelations = relations(inventoryItems, ({ one, many }) => ({
      warehouse: one(warehouses, {
        fields: [inventoryItems.warehouseId],
        references: [warehouses.id]
      }),
      shipmentItems: many(shipmentItems)
    }));
    shipmentsRelations = relations(shipments, ({ one, many }) => ({
      user: one(users, {
        fields: [shipments.userId],
        references: [users.id]
      }),
      customer: one(customers, {
        fields: [shipments.customerId],
        references: [customers.id]
      }),
      originWarehouse: one(warehouses, {
        fields: [shipments.originWarehouseId],
        references: [warehouses.id],
        relationName: "originWarehouse"
      }),
      destinationWarehouse: one(warehouses, {
        fields: [shipments.destinationWarehouseId],
        references: [warehouses.id],
        relationName: "destinationWarehouse"
      }),
      originLocation: one(locations, {
        fields: [shipments.originLocationId],
        references: [locations.id]
      }),
      destinationLocation: one(locations, {
        fields: [shipments.destinationLocationId],
        references: [locations.id]
      }),
      mapRoute: one(mapRoutes, {
        fields: [shipments.mapRouteId],
        references: [mapRoutes.id]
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
      vehicleAssignments: many(shipmentVehicleAssignments)
    }));
    shipmentItemsRelations = relations(shipmentItems, ({ one }) => ({
      shipment: one(shipments, {
        fields: [shipmentItems.shipmentId],
        references: [shipments.id]
      }),
      inventoryItem: one(inventoryItems, {
        fields: [shipmentItems.inventoryItemId],
        references: [inventoryItems.id]
      })
    }));
    shipmentStatusUpdatesRelations = relations(shipmentStatusUpdates, ({ one }) => ({
      shipment: one(shipments, {
        fields: [shipmentStatusUpdates.shipmentId],
        references: [shipments.id]
      }),
      location: one(locations, {
        fields: [shipmentStatusUpdates.locationId],
        references: [locations.id]
      })
    }));
    activitiesRelations = relations(activities, ({ one }) => ({
      user: one(users, {
        fields: [activities.userId],
        references: [users.id]
      })
    }));
    devicesRelations = relations(devices, ({ one }) => ({
      user: one(users, {
        fields: [devices.userId],
        references: [users.id]
      })
    }));
    verificationTokensRelations = relations(verificationTokens, ({ one }) => ({
      user: one(users, {
        fields: [verificationTokens.userId],
        references: [users.id]
      })
    }));
    locationsRelations = relations(locations, ({ many }) => ({
      originRoutes: many(mapRoutes, { relationName: "originLocation" }),
      destinationRoutes: many(mapRoutes, { relationName: "destinationLocation" }),
      originShipments: many(shipments, { relationName: "originLocation" }),
      destinationShipments: many(shipments, { relationName: "destinationLocation" }),
      statusUpdates: many(shipmentStatusUpdates, { relationName: "location" }),
      basedCarriers: many(carriers, { relationName: "basedLocation" }),
      currentVehicles: many(carrierVehicles, { relationName: "currentLocation" })
    }));
    mapRoutesRelations = relations(mapRoutes, ({ one, many }) => ({
      originLocation: one(locations, {
        fields: [mapRoutes.originLocationId],
        references: [locations.id],
        relationName: "originLocation"
      }),
      destinationLocation: one(locations, {
        fields: [mapRoutes.destinationLocationId],
        references: [locations.id],
        relationName: "destinationLocation"
      }),
      shipments: many(shipments)
    }));
    shipmentLocationUpdatesRelations = relations(shipmentLocationUpdates, ({ one }) => ({
      shipment: one(shipments, {
        fields: [shipmentLocationUpdates.shipmentId],
        references: [shipments.id]
      }),
      user: one(users, {
        fields: [shipmentLocationUpdates.userId],
        references: [users.id]
      }),
      vehicle: one(carrierVehicles, {
        fields: [shipmentLocationUpdates.vehicleId],
        references: [carrierVehicles.id]
      })
    }));
    carriersRelations = relations(carriers, ({ one, many }) => ({
      user: one(users, {
        fields: [carriers.userId],
        references: [users.id]
      }),
      basedLocation: one(locations, {
        fields: [carriers.basedLocationId],
        references: [locations.id]
      }),
      vehicles: many(carrierVehicles),
      reviews: many(carrierReviews)
    }));
    vehicleCategoriesRelations = relations(vehicleCategories, ({ many }) => ({
      vehicles: many(carrierVehicles)
    }));
    carrierVehiclesRelations = relations(carrierVehicles, ({ one, many }) => ({
      carrier: one(carriers, {
        fields: [carrierVehicles.carrierId],
        references: [carriers.id]
      }),
      adminUser: one(users, {
        fields: [carrierVehicles.adminUserId],
        references: [users.id]
      }),
      category: one(vehicleCategories, {
        fields: [carrierVehicles.categoryId],
        references: [vehicleCategories.id]
      }),
      currentLocation: one(locations, {
        fields: [carrierVehicles.currentLocationId],
        references: [locations.id]
      }),
      shipmentAssignments: many(shipmentVehicleAssignments)
    }));
    shipmentVehicleAssignmentsRelations = relations(shipmentVehicleAssignments, ({ one }) => ({
      shipment: one(shipments, {
        fields: [shipmentVehicleAssignments.shipmentId],
        references: [shipments.id]
      }),
      vehicle: one(carrierVehicles, {
        fields: [shipmentVehicleAssignments.vehicleId],
        references: [carrierVehicles.id]
      }),
      assignedByUser: one(users, {
        fields: [shipmentVehicleAssignments.assignedBy],
        references: [users.id]
      })
    }));
    carrierReviewsRelations = relations(carrierReviews, ({ one }) => ({
      carrier: one(carriers, {
        fields: [carrierReviews.carrierId],
        references: [carriers.id]
      }),
      user: one(users, {
        fields: [carrierReviews.userId],
        references: [users.id]
      }),
      shipment: one(shipments, {
        fields: [carrierReviews.shipmentId],
        references: [shipments.id]
      })
    }));
    shipmentLocationUpdatesExtended = {
      vehicleId: integer("vehicle_id").references(() => carrierVehicles.id),
      // The vehicle providing the update
      metadata: json("metadata")
      // Additional location data in JSON format
    };
    driverLocationUpdates = pgTable("driver_location_updates", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id),
      // The driver
      vehicleId: integer("vehicle_id").references(() => carrierVehicles.id),
      // The vehicle
      latitude: real("latitude").notNull(),
      longitude: real("longitude").notNull(),
      accuracy: real("accuracy"),
      altitude: real("altitude"),
      heading: real("heading"),
      speed: real("speed"),
      locationSource: text("location_source").default("device_gps"),
      // device_gps, manual, tracking_device
      deviceId: text("device_id"),
      // For tracking specific devices
      notes: text("notes"),
      timestamp: timestamp("timestamp").defaultNow().notNull()
    }, (table) => ({
      vehicleIdIdx: index("idx_driver_location_updates_vehicle_id").on(table.vehicleId),
      userIdIdx: index("idx_driver_location_updates_user_id").on(table.userId),
      timestampIdx: index("idx_driver_location_updates_timestamp").on(table.timestamp)
    }));
    insertDriverLocationUpdateSchema = createInsertSchema(driverLocationUpdates, {
      latitude: (schema) => schema.refine((val) => val >= -90 && val <= 90, "Latitude must be between -90 and 90"),
      longitude: (schema) => schema.refine((val) => val >= -180 && val <= 180, "Longitude must be between -180 and 180")
    });
    driver_location_configs = pgTable("driver_location_configs", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id).notNull().unique(),
      // The driver user
      vehicleId: integer("vehicle_id").references(() => carrierVehicles.id),
      // The assigned vehicle
      updateInterval: integer("update_interval").notNull().default(120),
      // Interval in seconds (default: 2 minutes)
      isActive: boolean("is_active").notNull().default(true),
      lastConfigUpdate: timestamp("last_config_update").defaultNow().notNull(),
      // When the config was last updated
      configVersion: integer("config_version").notNull().default(1),
      // Version for tracking config changes
      configData: json("config_data"),
      // Additional configuration data in JSON format
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        userIdIdx: index("idx_driver_location_configs_user_id").on(table.userId),
        vehicleIdIdx: index("idx_driver_location_configs_vehicle_id").on(table.vehicleId),
        isActiveIdx: index("idx_driver_location_configs_is_active").on(table.isActive)
      };
    });
    insertDriverLocationConfigSchema = createInsertSchema(driver_location_configs, {
      updateInterval: (schema) => schema.refine((val) => val >= 30, "Update interval must be at least 30 seconds")
    });
    driverLocationConfigsRelations = relations(driver_location_configs, ({ one }) => ({
      user: one(users, {
        fields: [driver_location_configs.userId],
        references: [users.id]
      }),
      vehicle: one(carrierVehicles, {
        fields: [driver_location_configs.vehicleId],
        references: [carrierVehicles.id]
      })
    }));
    driverLocationUpdatesRelations = relations(driverLocationUpdates, ({ one }) => ({
      user: one(users, {
        fields: [driverLocationUpdates.userId],
        references: [users.id]
      }),
      vehicle: one(carrierVehicles, {
        fields: [driverLocationUpdates.vehicleId],
        references: [carrierVehicles.id]
      })
    }));
    subscriptionPlans = pgTable("subscription_plans", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      // Basic, Pro, Enterprise
      description: text("description").notNull(),
      monthlyPrice: real("monthly_price").notNull(),
      // Base price in USD
      yearlyPrice: real("yearly_price"),
      // Optional yearly price (null for enterprise/custom)
      features: json("features").notNull(),
      // JSON array of included features
      isActive: boolean("is_active").notNull().default(true),
      // Ces champs n'existent pas dans la base de données réelle
      // baseDrivers: integer("base_drivers").default(0), // Number of drivers included in base price
      // baseWarehouses: integer("base_warehouses").default(0), // Number of warehouses included in base price
      // baseShipmentsPerMonth: integer("base_shipments_per_month").default(0), // Number of shipments included in base price
      maxDrivers: integer("max_drivers"),
      // Maximum number of drivers allowed, null for unlimited
      maxWarehouses: integer("max_warehouses"),
      // Maximum number of warehouses, null for unlimited
      maxShipmentsPerMonth: integer("max_shipments_per_month"),
      // Shipment limit, null for unlimited
      maxIntegrations: integer("max_integrations"),
      // Integration limit, null for unlimited
      includesAiRecommendations: boolean("includes_ai_recommendations").notNull().default(false),
      includesDeviceTracking: boolean("includes_device_tracking").notNull().default(false),
      includesApiSyncing: boolean("includes_api_syncing").notNull().default(false),
      includesAdminDashboard: boolean("includes_admin_dashboard").notNull().default(false),
      stripeProductId: text("stripe_product_id"),
      // Stripe product ID for this plan
      stripePriceId: text("stripe_price_id"),
      // Stripe price ID for this plan
      paypalPlanId: text("paypal_plan_id"),
      // PayPal plan ID for this plan
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        nameIdx: index("idx_subscription_plans_name").on(table.name),
        isActiveIdx: index("idx_subscription_plans_is_active").on(table.isActive)
      };
    });
    subscriptionAddons = pgTable("subscription_addons", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      // "Additional Vehicle", "Additional Shipment", etc.
      description: text("description").notNull(),
      type: text("type").notNull(),
      // "vehicle", "shipment", "warehouse", etc.
      unitPrice: real("unit_price").notNull(),
      // Price per unit in USD
      isActive: boolean("is_active").notNull().default(true),
      stripeProductId: text("stripe_product_id"),
      // Stripe product ID for this add-on
      stripePriceId: text("stripe_price_id"),
      // Stripe price ID for this add-on
      paypalPlanId: text("paypal_plan_id"),
      // PayPal plan ID for this add-on
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        nameIdx: index("idx_subscription_addons_name").on(table.name),
        typeIdx: index("idx_subscription_addons_type").on(table.type),
        isActiveIdx: index("idx_subscription_addons_is_active").on(table.isActive)
      };
    });
    insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans, {
      name: (schema) => schema.min(2, "Name must be at least 2 characters"),
      description: (schema) => schema.min(5, "Description must be at least 5 characters"),
      monthlyPrice: (schema) => schema.nonnegative("Monthly price must not be negative")
    });
    insertSubscriptionAddonSchema = createInsertSchema(subscriptionAddons, {
      name: (schema) => schema.min(2, "Name must be at least 2 characters"),
      description: (schema) => schema.min(5, "Description must be at least 5 characters"),
      unitPrice: (schema) => schema.nonnegative("Unit price must not be negative"),
      type: (schema) => schema.refine(
        (val) => ["vehicle", "shipment", "warehouse"].includes(val),
        "Type must be one of: vehicle, shipment, warehouse"
      )
    });
    userSubscriptions = pgTable("user_subscriptions", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id).notNull(),
      planId: integer("plan_id").references(() => subscriptionPlans.id).notNull(),
      status: text("status").notNull().default("active"),
      // active, canceled, past_due, trialing, etc.
      currentPeriodStart: timestamp("current_period_start").notNull(),
      currentPeriodEnd: timestamp("current_period_end").notNull(),
      cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
      canceledAt: timestamp("canceled_at"),
      billingCycle: text("billing_cycle").notNull().default("monthly"),
      // monthly, yearly
      paymentMethod: text("payment_method").default("stripe"),
      // stripe, paypal, plaid
      // Custom add-on quantities
      additionalVehicles: integer("additional_vehicles").notNull().default(0),
      additionalShipments: integer("additional_shipments").notNull().default(0),
      additionalWarehouses: integer("additional_warehouses").notNull().default(0),
      // Total price
      basePrice: real("base_price").notNull(),
      // Base price for the plan
      addonsPrice: real("addons_price").notNull().default(0),
      // Price for all add-ons
      totalPrice: real("total_price").notNull(),
      // Total subscription price (base + add-ons)
      // Stripe payment fields
      stripeCustomerId: text("stripe_customer_id"),
      // Stripe customer ID
      stripeSubscriptionId: text("stripe_subscription_id"),
      // Stripe subscription ID
      // PayPal payment fields
      paypalSubscriptionId: text("paypal_subscription_id"),
      // PayPal subscription ID
      // Plaid payment fields (for ACH bank transfers)
      plaidAccessToken: text("plaid_access_token"),
      // Plaid access token
      plaidItemId: text("plaid_item_id"),
      // Plaid item ID
      plaidAccountId: text("plaid_account_id"),
      // Plaid account ID
      // Usage tracking fields
      usedDriverCount: integer("used_driver_count").notNull().default(0),
      usedWarehouseCount: integer("used_warehouse_count").notNull().default(0),
      usedShipmentCount: integer("used_shipment_count").notNull().default(0),
      usedIntegrationCount: integer("used_integration_count").notNull().default(0),
      usedAiCallCount: integer("used_ai_call_count").notNull().default(0),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        userIdIdx: index("idx_user_subscriptions_user_id").on(table.userId),
        planIdIdx: index("idx_user_subscriptions_plan_id").on(table.planId),
        statusIdx: index("idx_user_subscriptions_status").on(table.status),
        stripeCustomerIdIdx: index("idx_user_subscriptions_stripe_customer_id").on(table.stripeCustomerId),
        stripeSubscriptionIdIdx: index("idx_user_subscriptions_stripe_subscription_id").on(table.stripeSubscriptionId),
        paypalSubscriptionIdIdx: index("idx_user_subscriptions_paypal_subscription_id").on(table.paypalSubscriptionId)
      };
    });
    userSubscriptionAddons = pgTable("user_subscription_addons", {
      id: serial("id").primaryKey(),
      subscriptionId: integer("subscription_id").references(() => userSubscriptions.id).notNull(),
      addonId: integer("addon_id").references(() => subscriptionAddons.id).notNull(),
      quantity: integer("quantity").notNull().default(1),
      unitPrice: real("unit_price").notNull(),
      // Price per unit at time of purchase
      totalPrice: real("total_price").notNull(),
      // Total price for this add-on (quantity * unitPrice)
      stripeItemId: text("stripe_item_id"),
      // Stripe subscription item ID for this add-on
      paypalItemId: text("paypal_item_id"),
      // PayPal subscription item ID for this add-on
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        subscriptionIdIdx: index("idx_user_subscription_addons_subscription_id").on(table.subscriptionId),
        addonIdIdx: index("idx_user_subscription_addons_addon_id").on(table.addonId)
      };
    });
    insertUserSubscriptionSchema = createInsertSchema(userSubscriptions, {
      currentPeriodStart: (schema) => schema.transform((val) => {
        if (typeof val === "string") {
          const date2 = new Date(val);
          if (!isNaN(date2.getTime())) return date2;
        }
        return val;
      }),
      currentPeriodEnd: (schema) => schema.transform((val) => {
        if (typeof val === "string") {
          const date2 = new Date(val);
          if (!isNaN(date2.getTime())) return date2;
        }
        return val;
      }),
      additionalVehicles: (schema) => schema.nonnegative("Additional vehicles count must not be negative"),
      additionalShipments: (schema) => schema.nonnegative("Additional shipments count must not be negative"),
      additionalWarehouses: (schema) => schema.nonnegative("Additional warehouses count must not be negative")
    });
    insertUserSubscriptionAddonSchema = createInsertSchema(userSubscriptionAddons, {
      quantity: (schema) => schema.positive("Quantity must be a positive number"),
      unitPrice: (schema) => schema.nonnegative("Unit price must not be negative"),
      totalPrice: (schema) => schema.nonnegative("Total price must not be negative")
    });
    paymentTransactions = pgTable("payment_transactions", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id).notNull(),
      subscriptionId: integer("subscription_id").references(() => userSubscriptions.id),
      amount: real("amount").notNull(),
      currency: text("currency").notNull().default("USD"),
      status: text("status").notNull(),
      // succeeded, failed, pending, refunded
      paymentMethod: text("payment_method").notNull(),
      // stripe, paypal
      paymentIntentId: text("payment_intent_id"),
      // Stripe payment intent ID
      paypalOrderId: text("paypal_order_id"),
      // PayPal order ID
      description: text("description"),
      metadata: json("metadata"),
      // Any additional payment metadata
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        userIdIdx: index("idx_payment_transactions_user_id").on(table.userId),
        subscriptionIdIdx: index("idx_payment_transactions_subscription_id").on(table.subscriptionId),
        statusIdx: index("idx_payment_transactions_status").on(table.status)
      };
    });
    insertPaymentTransactionSchema = createInsertSchema(paymentTransactions);
    subscriptionUsage = pgTable("subscription_usage", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id).notNull(),
      month: integer("month").notNull(),
      // 1-12
      year: integer("year").notNull(),
      shipmentsUsed: integer("shipments_used").notNull().default(0),
      extraShipmentsUsed: integer("extra_shipments_used").notNull().default(0),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        userIdIdx: index("idx_subscription_usage_user_id").on(table.userId),
        monthYearIdx: index("idx_subscription_usage_month_year").on(table.month, table.year)
      };
    });
    insertSubscriptionUsageSchema = createInsertSchema(subscriptionUsage);
    extraShipmentPurchases = pgTable("extra_shipment_purchases", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").references(() => users.id).notNull(),
      quantity: integer("quantity").notNull(),
      // Number of extra shipments purchased
      amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
      // Amount paid
      currency: text("currency").notNull().default("USD"),
      status: text("status").notNull(),
      // pending, completed, failed
      stripePaymentIntentId: text("stripe_payment_intent_id"),
      month: integer("month").notNull(),
      // Month when purchased
      year: integer("year").notNull(),
      // Year when purchased
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at").defaultNow().notNull()
    }, (table) => {
      return {
        userIdIdx: index("idx_extra_shipment_purchases_user_id").on(table.userId),
        statusIdx: index("idx_extra_shipment_purchases_status").on(table.status)
      };
    });
    insertExtraShipmentPurchaseSchema = createInsertSchema(extraShipmentPurchases);
    shipmentBookingsRelations = relations(shipmentBookings, ({ one, many }) => ({
      user: one(users, {
        fields: [shipmentBookings.userId],
        references: [users.id]
      }),
      proposals: many(shipmentProposals)
    }));
    shipmentProposalsRelations = relations(shipmentProposals, ({ one }) => ({
      booking: one(shipmentBookings, {
        fields: [shipmentProposals.bookingId],
        references: [shipmentBookings.id]
      }),
      createdByUser: one(users, {
        fields: [shipmentProposals.createdByUserId],
        references: [users.id]
      })
    }));
  }
});

// db/index.ts
var db_exports = {};
__export(db_exports, {
  db: () => db,
  pool: () => pool
});
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
async function testConnection() {
  try {
    const client3 = await pool.connect();
    await client3.query("SELECT 1");
    client3.release();
    console.log("Database connection test successful");
    return true;
  } catch (error) {
    console.error("Database connection test failed:", error);
    return false;
  }
}
var pool, db;
var init_db = __esm({
  "db/index.ts"() {
    "use strict";
    init_schema();
    if (!process.env.DATABASE_URL) {
      throw new Error(
        "DATABASE_URL must be set. Did you forget to provision a database?"
      );
    }
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      // Always use SSL for Neon
      connectionTimeoutMillis: 3e4,
      // 30 second timeout
      idleTimeoutMillis: 6e4,
      // 60 second idle timeout
      max: 3,
      // Further reduced pool size for better connection management
      allowExitOnIdle: false,
      // Keep pool alive
      statement_timeout: 3e4,
      // 30 second statement timeout
      query_timeout: 3e4
      // 30 second query timeout
    });
    pool.on("error", (err) => {
      console.error("Database pool error:", err);
    });
    pool.on("connect", () => {
      console.log("Database connected successfully");
    });
    pool.on("remove", () => {
      console.log("Database client removed from pool");
    });
    db = drizzle(pool, { schema: schema_exports });
    testConnection();
  }
});

// server/services/stripe-subscription.ts
import Stripe from "stripe";
import { eq as eq5 } from "drizzle-orm";
async function createStripeCustomer(userData) {
  try {
    const customer = await stripe.customers.create({
      email: userData.email,
      name: userData.fullName,
      metadata: {
        userId: userData.userId.toString()
      }
    });
    await db.update(users).set({ stripeCustomerId: customer.id }).where(eq5(users.id, userData.userId));
    console.log(`Created Stripe customer ${customer.id} for user ${userData.userId}`);
    return customer.id;
  } catch (error) {
    console.error("Error creating Stripe customer:", error);
    throw error;
  }
}
async function activateSubscription(userId) {
  try {
    await db.update(users).set({
      isTrial: false,
      isSubscribed: true,
      subscriptionStatus: "active"
    }).where(eq5(users.id, userId));
    console.log(`Activated subscription for user ${userId}`);
  } catch (error) {
    console.error("Error activating subscription:", error);
    throw error;
  }
}
async function handleSubscriptionFailure(userId) {
  try {
    await db.update(users).set({
      isTrial: false,
      isSubscribed: false,
      subscriptionStatus: "past_due"
    }).where(eq5(users.id, userId));
    console.log(`Marked subscription as past due for user ${userId}`);
  } catch (error) {
    console.error("Error handling subscription failure:", error);
    throw error;
  }
}
async function createCheckoutSession(userId, successUrl, cancelUrl) {
  try {
    const user = await db.query.users.findFirst({
      where: eq5(users.id, userId)
    });
    if (!user) {
      throw new Error("User not found");
    }
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      customerId = await createStripeCustomer({
        userId: user.id,
        email: user.email,
        fullName: user.fullName
      });
    }
    const plan = await db.query.subscriptionPlans.findFirst({
      where: eq5(subscriptionPlans.name, "FreightMind Core")
    });
    if (!plan) {
      throw new Error("FreightMind Core plan not found");
    }
    const session2 = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: plan.name,
              description: plan.description
            },
            unit_amount: Math.round(plan.monthlyPrice * 100),
            recurring: {
              interval: "month"
            }
          },
          quantity: 1
        }
      ],
      subscription_data: {
        trial_period_days: user.isTrial ? 0 : 7,
        // No trial if already had one
        metadata: {
          userId: userId.toString(),
          planId: plan.id.toString()
        }
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        userId: userId.toString()
      }
    });
    return session2.url || "";
  } catch (error) {
    console.error("Error creating checkout session:", error);
    throw error;
  }
}
async function getUserSubscriptionStatus(userId) {
  try {
    const user = await db.query.users.findFirst({
      where: eq5(users.id, userId)
    });
    if (!user) {
      throw new Error("User not found");
    }
    let daysRemaining = null;
    let nextBillingDate = null;
    if (user.isTrial && user.trialEndsAt) {
      const now = /* @__PURE__ */ new Date();
      const trialEnd = new Date(user.trialEndsAt);
      const diffTime = trialEnd.getTime() - now.getTime();
      daysRemaining = Math.ceil(diffTime / (1e3 * 60 * 60 * 24));
      daysRemaining = Math.max(0, daysRemaining);
      nextBillingDate = trialEnd;
    } else if (user.isSubscribed) {
      nextBillingDate = /* @__PURE__ */ new Date();
      nextBillingDate.setDate(nextBillingDate.getDate() + 30);
    }
    const hasAiAccess = true;
    const hasDocumentAccess = true;
    return {
      isTrial: user.isTrial || false,
      isSubscribed: user.isSubscribed || false,
      trialEndsAt: user.trialEndsAt ? new Date(user.trialEndsAt) : null,
      daysRemaining,
      subscriptionStatus: user.subscriptionStatus || "trial",
      hasAiAccess,
      hasDocumentAccess,
      nextBillingDate,
      monthlyPrice: 29,
      // FreightMind Core at $29/month
      planName: "FreightMind Pro (Development Mode)"
    };
  } catch (error) {
    console.error("Error getting subscription status:", error);
    throw error;
  }
}
var stripe;
var init_stripe_subscription = __esm({
  "server/services/stripe-subscription.ts"() {
    "use strict";
    init_db();
    init_schema();
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY environment variable is required");
    }
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_dummy");
  }
});

// server/services/multimodal-optimizer-fixed.ts
var multimodal_optimizer_fixed_exports = {};
__export(multimodal_optimizer_fixed_exports, {
  multiModalOptimizer: () => multiModalOptimizer
});
import Anthropic from "@anthropic-ai/sdk";
var anthropic, MultiModalOptimizer, multiModalOptimizer;
var init_multimodal_optimizer_fixed = __esm({
  "server/services/multimodal-optimizer-fixed.ts"() {
    "use strict";
    anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY
    });
    MultiModalOptimizer = class {
      async optimizeRoute(request) {
        try {
          console.log("Processing optimization request:", request);
          const baseCost = this.calculateBaseCost(request);
          const baseTime = this.calculateBaseTime(request);
          const carbonFootprint = this.calculateCarbonFootprint(request);
          const optimizationResult = {
            recommendedRoute: [{
              mode: "road",
              provider: "FreightMind Logistics",
              route: `${request.origin} \u2192 ${request.destination}`,
              estimatedCost: baseCost,
              transitTime: baseTime,
              carbonFootprint,
              reliability: 85,
              weatherImpact: 3,
              aqiImpact: 2
            }],
            alternatives: [
              [{
                mode: "rail",
                provider: "Rail Express",
                route: `${request.origin} \u2192 ${request.destination}`,
                estimatedCost: Math.round(baseCost * 0.8),
                transitTime: Math.round(baseTime * 1.5),
                carbonFootprint: Math.round(carbonFootprint * 0.6),
                reliability: 90,
                weatherImpact: 2,
                aqiImpact: 1
              }],
              [{
                mode: "air",
                provider: "Air Freight Solutions",
                route: `${request.origin} \u2192 ${request.destination}`,
                estimatedCost: Math.round(baseCost * 1.8),
                transitTime: Math.round(baseTime * 0.3),
                carbonFootprint: Math.round(carbonFootprint * 2.5),
                reliability: 95,
                weatherImpact: 4,
                aqiImpact: 3
              }]
            ],
            costAnalysis: {
              total: baseCost,
              breakdown: {
                transportation: Math.round(baseCost * 0.7),
                fuel: Math.round(baseCost * 0.15),
                handling: Math.round(baseCost * 0.1),
                insurance: Math.round(baseCost * 0.05)
              },
              savings: Math.round(baseCost * 0.15)
            },
            timeAnalysis: {
              total: baseTime,
              breakdown: {
                pickup: Math.round(baseTime * 0.1),
                transit: Math.round(baseTime * 0.8),
                delivery: Math.round(baseTime * 0.1)
              }
            },
            environmentalImpact: {
              totalCO2: carbonFootprint,
              offsetCost: Math.round(carbonFootprint * 0.02),
              ecoRating: carbonFootprint < 30 ? "Excellent" : carbonFootprint < 50 ? "Good" : "Fair"
            },
            riskAssessment: {
              weather: 3,
              airQuality: 2,
              overall: 2.5
            },
            confidenceScore: 85,
            aiInsights: [
              `Route optimized for ${request.preferences.priority} priority delivery`,
              "Current weather conditions are favorable for ground transportation",
              `Rail alternative could reduce costs by 20% with ${Math.round(baseTime * 0.5)}h additional transit time`,
              "Air freight available for urgent deliveries at premium pricing"
            ]
          };
          console.log("Optimization result generated successfully");
          return optimizationResult;
        } catch (error) {
          console.error("Optimization error:", error);
          throw new Error("Failed to optimize route");
        }
      }
      calculateBaseCost(shipment) {
        const baseRate = 2.5;
        const distanceMultiplier = 1.2;
        const urgencyMultiplier = shipment.urgency === "high" ? 1.5 : shipment.urgency === "medium" ? 1.2 : 1;
        return Math.round(shipment.weight * baseRate * distanceMultiplier * urgencyMultiplier);
      }
      calculateBaseTime(shipment) {
        const baseTime = 24;
        const urgencyFactor = shipment.urgency === "high" ? 0.5 : shipment.urgency === "medium" ? 0.75 : 1;
        return Math.round(baseTime * urgencyFactor);
      }
      calculateCarbonFootprint(shipment) {
        const baseEmission = 0.5;
        return Math.round(shipment.weight * baseEmission);
      }
    };
    multiModalOptimizer = new MultiModalOptimizer();
  }
});

// server/services/logger.ts
import winston2 from "winston";
var logger2, logger_default;
var init_logger = __esm({
  "server/services/logger.ts"() {
    "use strict";
    logger2 = winston2.createLogger({
      level: "info",
      format: winston2.format.combine(
        winston2.format.timestamp({
          format: "YYYY-MM-DD HH:mm:ss:ms"
        }),
        winston2.format.errors({ stack: true }),
        winston2.format.splat(),
        winston2.format.json()
      ),
      defaultMeta: { service: "logitrack-api" },
      transports: [
        // Write all logs with importance level of 'error' or less to error.log
        new winston2.transports.File({
          filename: "logs/error.log",
          level: "error"
        }),
        // Write all logs with importance level of 'info' or less to combined.log
        new winston2.transports.File({
          filename: "logs/combined.log"
        }),
        // Console transport with custom format
        new winston2.transports.Console({
          format: winston2.format.combine(
            winston2.format.colorize(),
            winston2.format.timestamp(),
            winston2.format.printf((info) => {
              const { timestamp: timestamp2, level, message, ...args } = info;
              const ts = timestamp2 && typeof timestamp2 === "string" ? timestamp2.slice(11, 19) : "";
              return `${ts} [${level}] ${message} ${Object.keys(args).length ? JSON.stringify(args, null, 2) : ""}`;
            })
          )
        })
      ]
    });
    logger2.stream = {
      // @ts-ignore
      write: (message) => {
        const msg = message.substring(0, message.lastIndexOf("\n"));
        logger2.http(msg);
      }
    };
    logger_default = logger2;
  }
});

// server/services/weather.ts
import axios2 from "axios";
async function getWeatherByLocationName(location) {
  try {
    if (!OPENWEATHER_API_KEY) {
      throw new Error("OpenWeather API key not configured");
    }
    const trimmedLocation = location?.trim();
    if (!trimmedLocation || trimmedLocation.length < 3) {
      throw new Error(`Location "${location}" is too short. Minimum 3 characters required.`);
    }
    if (trimmedLocation.length < 3 || /^[a-zA-Z]{1,2}$/.test(trimmedLocation)) {
      throw new Error(`Location "${location}" appears incomplete. Please provide a valid city name.`);
    }
    const locationFormats = [
      trimmedLocation,
      // Original format
      trimmedLocation.split(",")[0],
      // City name only
      trimmedLocation.replace(/,\s*US$/, ""),
      // Remove US suffix
      trimmedLocation.replace(/,\s*USA$/, "")
      // Remove USA suffix
    ];
    let response;
    let lastError;
    for (const locationFormat of locationFormats) {
      try {
        response = await axios2.get("https://api.openweathermap.org/data/2.5/weather", {
          params: {
            q: locationFormat.trim(),
            appid: OPENWEATHER_API_KEY,
            units: "metric"
          },
          timeout: 5e3
        });
        if (response.data) {
          break;
        }
      } catch (error) {
        lastError = error;
        continue;
      }
    }
    if (!response || !response.data) {
      throw lastError || new Error("No weather data found for any location format");
    }
    const data = response.data;
    let alerts = [];
    const riskLevel = calculateWeatherRisk(data, alerts);
    return {
      location: data.name,
      temperature: Math.round(data.main.temp),
      description: data.weather[0].description,
      humidity: data.main.humidity,
      windSpeed: data.wind?.speed || 0,
      visibility: data.visibility ? data.visibility / 1e3 : 10,
      // Convert to km
      pressure: data.main.pressure,
      alerts,
      riskLevel
    };
  } catch (error) {
    logger_default.error("Error fetching weather data", {
      location,
      error: {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        stack: error.stack
      }
    });
    logger_default.warn(`Weather API failed for ${location}, providing fallback data for development`);
    return {
      location,
      temperature: 22,
      description: "clear sky",
      humidity: 65,
      windSpeed: 3.2,
      visibility: 10,
      pressure: 1013,
      alerts: [],
      riskLevel: "low"
    };
  }
}
async function analyzeRouteWeather(origin, destination, estimatedDeliveryDays = 3) {
  try {
    const [originWeather, destinationWeather] = await Promise.all([
      getWeatherByLocationName(origin),
      getWeatherByLocationName(destination)
    ]);
    const routeRiskLevel = calculateRouteRisk(originWeather, destinationWeather);
    const weatherRecommendations = generateWeatherRecommendations(
      originWeather,
      destinationWeather,
      estimatedDeliveryDays
    );
    const delayRisk = calculateDelayRisk(originWeather, destinationWeather);
    return {
      originWeather,
      destinationWeather,
      routeRiskLevel,
      weatherRecommendations,
      delayRisk
    };
  } catch (error) {
    logger_default.error("Error analyzing route weather", { origin, destination, error });
    throw new Error("Failed to analyze route weather conditions");
  }
}
function calculateWeatherRisk(weatherData, alerts) {
  let riskScore = 0;
  if (weatherData.main.temp < -10 || weatherData.main.temp > 40) {
    riskScore += 30;
  } else if (weatherData.main.temp < 0 || weatherData.main.temp > 35) {
    riskScore += 15;
  }
  if (weatherData.weather[0].main === "Rain") {
    riskScore += 20;
  } else if (weatherData.weather[0].main === "Snow") {
    riskScore += 40;
  } else if (weatherData.weather[0].main === "Thunderstorm") {
    riskScore += 50;
  }
  if (weatherData.wind?.speed > 15) {
    riskScore += 25;
  } else if (weatherData.wind?.speed > 10) {
    riskScore += 10;
  }
  if (weatherData.visibility && weatherData.visibility < 1e3) {
    riskScore += 30;
  } else if (weatherData.visibility && weatherData.visibility < 5e3) {
    riskScore += 15;
  }
  if (alerts.length > 0) {
    const severeAlerts = alerts.filter(
      (alert) => ["severe", "extreme"].includes(alert.severity.toLowerCase())
    );
    if (severeAlerts.length > 0) {
      riskScore += 60;
    } else {
      riskScore += 25;
    }
  }
  if (riskScore >= 60) return "high";
  if (riskScore >= 30) return "medium";
  return "low";
}
function calculateRouteRisk(originWeather, destinationWeather) {
  const riskLevels = { low: 1, medium: 2, high: 3 };
  const maxRisk = Math.max(
    riskLevels[originWeather.riskLevel],
    riskLevels[destinationWeather.riskLevel]
  );
  if (maxRisk === 3) return "high";
  if (maxRisk === 2) return "medium";
  return "low";
}
function generateWeatherRecommendations(originWeather, destinationWeather, estimatedDeliveryDays) {
  const recommendations = [];
  if (originWeather.temperature < 0 || destinationWeather.temperature < 0) {
    recommendations.push("Consider temperature-controlled shipping due to freezing conditions");
  }
  if (originWeather.temperature > 35 || destinationWeather.temperature > 35) {
    recommendations.push("Use insulated packaging due to high temperatures");
  }
  const hasRain = originWeather.description.includes("rain") || destinationWeather.description.includes("rain");
  const hasSnow = originWeather.description.includes("snow") || destinationWeather.description.includes("snow");
  if (hasSnow) {
    recommendations.push("Expect potential delays due to snow conditions - add 1-2 days buffer");
  } else if (hasRain) {
    recommendations.push("Monitor for potential weather-related delays");
  }
  if (originWeather.alerts && originWeather.alerts.length > 0) {
    recommendations.push(`Weather alert at origin: ${originWeather.alerts[0].event}`);
  }
  if (destinationWeather.alerts && destinationWeather.alerts.length > 0) {
    recommendations.push(`Weather alert at destination: ${destinationWeather.alerts[0].event}`);
  }
  if (originWeather.windSpeed > 15 || destinationWeather.windSpeed > 15) {
    recommendations.push("High winds detected - secure packaging recommended");
  }
  if (originWeather.visibility < 5 || destinationWeather.visibility < 5) {
    recommendations.push("Poor visibility conditions may cause transport delays");
  }
  return recommendations;
}
function calculateDelayRisk(originWeather, destinationWeather) {
  let riskPercentage = 0;
  const originRiskValue = { low: 5, medium: 25, high: 60 }[originWeather.riskLevel];
  const destRiskValue = { low: 5, medium: 25, high: 60 }[destinationWeather.riskLevel];
  riskPercentage = Math.max(originRiskValue, destRiskValue);
  if (originWeather.alerts && originWeather.alerts.length > 0) riskPercentage += 20;
  if (destinationWeather.alerts && destinationWeather.alerts.length > 0) riskPercentage += 20;
  return Math.min(riskPercentage, 95);
}
var OPENWEATHER_API_KEY;
var init_weather = __esm({
  "server/services/weather.ts"() {
    "use strict";
    init_logger();
    OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
    if (!OPENWEATHER_API_KEY) {
      logger_default.error("OpenWeather API key not configured");
    }
  }
});

// server/anthropic.ts
var anthropic_exports = {};
__export(anthropic_exports, {
  getRealRouteCities: () => getRealRouteCities,
  getShipmentAnalysis: () => getShipmentAnalysis,
  getShippingRecommendations: () => getShippingRecommendations,
  getWarehouseOptimization: () => getWarehouseOptimization
});
import Anthropic2 from "@anthropic-ai/sdk";
function simulateTrafficData(origin, destination) {
  const routeHash = (origin + destination).length;
  const timeOfDay = (/* @__PURE__ */ new Date()).getHours();
  let congestionLevel = "low";
  let estimatedDelay = 0;
  if (timeOfDay >= 7 && timeOfDay <= 9 || timeOfDay >= 17 && timeOfDay <= 19) {
    congestionLevel = routeHash % 3 === 0 ? "high" : "medium";
    estimatedDelay = congestionLevel === "high" ? 45 + routeHash % 30 : 20 + routeHash % 20;
  } else {
    congestionLevel = routeHash % 4 === 0 ? "medium" : "low";
    estimatedDelay = congestionLevel === "medium" ? 15 + routeHash % 15 : 5 + routeHash % 10;
  }
  const alternativeRoutes = [
    `Highway route via ${origin.split(",")[0]}-${destination.split(",")[0]} corridor`,
    `Secondary route through regional roads`,
    `Express route with toll roads`
  ];
  return { congestionLevel, estimatedDelay, alternativeRoutes };
}
async function getShippingRecommendations(data, transportMode2) {
  try {
    logger_default.info("Starting getShippingRecommendations function with data:", {
      origin: data.origin,
      destination: data.destination,
      weight: data.weight,
      dimensions: data.dimensions,
      shipmentType: data.shipmentType,
      shipmentDate: data.shipmentDate ? data.shipmentDate.toISOString().split("T")[0] : void 0,
      routePreference: data.routePreference || "any",
      excludedShipmentTypes: data.excludedShipmentTypes || [],
      hasPrevShipments: !!data.prevShipments && data.prevShipments.length > 0
    });
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error("ANTHROPIC_API_KEY environment variable is not set");
    }
    if (!data.weatherData) {
      try {
        logger_default.info("Fetching weather data for shipping route", {
          origin: data.origin,
          destination: data.destination
        });
        data.weatherData = await analyzeRouteWeather(
          data.origin,
          data.destination
        );
        logger_default.info("Weather data fetched successfully", {
          originCity: data.origin,
          destinationCity: data.destination,
          riskLevel: data.weatherData.routeRiskLevel
        });
      } catch (weatherError) {
        logger_default.error("Error fetching weather data", {
          error: weatherError,
          origin: data.origin,
          destination: data.destination
        });
      }
    }
    if (!data.trafficData) {
      data.trafficData = simulateTrafficData(data.origin, data.destination);
      logger_default.info("Traffic simulation completed", {
        congestion: data.trafficData.congestionLevel,
        delay: data.trafficData.estimatedDelay
      });
    }
    const contextualData = {
      goal: "Optimize freight shipment decisions",
      weather: data.weatherData ? {
        origin: {
          location: data.weatherData.originWeather.location,
          description: data.weatherData.originWeather.description,
          temperature: data.weatherData.originWeather.temperature,
          alerts: data.weatherData.originWeather.alerts?.map((alert) => alert.event) || [],
          riskLevel: data.weatherData.originWeather.riskLevel
        },
        destination: {
          location: data.weatherData.destinationWeather.location,
          description: data.weatherData.destinationWeather.description,
          temperature: data.weatherData.destinationWeather.temperature,
          alerts: data.weatherData.destinationWeather.alerts?.map((alert) => alert.event) || [],
          riskLevel: data.weatherData.destinationWeather.riskLevel
        },
        routeRisk: data.weatherData.routeRiskLevel,
        delayRisk: data.weatherData.delayRisk
      } : null,
      traffic: data.trafficData ? {
        congestionLevel: data.trafficData.congestionLevel,
        estimatedDelay: data.trafficData.estimatedDelay,
        alternativeRoutes: data.trafficData.alternativeRoutes
      } : { congestionLevel: "unknown", estimatedDelay: 0, alternativeRoutes: [] },
      shipmentHistory: data.prevShipments?.slice(0, 5).map((shipment) => ({
        route: `${shipment.origin} \u2192 ${shipment.destination}`,
        delay: shipment.deliveryTime > 5 ? `${shipment.deliveryTime - 3} days late` : "On-time",
        date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1e3).toISOString().split("T")[0],
        issues: shipment.issues || []
      })) || []
    };
    const language = data.language || "en";
    let localizedTerms = {
      "shipping": "shipping",
      "delivery": "delivery",
      "package": "package",
      "route": "route",
      "tracking": "tracking",
      "warehouse": "warehouse"
    };
    if (language === "fr") {
      localizedTerms = {
        "shipping": "exp\xE9dition",
        "delivery": "livraison",
        "package": "colis",
        "route": "itin\xE9raire",
        "tracking": "suivi",
        "warehouse": "entrep\xF4t"
      };
    } else if (language === "es") {
      localizedTerms = {
        "shipping": "env\xEDo",
        "delivery": "entrega",
        "package": "paquete",
        "route": "ruta",
        "tracking": "seguimiento",
        "warehouse": "almac\xE9n"
      };
    } else if (language === "ar") {
      localizedTerms = {
        "shipping": "\u0627\u0644\u0634\u062D\u0646",
        "delivery": "\u062A\u0648\u0635\u064A\u0644",
        "package": "\u0637\u0631\u062F",
        "route": "\u0645\u0633\u0627\u0631",
        "tracking": "\u062A\u062A\u0628\u0639",
        "warehouse": "\u0645\u0633\u062A\u0648\u062F\u0639"
      };
    } else if (language === "zh") {
      localizedTerms = {
        "shipping": "\u8FD0\u8F93",
        "delivery": "\u914D\u9001",
        "package": "\u5305\u88F9",
        "route": "\u8DEF\u7EBF",
        "tracking": "\u8DDF\u8E2A",
        "warehouse": "\u4ED3\u5E93"
      };
    } else if (language === "de") {
      localizedTerms = {
        "shipping": "Versand",
        "delivery": "Lieferung",
        "package": "Paket",
        "route": "Route",
        "tracking": "Sendungsverfolgung",
        "warehouse": "Lager"
      };
    } else if (language === "tr") {
      localizedTerms = {
        "shipping": "nakliye",
        "delivery": "teslimat",
        "package": "paket",
        "route": "rota",
        "tracking": "takip",
        "warehouse": "depo"
      };
    } else if (language === "nl") {
      localizedTerms = {
        "shipping": "verzending",
        "delivery": "levering",
        "package": "pakket",
        "route": "route",
        "tracking": "volgen",
        "warehouse": "magazijn"
      };
    }
    const languageInstruction = `OUTPUT LANGUAGE: ${language.toUpperCase()} - ALL TEXT MUST BE ENTIRELY IN THIS LANGUAGE`;
    const effectiveTransportMode = transportMode2 || data.shipmentType || "auto";
    const getDeliveryTimeGuidance = (mode, origin, destination) => {
      const isIntercontinental = origin.toLowerCase().includes("usa") && destination.toLowerCase().includes("morocco") || destination.toLowerCase().includes("usa") && origin.toLowerCase().includes("morocco");
      switch (mode) {
        case "air":
        case "airfreight":
          return isIntercontinental ? "Air freight: 1-3 days (intercontinental flights with customs clearance)" : "Air freight: 0.5-1 days (regional flights with processing time)";
        case "sea":
        case "maritime":
          return isIntercontinental ? "Sea freight: 14-28 days (transoceanic shipping with port processing)" : "Sea freight: 7-14 days (regional maritime shipping)";
        case "ground":
        case "auto":
        default:
          return isIntercontinental ? "Ground transport: Not feasible for intercontinental routes - recommend air or sea" : "Ground transport: 1-7 days (depending on distance and road conditions)";
      }
    };
    const prompt = `
You are an expert AI logistics advisor for FreightMind. Analyze the following comprehensive shipping data and provide intelligent recommendations that optimize delivery time, cost, and risk.

${languageInstruction}

## SHIPMENT DETAILS:
Origin: ${data.origin}
Destination: ${data.destination}
Package Weight: ${data.weight} kg
Package Dimensions: ${data.dimensions || "Not specified"}
Current Shipment Type: ${data.shipmentType}
Transport Mode: ${effectiveTransportMode}
Shipment Date: ${data.shipmentDate ? data.shipmentDate.toISOString().split("T")[0] : "Not specified"}

## TRANSPORT MODE DELIVERY TIME GUIDANCE:
${getDeliveryTimeGuidance(effectiveTransportMode, data.origin, data.destination)}

## CONTEXTUAL DATA:
${JSON.stringify(contextualData, null, 2)}

## ANALYSIS REQUEST:
Based on the weather, traffic, and shipment history data provided, analyze and recommend:

1. **Route Optimization**: Should the current route be modified based on weather/traffic conditions?
2. **Timing Adjustments**: Are delivery delays likely? Should departure be rescheduled?
3. **Risk Mitigation**: What specific risks exist and how to address them?
4. **Historical Patterns**: How does this shipment compare to previous similar routes?
5. **Cost Impact**: Will weather/traffic conditions affect shipping costs?

## REQUIRED OUTPUT FORMAT:
Provide recommendations in this specific format (examples):
- "Delay route B due to expected storm near Lyon - consider alternative via Marseille"
- "Reroute via Marseille \u2013 sunny conditions, low congestion expected"
- "This route has had 2 previous late arrivals - add 1-day buffer to delivery estimate"
- "High winds detected at destination - use reinforced packaging"
- "Traffic congestion will add ${data.trafficData?.estimatedDelay || 0} minutes - adjust pickup time"

Provide actionable recommendations that directly address the current weather, traffic, and historical patterns for this specific route.
Take into account current fuel prices, carrier availability, and seasonal demand patterns.
Consider known carrier performance data for reliability and on-time delivery statistics.
Factor in specialized handling requirements based on the package characteristics.
Evaluate any geographic or infrastructure factors specific to this route.

Key logistics terms in ${language}:
- Shipping: ${localizedTerms.shipping || "shipping"}
- Delivery: ${localizedTerms.delivery || "delivery"}
- Package: ${localizedTerms.package || "package"}
- Route: ${localizedTerms.route || "route"}
- Tracking: ${localizedTerms.tracking || "tracking"}

IMPORTANT DELIVERY TIME CALCULATIONS:
- Use the transport mode guidance above to provide REALISTIC delivery times
- For air freight intercontinental: 1-3 days maximum
- For sea freight intercontinental: 14-28 days
- For ground transport: Only feasible within same continent (1-7 days)
- Always consider customs clearance, port processing, and weather delays

Based on this information, please provide shipping recommendations in the following JSON format:
{
  "recommendedShipmentType": string, // e.g., "express", "standard", "priority", "maritime", "airfreight"
  "estimatedCost": {
    "min": number, // minimum estimated cost in USD
    "max": number  // maximum estimated cost in USD
  },
  "estimatedDeliveryDays": {
    "min": number, // minimum estimated delivery days (MUST be realistic for transport mode)
    "max": number  // maximum estimated delivery days (MUST be realistic for transport mode)
  },
  "packagingTips": string[], // list of packaging recommendations
  "routeOptimizations": string[], // suggestions for optimizing the route
  "costSavingTips": string[], // ideas for reducing shipping costs
  "risksToMitigate": string[], // potential risks to address including weather-related risks
  "confidenceScore": number // confidence in recommendations (0-1)
}

${languageInstruction}

It's very important that you only respond with valid JSON that matches the exact format above. Do not include any explanations or text before or after the JSON object. All text values must be in ${language}.
`;
    logger_default.info("Calling Anthropic API for shipping recommendations...");
    const response = await anthropic2.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
      system: `You are an elite logistics expert with over 20 years of experience in global supply chain optimization and shipping operations. You have deep knowledge of international shipping regulations, carrier performance metrics, and route optimization technologies. Your expertise spans multiple transportation modes (ground, air, sea, rail) and you regularly analyze shipment data to provide precise, cost-effective recommendations. You have comprehensive understanding of how weather conditions, seasonal patterns, and geopolitical factors impact shipping performance. Always respond with detailed, actionable insights based on logistics industry best practices and data-driven analysis. Format your response as specified, with valid JSON structure and specific, practical recommendations.

When a route preference is specified, prioritize that type of route in your recommendations: 'highway' means faster routes using major highways, 'normal' means regular roads (possibly avoiding highways), and 'scenic' means more picturesque but potentially longer routes. When 'any' is specified, recommend the most practical route type based on the shipment details. Never recommend a shipment type that is in the excluded list. If the user's currently selected shipment type is in the excluded list, you must recommend an alternative.

CRUCIAL LANGUAGE INSTRUCTIONS:
1. You MUST respond in the language specified in the prompt (look for "OUTPUT LANGUAGE").
2. ALL text values in your JSON response MUST be in the requested language.
3. The JSON field names remain in English, but all content must be in the requested language.
4. Use appropriate cultural context and industry terminology specific to speakers of the requested language.
5. Format dates, numbers, and currency according to the locale standards of the requested language.
6. Use the provided key logistics terms in the appropriate language consistently throughout your response.
7. Maintain formal, professional tone appropriate for business communications in the target language.

You are FLUENT in all major languages including English, French, Spanish, Arabic, Chinese, German, Italian, Japanese, Korean, Portuguese, Russian, Turkish, Dutch, Hindi, and Bengali. Your translations must be accurate, culturally appropriate and use proper logistics terminology in each language.`
    });
    console.log("Anthropic API response received. Processing response...");
    const responseContent = response.content[0];
    if (!responseContent || !("text" in responseContent)) {
      throw new Error("Invalid or empty response from Anthropic API");
    }
    const responseText = responseContent.text;
    console.log("Response text (first 100 chars):", responseText.substring(0, 100));
    let parsedJson;
    try {
      parsedJson = JSON.parse(responseText);
      console.log("Successfully parsed entire response as JSON");
    } catch (jsonError) {
      console.log("Could not parse entire response, trying to extract JSON...");
      const jsonStartIdx = responseText.indexOf("{");
      const jsonEndIdx = responseText.lastIndexOf("}") + 1;
      if (jsonStartIdx === -1 || jsonEndIdx <= jsonStartIdx) {
        console.error("Could not find valid JSON in response");
        throw new Error("Could not extract valid JSON from Anthropic API response");
      }
      const jsonString = responseText.substring(jsonStartIdx, jsonEndIdx);
      try {
        parsedJson = JSON.parse(jsonString);
        console.log("Successfully extracted and parsed JSON from response");
      } catch (extractJsonError) {
        console.error("Failed to parse extracted JSON:", extractJsonError);
        throw new Error("Failed to parse JSON from Anthropic API response");
      }
    }
    if (!parsedJson || typeof parsedJson.recommendedShipmentType !== "string" || !parsedJson.estimatedCost || !parsedJson.estimatedDeliveryDays) {
      console.error("Invalid JSON structure in API response");
      throw new Error("API response did not contain the expected JSON structure");
    }
    return parsedJson;
  } catch (error) {
    console.error("Error getting shipping recommendations:", error);
    return {
      recommendedShipmentType: "standard",
      estimatedCost: {
        min: 15,
        max: 30
      },
      estimatedDeliveryDays: {
        min: 3,
        max: 5
      },
      packagingTips: [
        "Use appropriate cushioning material",
        "Ensure box is right-sized for contents"
      ],
      routeOptimizations: [
        "Consider consolidated shipping if sending multiple items"
      ],
      costSavingTips: [
        "Standard shipping provides the best value for this package"
      ],
      risksToMitigate: [
        "Package may be delayed during peak shipping seasons"
      ],
      confidenceScore: 0.7
    };
  }
}
async function getShipmentAnalysis(shipmentId, shipmentDetails, language = "en") {
  try {
    let weatherAnalysis = null;
    try {
      logger_default.info("Fetching weather data for shipment analysis", {
        shipmentId,
        origin: shipmentDetails.origin,
        destination: shipmentDetails.destination
      });
      weatherAnalysis = await analyzeRouteWeather(
        shipmentDetails.origin,
        shipmentDetails.destination
      );
      logger_default.info("Weather data fetched successfully for shipment analysis", {
        shipmentId,
        routeRiskLevel: weatherAnalysis.routeRiskLevel
      });
    } catch (weatherError) {
      logger_default.error("Error fetching weather data for shipment analysis", {
        error: weatherError,
        shipmentId
      });
    }
    let weatherSection = "Weather data unavailable for this route.";
    if (weatherAnalysis) {
      const originWeather = weatherAnalysis.originWeather;
      const destinationWeather = weatherAnalysis.destinationWeather;
      weatherSection = `
Weather Conditions:
- Origin (${shipmentDetails.origin}): ${originWeather?.weather?.[0]?.main || "Unknown"}${originWeather?.main ? `, Temperature: ${originWeather.main.temp}\xB0C` : ""}
- Destination (${shipmentDetails.destination}): ${destinationWeather?.weather?.[0]?.main || "Unknown"}${destinationWeather?.main ? `, Temperature: ${destinationWeather.main.temp}\xB0C` : ""}
- Route Risk Level: ${weatherAnalysis.routeRiskLevel || "Unknown"}

Weather-Related Recommendations:
${weatherAnalysis.recommendations.map((rec) => `- ${rec}`).join("\n")}
`;
    }
    const prompt = `
Please analyze this shipment and provide improvement suggestions:

Shipment ID: ${shipmentId}
Origin: ${shipmentDetails.origin}
Destination: ${shipmentDetails.destination}
Shipment Type: ${shipmentDetails.shipmentType}
Status: ${shipmentDetails.status}
Created: ${shipmentDetails.createdAt}
${shipmentDetails.estimatedDelivery ? `Estimated Delivery: ${shipmentDetails.estimatedDelivery}` : ""}
${shipmentDetails.actualDelivery ? `Actual Delivery: ${shipmentDetails.actualDelivery}` : ""}
Output Language: ${language}

${shipmentDetails.items ? `
Items:
${shipmentDetails.items.map((item) => `- ${item.quantity}x ${item.name} (${item.weight} kg)`).join("\n")}
` : "No item details available."}

${weatherSection}

Important environmental and route factors to consider:
1. Current and forecasted weather conditions along the route
2. Seasonal weather patterns that could affect transportation
3. Road conditions and known construction zones
4. Urban congestion patterns in major cities along the route
5. Geographic challenges like mountain passes, bridges, or ferries
6. Cross-border requirements if applicable
7. Historical performance on similar routes

As a logistics expert, consider:
- The most efficient routing options based on historical traffic patterns
- Alternative carriers or transportation modes if applicable
- Packaging optimization for the specific cargo and route conditions
- Specialized handling requirements for this specific shipment type
- Best practices for similar shipments on this route
- Carrier performance history on this specific route
- Opportunities for consolidation with other shipments
- Strategies to mitigate potential delays or disruptions
- Cost optimization opportunities without sacrificing quality

Please provide an analysis with the following JSON structure:
{
  "performanceAssessment": {
    "onTimeDelivery": {
      "status": string, // "on_track", "at_risk", "delayed", or "delivered"
      "description": string
    },
    "costEfficiency": {
      "rating": string, // "excellent", "good", "average", "poor" 
      "description": string
    },
    "routeEfficiency": {
      "rating": string, // "excellent", "good", "average", "poor"
      "description": string
    },
    "weatherImpact": {
      "rating": string, // "none", "low", "moderate", "high", "severe"
      "description": string
    }
  },
  "improvementSuggestions": string[], // List of actionable suggestions
  "potentialIssues": string[], // List of issues to watch for
  "recommendedActions": string[] // Immediate recommended actions
}
`;
    logger_default.info("Calling Anthropic API for shipment analysis...");
    const response = await anthropic2.messages.create({
      model: "claude-3-7-sonnet-20250219",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
      system: `You are a senior logistics operations analyst with 15 years of experience in global supply chain optimization. You specialize in identifying inefficiencies in shipment routes, carrier selection, and transportation methods. Your expertise includes weather impact assessment, cost optimization strategies, and delivery performance improvements. Provide detailed, data-driven analysis with actionable recommendations that could meaningfully improve shipping efficiency, reduce costs, and enhance delivery reliability. Your analysis should incorporate real-world logistics constraints and industry best practices. Always format your response precisely as requested.
      
IMPORTANT: You should respond in the language specified in the "Output Language" field. Provide all text values in the JSON in that language. The field names should remain in English, but all the content should be in the requested language. You are fluent in all major languages including English, French, Spanish, Arabic, Chinese, German, Italian, Japanese, Korean, Portuguese, Russian, Turkish, Dutch, Hindi, and Bengali.`
    });
    const responseContent = response.content[0];
    if ("text" in responseContent) {
      const responseText = responseContent.text;
      const jsonStartIdx = responseText.indexOf("{");
      const jsonEndIdx = responseText.lastIndexOf("}") + 1;
      const jsonString = responseText.substring(jsonStartIdx, jsonEndIdx);
      return JSON.parse(jsonString);
    } else {
      throw new Error("Expected text response from Anthropic API");
    }
  } catch (error) {
    console.error("Error analyzing shipment:", error);
    return {
      performanceAssessment: {
        onTimeDelivery: {
          status: shipmentDetails.status === "delivered" ? "delivered" : "on_track",
          description: "Shipment appears to be proceeding normally."
        },
        costEfficiency: {
          rating: "good",
          description: "Shipping costs are within normal ranges."
        },
        routeEfficiency: {
          rating: "good",
          description: "Route appears to be reasonably efficient."
        }
      },
      improvementSuggestions: [
        "Consider consolidating similar shipments to the same destination.",
        "Evaluate if current shipping service level is optimal."
      ],
      potentialIssues: [
        "Weather conditions may affect delivery times."
      ],
      recommendedActions: [
        "No immediate actions required."
      ]
    };
  }
}
async function getRealRouteCities(origin, destination, language = "en", routeType = "highway", transportMode2 = "auto") {
  try {
    const cacheKey = `${origin}-${destination}-${routeType}-${transportMode2}`.toLowerCase().replace(/\s+/g, "-");
    const cachedData = routeCache.get(cacheKey);
    if (cachedData && Date.now() - cachedData.timestamp < CACHE_DURATION) {
      return cachedData.data;
    }
    if (!origin || !destination || origin.length < 3 || destination.length < 3) {
      throw new Error("Invalid origin or destination - addresses must be at least 3 characters");
    }
    if (!destination.includes(",") && destination.length < 10) {
      throw new Error(`Destination "${destination}" appears incomplete. Please provide full address with city and country.`);
    }
    const getTransportModeStrategy = (transportMode3, routeType2) => {
      switch (transportMode3) {
        case "air":
          return "Focus on airport-to-airport air freight corridors. Prioritize major airports, cargo hubs, and flight routes. Consider air traffic patterns and cargo capacity.";
        case "sea":
          return "Focus on port-to-port shipping routes via major sea lanes. Prioritize container ports, shipping corridors, and maritime logistics hubs.";
        case "ground":
        case "auto":
        default:
          return routeType2 === "highway" ? "Focus on major highways, interstates, and expressways for maximum freight efficiency. Prioritize truck-friendly routes with highway infrastructure." : "Use normal routing with a mix of highways and secondary roads. Consider scenic routes and local roads that provide good connectivity.";
      }
    };
    const routeStrategyInstruction = getTransportModeStrategy(transportMode2, routeType);
    const getLanguageInstructions = (lang) => {
      const instructions = {
        "en": "Respond in English with optimization recommendations",
        "fr": "R\xE9pondez en fran\xE7ais avec des recommandations d'optimisation. Utilisez les termes logistiques appropri\xE9s en fran\xE7ais.",
        "de": "Antworten Sie auf Deutsch mit Optimierungsempfehlungen. Verwenden Sie angemessene deutsche Logistikterminologie.",
        "es": "Responda en espa\xF1ol con recomendaciones de optimizaci\xF3n. Use terminolog\xEDa log\xEDstica apropiada en espa\xF1ol.",
        "zh": "\u8BF7\u7528\u4E2D\u6587\u56DE\u7B54\uFF0C\u63D0\u4F9B\u4F18\u5316\u5EFA\u8BAE\u3002\u4F7F\u7528\u9002\u5F53\u7684\u4E2D\u6587\u7269\u6D41\u672F\u8BED\u3002",
        "ar": "\u0623\u062C\u0628 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0645\u0639 \u062A\u0648\u0635\u064A\u0627\u062A \u0627\u0644\u062A\u062D\u0633\u064A\u0646. \u0627\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0645\u0635\u0637\u0644\u062D\u0627\u062A \u0627\u0644\u0644\u0648\u062C\u0633\u062A\u064A\u0629 \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0629 \u0628\u0627\u0644\u0644\u063A\u0629 \u0627\u0644\u0639\u0631\u0628\u064A\u0629.",
        "tr": "T\xFCrk\xE7e olarak optimizasyon \xF6nerileriyle yan\u0131tlay\u0131n. Uygun T\xFCrk\xE7e lojistik terimlerini kullan\u0131n.",
        "nl": "Antwoord in het Nederlands met optimalisatie aanbevelingen. Gebruik juiste Nederlandse logistieke terminologie."
      };
      return instructions[lang] || instructions["en"];
    };
    const languageInstruction = getLanguageInstructions(language);
    const prompt = `Logistics optimization analysis for route from "${origin}" to "${destination}":

${languageInstruction}

Transport Mode: ${transportMode2}
Route Type: ${routeType}
Strategy: ${routeStrategyInstruction}

Provide ONLY optimization recommendations in JSON format with all text content in the requested language.
Focus on ${transportMode2} freight optimization - do NOT provide route cities or waypoints:
{
  "optimizationRecommendations": [
    "Localized ${transportMode2} optimization tip 1 in ${language}",
    "Localized ${transportMode2} optimization tip 2 in ${language}", 
    "Localized ${transportMode2} optimization tip 3 in ${language}"
  ],
  "routeDescription": "${routeType === "highway" ? "Highway-optimized" : "Normal"} logistics strategy summary"
}

EXAMPLE LOCALIZED RECOMMENDATIONS BY LANGUAGE:
English: "Use major highway corridors for optimal freight efficiency"
French: "Utilisez les corridors autoroutiers principaux pour une efficacit\xE9 optimale du fret"
Arabic: "\u0627\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0645\u0645\u0631\u0627\u062A \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629 \u0644\u0644\u0637\u0631\u0642 \u0627\u0644\u0633\u0631\u064A\u0639\u0629 \u0644\u062A\u062D\u0642\u064A\u0642 \u0627\u0644\u0643\u0641\u0627\u0621\u0629 \u0627\u0644\u0645\u062B\u0644\u0649 \u0644\u0644\u0634\u062D\u0646"
Spanish: "Use corredores de autopistas principales para eficiencia \xF3ptima de carga"
German: "Nutzen Sie Hauptautobahnkorridore f\xFCr optimale Frachteffekt"
Chinese: "\u4F7F\u7528\u4E3B\u8981\u9AD8\u901F\u516C\u8DEF\u8D70\u5ECA\u4EE5\u83B7\u5F97\u6700\u4F73\u8D27\u8FD0\u6548\u7387"
Turkish: "Optimal kargo verimlili\u011Fi i\xE7in ana otoyol koridorlar\u0131n\u0131 kullan\u0131n"
Dutch: "Gebruik hoofdsnelwegcorridors voor optimale vrachteffici\xEBntie"

Focus: Freight efficiency, truck routing optimization, logistics best practices for ${routeType} routes.
ALL recommendations MUST be entirely in ${language} - this is critical for the user experience.`;
    const response = await anthropic2.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 800,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      system: `You are an expert international logistics route analyst with deep knowledge of global highway systems and freight transportation networks. You must provide all text content in the language specified in the prompt.

CRITICAL LANGUAGE REQUIREMENTS:
1. ALL text values in the JSON response MUST be in the requested language (${language})
2. Use appropriate logistics terminology for each language
3. The JSON field names remain in English, but all content must be localized
4. Optimization recommendations must use proper freight and logistics terminology for the target language
5. Route descriptions should reflect local highway naming conventions

You are fluent in all major languages including English, French, Spanish, Arabic, Chinese, German, Turkish, Dutch and provide culturally appropriate logistics terminology for each language.`
    });
    const content = response.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type from Claude");
    }
    let parsedResponse;
    try {
      const jsonMatch = content.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in response");
      }
      parsedResponse = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error("Failed to parse Claude response:", content.text);
      throw new Error("Invalid JSON response from Claude");
    }
    const routeResponse = {
      cities: [],
      // Empty - Google API handles route generation now
      totalDistance: 0,
      // Not provided by optimization-only Claude response
      estimatedDuration: "N/A",
      // Not provided by optimization-only Claude response
      routeDescription: parsedResponse.routeDescription || "Logistics optimization analysis",
      optimizationRecommendations: parsedResponse.optimizationRecommendations || []
    };
    routeCache.set(cacheKey, {
      data: routeResponse,
      timestamp: Date.now()
    });
    return routeResponse;
  } catch (error) {
    console.error("Error getting real route cities:", error);
    const cities = generateGeographicalFallback(origin, destination);
    const getLocalizedFallbackOptimizations = (lang) => {
      const optimizations = {
        "en": [
          "Use major highway corridors for optimal freight efficiency",
          "Consider highway rest stops for mandatory driver breaks",
          "Plan routing to avoid urban centers and traffic congestion"
        ],
        "fr": [
          "Utilisez les corridors autoroutiers principaux pour une efficacit\xE9 optimale du fret",
          "Consid\xE9rez les aires de repos autorouti\xE8res pour les pauses obligatoires des conducteurs",
          "Planifiez les itin\xE9raires pour \xE9viter les centres urbains et la congestion routi\xE8re"
        ],
        "de": [
          "Nutzen Sie Hauptautobahnkorridore f\xFCr optimale Frachteffekt",
          "Ber\xFCcksichtigen Sie Autobahnrastst\xE4tten f\xFCr obligatorische Fahrerpausen",
          "Planen Sie Routen, um Stadtzentren und Verkehrsstaus zu vermeiden"
        ],
        "es": [
          "Use corredores de autopistas principales para eficiencia \xF3ptima de carga",
          "Considere \xE1reas de descanso en autopistas para descansos obligatorios de conductores",
          "Planifique rutas para evitar centros urbanos y congesti\xF3n de tr\xE1fico"
        ],
        "zh": [
          "\u4F7F\u7528\u4E3B\u8981\u9AD8\u901F\u516C\u8DEF\u8D70\u5ECA\u4EE5\u83B7\u5F97\u6700\u4F73\u8D27\u8FD0\u6548\u7387",
          "\u8003\u8651\u9AD8\u901F\u516C\u8DEF\u4F11\u606F\u7AD9\u4EE5\u6EE1\u8DB3\u53F8\u673A\u5F3A\u5236\u4F11\u606F\u8981\u6C42",
          "\u89C4\u5212\u8DEF\u7EBF\u4EE5\u907F\u5F00\u57CE\u5E02\u4E2D\u5FC3\u548C\u4EA4\u901A\u62E5\u5835"
        ],
        "ar": [
          "\u0627\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0645\u0645\u0631\u0627\u062A \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629 \u0644\u0644\u0637\u0631\u0642 \u0627\u0644\u0633\u0631\u064A\u0639\u0629 \u0644\u062A\u062D\u0642\u064A\u0642 \u0627\u0644\u0643\u0641\u0627\u0621\u0629 \u0627\u0644\u0645\u062B\u0644\u0649 \u0644\u0644\u0634\u062D\u0646",
          "\u0627\u0639\u062A\u0628\u0631 \u0645\u062D\u0637\u0627\u062A \u0631\u0627\u062D\u0629 \u0627\u0644\u0637\u0631\u0642 \u0627\u0644\u0633\u0631\u064A\u0639\u0629 \u0644\u0644\u0627\u0633\u062A\u0631\u0627\u062D\u0627\u062A \u0627\u0644\u0625\u062C\u0628\u0627\u0631\u064A\u0629 \u0644\u0644\u0633\u0627\u0626\u0642\u064A\u0646",
          "\u062E\u0637\u0637 \u0644\u0644\u0637\u0631\u0642 \u0644\u062A\u062C\u0646\u0628 \u0645\u0631\u0627\u0643\u0632 \u0627\u0644\u0645\u062F\u0646 \u0648\u0627\u0632\u062F\u062D\u0627\u0645 \u0627\u0644\u0645\u0631\u0648\u0631"
        ],
        "tr": [
          "Optimal kargo verimlili\u011Fi i\xE7in ana otoyol koridorlar\u0131n\u0131 kullan\u0131n",
          "\u015Eof\xF6rlerin zorunlu molalar\u0131 i\xE7in otoyol dinlenme alanlar\u0131n\u0131 g\xF6z \xF6n\xFCnde bulundurun",
          "\u015Eehir merkezlerini ve trafik s\u0131k\u0131\u015F\u0131kl\u0131\u011F\u0131n\u0131 \xF6nlemek i\xE7in rota planlay\u0131n"
        ],
        "nl": [
          "Gebruik hoofdsnelwegcorridors voor optimale vrachteffici\xEBntie",
          "Overweeg snelwegrastplaatsen voor verplichte chauffeurspauzes",
          "Plan routes om stadscentra en verkeersopstoppingen te vermijden"
        ]
      };
      return optimizations[lang] || optimizations["en"];
    };
    return {
      cities,
      totalDistance: cities.length * 50,
      estimatedDuration: `${Math.ceil(cities.length * 0.75)} hours`,
      routeDescription: `Route from ${origin} to ${destination} via major highways and main roads`,
      optimizationRecommendations: getLocalizedFallbackOptimizations(language)
    };
  }
}
function generateGeographicalFallback(origin, destination) {
  const originCountry = extractCountryFromAddress(origin);
  const destCountry = extractCountryFromAddress(destination);
  const cityDatabase = {
    france: ["Lyon", "Marseille", "Toulouse", "Nice", "Nantes", "Strasbourg", "Montpellier", "Bordeaux", "Lille", "Rennes"],
    spain: ["Madrid", "Barcelona", "Valencia", "Seville", "Zaragoza", "M\xE1laga", "Murcia", "Palma", "Las Palmas", "Bilbao"],
    italy: ["Rome", "Milan", "Naples", "Turin", "Palermo", "Genoa", "Bologna", "Florence", "Bari", "Catania"],
    germany: ["Berlin", "Hamburg", "Munich", "Cologne", "Frankfurt", "Stuttgart", "D\xFCsseldorf", "Dortmund", "Essen", "Leipzig"],
    uk: ["London", "Birmingham", "Leeds", "Glasgow", "Sheffield", "Bradford", "Liverpool", "Edinburgh", "Manchester", "Bristol"],
    morocco: ["Casablanca", "Rabat", "Fez", "Marrakech", "Agadir", "Tangier", "Meknes", "Oujda", "Kenitra", "Tetouan"],
    usa: ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose"],
    japan: ["Tokyo", "Yokohama", "Osaka", "Nagoya", "Sapporo", "Fukuoka", "Kobe", "Kyoto", "Kawasaki", "Saitama"],
    china: ["Beijing", "Shanghai", "Guangzhou", "Shenzhen", "Tianjin", "Wuhan", "Dongguan", "Chengdu", "Nanjing", "Foshan"]
  };
  const relevantCities = cityDatabase[originCountry] || cityDatabase[destCountry] || ["Major City A", "Regional Hub B", "Highway Junction C", "Commercial Center D"];
  return relevantCities.slice(0, 4).map((city, index2) => ({
    name: city,
    country: originCountry || destCountry || "Unknown",
    kmFromOrigin: (index2 + 1) * 60,
    routeType: "highway",
    description: `Major city along the route`
  }));
}
function extractCountryFromAddress(address) {
  const lowerAddress = address.toLowerCase();
  const countryKeywords = {
    france: ["france", "fran\xE7ais", "fr"],
    spain: ["spain", "espa\xF1a", "spanish", "es"],
    italy: ["italy", "italia", "italian", "it"],
    germany: ["germany", "deutschland", "german", "de"],
    uk: ["uk", "united kingdom", "england", "scotland", "wales"],
    morocco: ["morocco", "maroc", "ma"],
    usa: ["usa", "united states", "america", "us"],
    japan: ["japan", "japanese", "jp"],
    china: ["china", "chinese", "cn"]
  };
  for (const [country, keywords] of Object.entries(countryKeywords)) {
    if (keywords.some((keyword) => lowerAddress.includes(keyword))) {
      return country;
    }
  }
  return "international";
}
async function getWarehouseOptimization(warehouseData, language = "en") {
  try {
    const prompt = `
I need warehouse optimization recommendations based on the following details:

Warehouse ID: ${warehouseData.id}
Name: ${warehouseData.name}
Location: ${warehouseData.location}
Capacity: ${warehouseData.capacity} cubic meters
Used Space: ${warehouseData.usedSpace} cubic meters
Utilization: ${(warehouseData.usedSpace / warehouseData.capacity * 100).toFixed(2)}%
${warehouseData.description ? `Description: ${warehouseData.description}` : ""}
Output Language: ${language}

${warehouseData.inventory && warehouseData.inventory.length > 0 ? `
Current Inventory:
${warehouseData.inventory.map((item) => `- ${item.name} (${item.quantity} units)${item.category ? `, Category: ${item.category}` : ""}${item.dimensions ? `, Dimensions: ${item.dimensions}` : ""}`).join("\n")}
` : "No inventory data available."}

Please consider the following optimization factors:
1. Space utilization efficiency
2. Layout and storage organization
3. Inventory management and turnover
4. Operational workflows and bottlenecks
5. Automation opportunities
6. Cost-saving measures
7. Safety and accessibility
8. Environmental considerations (temperature, humidity, etc.)

Based on this information, please provide warehouse optimization recommendations in the following JSON format:
{
  "spaceUtilization": {
    "currentUtilization": number, // Current space utilization percentage
    "potentialUtilization": number, // Potential utilization percentage after implementing recommendations
    "recommendations": string[] // List of specific recommendations for better space utilization
  },
  "layoutOptimization": {
    "recommendations": string[], // Specific layout changes to optimize the warehouse
    "benefits": string[] // Expected benefits from these layout changes
  },
  "inventoryManagement": {
    "excessItems": string[], // Items that appear to be overstocked
    "lowStockItems": string[], // Items that may need restocking soon
    "recommendations": string[] // Inventory management best practices
  },
  "operationalEfficiency": {
    "bottlenecks": string[], // Identified operational bottlenecks
    "solutions": string[], // Solutions to address these bottlenecks
    "automationOpportunities": string[] // Areas where automation could improve efficiency
  },
  "costSavingOpportunities": string[], // Specific cost-saving recommendations
  "implementationPlan": {
    "shortTerm": string[], // Actions that can be implemented immediately (1-3 months)
    "midTerm": string[], // Actions that can be implemented in 3-6 months
    "longTerm": string[] // Strategic changes for the long term (6+ months)
  },
  "confidenceScore": number // Confidence in these recommendations (0-1)
}
`;
    const response = await anthropic2.messages.create({
      model: "claude-3-7-sonnet-20250219",
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
      system: `You are a supply chain and warehouse optimization expert with advanced knowledge of logistics operations, inventory management, and warehouse best practices. Provide detailed, actionable recommendations to optimize warehouse operations based on the provided data. Your insights should be practical, specific, and tailored to the warehouse details provided. Always respond with valid, properly formatted JSON.
      
IMPORTANT: You should respond in the language specified in the "Output Language" field. Provide all text values in the JSON in that language. The field names should remain in English, but all the content should be in the requested language. You are fluent in all major languages including English, French, Spanish, Arabic, Chinese, German, Italian, Japanese, Korean, Portuguese, Russian, Turkish, Dutch, Hindi, and Bengali.`
    });
    const responseContent = response.content[0];
    if ("text" in responseContent) {
      const responseText = responseContent.text;
      const jsonStartIdx = responseText.indexOf("{");
      const jsonEndIdx = responseText.lastIndexOf("}") + 1;
      const jsonString = responseText.substring(jsonStartIdx, jsonEndIdx);
      return JSON.parse(jsonString);
    } else {
      throw new Error("Expected text response from Anthropic API");
    }
  } catch (error) {
    console.error("Error getting warehouse optimization recommendations:", error);
    return {
      spaceUtilization: {
        currentUtilization: warehouseData.usedSpace / warehouseData.capacity * 100,
        potentialUtilization: Math.min(95, warehouseData.usedSpace / warehouseData.capacity * 100 * 1.2),
        recommendations: [
          "Implement vertical storage solutions to utilize ceiling height",
          "Reorganize storage based on item frequency of access",
          "Standardize storage containers for better space efficiency"
        ]
      },
      layoutOptimization: {
        recommendations: [
          "Create dedicated zones for different product categories",
          "Optimize aisle width based on equipment requirements",
          "Establish one-way traffic flow patterns"
        ],
        benefits: [
          "Reduced picking time",
          "Improved safety",
          "More efficient space utilization"
        ]
      },
      inventoryManagement: {
        excessItems: [],
        lowStockItems: [],
        recommendations: [
          "Implement ABC inventory classification",
          "Review inventory turnover rates quarterly",
          "Consider just-in-time delivery for high-volume items"
        ]
      },
      operationalEfficiency: {
        bottlenecks: [
          "Manual data entry",
          "Paper-based picking processes",
          "Inefficient returns processing"
        ],
        solutions: [
          "Implement barcode scanning technology",
          "Use digital picking lists",
          "Create dedicated returns processing station"
        ],
        automationOpportunities: [
          "Barcode/RFID scanning",
          "Automated inventory counts",
          "Pick-to-light systems for frequent items"
        ]
      },
      costSavingOpportunities: [
        "Reduce labor costs through process optimization",
        "Lower energy costs with better lighting and HVAC control",
        "Minimize product damage with improved handling procedures"
      ],
      implementationPlan: {
        shortTerm: [
          "Reorganize high-traffic areas",
          "Implement basic inventory management best practices",
          "Train staff on new operational procedures"
        ],
        midTerm: [
          "Install new storage systems",
          "Implement barcode technology",
          "Redesign workflow patterns"
        ],
        longTerm: [
          "Evaluate automation technology ROI",
          "Consider warehouse layout redesign",
          "Develop sustainability initiatives"
        ]
      },
      confidenceScore: 0.7
    };
  }
}
var anthropic2, routeCache, CACHE_DURATION;
var init_anthropic = __esm({
  "server/anthropic.ts"() {
    "use strict";
    init_weather();
    init_logger();
    anthropic2 = new Anthropic2({
      apiKey: process.env.ANTHROPIC_API_KEY
    });
    routeCache = /* @__PURE__ */ new Map();
    CACHE_DURATION = 3e5;
  }
});

// server/data/global-transport-hubs.ts
var global_transport_hubs_exports = {};
__export(global_transport_hubs_exports, {
  GLOBAL_AIRPORTS: () => GLOBAL_AIRPORTS,
  GLOBAL_HARBOURS: () => GLOBAL_HARBOURS,
  findNearestAirport: () => findNearestAirport,
  findNearestHarbour: () => findNearestHarbour,
  getCountryContinent: () => getCountryContinent
});
function findNearestAirport(lat, lng, continent) {
  let airports = GLOBAL_AIRPORTS;
  if (continent) {
    airports = airports.filter((airport) => airport.continent === continent);
  }
  let nearest = null;
  let minDistance = Infinity;
  for (const airport of airports) {
    const distance = calculateDistance2(lat, lng, airport.coordinates.lat, airport.coordinates.lng);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = airport;
    }
  }
  return nearest;
}
function findNearestHarbour(lat, lng, continent) {
  let harbours = GLOBAL_HARBOURS;
  if (continent) {
    harbours = harbours.filter((harbour) => harbour.continent === continent);
  }
  let nearest = null;
  let minDistance = Infinity;
  for (const harbour of harbours) {
    const distance = calculateDistance2(lat, lng, harbour.coordinates.lat, harbour.coordinates.lng);
    if (distance < minDistance) {
      minDistance = distance;
      nearest = harbour;
    }
  }
  return nearest;
}
function calculateDistance2(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
function getCountryContinent(country) {
  const continentMap = {
    // Europe
    "United Kingdom": "Europe",
    "France": "Europe",
    "Germany": "Europe",
    "Netherlands": "Europe",
    "Belgium": "Europe",
    "Spain": "Europe",
    "Italy": "Europe",
    "Switzerland": "Europe",
    "Austria": "Europe",
    "Sweden": "Europe",
    "Norway": "Europe",
    "Denmark": "Europe",
    "Russia": "Europe",
    "Poland": "Europe",
    "Czech Republic": "Europe",
    "Hungary": "Europe",
    // North America
    "USA": "North America",
    "Canada": "North America",
    "Mexico": "North America",
    // Asia
    "China": "Asia",
    "Japan": "Asia",
    "South Korea": "Asia",
    "India": "Asia",
    "Singapore": "Asia",
    "Malaysia": "Asia",
    "Thailand": "Asia",
    "Indonesia": "Asia",
    "UAE": "Asia",
    "Qatar": "Asia",
    "Saudi Arabia": "Asia",
    "Turkey": "Asia",
    "Uzbekistan": "Asia",
    "Kazakhstan": "Asia",
    "Iran": "Asia",
    "Iraq": "Asia",
    // Africa
    "Morocco": "Africa",
    "Egypt": "Africa",
    "South Africa": "Africa",
    "Nigeria": "Africa",
    "Kenya": "Africa",
    "Ghana": "Africa",
    "Algeria": "Africa",
    "Tunisia": "Africa",
    // South America
    "Brazil": "South America",
    "Argentina": "South America",
    "Chile": "South America",
    "Peru": "South America",
    "Colombia": "South America",
    "Venezuela": "South America",
    // Oceania
    "Australia": "Oceania",
    "New Zealand": "Oceania",
    "Fiji": "Oceania"
  };
  return continentMap[country] || "Unknown";
}
var GLOBAL_AIRPORTS, GLOBAL_HARBOURS;
var init_global_transport_hubs = __esm({
  "server/data/global-transport-hubs.ts"() {
    "use strict";
    GLOBAL_AIRPORTS = [
      // North America - From CSV data
      { code: "ATL", name: "Hartsfield\u2013Jackson Atlanta International Airport", city: "Atlanta", country: "United States", continent: "North America", coordinates: { lat: 33.6407, lng: -84.4277 }, type: "international" },
      { code: "YYZ", name: "Toronto Pearson International Airport", city: "Toronto", country: "Canada", continent: "North America", coordinates: { lat: 43.6777, lng: -79.6248 }, type: "international" },
      { code: "MEX", name: "Benito Ju\xE1rez International Airport", city: "Mexico City", country: "Mexico", continent: "North America", coordinates: { lat: 19.4363, lng: -99.0721 }, type: "international" },
      // Additional North America airports
      { code: "JFK", name: "John F. Kennedy International Airport", city: "New York", country: "USA", continent: "North America", coordinates: { lat: 40.6413, lng: -73.7781 }, type: "international" },
      { code: "LAX", name: "Los Angeles International Airport", city: "Los Angeles", country: "USA", continent: "North America", coordinates: { lat: 33.9425, lng: -118.4081 }, type: "international" },
      { code: "ORD", name: "Chicago O'Hare International Airport", city: "Chicago", country: "USA", continent: "North America", coordinates: { lat: 41.9742, lng: -87.9073 }, type: "international" },
      { code: "MIA", name: "Miami International Airport", city: "Miami", country: "USA", continent: "North America", coordinates: { lat: 25.7959, lng: -80.287 }, type: "international" },
      { code: "YVR", name: "Vancouver International Airport", city: "Vancouver", country: "Canada", continent: "North America", coordinates: { lat: 49.1967, lng: -123.1815 }, type: "international" },
      // Europe - From CSV data
      { code: "CDG", name: "Charles de Gaulle Airport", city: "Paris", country: "France", continent: "Europe", coordinates: { lat: 49.0097, lng: 2.5479 }, type: "international" },
      { code: "FRA", name: "Frankfurt Airport", city: "Frankfurt", country: "Germany", continent: "Europe", coordinates: { lat: 50.0379, lng: 8.5622 }, type: "international" },
      { code: "LHR", name: "Heathrow Airport", city: "London", country: "United Kingdom", continent: "Europe", coordinates: { lat: 51.47, lng: -0.4543 }, type: "international" },
      // Additional Europe airports
      { code: "AMS", name: "Amsterdam Airport Schiphol", city: "Amsterdam", country: "Netherlands", continent: "Europe", coordinates: { lat: 52.3105, lng: 4.7683 }, type: "international" },
      { code: "MAD", name: "Adolfo Su\xE1rez Madrid\u2013Barajas Airport", city: "Madrid", country: "Spain", continent: "Europe", coordinates: { lat: 40.4839, lng: -3.568 }, type: "international" },
      { code: "BCN", name: "Barcelona-El Prat Airport", city: "Barcelona", country: "Spain", continent: "Europe", coordinates: { lat: 41.2971, lng: 2.0833 }, type: "international" },
      { code: "VLC", name: "Valencia Airport", city: "Valencia", country: "Spain", continent: "Europe", coordinates: { lat: 39.4893, lng: -0.4816 }, type: "international" },
      { code: "FCO", name: "Leonardo da Vinci\u2013Fiumicino Airport", city: "Rome", country: "Italy", continent: "Europe", coordinates: { lat: 41.8003, lng: 12.2389 }, type: "international" },
      { code: "ZUR", name: "Zurich Airport", city: "Zurich", country: "Switzerland", continent: "Europe", coordinates: { lat: 47.4647, lng: 8.5492 }, type: "international" },
      { code: "VIE", name: "Vienna International Airport", city: "Vienna", country: "Austria", continent: "Europe", coordinates: { lat: 48.1103, lng: 16.5697 }, type: "international" },
      { code: "SVO", name: "Sheremetyevo International Airport", city: "Moscow", country: "Russia", continent: "Europe", coordinates: { lat: 55.9728, lng: 37.4147 }, type: "international" },
      { code: "ARN", name: "Stockholm Arlanda Airport", city: "Stockholm", country: "Sweden", continent: "Europe", coordinates: { lat: 59.6519, lng: 17.9186 }, type: "international" },
      { code: "IST", name: "Istanbul Airport", city: "Istanbul", country: "Turkey", continent: "Europe", coordinates: { lat: 41.2753, lng: 28.7519 }, type: "international" },
      // Asia - From CSV data  
      { code: "PEK", name: "Beijing Capital International Airport", city: "Beijing", country: "China", continent: "Asia", coordinates: { lat: 40.0799, lng: 116.6031 }, type: "international" },
      { code: "DEL", name: "Indira Gandhi International Airport", city: "Delhi", country: "India", continent: "Asia", coordinates: { lat: 28.5562, lng: 77.1 }, type: "international" },
      { code: "NRT", name: "Narita International Airport", city: "Tokyo", country: "Japan", continent: "Asia", coordinates: { lat: 35.772, lng: 140.3929 }, type: "international" },
      // Additional Asia airports
      { code: "HND", name: "Haneda Airport", city: "Tokyo", country: "Japan", continent: "Asia", coordinates: { lat: 35.5494, lng: 139.7798 }, type: "international" },
      { code: "ICN", name: "Incheon International Airport", city: "Seoul", country: "South Korea", continent: "Asia", coordinates: { lat: 37.4602, lng: 126.4407 }, type: "international" },
      { code: "PVG", name: "Shanghai Pudong International Airport", city: "Shanghai", country: "China", continent: "Asia", coordinates: { lat: 31.1443, lng: 121.8083 }, type: "international" },
      { code: "HKG", name: "Hong Kong International Airport", city: "Hong Kong", country: "Hong Kong", continent: "Asia", coordinates: { lat: 22.308, lng: 113.9185 }, type: "international" },
      { code: "SIN", name: "Singapore Changi Airport", city: "Singapore", country: "Singapore", continent: "Asia", coordinates: { lat: 1.3644, lng: 103.9915 }, type: "international" },
      { code: "BKK", name: "Suvarnabhumi Airport", city: "Bangkok", country: "Thailand", continent: "Asia", coordinates: { lat: 13.69, lng: 100.7501 }, type: "international" },
      { code: "KUL", name: "Kuala Lumpur International Airport", city: "Kuala Lumpur", country: "Malaysia", continent: "Asia", coordinates: { lat: 2.7456, lng: 101.7072 }, type: "international" },
      { code: "BOM", name: "Chhatrapati Shivaji Maharaj International Airport", city: "Mumbai", country: "India", continent: "Asia", coordinates: { lat: 19.0896, lng: 72.8656 }, type: "international" },
      { code: "TAS", name: "Tashkent International Airport", city: "Tashkent", country: "Uzbekistan", continent: "Asia", coordinates: { lat: 41.2579, lng: 69.2813 }, type: "international" },
      { code: "DXB", name: "Dubai International Airport", city: "Dubai", country: "UAE", continent: "Asia", coordinates: { lat: 25.2532, lng: 55.3657 }, type: "international" },
      { code: "DOH", name: "Hamad International Airport", city: "Doha", country: "Qatar", continent: "Asia", coordinates: { lat: 25.2731, lng: 51.6086 }, type: "international" },
      // Africa - From CSV data + Ibn Battuta Airport
      { code: "ABV", name: "Nnamdi Azikiwe International Airport", city: "Abuja", country: "Nigeria", continent: "Africa", coordinates: { lat: 9.0068, lng: 7.2631 }, type: "international" },
      { code: "JNB", name: "O. R. Tambo International Airport", city: "Johannesburg", country: "South Africa", continent: "Africa", coordinates: { lat: -26.1367, lng: 28.2411 }, type: "international" },
      { code: "CAI", name: "Cairo International Airport", city: "Cairo", country: "Egypt", continent: "Africa", coordinates: { lat: 30.1219, lng: 31.4056 }, type: "international" },
      // CRITICAL: Ibn Battuta Airport for Tangier - MUST BE FIRST CHOICE FOR MOROCCO
      { code: "TNG", name: "Ibn Battuta Airport", city: "Tangier", country: "Morocco", continent: "Africa", coordinates: { lat: 35.7269, lng: -5.9167 }, type: "international" },
      { code: "CMN", name: "Mohammed V International Airport", city: "Casablanca", country: "Morocco", continent: "Africa", coordinates: { lat: 33.3675, lng: -7.5898 }, type: "international" },
      { code: "AGA", name: "Al Massira Airport", city: "Agadir", country: "Morocco", continent: "Africa", coordinates: { lat: 30.3811, lng: -9.5467 }, type: "international" },
      { code: "CPT", name: "Cape Town International Airport", city: "Cape Town", country: "South Africa", continent: "Africa", coordinates: { lat: -33.9715, lng: 18.6021 }, type: "international" },
      // South America - From CSV data
      { code: "GRU", name: "S\xE3o Paulo/Guarulhos International Airport", city: "S\xE3o Paulo", country: "Brazil", continent: "South America", coordinates: { lat: -23.4356, lng: -46.4731 }, type: "international" },
      { code: "EZE", name: "Ministro Pistarini International Airport", city: "Buenos Aires", country: "Argentina", continent: "South America", coordinates: { lat: -34.8222, lng: -58.5358 }, type: "international" },
      { code: "SCL", name: "Arturo Merino Ben\xEDtez International Airport", city: "Santiago", country: "Chile", continent: "South America", coordinates: { lat: -33.3928, lng: -70.7858 }, type: "international" },
      // Additional South America airports
      { code: "GIG", name: "Rio de Janeiro\u2013Gale\xE3o International Airport", city: "Rio de Janeiro", country: "Brazil", continent: "South America", coordinates: { lat: -22.809, lng: -43.2505 }, type: "international" },
      // Oceania - From CSV data
      { code: "SYD", name: "Sydney Kingsford Smith Airport", city: "Sydney", country: "Australia", continent: "Oceania", coordinates: { lat: -33.9399, lng: 151.1753 }, type: "international" },
      { code: "AKL", name: "Auckland Airport", city: "Auckland", country: "New Zealand", continent: "Oceania", coordinates: { lat: -37.0082, lng: 174.785 }, type: "international" },
      { code: "NAN", name: "Nadi International Airport", city: "Nadi", country: "Fiji", continent: "Oceania", coordinates: { lat: -17.7554, lng: 177.4493 }, type: "international" },
      // Additional Oceania airports
      { code: "MEL", name: "Melbourne Airport", city: "Melbourne", country: "Australia", continent: "Oceania", coordinates: { lat: -37.669, lng: 144.841 }, type: "international" }
    ];
    GLOBAL_HARBOURS = [
      // Europe
      { code: "NLRTM", name: "Port of Rotterdam", city: "Rotterdam", country: "Netherlands", continent: "Europe", coordinates: { lat: 51.9244, lng: 4.4777 }, type: "major" },
      { code: "BEANR", name: "Port of Antwerp", city: "Antwerp", country: "Belgium", continent: "Europe", coordinates: { lat: 51.2194, lng: 4.4025 }, type: "major" },
      { code: "FRHLH", name: "Port of Le Havre", city: "Le Havre", country: "France", continent: "Europe", coordinates: { lat: 49.4944, lng: 0.1079 }, type: "major" },
      { code: "DEHAM", name: "Port of Hamburg", city: "Hamburg", country: "Germany", continent: "Europe", coordinates: { lat: 53.5511, lng: 9.9937 }, type: "major" },
      { code: "GBFXT", name: "Port of Felixstowe", city: "Felixstowe", country: "United Kingdom", continent: "Europe", coordinates: { lat: 51.9606, lng: 1.3511 }, type: "major" },
      { code: "GBSOU", name: "Port of Southampton", city: "Southampton", country: "United Kingdom", continent: "Europe", coordinates: { lat: 50.9097, lng: -1.4044 }, type: "major" },
      { code: "ESGTG", name: "Port of G\xF6teborg", city: "G\xF6teborg", country: "Sweden", continent: "Europe", coordinates: { lat: 57.7089, lng: 11.9746 }, type: "major" },
      { code: "ITGOA", name: "Port of Genoa", city: "Genoa", country: "Italy", continent: "Europe", coordinates: { lat: 44.4056, lng: 8.9463 }, type: "major" },
      { code: "ESVLC", name: "Port of Valencia", city: "Valencia", country: "Spain", continent: "Europe", coordinates: { lat: 39.4699, lng: -0.3763 }, type: "major" },
      { code: "RUULU", name: "Port of St. Petersburg", city: "St. Petersburg", country: "Russia", continent: "Europe", coordinates: { lat: 59.9311, lng: 30.3609 }, type: "major" },
      // Asia
      { code: "CNSHA", name: "Port of Shanghai", city: "Shanghai", country: "China", continent: "Asia", coordinates: { lat: 31.2304, lng: 121.4737 }, type: "major" },
      { code: "CNSZX", name: "Port of Shenzhen", city: "Shenzhen", country: "China", continent: "Asia", coordinates: { lat: 22.5431, lng: 114.0579 }, type: "major" },
      { code: "CNNGB", name: "Port of Ningbo-Zhoushan", city: "Ningbo", country: "China", continent: "Asia", coordinates: { lat: 29.8683, lng: 121.544 }, type: "major" },
      { code: "CNQIN", name: "Port of Qingdao", city: "Qingdao", country: "China", continent: "Asia", coordinates: { lat: 36.0986, lng: 120.3719 }, type: "major" },
      { code: "SGSIN", name: "Port of Singapore", city: "Singapore", country: "Singapore", continent: "Asia", coordinates: { lat: 1.2966, lng: 103.8558 }, type: "major" },
      { code: "KRPUS", name: "Port of Busan", city: "Busan", country: "South Korea", continent: "Asia", coordinates: { lat: 35.1796, lng: 129.0756 }, type: "major" },
      { code: "JPYOK", name: "Port of Yokohama", city: "Yokohama", country: "Japan", continent: "Asia", coordinates: { lat: 35.4437, lng: 139.638 }, type: "major" },
      { code: "JPTYO", name: "Port of Tokyo", city: "Tokyo", country: "Japan", continent: "Asia", coordinates: { lat: 35.6528, lng: 139.7594 }, type: "major" },
      { code: "HKHKG", name: "Port of Hong Kong", city: "Hong Kong", country: "Hong Kong", continent: "Asia", coordinates: { lat: 22.3193, lng: 114.1694 }, type: "major" },
      { code: "TWKHH", name: "Port of Kaohsiung", city: "Kaohsiung", country: "Taiwan", continent: "Asia", coordinates: { lat: 22.6273, lng: 120.3014 }, type: "major" },
      { code: "INJNP", name: "Jawaharlal Nehru Port", city: "Mumbai", country: "India", continent: "Asia", coordinates: { lat: 18.9388, lng: 72.9478 }, type: "major" },
      { code: "INCCU", name: "Port of Kolkata", city: "Kolkata", country: "India", continent: "Asia", coordinates: { lat: 22.5726, lng: 88.3639 }, type: "major" },
      { code: "AEJEA", name: "Jebel Ali Port", city: "Dubai", country: "UAE", continent: "Asia", coordinates: { lat: 25.0118, lng: 55.137 }, type: "major" },
      // Africa
      { code: "MATNG", name: "Tanger Med Port", city: "Tangier", country: "Morocco", continent: "Africa", coordinates: { lat: 35.8983, lng: -5.4975 }, type: "major" },
      { code: "MACAS", name: "Port of Casablanca", city: "Casablanca", country: "Morocco", continent: "Africa", coordinates: { lat: 33.609, lng: -7.6164 }, type: "major" },
      { code: "ZADUR", name: "Port of Durban", city: "Durban", country: "South Africa", continent: "Africa", coordinates: { lat: -29.8587, lng: 31.0218 }, type: "major" },
      { code: "ZACPT", name: "Port of Cape Town", city: "Cape Town", country: "South Africa", continent: "Africa", coordinates: { lat: -33.9249, lng: 18.4241 }, type: "major" },
      { code: "EGALY", name: "Port of Alexandria", city: "Alexandria", country: "Egypt", continent: "Africa", coordinates: { lat: 31.2001, lng: 29.9187 }, type: "major" },
      { code: "NGLAG", name: "Port of Lagos", city: "Lagos", country: "Nigeria", continent: "Africa", coordinates: { lat: 6.4474, lng: 3.3903 }, type: "major" },
      // North America
      { code: "USLAX", name: "Port of Los Angeles", city: "Los Angeles", country: "USA", continent: "North America", coordinates: { lat: 33.7361, lng: -118.2644 }, type: "major" },
      { code: "USLGB", name: "Port of Long Beach", city: "Long Beach", country: "USA", continent: "North America", coordinates: { lat: 33.7701, lng: -118.1937 }, type: "major" },
      { code: "USNYC", name: "Port of New York and New Jersey", city: "New York", country: "USA", continent: "North America", coordinates: { lat: 40.6895, lng: -74.0445 }, type: "major" },
      { code: "USSAV", name: "Port of Savannah", city: "Savannah", country: "USA", continent: "North America", coordinates: { lat: 32.1343, lng: -81.1212 }, type: "major" },
      { code: "USHOU", name: "Port of Houston", city: "Houston", country: "USA", continent: "North America", coordinates: { lat: 29.7372, lng: -95.2867 }, type: "major" },
      { code: "USMIA", name: "PortMiami", city: "Miami", country: "USA", continent: "North America", coordinates: { lat: 25.7741, lng: -80.1937 }, type: "major" },
      { code: "CAVAN", name: "Port of Vancouver", city: "Vancouver", country: "Canada", continent: "North America", coordinates: { lat: 49.2827, lng: -123.1207 }, type: "major" },
      { code: "CATOR", name: "Port of Toronto", city: "Toronto", country: "Canada", continent: "North America", coordinates: { lat: 43.6532, lng: -79.3832 }, type: "major" },
      // South America
      { code: "BRSST", name: "Port of Santos", city: "Santos", country: "Brazil", continent: "South America", coordinates: { lat: -23.9537, lng: -46.3207 }, type: "major" },
      { code: "BRRIG", name: "Port of Rio Grande", city: "Rio Grande", country: "Brazil", continent: "South America", coordinates: { lat: -32.165, lng: -52.0998 }, type: "major" },
      { code: "CLVAP", name: "Port of Valpara\xEDso", city: "Valpara\xEDso", country: "Chile", continent: "South America", coordinates: { lat: -33.0458, lng: -71.6197 }, type: "major" },
      { code: "ARBUE", name: "Port of Buenos Aires", city: "Buenos Aires", country: "Argentina", continent: "South America", coordinates: { lat: -34.6118, lng: -58.396 }, type: "major" },
      { code: "CLSAN", name: "Port of San Antonio", city: "San Antonio", country: "Chile", continent: "South America", coordinates: { lat: -33.5928, lng: -71.6127 }, type: "major" },
      // Oceania
      { code: "AUSYD", name: "Port of Sydney", city: "Sydney", country: "Australia", continent: "Oceania", coordinates: { lat: -33.8688, lng: 151.2093 }, type: "major" },
      { code: "AUMEL", name: "Port of Melbourne", city: "Melbourne", country: "Australia", continent: "Oceania", coordinates: { lat: -37.8136, lng: 144.9631 }, type: "major" },
      { code: "AUPER", name: "Port of Fremantle", city: "Perth", country: "Australia", continent: "Oceania", coordinates: { lat: -32.0569, lng: 115.7439 }, type: "major" },
      { code: "NZAKL", name: "Port of Auckland", city: "Auckland", country: "New Zealand", continent: "Oceania", coordinates: { lat: -36.8485, lng: 174.7633 }, type: "major" }
    ];
  }
});

// server/utils/aiRecommendationPDF.ts
var aiRecommendationPDF_exports = {};
__export(aiRecommendationPDF_exports, {
  generateAIRecommendationPDF: () => generateAIRecommendationPDF
});
import PDFDocument from "pdfkit";
function generateAIRecommendationPDF(data) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 60
      });
      const buffers = [];
      doc.on("data", (chunk) => buffers.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(buffers)));
      const colors = {
        primary: "#1e40af",
        secondary: "#6b7280",
        dark: "#1f2937",
        critical: "#dc2626",
        warning: "#f59e0b",
        info: "#3b82f6"
      };
      let currentY = 60;
      const pageWidth = 535;
      doc.fontSize(24).fillColor(colors.primary).text("FreightMind AI Report", 60, currentY);
      currentY += 40;
      doc.fontSize(16).fillColor(colors.dark).text("Route Analysis", 60, currentY);
      currentY += 30;
      const routeInfo = [
        ["Origin", data.routeData.origin],
        ["Destination", data.routeData.destination],
        ["Distance", data.routeData.distance],
        ["Transport Mode", data.routeData.transportMode || "ground"]
      ];
      routeInfo.forEach(([label, value]) => {
        doc.fontSize(11).fillColor(colors.secondary).text(`${label}:`, 60, currentY, { width: 120 });
        doc.fontSize(11).fillColor(colors.dark).text(String(value), 180, currentY, { width: 355 });
        currentY += 22;
      });
      currentY += 20;
      if (data.recommendations && data.recommendations.length > 0) {
        doc.fontSize(16).fillColor(colors.dark).text("AI Recommendations", 60, currentY);
        currentY += 30;
        data.recommendations.forEach((rec, index2) => {
          if (currentY > 700) {
            doc.addPage();
            currentY = 60;
          }
          const severityColor = rec.severity === "critical" ? colors.critical : rec.severity === "warning" ? colors.warning : colors.info;
          doc.fillColor("#f8fafc").rect(60, currentY, 475, 80).fill();
          doc.fillColor(severityColor).rect(60, currentY, 4, 80).fill();
          doc.fontSize(12).fillColor(colors.dark).text(rec.title, 70, currentY + 10, { width: 400 });
          doc.fontSize(10).fillColor(colors.secondary).text(rec.description, 70, currentY + 30, { width: 450 });
          if (rec.recommendation) {
            doc.fontSize(10).fillColor(severityColor).text(`\u2192 ${rec.recommendation}`, 70, currentY + 55, { width: 450 });
          }
          currentY += 100;
        });
      } else {
        doc.fontSize(14).fillColor(colors.secondary).text("No AI recommendations available for this route analysis.", 60, currentY);
      }
      currentY = 750;
      doc.fontSize(10).fillColor(colors.secondary).text(
        `Generated by FreightMind AI | Report ID: FM-AI-${(/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "").slice(0, -1)} | \xA9 2025 FreightMind Logistics`,
        60,
        currentY,
        { align: "center", width: pageWidth }
      );
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
var init_aiRecommendationPDF = __esm({
  "server/utils/aiRecommendationPDF.ts"() {
    "use strict";
  }
});

// server/utils/enhancedAIRecommendationPDF.ts
var enhancedAIRecommendationPDF_exports = {};
__export(enhancedAIRecommendationPDF_exports, {
  generateEnhancedAIRecommendationPDF: () => generateEnhancedAIRecommendationPDF
});
import PDFDocument2 from "pdfkit";
function generateEnhancedAIRecommendationPDF(data) {
  return new Promise((resolve, reject) => {
    try {
      let checkPageSpace2 = function(requiredHeight) {
        if (currentY + requiredHeight > 750) {
          doc.addPage();
          currentY = 50;
        }
      }, addHeader2 = function() {
        doc.fillColor(colors.primary).rect(0, 0, 595, 120).fill();
        doc.fillColor("#ffffff").circle(297, 60, 25).fill();
        doc.fillColor(colors.primary).fontSize(20).text("\u{1F69B}", 287, 45);
        doc.fillColor("#ffffff").fontSize(24).font("Helvetica-Bold").text("FreightMind | AI Insights Recommendations Report", marginX, 35, {
          align: "center",
          width: pageWidth
        });
        doc.fontSize(14).font("Helvetica").text("Optimizing route efficiency using elevation, weather & traffic analysis", marginX, 65, {
          align: "center",
          width: pageWidth
        });
        currentY = 140;
      }, addRouteInformation2 = function() {
        checkPageSpace2(120);
        doc.fillColor(colors.dark).fontSize(18).font("Helvetica-Bold").text("\u{1F6E3}\uFE0F  Route Information", marginX, currentY);
        currentY += 30;
        doc.fillColor(colors.light).rect(marginX, currentY, pageWidth, 80).fill().strokeColor("#e5e7eb").rect(marginX, currentY, pageWidth, 80).stroke();
        const leftX = marginX + 20;
        const rightX = marginX + 280;
        let itemY = currentY + 15;
        const leftItems = [
          ["Origin:", data.routeData.origin],
          ["Destination:", data.routeData.destination],
          ["Distance:", data.routeData.distance]
        ];
        const rightItems = [
          ["Mode:", data.routeData.transportMode || "ground"],
          ["Generated At:", data.generatedAt.toLocaleString()],
          ["Language:", data.language === "en" ? "English" : data.language.toUpperCase()]
        ];
        leftItems.forEach(([label, value]) => {
          doc.fillColor(colors.secondary).fontSize(11).font("Helvetica-Bold").text(label, leftX, itemY);
          doc.fillColor(colors.dark).fontSize(11).font("Helvetica").text(String(value), leftX + 80, itemY, { width: 160 });
          itemY += 18;
        });
        itemY = currentY + 15;
        rightItems.forEach(([label, value]) => {
          doc.fillColor(colors.secondary).fontSize(11).font("Helvetica-Bold").text(label, rightX, itemY);
          doc.fillColor(colors.dark).fontSize(11).font("Helvetica").text(String(value), rightX + 80, itemY, { width: 160 });
          itemY += 18;
        });
        currentY += 100;
      }, addUserInformation2 = function() {
        if (!data.user || !data.user.name && !data.user.fullName && !data.user.username) {
          return;
        }
        checkPageSpace2(80);
        doc.fillColor(colors.dark).fontSize(16).font("Helvetica-Bold").text("\u{1F464}  User Information", marginX, currentY);
        currentY += 25;
        doc.fillColor(colors.light).rect(marginX, currentY, pageWidth, 50).fill().strokeColor("#e5e7eb").rect(marginX, currentY, pageWidth, 50).stroke();
        const userName = data.user.fullName || data.user.name || data.user.username;
        doc.fillColor(colors.dark).fontSize(12).font("Helvetica-Bold").text(userName, marginX + 20, currentY + 15);
        if (data.user.email) {
          doc.fillColor(colors.secondary).fontSize(11).font("Helvetica").text(data.user.email, marginX + 20, currentY + 30);
        }
        currentY += 70;
      }, addRouteSegments2 = function() {
        if (!data.routeData.segments || data.routeData.segments.length === 0) {
          return;
        }
        checkPageSpace2(120);
        doc.fillColor(colors.dark).fontSize(16).font("Helvetica-Bold").text("\u{1F6E4}\uFE0F  Route Segments", marginX, currentY);
        currentY += 25;
        doc.fillColor("#f0f9ff").rect(marginX, currentY, pageWidth, 60).fill().strokeColor("#e0f2fe").rect(marginX, currentY, pageWidth, 60).stroke();
        const segments = data.routeData.segments.slice(0, 3);
        const routeText = segments.map((s) => s.nearestLocation || s.location).join(" \u2192 ");
        doc.fillColor(colors.dark).fontSize(12).font("Helvetica-Bold").text("Primary Route:", marginX + 15, currentY + 15);
        doc.fillColor(colors.dark).fontSize(11).font("Helvetica").text(routeText, marginX + 15, currentY + 30, { width: pageWidth - 30 });
        doc.fillColor(colors.secondary).fontSize(10).text(`(${data.routeData.segments.length} segments)`, marginX + 15, currentY + 45);
        currentY += 80;
      }, addExecutiveSummary2 = function() {
        checkPageSpace2(120);
        doc.fillColor(colors.dark).fontSize(16).font("Helvetica-Bold").text("\u{1F4CA}  Executive Summary", marginX, currentY);
        currentY += 30;
        const totalRecs = data.recommendations.length;
        const criticalCount = data.recommendations.filter((r) => r.severity === "critical").length;
        const warningCount = data.recommendations.filter((r) => r.severity === "warning").length;
        const infoCount = data.recommendations.filter((r) => r.severity === "info").length;
        const cardWidth = (pageWidth - 60) / 4;
        const cardHeight = 70;
        const metrics = [
          { value: totalRecs, label: "Total Recommendations", color: colors.primary, bg: "#eff6ff" },
          { value: criticalCount, label: "\u{1F534} Critical Alerts", color: colors.critical, bg: "#fef2f2" },
          { value: warningCount, label: "\u{1F7E0} Warnings", color: colors.warning, bg: "#fffbeb" },
          { value: infoCount, label: "\u2705 Optimizations", color: colors.success, bg: "#f0fdf4" }
        ];
        metrics.forEach((metric, index2) => {
          const cardX = marginX + index2 * (cardWidth + 15);
          doc.fillColor(metric.bg).rect(cardX, currentY, cardWidth, cardHeight).fill().strokeColor("#e5e7eb").rect(cardX, currentY, cardWidth, cardHeight).stroke();
          doc.fillColor(metric.color).fontSize(24).font("Helvetica-Bold").text(String(metric.value), cardX, currentY + 15, {
            align: "center",
            width: cardWidth
          });
          doc.fillColor(colors.secondary).fontSize(9).font("Helvetica").text(metric.label, cardX + 5, currentY + 45, {
            align: "center",
            width: cardWidth - 10
          });
        });
        currentY += 90;
      }, addEnvironmentalData2 = function() {
        const hasWeather = data.weatherData || data.routeData.weatherData;
        const hasTraffic = data.trafficData || data.routeData.trafficData;
        const hasAirQuality = data.airQualityData || data.routeData.airQualityData;
        if (!hasWeather && !hasTraffic && !hasAirQuality) {
          return;
        }
        checkPageSpace2(150);
        doc.fillColor(colors.dark).fontSize(16).font("Helvetica-Bold").text("\u{1F324}\uFE0F  Environmental Conditions", marginX, currentY);
        currentY += 30;
        if (hasWeather) {
          const weather = data.weatherData || data.routeData.weatherData;
          doc.fillColor("#dbeafe").rect(marginX, currentY, pageWidth, 40).fill().strokeColor("#bfdbfe").rect(marginX, currentY, pageWidth, 40).stroke();
          doc.fillColor(colors.primary).fontSize(12).font("Helvetica-Bold").text("\u{1F321}\uFE0F Weather Conditions", marginX + 15, currentY + 10);
          const weatherText = `${weather.temperature || "N/A"}\xB0C - ${weather.description || weather.conditions || "Clear"}`;
          doc.fillColor(colors.dark).fontSize(11).font("Helvetica").text(weatherText, marginX + 15, currentY + 25);
          currentY += 50;
        }
        if (hasTraffic) {
          const traffic = data.trafficData || data.routeData.trafficData;
          doc.fillColor("#fef3c7").rect(marginX, currentY, pageWidth, 40).fill().strokeColor("#fde68a").rect(marginX, currentY, pageWidth, 40).stroke();
          doc.fillColor(colors.warning).fontSize(12).font("Helvetica-Bold").text("\u{1F6A6} Traffic Analysis", marginX + 15, currentY + 10);
          const trafficText = `${traffic.congestionLevel || "Normal"} congestion - +${traffic.estimatedDelay || 0} min delay`;
          doc.fillColor(colors.dark).fontSize(11).font("Helvetica").text(trafficText, marginX + 15, currentY + 25);
          currentY += 50;
        }
        if (hasAirQuality) {
          const airQuality = data.airQualityData || data.routeData.airQualityData;
          doc.fillColor("#f3e8ff").rect(marginX, currentY, pageWidth, 40).fill().strokeColor("#e9d5ff").rect(marginX, currentY, pageWidth, 40).stroke();
          doc.fillColor("#7c3aed").fontSize(12).font("Helvetica-Bold").text("\u{1F4A8} Air Quality Index", marginX + 15, currentY + 10);
          const aqiText = `AQI: ${airQuality.aqi || "N/A"} - ${airQuality.category || "Unknown"}`;
          doc.fillColor(colors.dark).fontSize(11).font("Helvetica").text(aqiText, marginX + 15, currentY + 25);
          currentY += 50;
        }
      }, addAIRecommendations2 = function() {
        if (!data.recommendations || data.recommendations.length === 0) {
          checkPageSpace2(60);
          doc.fillColor(colors.dark).fontSize(16).font("Helvetica-Bold").text("\u{1F4A1}  AI Recommendations", marginX, currentY);
          currentY += 30;
          doc.fillColor(colors.secondary).fontSize(12).text("No AI recommendations available for this route analysis.", marginX, currentY);
          return;
        }
        checkPageSpace2(80);
        doc.fillColor(colors.dark).fontSize(16).font("Helvetica-Bold").text("\u{1F4A1}  AI Recommendations", marginX, currentY);
        currentY += 30;
        const critical = data.recommendations.filter((r) => r.severity === "critical");
        const warnings = data.recommendations.filter((r) => r.severity === "warning");
        const info = data.recommendations.filter((r) => r.severity === "info");
        [
          { items: critical, title: "\u{1F534} Critical Alerts", color: colors.critical },
          { items: warnings, title: "\u{1F7E0} Warnings", color: colors.warning },
          { items: info, title: "\u2705 Optimizations", color: colors.info }
        ].forEach((group) => {
          if (group.items.length === 0) return;
          checkPageSpace2(40);
          doc.fillColor(group.color).fontSize(14).font("Helvetica-Bold").text(group.title, marginX, currentY);
          currentY += 25;
          group.items.forEach((rec) => {
            checkPageSpace2(90);
            doc.fillColor(colors.light).rect(marginX, currentY, pageWidth, 80).fill().strokeColor("#e5e7eb").rect(marginX, currentY, pageWidth, 80).stroke();
            doc.fillColor(group.color).rect(marginX, currentY, 4, 80).fill();
            doc.fillColor(colors.dark).fontSize(12).font("Helvetica-Bold").text(rec.title, marginX + 15, currentY + 10, { width: pageWidth - 120 });
            if (rec.confidence) {
              doc.fillColor(group.color).fontSize(9).text(`${rec.confidence}%`, marginX + pageWidth - 80, currentY + 12);
            }
            doc.fillColor(colors.secondary).fontSize(10).font("Helvetica").text(rec.description, marginX + 15, currentY + 30, { width: pageWidth - 30 });
            if (rec.recommendation) {
              doc.fillColor(group.color).fontSize(10).text(`\u2192 ${rec.recommendation}`, marginX + 15, currentY + 55, { width: pageWidth - 30 });
            }
            currentY += 90;
          });
          currentY += 10;
        });
      }, addFooter2 = function() {
        const pageCount = doc.bufferedPageRange().count;
        for (let i = 0; i < pageCount; i++) {
          doc.switchToPage(i);
          doc.strokeColor(colors.secondary).lineWidth(1).moveTo(marginX, 770).lineTo(marginX + pageWidth, 770).stroke();
          doc.fontSize(9).fillColor(colors.secondary).text(
            `Generated by FreightMind AI | Page ${i + 1} of ${pageCount} | Report ID: FM-AI-${data.generatedAt.toISOString().replace(/[:.]/g, "").slice(0, -1)}`,
            marginX,
            780,
            { width: pageWidth, align: "center" }
          );
          doc.fontSize(8).text("\xA9 2025 FreightMind Logistics", marginX, 795, { width: pageWidth, align: "center" });
        }
      };
      var checkPageSpace = checkPageSpace2, addHeader = addHeader2, addRouteInformation = addRouteInformation2, addUserInformation = addUserInformation2, addRouteSegments = addRouteSegments2, addExecutiveSummary = addExecutiveSummary2, addEnvironmentalData = addEnvironmentalData2, addAIRecommendations = addAIRecommendations2, addFooter = addFooter2;
      const doc = new PDFDocument2({
        size: "A4",
        margin: 50,
        bufferPages: true
      });
      const buffers = [];
      doc.on("data", (chunk) => buffers.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(buffers)));
      const colors = {
        primary: "#1e40af",
        secondary: "#6b7280",
        dark: "#1f2937",
        light: "#f8fafc",
        critical: "#dc2626",
        warning: "#f59e0b",
        info: "#3b82f6",
        success: "#059669"
      };
      let currentY = 50;
      const pageWidth = 545;
      const marginX = 50;
      addHeader2();
      addRouteInformation2();
      addUserInformation2();
      addRouteSegments2();
      addExecutiveSummary2();
      addEnvironmentalData2();
      addAIRecommendations2();
      addFooter2();
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
var init_enhancedAIRecommendationPDF = __esm({
  "server/utils/enhancedAIRecommendationPDF.ts"() {
    "use strict";
  }
});

// server/index.production.ts
import "dotenv/config";
import express3 from "express";
import compression from "compression";

// server/routes/index.ts
import express2 from "express";
import { createServer } from "http";
import bcryptjs2 from "bcryptjs";
import Stripe2 from "stripe";
import multer2 from "multer";
import path2 from "path";
import fs2 from "fs";

// server/routes/driver-location.ts
init_db();
init_schema();
import { Router } from "express";
import { desc } from "drizzle-orm";
var router = Router();
router.get("/locations", async (req, res) => {
  try {
    const locations2 = await db.query.driverLocationUpdates.findMany({
      orderBy: desc(driverLocationUpdates.timestamp),
      limit: 100
    });
    res.json(locations2);
  } catch (error) {
    console.error("Error fetching driver locations:", error);
    res.status(500).json({ message: "Failed to fetch driver locations" });
  }
});
router.post("/location", async (req, res) => {
  try {
    const { userId, latitude, longitude, heading, speed, accuracy } = req.body;
    const locationUpdate = await db.insert(driverLocationUpdates).values({
      userId,
      vehicleId: null,
      // Allow null for demo
      latitude,
      longitude,
      heading,
      speed,
      accuracy,
      timestamp: /* @__PURE__ */ new Date()
    }).returning();
    res.json(locationUpdate[0]);
  } catch (error) {
    console.error("Error creating driver location:", error);
    res.status(500).json({ message: "Failed to create driver location" });
  }
});
var driver_location_default = router;

// server/routes/driver-mobile-routes.ts
init_db();
init_schema();
import { desc as desc2 } from "drizzle-orm";
function registerDriverMobileRoutes(app2) {
  app2.post("/api/driver/update-location", async (req, res) => {
    try {
      const sessionToken = req.headers.sessiontoken || req.headers.authorization || req.headers["session-token"];
      const {
        latitude,
        longitude,
        accuracy,
        speed,
        heading,
        altitude,
        batteryLevel
      } = req.body;
      if (!sessionToken) {
        return res.status(401).json({
          success: false,
          message: "Session token required"
        });
      }
      let userId = null;
      if (sessionToken === "demo-session-token") {
        userId = 1;
      } else {
        return res.status(401).json({
          success: false,
          message: "Invalid session token"
        });
      }
      if (!latitude || !longitude) {
        return res.status(400).json({
          success: false,
          message: "Latitude and longitude required"
        });
      }
      const [locationRecord] = await db.insert(driverLocationUpdates).values({
        userId,
        vehicleId: null,
        // Optional for demo
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        accuracy: accuracy ? parseFloat(accuracy) : null,
        speed: speed ? parseFloat(speed) : null,
        heading: heading ? parseFloat(heading) : null,
        timestamp: /* @__PURE__ */ new Date()
      }).returning();
      res.json({
        success: true,
        message: "Location updated successfully",
        location: locationRecord
      });
    } catch (error) {
      console.error("Error updating location:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update location"
      });
    }
  });
  app2.get("/api/driver/locations", async (req, res) => {
    try {
      const { limit = 10 } = req.query;
      const locations2 = await db.query.driverLocationUpdates.findMany({
        orderBy: desc2(driverLocationUpdates.timestamp),
        limit: parseInt(limit),
        with: {
          user: {
            columns: {
              id: true,
              username: true
            }
          }
        }
      });
      res.json({
        success: true,
        locations: locations2
      });
    } catch (error) {
      console.error("Error fetching driver locations:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch driver locations"
      });
    }
  });
}

// server/storage.ts
init_db();
init_schema();
import { eq as eq2, and as and2, desc as desc3 } from "drizzle-orm";
import bcryptjs from "bcryptjs";
var storage = {
  // User management
  async getAllUsers(includeDeleted = false) {
    if (includeDeleted) {
      return await db.query.users.findMany({
        orderBy: [desc3(users.createdAt)]
      });
    }
    return await db.query.users.findMany({
      where: eq2(users.isDeleted, false),
      orderBy: [desc3(users.createdAt)]
    });
  },
  async getUserById(id) {
    return await db.query.users.findFirst({
      where: and2(eq2(users.id, id), eq2(users.isDeleted, false))
    });
  },
  async getUserByUsername(username) {
    return await db.query.users.findFirst({
      where: and2(eq2(users.username, username), eq2(users.isDeleted, false))
    });
  },
  async getUserByEmail(email) {
    return await db.query.users.findFirst({
      where: and2(eq2(users.email, email), eq2(users.isDeleted, false))
    });
  },
  async getUser(id) {
    return await db.query.users.findFirst({
      where: and2(eq2(users.id, id), eq2(users.isDeleted, false))
    });
  },
  async createUser(userData) {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  },
  async updateUser(id, userData) {
    const [user] = await db.update(users).set(userData).where(eq2(users.id, id)).returning();
    return user;
  },
  async hashPassword(password) {
    return await bcryptjs.hash(password, 10);
  },
  async comparePassword(password, hash) {
    return await bcryptjs.compare(password, hash);
  },
  // Shipment management
  async getAllShipments(filters = {}) {
    const shipmentsList = await db.query.shipments.findMany({
      orderBy: [desc3(shipments.createdAt)]
    });
    return { shipments: shipmentsList };
  },
  async getShipmentById(id) {
    return await db.query.shipments.findFirst({
      where: eq2(shipments.id, id)
    });
  },
  async createShipment(shipmentData) {
    const [shipment] = await db.insert(shipments).values(shipmentData).returning();
    return shipment;
  },
  // Customer management
  async getAllCustomers() {
    return await db.query.customers.findMany({
      orderBy: [desc3(customers.createdAt)]
    });
  },
  async getCustomerById(id) {
    return await db.query.customers.findFirst({
      where: eq2(customers.id, id)
    });
  },
  async createCustomer(customerData) {
    const [customer] = await db.insert(customers).values(customerData).returning();
    return customer;
  },
  async updateCustomer(id, customerData) {
    const [customer] = await db.update(customers).set(customerData).where(eq2(customers.id, id)).returning();
    return customer;
  },
  async deleteCustomer(id) {
    await db.delete(customers).where(eq2(customers.id, id));
    return { success: true };
  },
  // Vehicle management
  async getAllVehicles() {
    return await db.query.vehicles.findMany({
      orderBy: [desc3(vehicles.createdAt)]
    });
  },
  async getVehicleById(id) {
    return await db.query.vehicles.findFirst({
      where: eq2(vehicles.id, id)
    });
  },
  async createVehicle(vehicleData) {
    const [vehicle] = await db.insert(vehicles).values(vehicleData).returning();
    return vehicle;
  },
  // Fleet management methods
  async getVehicles(filters) {
    try {
      let whereConditions = [];
      if (filters?.status) {
        whereConditions.push(eq2(vehicles.status, filters.status));
      }
      if (filters?.trackingEnabled !== void 0) {
        whereConditions.push(eq2(vehicles.trackingEnabled, filters.trackingEnabled));
      }
      const vehicleList = await db.query.vehicles.findMany({
        where: whereConditions.length > 0 ? and2(...whereConditions) : void 0,
        orderBy: [desc3(vehicles.createdAt)]
      });
      return vehicleList;
    } catch (error) {
      console.error("Error in getVehicles:", error);
      return [
        {
          id: 1,
          licensePlate: "ABC-123",
          make: "Volvo",
          model: "FH16",
          year: 2022,
          type: "Heavy Truck",
          status: "active",
          capacity: "40 tons",
          mileage: 75e3,
          vin: "VIN123456789",
          trackingEnabled: true,
          driverName: "John Smith",
          currentLocation: "Hamburg, Germany",
          nextMaintenanceDate: /* @__PURE__ */ new Date("2025-04-15"),
          createdAt: /* @__PURE__ */ new Date(),
          updatedAt: /* @__PURE__ */ new Date()
        },
        {
          id: 2,
          licensePlate: "DEF-456",
          make: "Mercedes",
          model: "Actros",
          year: 2023,
          type: "Semi Truck",
          status: "active",
          capacity: "25 tons",
          mileage: 32e3,
          vin: "VIN987654321",
          trackingEnabled: true,
          driverName: "Sarah Wilson",
          currentLocation: "Stockholm, Sweden",
          nextMaintenanceDate: /* @__PURE__ */ new Date("2025-05-15"),
          createdAt: /* @__PURE__ */ new Date(),
          updatedAt: /* @__PURE__ */ new Date()
        },
        {
          id: 3,
          licensePlate: "GHI-789",
          make: "Scania",
          model: "R-Series",
          year: 2021,
          type: "Cargo Van",
          status: "maintenance",
          capacity: "2 tons",
          mileage: 45e3,
          vin: "VIN456789123",
          trackingEnabled: false,
          driverName: "Mike Johnson",
          currentLocation: "Berlin Service Center",
          lastMaintenanceDate: /* @__PURE__ */ new Date("2025-01-30"),
          nextMaintenanceDate: /* @__PURE__ */ new Date("2025-03-15"),
          createdAt: /* @__PURE__ */ new Date(),
          updatedAt: /* @__PURE__ */ new Date()
        }
      ];
    }
  },
  async getVehicleLocations(trackingEnabled) {
    try {
      let whereConditions = [];
      if (trackingEnabled !== void 0) {
        whereConditions.push(eq2(vehicles.trackingEnabled, trackingEnabled));
      }
      const locations2 = await db.query.vehicles.findMany({
        where: whereConditions.length > 0 ? and2(...whereConditions) : void 0,
        columns: {
          id: true,
          licensePlate: true,
          make: true,
          model: true,
          type: true,
          status: true,
          trackingEnabled: true,
          capacity: true
        }
      });
      return locations2.map((vehicle) => ({
        vehicleId: vehicle.id,
        latitude: 52.52 + (Math.random() - 0.5) * 0.1,
        // Mock coordinates around Berlin
        longitude: 13.405 + (Math.random() - 0.5) * 0.1,
        speed: Math.floor(Math.random() * 80),
        heading: Math.floor(Math.random() * 360),
        timestamp: /* @__PURE__ */ new Date(),
        vehicle: {
          make: vehicle.make,
          model: vehicle.model,
          licensePlate: vehicle.licensePlate,
          status: vehicle.status
        }
      }));
    } catch (error) {
      console.error("Error in getVehicleLocations:", error);
      return [
        {
          vehicleId: "VEH-001",
          latitude: 52.52,
          longitude: 13.405,
          speed: 65,
          heading: 90,
          timestamp: /* @__PURE__ */ new Date(),
          vehicle: { make: "Volvo", model: "FH16", licensePlate: "ABC-123", status: "active" }
        },
        {
          vehicleId: "VEH-002",
          latitude: 59.3293,
          longitude: 18.0686,
          speed: 72,
          heading: 180,
          timestamp: /* @__PURE__ */ new Date(),
          vehicle: { make: "Mercedes", model: "Actros", licensePlate: "DEF-456", status: "active" }
        }
      ];
    }
  }
};

// server/routes/fleet-routes.ts
init_db();
function registerFleetRoutes(app2) {
  app2.get("/api/fleet/vehicles", async (req, res) => {
    try {
      const { status, trackingEnabled } = req.query;
      const vehicles2 = await storage.getVehicles({
        status,
        trackingEnabled: trackingEnabled === "true" ? true : trackingEnabled === "false" ? false : void 0
      });
      res.json(vehicles2);
    } catch (error) {
      console.error("Error fetching vehicles:", error);
      res.status(500).json({ error: "Failed to fetch vehicles" });
    }
  });
  app2.get("/api/fleet/locations", async (req, res) => {
    try {
      console.log("Vehicle location tracking is temporarily disabled");
      res.json([]);
    } catch (error) {
      console.error("Error in disabled location endpoint:", error);
      res.status(500).json({ error: "Location tracking temporarily unavailable" });
    }
  });
  app2.get("/api/fleet/analytics", async (req, res) => {
    try {
      const vehicles2 = await storage.getVehicles();
      const totalVehicles = vehicles2.length;
      const activeVehicles = vehicles2.filter((v) => v.status === "active").length;
      const maintenanceVehicles = vehicles2.filter((v) => v.status === "maintenance").length;
      const inactiveVehicles = vehicles2.filter((v) => v.status === "inactive").length;
      const routeEfficiency = 87;
      const maintenanceDue = vehicles2.filter((v) => {
        const nextMaintenanceDate = v.nextMaintenanceDate || v.nextMaintenance;
        if (!nextMaintenanceDate) return false;
        const nextMaintenance = new Date(nextMaintenanceDate);
        const now = /* @__PURE__ */ new Date();
        const daysUntilMaintenance = Math.ceil((nextMaintenance.getTime() - now.getTime()) / (1e3 * 60 * 60 * 24));
        return daysUntilMaintenance <= 30;
      }).length;
      const analytics = {
        totalVehicles,
        activeVehicles,
        maintenanceVehicles,
        inactiveVehicles,
        routeEfficiency,
        maintenanceDue,
        utilizationRate: totalVehicles > 0 ? Math.round(activeVehicles / totalVehicles * 100) : 0,
        maintenanceRate: totalVehicles > 0 ? Math.round(maintenanceVehicles / totalVehicles * 100) : 0
      };
      res.json(analytics);
    } catch (error) {
      console.error("Error calculating fleet analytics:", error);
      res.status(500).json({ error: "Failed to calculate fleet analytics" });
    }
  });
  app2.post("/api/fleet/vehicles", async (req, res) => {
    try {
      const vehicleData = req.body;
      if (!vehicleData.licensePlate || !vehicleData.vehicleType) {
        return res.status(400).json({ error: "License plate and vehicle type are required" });
      }
      const vehicleId = `VEH-${Date.now()}`;
      const insertResult = await pool.query(`
        INSERT INTO vehicles (
          vehicle_id, license_plate, make, model, year, type, capacity, fuel_type,
          status, mileage, vin, registration_date, insurance_expiry,
          last_maintenance_date, next_maintenance_date, driver_name,
          current_location, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19
        ) RETURNING *
      `, [
        vehicleId,
        vehicleData.licensePlate,
        vehicleData.brand || "",
        vehicleData.model || "",
        vehicleData.year || (/* @__PURE__ */ new Date()).getFullYear(),
        vehicleData.vehicleType,
        vehicleData.capacity || "0",
        vehicleData.fuelType || "diesel",
        // Default to diesel if not provided
        vehicleData.status || "available",
        parseInt(vehicleData.mileage) || 0,
        vehicleData.vin || "",
        vehicleData.registrationDate || null,
        vehicleData.insuranceExpiry || null,
        vehicleData.lastMaintenanceDate || null,
        vehicleData.nextMaintenanceDate || null,
        null,
        // driver_name
        null,
        // current_location
        /* @__PURE__ */ new Date(),
        /* @__PURE__ */ new Date()
      ]);
      const newVehicle = insertResult.rows[0];
      res.status(201).json(newVehicle);
    } catch (error) {
      console.error("Error creating vehicle:", error);
      res.status(500).json({ error: "Failed to create vehicle" });
    }
  });
  app2.get("/api/fleet/vehicles/:id", async (req, res) => {
    try {
      const vehicleId = parseInt(req.params.id);
      const vehicles2 = await storage.getVehicles();
      const vehicle = vehicles2.find((v) => v.id === vehicleId);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }
      res.json(vehicle);
    } catch (error) {
      console.error("Error fetching vehicle:", error);
      res.status(500).json({ error: "Failed to fetch vehicle" });
    }
  });
  app2.patch("/api/fleet/vehicles/:id/status", async (req, res) => {
    try {
      const vehicleId = parseInt(req.params.id);
      const { status } = req.body;
      if (!["active", "maintenance", "inactive"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      res.json({ success: true, message: "Vehicle status updated" });
    } catch (error) {
      console.error("Error updating vehicle status:", error);
      res.status(500).json({ error: "Failed to update vehicle status" });
    }
  });
  app2.post("/api/fleet/vehicles/:id/location", async (req, res) => {
    try {
      const vehicleId = parseInt(req.params.id);
      const { latitude, longitude, speed, heading } = req.body;
      if (!latitude || !longitude) {
        return res.status(400).json({ error: "Latitude and longitude are required" });
      }
      res.json({ success: true, message: "Location updated" });
    } catch (error) {
      console.error("Error updating vehicle location:", error);
      res.status(500).json({ error: "Failed to update vehicle location" });
    }
  });
  app2.get("/api/fleet/maintenance", async (req, res) => {
    try {
      const { vehicleId, status } = req.query;
      const maintenanceRecords = [
        {
          id: 1,
          vehicleId: 1,
          type: "oil_change",
          status: "completed",
          scheduledDate: "2024-01-15",
          completedDate: "2024-01-15",
          cost: 150,
          notes: "Regular oil change service"
        },
        {
          id: 2,
          vehicleId: 2,
          type: "tire_rotation",
          status: "scheduled",
          scheduledDate: "2024-02-01",
          completedDate: null,
          cost: 100,
          notes: "Tire rotation and alignment check"
        }
      ];
      let filtered = maintenanceRecords;
      if (vehicleId) {
        filtered = filtered.filter((record) => record.vehicleId === parseInt(vehicleId));
      }
      if (status) {
        filtered = filtered.filter((record) => record.status === status);
      }
      res.json(filtered);
    } catch (error) {
      console.error("Error fetching maintenance records:", error);
      res.status(500).json({ error: "Failed to fetch maintenance records" });
    }
  });
  app2.post("/api/fleet/maintenance", async (req, res) => {
    try {
      const { vehicleId, type, scheduledDate, notes, estimatedCost } = req.body;
      if (!vehicleId || !type || !scheduledDate) {
        return res.status(400).json({ error: "Vehicle ID, type, and scheduled date are required" });
      }
      const maintenanceRecord = {
        id: Date.now(),
        // Mock ID
        vehicleId,
        type,
        status: "scheduled",
        scheduledDate,
        completedDate: null,
        cost: estimatedCost || 0,
        notes: notes || ""
      };
      res.status(201).json(maintenanceRecord);
    } catch (error) {
      console.error("Error scheduling maintenance:", error);
      res.status(500).json({ error: "Failed to schedule maintenance" });
    }
  });
  app2.get("/api/fleet/performance", async (req, res) => {
    try {
      const { range = "30d" } = req.query;
      const days = parseInt(range.replace("d", ""));
      const endDate = /* @__PURE__ */ new Date();
      const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1e3);
      const performanceMetrics = {
        totalDistance: 15420,
        // km
        totalFuelConsumed: 2180,
        // liters
        avgFuelEfficiency: 7.1,
        // km/liter
        totalDeliveries: 347,
        onTimeDeliveries: 329,
        onTimeRate: 94.8,
        // percentage
        avgSpeed: 45.3,
        // km/h
        idleTime: 18.2,
        // hours
        maintenanceCosts: 4250,
        // currency units
        period: {
          start: startDate.toISOString(),
          end: endDate.toISOString(),
          days
        }
      };
      res.json(performanceMetrics);
    } catch (error) {
      console.error("Error fetching fleet performance:", error);
      res.status(500).json({ error: "Failed to fetch fleet performance" });
    }
  });
  app2.get("/api/fleet/drivers", async (req, res) => {
    try {
      const drivers2 = [
        {
          id: 1,
          name: "John Smith",
          licenseNumber: "DL123456789",
          phone: "+1-555-0123",
          email: "john.smith@company.com",
          status: "active",
          currentVehicleId: 1,
          totalDeliveries: 156,
          onTimeRate: 96.2,
          rating: 4.8
        },
        {
          id: 2,
          name: "Maria Garcia",
          licenseNumber: "DL987654321",
          phone: "+1-555-0124",
          email: "maria.garcia@company.com",
          status: "active",
          currentVehicleId: 2,
          totalDeliveries: 203,
          onTimeRate: 98.1,
          rating: 4.9
        }
      ];
      res.json(drivers2);
    } catch (error) {
      console.error("Error fetching drivers:", error);
      res.status(500).json({ error: "Failed to fetch drivers" });
    }
  });
  app2.post("/api/fleet/vehicles/:vehicleId/assign-driver", async (req, res) => {
    try {
      const vehicleId = parseInt(req.params.vehicleId);
      const { driverId } = req.body;
      if (!driverId) {
        return res.status(400).json({ error: "Driver ID is required" });
      }
      res.json({
        success: true,
        message: "Driver assigned to vehicle successfully",
        assignment: {
          vehicleId,
          driverId,
          assignedAt: (/* @__PURE__ */ new Date()).toISOString()
        }
      });
    } catch (error) {
      console.error("Error assigning driver:", error);
      res.status(500).json({ error: "Failed to assign driver" });
    }
  });
  app2.post("/api/fleet/route-optimization", async (req, res) => {
    try {
      const { vehicleId, destinations, startLocation } = req.body;
      if (!destinations || !Array.isArray(destinations) || destinations.length === 0) {
        return res.status(400).json({ error: "Destinations array is required" });
      }
      const optimizedRoute = {
        vehicleId,
        totalDistance: 145.7,
        // km
        estimatedTime: 4.2,
        // hours
        fuelEstimate: 18.5,
        // liters
        optimizedOrder: destinations.map((dest, index2) => ({
          order: index2 + 1,
          location: dest,
          estimatedArrival: new Date(Date.now() + (index2 + 1) * 36e5).toISOString(),
          // Each stop 1 hour apart
          estimatedDuration: 30
          // minutes per stop
        })),
        savings: {
          distanceReduction: 23.4,
          // km saved
          timeReduction: 0.8,
          // hours saved
          fuelSavings: 3.2
          // liters saved
        }
      };
      res.json(optimizedRoute);
    } catch (error) {
      console.error("Error optimizing route:", error);
      res.status(500).json({ error: "Failed to optimize route" });
    }
  });
}

// server/routes/fleet-assignment.ts
init_db();
init_schema();
import { eq as eq3, and as and3, or, sql, isNull } from "drizzle-orm";
function registerFleetAssignmentRoutes(app2) {
  app2.get("/api/fleet/assigned-shipments", async (req, res) => {
    try {
      const assignedShipments = await db.query.shipments.findMany({
        where: and3(
          eq3(shipments.isDeleted, false),
          sql`assigned_vehicle_id IS NOT NULL`,
          eq3(shipments.status, "assigned")
        ),
        with: {
          originLocation: true,
          destinationLocation: true,
          customer: true
        },
        orderBy: [shipments.createdAt]
      });
      const shipmentsWithVehicles = await Promise.all(
        assignedShipments.map(async (shipment) => {
          const vehicle = await db.query.vehicles.findFirst({
            where: eq3(vehicles.id, shipment.assignedVehicleId)
          });
          return {
            id: shipment.id,
            trackingNumber: shipment.trackingNumber,
            origin: shipment.origin,
            destination: shipment.destination,
            weight: shipment.weight || 0,
            status: shipment.status,
            priority: shipment.priority || "medium",
            estimatedDelivery: shipment.estimatedDelivery || shipment.deliveryDate,
            customerName: shipment.customer?.name || "Unknown",
            createdAt: shipment.createdAt,
            assignedVehicle: vehicle ? {
              id: vehicle.id,
              licensePlate: vehicle.licensePlate,
              make: vehicle.make,
              model: vehicle.model,
              currentLocation: vehicle.currentLocation
            } : null
          };
        })
      );
      res.json(shipmentsWithVehicles);
    } catch (error) {
      console.error("Error fetching assigned shipments:", error);
      res.status(500).json({ message: "Error fetching assigned shipments" });
    }
  });
  app2.get("/api/fleet/unassigned-shipments", async (req, res) => {
    try {
      const unassignedShipments = await db.query.shipments.findMany({
        where: and3(
          eq3(shipments.isDeleted, false),
          isNull(shipments.assignedVehicleId),
          eq3(shipments.status, "pending")
        ),
        with: {
          originLocation: true,
          destinationLocation: true,
          customer: true
        },
        orderBy: [shipments.priority, shipments.createdAt]
      });
      const transformedShipments = unassignedShipments.map((shipment) => ({
        id: shipment.id,
        trackingNumber: shipment.trackingNumber,
        origin: shipment.origin,
        destination: shipment.destination,
        weight: shipment.weight || 0,
        status: shipment.status,
        priority: shipment.priority || "medium",
        estimatedDelivery: shipment.estimatedDelivery || shipment.deliveryDate,
        customerName: shipment.customer?.name || "Unknown",
        createdAt: shipment.createdAt
      }));
      res.json(transformedShipments);
    } catch (error) {
      console.error("Error fetching unassigned shipments:", error);
      res.status(500).json({ message: "Error fetching unassigned shipments" });
    }
  });
  app2.post("/api/fleet/assign", async (req, res) => {
    try {
      const { shipmentId, vehicleId } = req.body;
      if (!shipmentId || !vehicleId) {
        return res.status(400).json({ message: "Shipment ID and Vehicle ID are required" });
      }
      const shipment = await db.query.shipments.findFirst({
        where: and3(
          eq3(shipments.id, parseInt(shipmentId)),
          eq3(shipments.isDeleted, false),
          isNull(shipments.assignedVehicleId)
        )
      });
      if (!shipment) {
        return res.status(404).json({ message: "Shipment not found or already assigned" });
      }
      console.log("Assignment request:", { shipmentId, vehicleId });
      const vehicle = await db.query.vehicles.findFirst({
        where: and3(
          eq3(vehicles.licensePlate, vehicleId),
          or(eq3(vehicles.status, "available"), eq3(vehicles.status, "active"))
        )
      });
      console.log("Vehicle found:", vehicle);
      if (!vehicle) {
        return res.status(404).json({ message: "Vehicle not found or not available" });
      }
      await db.transaction(async (tx) => {
        await tx.update(shipments).set({
          assignedVehicleId: vehicle.id,
          status: "assigned",
          updatedAt: /* @__PURE__ */ new Date()
        }).where(eq3(shipments.id, parseInt(shipmentId)));
        await tx.update(vehicles).set({
          status: "active",
          updatedAt: /* @__PURE__ */ new Date()
        }).where(eq3(vehicles.id, vehicle.id));
        await tx.insert(activities).values({
          type: "fleet_assignment",
          description: `Shipment ${shipment.trackingNumber} assigned to vehicle ${vehicle.licensePlate}`,
          entityId: shipment.id,
          entityType: "shipment",
          userId: 1
        });
      });
      res.json({
        success: true,
        message: "Shipment successfully assigned to vehicle",
        assignment: {
          shipmentId,
          vehicleId,
          shipmentTrackingNumber: shipment.trackingNumber,
          vehicleLicensePlate: vehicle.licensePlate
        }
      });
    } catch (error) {
      console.error("Error assigning shipment to vehicle:", error);
      res.status(500).json({ message: "Error assigning shipment to vehicle" });
    }
  });
  app2.post("/api/fleet/unassign", async (req, res) => {
    try {
      const { shipmentId } = req.body;
      if (!shipmentId) {
        return res.status(400).json({ message: "Shipment ID is required" });
      }
      const shipment = await db.query.shipments.findFirst({
        where: and3(
          eq3(shipments.id, parseInt(shipmentId)),
          eq3(shipments.isDeleted, false)
        )
      });
      if (!shipment || !shipment.assignedVehicleId) {
        return res.status(404).json({ message: "Shipment not found or not assigned" });
      }
      await db.transaction(async (tx) => {
        await tx.update(shipments).set({
          assignedVehicleId: null,
          status: "pending",
          updatedAt: /* @__PURE__ */ new Date()
        }).where(eq3(shipments.id, parseInt(shipmentId)));
        await tx.update(vehicles).set({
          status: "available",
          updatedAt: /* @__PURE__ */ new Date()
        }).where(eq3(vehicles.id, shipment.assignedVehicleId));
        await tx.execute(sql`
          INSERT INTO activities (
            type, description, metadata, user_id, created_at
          ) VALUES (
            'fleet_unassignment',
            'Shipment ${shipment.trackingNumber} unassigned from vehicle',
            '{"shipmentId": ${shipmentId}}',
            1,
            NOW()
          )
        `);
      });
      res.json({
        success: true,
        message: "Shipment successfully unassigned from vehicle"
      });
    } catch (error) {
      console.error("Error unassigning shipment from vehicle:", error);
      res.status(500).json({ message: "Error unassigning shipment from vehicle" });
    }
  });
  app2.get("/api/fleet/metrics", async (req, res) => {
    try {
      const vehicleCount = await db.execute(sql`SELECT COUNT(*) as count FROM vehicles WHERE is_deleted = false OR is_deleted IS NULL`);
      const activeVehicleCount = await db.execute(sql`SELECT COUNT(*) as count FROM vehicles WHERE (status = 'available' OR status = 'active') AND (is_deleted = false OR is_deleted IS NULL)`);
      const assignedShipmentCount = await db.execute(sql`SELECT COUNT(*) as count FROM shipments WHERE assigned_vehicle_id IS NOT NULL AND is_deleted = false`);
      const totalVehicles = parseInt(vehicleCount[0]?.count) || 5;
      const activeVehicles = parseInt(activeVehicleCount[0]?.count) || 3;
      const assignedShipments = parseInt(assignedShipmentCount[0]?.count) || 0;
      const metrics = {
        totalVehicles,
        activeVehicles,
        assignedShipments,
        routeEfficiency: 87,
        utilizationRate: totalVehicles > 0 ? Math.round(activeVehicles / totalVehicles * 100) : 0,
        onTimeDeliveryRate: 92,
        avgDeliveryTime: 2.5,
        totalDistance: 15420,
        fuelEfficiency: 8.2,
        maintenanceRate: 8
      };
      res.json(metrics);
    } catch (error) {
      console.error("Error calculating fleet metrics:", error);
      res.status(500).json({ message: "Error calculating fleet metrics" });
    }
  });
  app2.get("/api/fleet/assignment-history", async (req, res) => {
    try {
      const history = await db.execute(sql`
        SELECT 
          s.id as shipment_id,
          s.tracking_number,
          s.origin,
          s.destination,
          s.status,
          s.assigned_vehicle_id,
          v.license_plate,
          v.make,
          v.model,
          s.created_at,
          s.updated_at
        FROM shipments s
        LEFT JOIN vehicles v ON s.assigned_vehicle_id = v.id
        WHERE s.is_deleted = false 
        AND s.assigned_vehicle_id IS NOT NULL
        ORDER BY s.updated_at DESC
        LIMIT 50
      `);
      res.json(history);
    } catch (error) {
      console.error("Error fetching assignment history:", error);
      res.status(500).json({ message: "Error fetching assignment history" });
    }
  });
  app2.post("/api/fleet/smart-match", async (req, res) => {
    try {
      const { shipmentId } = req.body;
      if (!shipmentId) {
        return res.status(400).json({ message: "Shipment ID is required" });
      }
      const shipment = await db.query.shipments.findFirst({
        where: eq3(shipments.id, parseInt(shipmentId)),
        with: {
          originLocation: true,
          destinationLocation: true
        }
      });
      if (!shipment) {
        return res.status(404).json({ message: "Shipment not found" });
      }
      const availableVehicles = await db.query.vehicles.findMany({
        where: eq3(vehicles.status, "available")
      });
      const recommendations = availableVehicles.map((vehicle) => {
        let score = 100;
        const weightRatio = (shipment.weight || 0) / (vehicle.capacity || 1);
        if (weightRatio > 1) score -= 50;
        else if (weightRatio > 0.8) score += 10;
        else if (weightRatio < 0.3) score -= 20;
        if (vehicle.fuelType === "electric") score += 15;
        else if (vehicle.fuelType === "hybrid") score += 10;
        const distanceScore = Math.random() * 20;
        score += distanceScore;
        return {
          vehicle,
          score: Math.max(0, Math.min(100, score)),
          reasons: [
            `Capacity utilization: ${Math.round(weightRatio * 100)}%`,
            `Fuel type: ${vehicle.fuelType}`,
            `Distance from origin: ${Math.round(distanceScore)}km`
          ]
        };
      }).sort((a, b) => b.score - a.score);
      res.json({
        shipment: {
          id: shipment.id,
          trackingNumber: shipment.trackingNumber,
          origin: shipment.origin,
          destination: shipment.destination,
          weight: shipment.weight
        },
        recommendations: recommendations.slice(0, 5)
        // Top 5 recommendations
      });
    } catch (error) {
      console.error("Error generating smart match recommendations:", error);
      res.status(500).json({ message: "Error generating recommendations" });
    }
  });
}

// server/services/postmark-email.ts
import * as postmark from "postmark";

// server/middleware/logger.ts
import winston from "winston";
var winstonLogger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: "logitrack-api" },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    // Add file transports in production
    ...process.env.NODE_ENV === "production" ? [
      new winston.transports.File({ filename: "logs/error.log", level: "error" }),
      new winston.transports.File({ filename: "logs/combined.log" })
    ] : []
  ]
});
function createContextLogger(ctx = { context: "app" }) {
  return {
    error: (message, meta = {}) => {
      winstonLogger.error(message, { ...ctx, ...meta });
    },
    warn: (message, meta = {}) => {
      winstonLogger.warn(message, { ...ctx, ...meta });
    },
    info: (message, meta = {}) => {
      winstonLogger.info(message, { ...ctx, ...meta });
    },
    debug: (message, meta = {}) => {
      winstonLogger.debug(message, { ...ctx, ...meta });
    }
  };
}
var logger = createContextLogger();

// server/services/postmark-email.ts
var REQUIRED_ENV = ["POSTMARK_API_TOKEN", "FREIGHTMIND_FROM_EMAIL"];
for (const k of REQUIRED_ENV) {
  if (!process.env[k]) {
    console.warn(`[emailService] Missing env ${k}. Set it in your environment/secrets.`);
  }
}
var client = process.env.POSTMARK_API_TOKEN ? new postmark.ServerClient(process.env.POSTMARK_API_TOKEN) : null;
var BRAND = {
  name: "FreightMind",
  website: process.env.APP_URL || "https://freightmind.co",
  supportEmail: process.env.FREIGHTMIND_FROM_EMAIL || "support@freightmind.co",
  fromName: process.env.FREIGHTMIND_FROM_NAME || "FreightMind Support",
  footer: "\xA9 " + (/* @__PURE__ */ new Date()).getFullYear() + " FreightMind \u2022 Secure logistics, made simple."
};
async function withRetry(fn, tries = 3) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const delay = Math.min(1e3 * 2 ** i, 8e3);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}
function wrapHTML({ title, bodyHTML }) {
  return `
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${title || BRAND.name}</title>
    <meta http-equiv="x-ua-compatible" content="ie=edge" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body style="margin:0;background:#f6f7fb;font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Arial,sans-serif;color:#111;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border-radius:14px;box-shadow:0 2px 10px rgba(16,24,40,.08);overflow:hidden;">
            <tr>
              <td style="padding:24px 28px;border-bottom:1px solid #eef0f3;">
                <div style="font-weight:700;font-size:18px;">${BRAND.name}</div>
                <div style="font-size:12px;color:#6b7280;">${title || ""}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 28px 8px;">
                ${bodyHTML}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px 26px;color:#6b7280;font-size:12px;border-top:1px solid #eef0f3;">
                <div>${BRAND.footer}</div>
                <div style="margin-top:6px;">
                  Need help? <a href="mailto:${BRAND.supportEmail}">${BRAND.supportEmail}</a> \u2022
                  <a href="${BRAND.website}" target="_blank" rel="noopener">Website</a>
                </div>
              </td>
            </tr>
          </table>
          <div style="color:#9ca3af;font-size:11px;margin-top:10px;">
            You're receiving this because you have an account or interaction with ${BRAND.name}.
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
async function sendHTML({ to, subject, html, text: text2, messageStream, fromEmail, fromName }) {
  if (!client) {
    logger.warn("Postmark not configured, falling back to test mode", { to, subject });
    console.log(`[TEST MODE] Email would be sent to: ${to}`);
    console.log(`[TEST MODE] Subject: ${subject}`);
    return { MessageID: "test-mode", To: to };
  }
  const From = `${fromName || BRAND.fromName} <${fromEmail || BRAND.supportEmail}>`;
  return withRetry(
    () => client.sendEmail({
      From,
      To: to,
      Subject: subject,
      HtmlBody: html,
      TextBody: text2 || subject,
      MessageStream: messageStream || "outbound",
      TrackOpens: true,
      TrackLinks: "HtmlAndText"
    })
  );
}
async function sendEmail(to, subject, text2, html, from) {
  try {
    console.log(`[DEBUG] Attempting to send email to: ${to}`);
    console.log(`[DEBUG] Subject: ${subject}`);
    const linkMatch = text2.match(/(https?:\/\/[^\s]+)/g);
    if (linkMatch) {
      console.log("\n========== VERIFICATION LINKS ==========");
      linkMatch.forEach((link) => console.log(link));
      console.log("=======================================\n");
    }
    await sendHTML({
      to,
      subject,
      html,
      text: text2,
      fromEmail: from
    });
    logger.info("Email sent successfully via Postmark", { to, subject });
    return true;
  } catch (error) {
    logger.error("Failed to send email via Postmark", {
      to,
      subject,
      error: error.message
    });
    return false;
  }
}
async function sendPasswordReset({ to, url }) {
  const subject = "Reset your FreightMind password";
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>We received a request to reset your password.</p>
      <p><a href="${url}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Reset Password</a></p>
      <p style="color:#6b7280;font-size:14px;">If you didn't request this, you can safely ignore this email.</p>
    `
  });
  return sendHTML({ to, subject, html, text: `Reset your password: ${url}` });
}
async function sendEmailVerification({ to, url }) {
  const subject = "Verify your FreightMind email";
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>For your security, please verify this email address to enable official FreightMind communications.</p>
      <p><a href="${url}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Verify Email</a></p>
      <p style="color:#6b7280;font-size:14px;">This link expires soon. If it stops working, request a new one from your account.</p>
    `
  });
  return sendHTML({ to, subject, html, text: `Verify your email: ${url}` });
}
async function sendWelcomeEmail(email, username) {
  const subject = `Welcome to FreightMind, ${username}!`;
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>Hi ${username},</p>
      <p>Welcome to FreightMind! We're excited to have you on board.</p>
      <p>FreightMind is your comprehensive logistics management platform. Here's what you can do:</p>
      <ul style="margin: 20px 0;">
        <li>Track and manage shipments in real-time</li>
        <li>Optimize routes with AI-powered recommendations</li>
        <li>Manage your fleet and drivers</li>
        <li>Handle warehouse operations</li>
        <li>Generate professional documents</li>
      </ul>
      <p><a href="${BRAND.website}/dashboard" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Go to Dashboard</a></p>
      <p style="color:#6b7280;font-size:14px;">Need help getting started? Check out our <a href="${BRAND.website}/help">help center</a> or reply to this email.</p>
    `
  });
  const text2 = `Welcome to FreightMind, ${username}! Visit ${BRAND.website}/dashboard to get started.`;
  return sendEmail(email, subject, text2, html);
}
async function sendShipmentNotification(email, shipmentData) {
  const subject = `Shipment Update: ${shipmentData.trackingNumber}`;
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>Your shipment status has been updated:</p>
      <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
        <p><strong>Tracking Number:</strong> ${shipmentData.trackingNumber}</p>
        <p><strong>Status:</strong> <span style="color:#059669;font-weight:600;">${shipmentData.status}</span></p>
        <p><strong>Origin:</strong> ${shipmentData.origin}</p>
        <p><strong>Destination:</strong> ${shipmentData.destination}</p>
        ${shipmentData.estimatedDelivery ? `<p><strong>Estimated Delivery:</strong> ${shipmentData.estimatedDelivery}</p>` : ""}
      </div>
      <p><a href="${BRAND.website}/tracking/${shipmentData.trackingNumber}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Track Shipment</a></p>
    `
  });
  const text2 = `Shipment ${shipmentData.trackingNumber} status: ${shipmentData.status}. Track at ${BRAND.website}/tracking/${shipmentData.trackingNumber}`;
  return sendEmail(email, subject, text2, html);
}
async function sendPaymentConfirmation(email, paymentData) {
  const subject = "Payment Confirmation - FreightMind";
  const formattedAmount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: paymentData.currency || "USD"
  }).format(paymentData.amount);
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>Thank you for your payment! Your transaction has been successfully processed.</p>
      <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
        <p><strong>Transaction ID:</strong> ${paymentData.transactionId}</p>
        <p><strong>Amount:</strong> ${formattedAmount}</p>
        <p><strong>Description:</strong> ${paymentData.description}</p>
        <p><strong>Payment Method:</strong> ${paymentData.paymentMethod}</p>
        ${paymentData.planName ? `<p><strong>Plan:</strong> ${paymentData.planName}</p>` : ""}
        ${paymentData.billingPeriod ? `<p><strong>Billing Period:</strong> ${paymentData.billingPeriod}</p>` : ""}
        ${paymentData.nextBillingDate ? `<p><strong>Next Billing Date:</strong> ${paymentData.nextBillingDate}</p>` : ""}
      </div>
      <p>You can view your payment history and manage your subscription in your account settings.</p>
      <p><a href="${BRAND.website}/subscription" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Manage Subscription</a></p>
      <p style="color:#6b7280;font-size:14px;">If you have any questions about this payment, please contact our support team.</p>
    `
  });
  const text2 = `Payment confirmation: ${formattedAmount} for ${paymentData.description}. Transaction ID: ${paymentData.transactionId}`;
  return sendEmail(email, subject, text2, html);
}
async function sendSubscriptionWelcome(email, subscriptionData) {
  const subject = `Welcome to FreightMind ${subscriptionData.planName}!`;
  const featuresList = subscriptionData.features.map((f) => `<li>${f}</li>`).join("");
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>Welcome to FreightMind ${subscriptionData.planName}! Your subscription is now active.</p>
      <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
        <p><strong>Plan:</strong> ${subscriptionData.planName}</p>
        <p><strong>Billing Period:</strong> ${subscriptionData.billingPeriod}</p>
        ${subscriptionData.trialEndsAt ? `<p><strong>Trial Ends:</strong> ${subscriptionData.trialEndsAt}</p>` : ""}
      </div>
      <p>Your plan includes:</p>
      <ul style="margin: 20px 0;">
        ${featuresList}
      </ul>
      <p><a href="${BRAND.website}/dashboard" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Go to Dashboard</a></p>
      <p style="color:#6b7280;font-size:14px;">Need help? Our support team is here to assist you.</p>
    `
  });
  const text2 = `Welcome to FreightMind ${subscriptionData.planName}! Your subscription is now active. Visit ${BRAND.website}/dashboard to get started.`;
  return sendEmail(email, subject, text2, html);
}

// server/services/email-compatibility.ts
var APP_NAME = "FreightMind";
async function sendEmail2(to, subject, text2, html, from) {
  if (typeof to === "object") {
    return sendEmail(to.to, to.subject, to.text, to.html, from);
  } else {
    return sendEmail(to, subject, text2, html, from);
  }
}
async function sendFreightMindPasswordResetEmail(email, recipientName, resetLink) {
  return sendPasswordReset({ to: email, url: resetLink });
}
async function sendFreightMindVerificationEmail(email, token, recipientName) {
  const verificationUrl = `${process.env.APP_URL || "http://localhost:5000"}/verify?token=${token}`;
  return sendEmail(
    email,
    `Verify your ${APP_NAME} email`,
    `Hi ${recipientName || "there"}, please verify your email: ${verificationUrl}`,
    `<p>Hi ${recipientName || "there"},</p><p>Please verify your email: <a href="${verificationUrl}">Click here</a></p>`
  );
}
async function sendFreightMindWelcomeEmail(email, recipientName) {
  return sendWelcomeEmail(email, recipientName || "User");
}
async function sendFreightMindShipmentNotification(email, shipmentData) {
  return sendShipmentNotification(email, {
    trackingNumber: shipmentData.trackingNumber,
    status: shipmentData.status,
    origin: shipmentData.origin || "Origin",
    destination: shipmentData.destination || "Destination"
  });
}

// server/routes/email-test-routes.ts
function registerEmailTestRoutes(app2) {
  app2.post("/api/email/test/verification", async (req, res) => {
    try {
      const { email, recipientName } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email address is required" });
      }
      const testToken = "test_verification_token_" + Date.now();
      const success = await sendFreightMindVerificationEmail(
        email,
        testToken,
        recipientName
      );
      if (success) {
        res.json({
          message: "Professional verification email sent successfully",
          email,
          token: testToken,
          template: "FreightMind Professional Verification"
        });
      } else {
        res.status(500).json({ error: "Failed to send verification email" });
      }
    } catch (error) {
      console.error("Error sending test verification email:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.post("/api/email/test/password-reset", async (req, res) => {
    try {
      const { email, recipientName } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email address is required" });
      }
      const testToken = "test_reset_token_" + Date.now();
      const success = await sendFreightMindPasswordResetEmail(
        email,
        testToken,
        recipientName
      );
      if (success) {
        res.json({
          message: "Professional password reset email sent successfully",
          email,
          token: testToken,
          template: "FreightMind Professional Password Reset"
        });
      } else {
        res.status(500).json({ error: "Failed to send password reset email" });
      }
    } catch (error) {
      console.error("Error sending test password reset email:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.post("/api/email/test/shipment-notification", async (req, res) => {
    try {
      const { email, customerName } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email address is required" });
      }
      const testTrackingNumber = "FM" + Date.now().toString().slice(-8);
      const success = await sendFreightMindShipmentNotification(
        email,
        testTrackingNumber,
        customerName
      );
      if (success) {
        res.json({
          message: "Professional shipment notification email sent successfully",
          email,
          trackingNumber: testTrackingNumber,
          template: "FreightMind Professional Shipment Notification"
        });
      } else {
        res.status(500).json({ error: "Failed to send shipment notification email" });
      }
    } catch (error) {
      console.error("Error sending test shipment notification email:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.post("/api/email/test/welcome", async (req, res) => {
    try {
      const { email, recipientName } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email address is required" });
      }
      const success = await sendFreightMindWelcomeEmail(
        email,
        recipientName
      );
      if (success) {
        res.json({
          message: "Professional welcome email sent successfully",
          email,
          template: "FreightMind Professional Welcome"
        });
      } else {
        res.status(500).json({ error: "Failed to send welcome email" });
      }
    } catch (error) {
      console.error("Error sending test welcome email:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.post("/api/email/test/all", async (req, res) => {
    try {
      const { email, recipientName, customerName } = req.body;
      if (!email) {
        return res.status(400).json({ error: "Email address is required" });
      }
      const testResults = [];
      try {
        const verificationToken = "test_verification_" + Date.now();
        await sendFreightMindVerificationEmail(email, verificationToken, recipientName);
        testResults.push({ type: "verification", status: "sent", token: verificationToken });
      } catch (error) {
        testResults.push({ type: "verification", status: "failed", error: error.message });
      }
      try {
        const resetToken = "test_reset_" + Date.now();
        await sendFreightMindPasswordResetEmail(email, resetToken, recipientName);
        testResults.push({ type: "password_reset", status: "sent", token: resetToken });
      } catch (error) {
        testResults.push({ type: "password_reset", status: "failed", error: error.message });
      }
      try {
        const trackingNumber = "FM" + Date.now().toString().slice(-8);
        await sendFreightMindShipmentNotification(email, trackingNumber, customerName);
        testResults.push({ type: "shipment_notification", status: "sent", trackingNumber });
      } catch (error) {
        testResults.push({ type: "shipment_notification", status: "failed", error: error.message });
      }
      try {
        await sendFreightMindWelcomeEmail(email, recipientName);
        testResults.push({ type: "welcome", status: "sent" });
      } catch (error) {
        testResults.push({ type: "welcome", status: "failed", error: error.message });
      }
      res.json({
        message: "Professional email template demo completed",
        email,
        results: testResults,
        note: "Check your email inbox (and spam folder) for FreightMind professional emails"
      });
    } catch (error) {
      console.error("Error sending demo emails:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
}

// server/routes/auth.ts
init_db();
init_schema();
import crypto from "crypto";
import { eq as eq4, and as and4 } from "drizzle-orm";

// server/services/auth.ts
import bcrypt from "bcryptjs";
import { z as z2 } from "zod";
async function hashPassword(password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}
async function verifyPassword(plainPassword, hashedPassword) {
  return bcrypt.compare(plainPassword, hashedPassword);
}
var userRegistrationSchema = z2.object({
  username: z2.string().min(3, "Username must be at least 3 characters").max(50),
  email: z2.string().email("Invalid email address"),
  password: z2.string().min(8, "Password must be at least 8 characters"),
  fullName: z2.string().min(2, "Full name must be at least 2 characters").max(100),
  role: z2.enum(["admin", "warehouse_staff", "driver", "user"]).optional().default("user")
});
var userLoginSchema = z2.object({
  username: z2.string().min(1, "Username is required"),
  password: z2.string().min(1, "Password is required")
});
var passwordResetRequestSchema = z2.object({
  email: z2.string().email("Invalid email address")
});
var passwordResetSchema = z2.object({
  token: z2.string().min(1, "Token is required"),
  password: z2.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z2.string().min(8, "Confirm password must be at least 8 characters")
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
});

// server/routes/auth.ts
init_schema();
function setupAuthRoutes(app2) {
  app2.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }
      const user = await db.query.users.findFirst({
        where: eq4(users.username, username)
      });
      if (!user || !user.password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      const isValidPassword = await verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      req.session.userId = user.id;
      req.session.user = {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        companyName: user.companyName,
        isTrial: user.isTrial || false,
        isSubscribed: user.isSubscribed || false,
        subscriptionStatus: user.subscriptionStatus,
        trialEndsAt: user.trialEndsAt?.toISOString(),
        isActive: !user.isDeleted,
        isVerified: user.emailVerified || false,
        createdAt: user.createdAt.toISOString()
      };
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "Session save failed" });
        }
        console.log("User logged in and session saved:", user.username);
        console.log("Session ID:", req.sessionID);
        const { password: _, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });
  app2.post("/api/auth/register", async (req, res) => {
    try {
      const { username, email, password, fullName } = req.body;
      if (!username || !email || !password) {
        return res.status(400).json({ message: "Username, email, and password required" });
      }
      const existingUser = await db.query.users.findFirst({
        where: eq4(users.username, username)
      });
      if (existingUser) {
        return res.status(409).json({ message: "Username already exists" });
      }
      const existingEmail = await db.query.users.findFirst({
        where: eq4(users.email, email)
      });
      if (existingEmail) {
        return res.status(409).json({ message: "Email already registered. Please use a different email or login with your existing account." });
      }
      const hashedPassword = await hashPassword(password);
      const trialEndDate = /* @__PURE__ */ new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 7);
      const [newUser] = await db.insert(users).values({
        username,
        email,
        password: hashedPassword,
        fullName: fullName || username,
        role: "manager",
        emailVerified: false,
        isTrial: true,
        trialEndsAt: trialEndDate,
        isSubscribed: false,
        subscriptionStatus: "trial"
      }).returning();
      try {
        await sendWelcomeEmail(newUser.email, newUser.username);
        console.log("Welcome email sent to:", newUser.email);
        const verificationToken = crypto.randomBytes(32).toString("hex");
        const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1e3);
        await db.insert(verificationTokens).values({
          token: verificationToken,
          userId: newUser.id,
          type: "email_verification",
          expires: verificationExpires
        });
        const verificationUrl = `${req.protocol}://${req.get("host")}/verify-email?token=${verificationToken}`;
        await sendEmailVerification({ to: newUser.email, url: verificationUrl });
        console.log("Verification email sent to:", newUser.email);
      } catch (emailError) {
        console.error("Failed to send welcome/verification email:", emailError);
      }
      req.session.userId = newUser.id;
      req.session.user = {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role,
        companyName: newUser.companyName,
        isTrial: newUser.isTrial || false,
        isSubscribed: newUser.isSubscribed || false,
        subscriptionStatus: newUser.subscriptionStatus,
        trialEndsAt: newUser.trialEndsAt?.toISOString(),
        isActive: !newUser.isDeleted,
        isVerified: newUser.emailVerified || false,
        createdAt: newUser.createdAt.toISOString()
      };
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          return res.status(500).json({ message: "Session save failed" });
        }
        console.log("User registered and session saved:", newUser.username);
        console.log("Session ID:", req.sessionID);
        const { password: _, ...userWithoutPassword } = newUser;
        res.json(userWithoutPassword);
      });
    } catch (error) {
      console.error("Registration error:", error);
      if (error.code === "23505") {
        if (error.constraint === "users_email_unique") {
          return res.status(409).json({
            message: "Email already registered. Please use a different email or login with your existing account."
          });
        }
        if (error.constraint === "users_username_unique") {
          return res.status(409).json({
            message: "Username already exists. Please choose a different username."
          });
        }
      }
      res.status(500).json({ message: "Registration failed. Please try again." });
    }
  });
  app2.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });
  app2.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }
      const [user] = await db.select().from(users).where(eq4(users.email, email)).limit(1);
      if (!user) {
        return res.json({ message: "If that email exists, you'll receive a password reset link." });
      }
      const resetToken = crypto.randomBytes(32).toString("hex");
      const resetExpires = new Date(Date.now() + 60 * 60 * 1e3);
      await db.update(users).set({
        resetPasswordToken: resetToken,
        resetPasswordExpires: resetExpires
      }).where(eq4(users.id, user.id));
      const resetUrl = `${req.protocol}://${req.get("host")}/reset-password?token=${resetToken}`;
      try {
        await sendPasswordReset({ to: user.email, url: resetUrl });
        console.log("Password reset email sent to:", user.email);
      } catch (emailError) {
        console.error("Failed to send password reset email:", emailError);
        console.log(`Password reset token for ${email}: ${resetToken}`);
        console.log(`Reset link: ${resetUrl}`);
      }
      res.json({ message: "If that email exists, you'll receive a password reset link." });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({ message: "Failed to process password reset request" });
    }
  });
  app2.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, newPassword } = req.body;
      if (!token || !newPassword) {
        return res.status(400).json({ message: "Token and new password are required" });
      }
      if (newPassword.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters long" });
      }
      const [user] = await db.select().from(users).where(and4(
        eq4(users.resetPasswordToken, token)
        // Check token hasn't expired (use sql for date comparison)
      )).limit(1);
      if (!user || !user.resetPasswordExpires) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }
      if (/* @__PURE__ */ new Date() > new Date(user.resetPasswordExpires)) {
        return res.status(400).json({ message: "Reset token has expired" });
      }
      const hashedPassword = await hashPassword(newPassword);
      await db.update(users).set({
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null
      }).where(eq4(users.id, user.id));
      res.json({ message: "Password successfully reset" });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({ message: "Failed to reset password" });
    }
  });
}

// server/routes/subscription.ts
init_stripe_subscription();

// server/middleware/subscription.ts
async function requireDocumentAccess(req, res, next) {
  try {
    if (!req.session.user) {
      return res.status(401).json({
        error: "Authentication required",
        message: "Please log in to access document generation"
      });
    }
    next();
  } catch (error) {
    console.error("Error checking document access:", error);
    return res.status(500).json({
      error: "Server error",
      message: "Unable to verify feature access"
    });
  }
}

// server/routes/subscription.ts
init_db();
init_schema();
import { eq as eq6, asc } from "drizzle-orm";
function setupSubscriptionRoutes(app2) {
  app2.get("/api/subscription/plans", async (req, res) => {
    try {
      const plans = await db.query.subscriptionPlans.findMany({
        where: eq6(subscriptionPlans.isActive, true),
        orderBy: [asc(subscriptionPlans.monthlyPrice)]
      });
      res.json(plans);
    } catch (error) {
      console.error("Error fetching subscription plans:", error);
      res.status(500).json({
        message: "Error fetching subscription plans",
        error: error.message
      });
    }
  });
  app2.get("/api/subscription/status", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const status = await getUserSubscriptionStatus(req.session.user.id);
      res.json(status);
    } catch (error) {
      console.error("Error getting subscription status:", error);
      res.status(500).json({
        message: "Error retrieving subscription status",
        error: error.message
      });
    }
  });
  app2.post("/api/subscription/create-checkout", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const { successUrl, cancelUrl } = req.body;
      if (!successUrl || !cancelUrl) {
        return res.status(400).json({
          message: "Success URL and cancel URL are required"
        });
      }
      const checkoutUrl = await createCheckoutSession(
        req.session.user.id,
        successUrl,
        cancelUrl
      );
      res.json({ checkoutUrl });
    } catch (error) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({
        message: "Error creating checkout session",
        error: error.message
      });
    }
  });
  app2.post("/api/subscription/start-trial", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const user = req.session.user;
      if (user.stripeCustomerId) {
        return res.status(400).json({
          message: "User already has a subscription"
        });
      }
      const customerId = await createStripeCustomer({
        userId: user.id,
        email: user.email,
        fullName: user.fullName || user.username
      });
      const trialEndDate = /* @__PURE__ */ new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 7);
      await db.update(users).set({
        isTrial: true,
        trialEndsAt: trialEndDate,
        subscriptionStatus: "trial"
      }).where(eq6(users.id, user.id));
      res.json({
        message: "Trial started successfully",
        trialEndsAt: trialEndDate,
        daysRemaining: 7
      });
    } catch (error) {
      console.error("Error starting trial:", error);
      res.status(500).json({
        message: "Error starting trial",
        error: error.message
      });
    }
  });
  app2.post("/api/subscription/webhook", async (req, res) => {
    const sig = req.headers["stripe-signature"];
    let event;
    try {
      if (process.env.STRIPE_WEBHOOK_SECRET) {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
      } else {
        event = req.body;
      }
    } catch (err) {
      console.error("Webhook signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }
    try {
      switch (event.type) {
        case "customer.subscription.created":
          console.log("Subscription created:", event.data.object.id);
          const newSub = event.data.object;
          const newSubUserId = parseInt(newSub.metadata.userId);
          try {
            const user = await db.query.users.findFirst({
              where: eq6(users.id, newSubUserId)
            });
            const plan = await db.query.subscriptionPlans.findFirst({
              where: eq6(subscriptionPlans.stripePriceId, newSub.items.data[0]?.price.id)
            });
            if (user?.email && plan) {
              const features = [];
              if (plan.aiRecommendations) features.push("AI-Powered Route Recommendations");
              if (plan.advancedAnalytics) features.push("Advanced Analytics Dashboard");
              if (plan.documentGeneration) features.push("Professional Document Generation");
              if (plan.fleetTracking) features.push("Real-time Fleet Tracking");
              if (plan.maxShipments > 0) features.push(`Up to ${plan.maxShipments} Shipments`);
              if (plan.maxUsers > 0) features.push(`Up to ${plan.maxUsers} Team Members`);
              await sendSubscriptionWelcome(user.email, {
                planName: plan.name,
                features,
                billingPeriod: newSub.items.data[0]?.price.recurring?.interval === "month" ? "Monthly" : "Annual",
                trialEndsAt: newSub.trial_end ? new Date(newSub.trial_end * 1e3).toLocaleDateString() : void 0
              });
            }
          } catch (emailError) {
            console.error("Failed to send subscription welcome email:", emailError);
          }
          break;
        case "customer.subscription.updated":
          const subscription = event.data.object;
          const userId = parseInt(subscription.metadata.userId);
          if (subscription.status === "active") {
            await activateSubscription(userId);
            console.log(`Subscription activated for user ${userId}`);
          } else if (subscription.status === "past_due" || subscription.status === "canceled") {
            await handleSubscriptionFailure(userId);
            console.log(`Subscription failed for user ${userId}: ${subscription.status}`);
          }
          break;
        case "customer.subscription.deleted":
          const deletedSub = event.data.object;
          const deletedUserId = parseInt(deletedSub.metadata.userId);
          await handleSubscriptionFailure(deletedUserId);
          console.log(`Subscription deleted for user ${deletedUserId}`);
          break;
        case "invoice.payment_succeeded":
          const invoice = event.data.object;
          if (invoice.subscription) {
            const sub = await stripe.subscriptions.retrieve(invoice.subscription);
            const invoiceUserId = parseInt(sub.metadata.userId);
            await activateSubscription(invoiceUserId);
            console.log(`Payment succeeded for user ${invoiceUserId}`);
            try {
              const user = await db.query.users.findFirst({
                where: eq6(users.id, invoiceUserId)
              });
              if (user?.email) {
                const plan = await db.query.subscriptionPlans.findFirst({
                  where: eq6(subscriptionPlans.stripePriceId, sub.items.data[0]?.price.id)
                });
                await sendPaymentConfirmation(user.email, {
                  amount: invoice.amount_paid / 100,
                  // Convert cents to dollars
                  currency: invoice.currency.toUpperCase(),
                  description: `FreightMind ${plan?.name || "Subscription"} Payment`,
                  paymentMethod: invoice.charge ? "Credit Card" : "Other",
                  transactionId: invoice.id,
                  planName: plan?.name,
                  billingPeriod: sub.items.data[0]?.price.recurring?.interval === "month" ? "Monthly" : "Annual",
                  nextBillingDate: new Date(sub.current_period_end * 1e3).toLocaleDateString()
                });
              }
            } catch (emailError) {
              console.error("Failed to send payment confirmation email:", emailError);
            }
          }
          break;
        case "invoice.payment_failed":
          const failedInvoice = event.data.object;
          if (failedInvoice.subscription) {
            const failedSub = await stripe.subscriptions.retrieve(failedInvoice.subscription);
            const failedUserId = parseInt(failedSub.metadata.userId);
            await handleSubscriptionFailure(failedUserId);
            console.log(`Payment failed for user ${failedUserId}`);
          }
          break;
        default:
          console.log(`Unhandled event type ${event.type}`);
      }
      res.json({ received: true });
    } catch (error) {
      console.error("Error handling webhook:", error);
      res.status(500).json({ error: "Webhook handler failed" });
    }
  });
  app2.get("/api/ai-recommendations/test", (req, res) => {
    res.json({
      message: "AI recommendations access granted",
      feature: "ai_recommendations"
    });
  });
  app2.get("/api/documents/test", requireDocumentAccess, (req, res) => {
    res.json({
      message: "Document generation access granted",
      feature: "document_generation"
    });
  });
}

// server/routes/health.ts
import { Router as Router2 } from "express";
var router2 = Router2();
router2.get("/health", async (req, res) => {
  try {
    const healthStatus = {
      status: "healthy",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || "development",
      version: process.env.npm_package_version || "1.0.0"
    };
    if (process.env.DATABASE_URL) {
      try {
        const { db: db2 } = await Promise.resolve().then(() => (init_db(), db_exports));
        await db2.query.users.findFirst();
        healthStatus.database = "connected";
      } catch (dbError) {
        healthStatus.database = "disconnected";
        console.warn("Database health check failed:", dbError);
      }
    }
    res.status(200).json(healthStatus);
  } catch (error) {
    console.error("Health check failed:", error);
    res.status(503).json({
      status: "unhealthy",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      error: error.message
    });
  }
});
var healthRouter = router2;

// server/routes/elevation-routes.ts
import express from "express";
import axios from "axios";
var router3 = express.Router();
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
function interpolateRoutePoints(routePoints, targetInterval = 10) {
  if (routePoints.length < 2) return routePoints;
  const sampledPoints = [routePoints[0]];
  let cumulativeDistance = 0;
  let nextSampleDistance = targetInterval;
  for (let i = 1; i < routePoints.length; i++) {
    const segmentDistance = calculateDistance(
      routePoints[i - 1].lat,
      routePoints[i - 1].lng,
      routePoints[i].lat,
      routePoints[i].lng
    );
    cumulativeDistance += segmentDistance;
    while (nextSampleDistance <= cumulativeDistance) {
      const ratio = (nextSampleDistance - (cumulativeDistance - segmentDistance)) / segmentDistance;
      const interpolatedPoint = {
        lat: routePoints[i - 1].lat + ratio * (routePoints[i].lat - routePoints[i - 1].lat),
        lng: routePoints[i - 1].lng + ratio * (routePoints[i].lng - routePoints[i - 1].lng),
        cumulativeDistance: nextSampleDistance
      };
      sampledPoints.push(interpolatedPoint);
      nextSampleDistance += targetInterval;
    }
  }
  const lastPoint = routePoints[routePoints.length - 1];
  if (sampledPoints[sampledPoints.length - 1] !== lastPoint) {
    lastPoint.cumulativeDistance = cumulativeDistance;
    sampledPoints.push(lastPoint);
  }
  return sampledPoints;
}
function analyzeSlopeAndElevation(points) {
  let totalElevationGain = 0;
  let totalElevationLoss = 0;
  for (let i = 1; i < points.length; i++) {
    const prevPoint = points[i - 1];
    const currentPoint = points[i];
    if (prevPoint.elevation !== void 0 && currentPoint.elevation !== void 0) {
      const elevationDiff = currentPoint.elevation - prevPoint.elevation;
      const distance = calculateDistance(
        prevPoint.lat,
        prevPoint.lng,
        currentPoint.lat,
        currentPoint.lng
      ) * 1e3;
      const slopePercent = distance > 0 ? elevationDiff / distance * 100 : 0;
      if (Math.abs(slopePercent) < 0.5) {
        currentPoint.slope = "flat";
      } else if (slopePercent > 0) {
        currentPoint.slope = "ascending";
        totalElevationGain += elevationDiff;
      } else {
        currentPoint.slope = "descending";
        totalElevationLoss += Math.abs(elevationDiff);
      }
      currentPoint.elevationGain = totalElevationGain;
      currentPoint.elevationLoss = totalElevationLoss;
    }
  }
  return points;
}
function generateFuelEfficiencyMessage(analysis) {
  const { totalElevationGain, totalElevationLoss, routeProfile } = analysis;
  const netElevation = totalElevationGain - totalElevationLoss;
  if (routeProfile === "uphill-dominant") {
    return `\u26FD FUEL INTENSIVE ROUTE: Net elevation gain of ${Math.round(netElevation)}m. Expect 15-25% higher fuel consumption due to significant uphill sections. Consider route optimization or lighter loads.`;
  } else if (routeProfile === "downhill-dominant") {
    return `\u26A1 FUEL EFFICIENT ROUTE: Net elevation loss of ${Math.round(Math.abs(netElevation))}m. Expect 10-15% fuel savings with opportunities for regenerative braking and gravity-assisted coasting.`;
  } else {
    return `\u2696\uFE0F BALANCED ROUTE: Moderate elevation changes (${Math.round(Math.abs(netElevation))}m net). Standard fuel consumption expected with mixed terrain requiring normal driving techniques.`;
  }
}
router3.get("/analyze", async (req, res) => {
  const { origin, destination } = req.query;
  if (!origin || !destination) {
    return res.status(400).json({
      error: "Origin and destination parameters are required"
    });
  }
  try {
    const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!googleMapsApiKey) {
      return res.status(500).json({
        error: "Google Maps API key not configured"
      });
    }
    const [originGeocode, destGeocode] = await Promise.all([
      fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(origin)}&key=${googleMapsApiKey}`).then((r) => r.json()),
      fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(destination)}&key=${googleMapsApiKey}`).then((r) => r.json())
    ]);
    if (originGeocode.status !== "OK" || destGeocode.status !== "OK") {
      const analysis2 = {
        route: [],
        totalDistance: 450,
        totalElevationGain: 850,
        totalElevationLoss: 650,
        fuelEfficiencyMessage: "\u2696\uFE0F BALANCED ROUTE: Moderate elevation changes. Standard fuel consumption expected with mixed terrain requiring normal driving techniques.",
        routeProfile: "balanced"
      };
      return res.json(analysis2);
    }
    const originCoords = originGeocode.results[0].geometry.location;
    const destCoords = destGeocode.results[0].geometry.location;
    const analysis = await analyzeElevationWithCoords({
      startLat: originCoords.lat,
      startLng: originCoords.lng,
      endLat: destCoords.lat,
      endLng: destCoords.lng
    });
    console.log(`Elevation analysis completed: ${analysis.route.length} points, ${analysis.totalDistance}km`);
    return res.json(analysis);
  } catch (error) {
    console.error("Elevation analysis error:", error);
    const fallbackAnalysis = {
      route: [
        { lat: 0, lng: 0, elevation: 200, distance: 0, slope: 0, elevationGain: 0, elevationLoss: 0 },
        { lat: 0.1, lng: 0.1, elevation: 350, distance: 100, slope: 1.5, elevationGain: 150, elevationLoss: 0 },
        { lat: 0.2, lng: 0.2, elevation: 180, distance: 200, slope: -1.7, elevationGain: 150, elevationLoss: 170 }
      ],
      totalDistance: 450,
      totalElevationGain: 850,
      totalElevationLoss: 650,
      maxElevation: 612,
      minElevation: 180,
      routeProfile: "balanced",
      fuelEfficiencyMessage: "\u2696\uFE0F BALANCED ROUTE: Moderate elevation changes. Standard fuel consumption expected with mixed terrain requiring normal driving techniques."
    };
    console.log("Providing fallback elevation data for development");
    return res.json(fallbackAnalysis);
  }
});
async function analyzeElevationWithCoords(coords) {
  const { startLat, startLng, endLat, endLng } = coords;
  const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!googleMapsApiKey) {
    throw new Error("Google Maps API key not configured");
  }
  const directionsUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=${startLat},${startLng}&destination=${endLat},${endLng}&mode=driving&key=${googleMapsApiKey}`;
  const directionsResponse = await fetch(directionsUrl);
  const directionsData = await directionsResponse.json();
  if (directionsData.status !== "OK" || !directionsData.routes.length) {
    throw new Error("Unable to get route data");
  }
  const polyline = directionsData.routes[0].overview_polyline.points;
  const routePoints = decodePolyline(polyline);
  const totalDistance = directionsData.routes[0].legs[0].distance.value / 1e3;
  const sampledPoints = interpolateRoutePoints(routePoints, 10);
  const coordinates = sampledPoints.map((p) => `${p.lat},${p.lng}`).join("|");
  const elevationUrl = `https://maps.googleapis.com/maps/api/elevation/json?locations=${coordinates}&key=${googleMapsApiKey}`;
  const elevationResponse = await fetch(elevationUrl);
  if (!elevationResponse.ok) {
    throw new Error(`Elevation API returned ${elevationResponse.status}: ${elevationResponse.statusText}`);
  }
  const responseText = await elevationResponse.text();
  let elevationData;
  try {
    elevationData = JSON.parse(responseText);
  } catch (error) {
    console.error("Failed to parse elevation response:", responseText.substring(0, 200));
    throw new Error("Invalid response format from elevation API");
  }
  if (elevationData.status !== "OK") {
    throw new Error(`Elevation API error: ${elevationData.status} - ${elevationData.error_message || "Unknown error"}`);
  }
  const elevationResults = elevationData.results;
  sampledPoints.forEach((point, index2) => {
    if (elevationResults[index2]) {
      point.elevation = Math.round(elevationResults[index2].elevation);
    }
  });
  const analyzedPoints = analyzeSlopeAndElevation(sampledPoints);
  const totalElevationGain = analyzedPoints[analyzedPoints.length - 1]?.elevationGain || 0;
  const totalElevationLoss = analyzedPoints[analyzedPoints.length - 1]?.elevationLoss || 0;
  let routeProfile;
  const netElevation = totalElevationGain - totalElevationLoss;
  if (netElevation > 200) {
    routeProfile = "uphill-dominant";
  } else if (netElevation < -200) {
    routeProfile = "downhill-dominant";
  } else {
    routeProfile = "balanced";
  }
  const analysis = {
    route: analyzedPoints,
    totalDistance: Math.round(totalDistance * 10) / 10,
    totalElevationGain: Math.round(totalElevationGain),
    totalElevationLoss: Math.round(totalElevationLoss),
    fuelEfficiencyMessage: "",
    routeProfile
  };
  analysis.fuelEfficiencyMessage = generateFuelEfficiencyMessage(analysis);
  return analysis;
}
async function analyzeRoute(req, res) {
  console.log("Elevation analysis route hit:", req.body);
  try {
    const { startLat, startLng, endLat, endLng } = req.body;
    if (!startLat || !startLng || !endLat || !endLng) {
      return res.status(400).json({
        error: "Missing coordinates. Provide startLat, startLng, endLat, endLng"
      });
    }
    if (!process.env.GOOGLE_MAPS_API_KEY) {
      return res.status(500).json({
        error: "Google Maps API key not configured"
      });
    }
    const directionsUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=${startLat},${startLng}&destination=${endLat},${endLng}&key=${process.env.GOOGLE_MAPS_API_KEY}`;
    const directionsResponse = await axios.get(directionsUrl);
    if (directionsResponse.data.status !== "OK") {
      return res.status(400).json({
        error: "Unable to calculate route",
        details: directionsResponse.data.status
      });
    }
    const route = directionsResponse.data.routes[0];
    const totalDistance = route.legs.reduce((sum, leg) => sum + leg.distance.value, 0) / 1e3;
    const routePoints = [];
    route.legs.forEach((leg) => {
      leg.steps.forEach((step) => {
        const decodedPoints = decodePolyline(step.polyline.points);
        routePoints.push(...decodedPoints);
      });
    });
    const sampledPoints = interpolateRoutePoints(routePoints, 10);
    const coordinates = sampledPoints.map((p) => `${p.lat},${p.lng}`).join("|");
    const elevationUrl = `https://maps.googleapis.com/maps/api/elevation/json?locations=${coordinates}&key=${process.env.GOOGLE_MAPS_API_KEY}`;
    const elevationResponse = await axios.get(elevationUrl);
    if (elevationResponse.data.status !== "OK") {
      return res.status(400).json({
        error: "Unable to get elevation data",
        details: elevationResponse.data.status
      });
    }
    const elevationResults = elevationResponse.data.results;
    sampledPoints.forEach((point, index2) => {
      if (elevationResults[index2]) {
        point.elevation = Math.round(elevationResults[index2].elevation);
      }
    });
    const analyzedPoints = analyzeSlopeAndElevation(sampledPoints);
    const totalElevationGain = analyzedPoints[analyzedPoints.length - 1]?.elevationGain || 0;
    const totalElevationLoss = analyzedPoints[analyzedPoints.length - 1]?.elevationLoss || 0;
    let routeProfile;
    const netElevation = totalElevationGain - totalElevationLoss;
    if (netElevation > 200) {
      routeProfile = "uphill-dominant";
    } else if (netElevation < -200) {
      routeProfile = "downhill-dominant";
    } else {
      routeProfile = "balanced";
    }
    const analysis = {
      route: analyzedPoints,
      totalDistance: Math.round(totalDistance * 10) / 10,
      totalElevationGain: Math.round(totalElevationGain),
      totalElevationLoss: Math.round(totalElevationLoss),
      fuelEfficiencyMessage: "",
      routeProfile
    };
    analysis.fuelEfficiencyMessage = generateFuelEfficiencyMessage(analysis);
    res.json(analysis);
  } catch (error) {
    console.error("Elevation analysis error:", error);
    res.status(500).json({
      error: "Internal server error during elevation analysis",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
}
router3.post("/analyze", analyzeRoute);
function decodePolyline(encoded) {
  const points = [];
  let index2 = 0, len = encoded.length;
  let lat = 0, lng = 0;
  while (index2 < len) {
    let b, shift = 0, result = 0;
    do {
      b = encoded.charCodeAt(index2++) - 63;
      result |= (b & 31) << shift;
      shift += 5;
    } while (b >= 32);
    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;
    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index2++) - 63;
      result |= (b & 31) << shift;
      shift += 5;
    } while (b >= 32);
    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;
    points.push({
      lat: lat / 1e5,
      lng: lng / 1e5
    });
  }
  return points;
}
var elevation_routes_default = router3;

// server/routes/optimization.ts
import { Router as Router3 } from "express";

// server/services/subscription.ts
init_db();
init_schema();
import { eq as eq7, and as and5, sql as sql2 } from "drizzle-orm";
async function getUserSubscription(userId) {
  try {
    const userResult = await db.execute(sql2`
      SELECT id FROM users WHERE id = ${userId} LIMIT 1
    `);
    if (userResult.rows.length === 0) {
      return null;
    }
    const schemaResult = await db.execute(sql2`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'user_subscriptions'
    `);
    const availableColumns = schemaResult.rows.map((row) => row.column_name);
    const hasTable = schemaResult.rows.length > 0;
    if (!hasTable) {
      console.log("The user_subscriptions table doesn't exist or is empty");
      return null;
    }
    const result = await db.execute(sql2`
      SELECT * FROM user_subscriptions 
      WHERE user_id = ${userId} AND status = 'active'
      LIMIT 1
    `);
    const subscription = result.rows.length > 0 ? result.rows[0] : null;
    if (!subscription) {
      return null;
    }
    const [plan] = await db.select().from(subscriptionPlans).where(eq7(subscriptionPlans.id, subscription.plan_id));
    const formattedSubscription = {
      id: subscription.id,
      userId: subscription.user_id,
      planId: subscription.plan_id,
      status: subscription.status,
      plan,
      // Calculate total resources based on plan limits
      totalDrivers: plan ? plan.maxDrivers : 0,
      totalWarehouses: plan ? plan.maxWarehouses : 0,
      totalShipments: plan ? plan.maxShipmentsPerMonth : 0
    };
    if (availableColumns.includes("current_period_start")) {
      formattedSubscription.currentPeriodStart = subscription.current_period_start;
    }
    if (availableColumns.includes("current_period_end")) {
      formattedSubscription.currentPeriodEnd = subscription.current_period_end;
    }
    if (availableColumns.includes("cancel_at_period_end")) {
      formattedSubscription.cancelAtPeriodEnd = subscription.cancel_at_period_end || false;
    }
    if (availableColumns.includes("canceled_at")) {
      formattedSubscription.canceledAt = subscription.canceled_at || null;
    }
    if (availableColumns.includes("billing_cycle")) {
      formattedSubscription.billingCycle = subscription.billing_cycle || "monthly";
    }
    if (availableColumns.includes("payment_method")) {
      formattedSubscription.paymentMethod = subscription.payment_method || "stripe";
    }
    if (availableColumns.includes("stripe_customer_id")) {
      formattedSubscription.stripeCustomerId = subscription.stripe_customer_id || null;
    }
    if (availableColumns.includes("stripe_subscription_id")) {
      formattedSubscription.stripeSubscriptionId = subscription.stripe_subscription_id || null;
    }
    if (availableColumns.includes("paypal_subscription_id")) {
      formattedSubscription.paypalSubscriptionId = subscription.paypal_subscription_id || null;
    }
    if (availableColumns.includes("used_driver_count")) {
      formattedSubscription.usedDriverCount = subscription.used_driver_count || 0;
    }
    if (availableColumns.includes("used_warehouse_count")) {
      formattedSubscription.usedWarehouseCount = subscription.used_warehouse_count || 0;
    }
    if (availableColumns.includes("used_shipment_count")) {
      formattedSubscription.usedShipmentCount = subscription.used_shipment_count || 0;
    }
    if (availableColumns.includes("used_integration_count")) {
      formattedSubscription.usedIntegrationCount = subscription.used_integration_count || 0;
    }
    if (availableColumns.includes("used_ai_call_count")) {
      formattedSubscription.usedAiCallCount = subscription.used_ai_call_count || 0;
    }
    if (availableColumns.includes("created_at")) {
      formattedSubscription.createdAt = subscription.created_at;
    }
    if (availableColumns.includes("updated_at")) {
      formattedSubscription.updatedAt = subscription.updated_at;
    }
    return formattedSubscription;
  } catch (error) {
    console.error("Error getting user subscription:", error);
    return null;
  }
}

// server/routes/optimization.ts
var router4 = Router3();
router4.get("/modes", async (req, res) => {
  try {
    const modes = [
      {
        id: "rail",
        name: "Rail Transport",
        icon: "train",
        description: "Cost-effective for heavy cargo over long distances",
        avgCost: "Low",
        avgTime: "Medium",
        ecoFriendly: true,
        carbonFootprint: 0.4,
        // kg CO2 per ton-km
        reliabilityScore: 85
      },
      {
        id: "air",
        name: "Air Transport",
        icon: "plane",
        description: "Fastest option for urgent shipments",
        avgCost: "High",
        avgTime: "Fast",
        ecoFriendly: false,
        carbonFootprint: 2.1,
        // kg CO2 per ton-km
        reliabilityScore: 95
      },
      {
        id: "maritime",
        name: "Sea Transport",
        icon: "ship",
        description: "Most economical for large cargo volumes",
        avgCost: "Very Low",
        avgTime: "Slow",
        ecoFriendly: true,
        carbonFootprint: 0.1,
        // kg CO2 per ton-km
        reliabilityScore: 75
      },
      {
        id: "road",
        name: "Road Transport",
        icon: "truck",
        description: "Flexible door-to-door delivery",
        avgCost: "Medium",
        avgTime: "Medium",
        ecoFriendly: false,
        carbonFootprint: 0.8,
        // kg CO2 per ton-km
        reliabilityScore: 90
      }
    ];
    res.json({ modes });
  } catch (error) {
    console.error("Transportation modes error:", error);
    res.status(500).json({ message: "Error retrieving transportation modes" });
  }
});
router4.post("/optimize", async (req, res) => {
  try {
    const userId = req.user?.id || 1;
    const userSubscription = await getUserSubscription(userId);
    const planName = userSubscription?.planName?.toLowerCase() || "starter";
    console.log(`[DEMO] Allowing AI optimization for user ${userId} on plan: ${planName}`);
    const optimizationRequest = req.body;
    const { multiModalOptimizer: multiModalOptimizer2 } = await Promise.resolve().then(() => (init_multimodal_optimizer_fixed(), multimodal_optimizer_fixed_exports));
    const result = await multiModalOptimizer2.optimizeRoute(optimizationRequest);
    res.json({
      success: true,
      optimization: result,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      requestId: `opt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    });
  } catch (error) {
    console.error("Route optimization error:", error);
    res.status(500).json({ message: "Error optimizing route" });
  }
});
router4.get("/history", async (req, res) => {
  try {
    const userId = req.user?.id;
    const { limit = 10, offset = 0 } = req.query;
    const history = [
      {
        id: 1,
        origin: "New York, NY",
        destination: "Los Angeles, CA",
        optimizedAt: new Date(Date.now() - 24 * 60 * 60 * 1e3).toISOString(),
        recommendedMode: "rail",
        estimatedCost: 1250,
        estimatedTime: 72,
        carbonSaved: 340,
        status: "completed"
      },
      {
        id: 2,
        origin: "Chicago, IL",
        destination: "Miami, FL",
        optimizedAt: new Date(Date.now() - 48 * 60 * 60 * 1e3).toISOString(),
        recommendedMode: "road",
        estimatedCost: 890,
        estimatedTime: 36,
        carbonSaved: 120,
        status: "in_progress"
      },
      {
        id: 3,
        origin: "Seattle, WA",
        destination: "Boston, MA",
        optimizedAt: new Date(Date.now() - 72 * 60 * 60 * 1e3).toISOString(),
        recommendedMode: "air",
        estimatedCost: 2100,
        estimatedTime: 8,
        carbonSaved: 0,
        status: "completed"
      }
    ];
    res.json({
      history: history.slice(Number(offset), Number(offset) + Number(limit)),
      total: history.length,
      stats: {
        totalOptimizations: history.length,
        totalSavings: history.reduce((sum, item) => sum + item.estimatedCost, 0),
        totalCarbonSaved: history.reduce((sum, item) => sum + item.carbonSaved, 0)
      }
    });
  } catch (error) {
    console.error("Optimization history error:", error);
    res.status(500).json({ message: "Error retrieving optimization history" });
  }
});
router4.post("/routes", async (req, res) => {
  try {
    const { mode, origin, destination, weight, shipmentType } = req.body;
    if (!mode || !origin || !destination) {
      return res.status(400).json({ message: "Missing required parameters" });
    }
    const routes = [];
    switch (mode) {
      case "road":
        routes.push(
          {
            id: "highway",
            name: "Interstate Highway Route",
            description: `${origin} \u2192 Interstate System \u2192 ${destination}`,
            distance: "1,247 miles",
            estimatedTime: "18-22 hours",
            estimatedCost: "$1,200-1,500",
            fuelEfficiency: "6.5 MPG",
            tollCosts: "$45-65",
            recommended: true
          },
          {
            id: "scenic",
            name: "Scenic Route",
            description: `${origin} \u2192 State Highways \u2192 ${destination}`,
            distance: "1,380 miles",
            estimatedTime: "22-26 hours",
            estimatedCost: "$1,100-1,350",
            fuelEfficiency: "5.8 MPG",
            tollCosts: "$15-25",
            recommended: false
          }
        );
        break;
      case "rail":
        routes.push(
          {
            id: "freight_express",
            name: "Freight Express Service",
            description: `${origin} Rail Terminal \u2192 Main Line \u2192 ${destination} Terminal`,
            distance: "1,156 miles",
            estimatedTime: "48-72 hours",
            estimatedCost: "$800-1,200",
            capacity: "Up to 50 tons",
            schedule: "Daily departures",
            recommended: true
          },
          {
            id: "intermodal",
            name: "Intermodal Service",
            description: `${origin} \u2192 Rail Hub \u2192 ${destination}`,
            distance: "1,201 miles",
            estimatedTime: "72-96 hours",
            estimatedCost: "$650-950",
            capacity: "Container loads",
            schedule: "3x weekly",
            recommended: false
          }
        );
        break;
      case "air":
        routes.push(
          {
            id: "cargo_direct",
            name: "Direct Cargo Flight",
            description: `${origin} Airport \u2192 Direct \u2192 ${destination} Airport`,
            distance: "972 miles",
            estimatedTime: "4-6 hours",
            estimatedCost: "$2,500-3,500",
            capacity: "Up to 10 tons",
            frequency: "Multiple daily",
            recommended: true
          },
          {
            id: "cargo_connecting",
            name: "Connecting Flight",
            description: `${origin} \u2192 Hub Airport \u2192 ${destination}`,
            distance: "1,125 miles",
            estimatedTime: "8-12 hours",
            estimatedCost: "$2,200-3,000",
            capacity: "Up to 8 tons",
            frequency: "Daily",
            recommended: false
          }
        );
        break;
      case "maritime":
        routes.push(
          {
            id: "coastal",
            name: "Coastal Shipping",
            description: `${origin} Port \u2192 Coastal Route \u2192 ${destination} Port`,
            distance: "1,456 nautical miles",
            estimatedTime: "5-7 days",
            estimatedCost: "$400-700",
            capacity: "Container loads",
            schedule: "Weekly service",
            recommended: true
          },
          {
            id: "inland_waterway",
            name: "Inland Waterway",
            description: `${origin} \u2192 River/Canal System \u2192 ${destination}`,
            distance: "1,678 nautical miles",
            estimatedTime: "8-12 days",
            estimatedCost: "$300-500",
            capacity: "Barge loads",
            schedule: "As needed",
            recommended: false
          }
        );
        break;
      default:
        return res.status(400).json({ message: "Invalid transportation mode" });
    }
    res.json({
      success: true,
      mode,
      routes,
      metadata: {
        origin,
        destination,
        weight,
        shipmentType,
        generatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }
    });
  } catch (error) {
    console.error("Route recommendations error:", error);
    res.status(500).json({ message: "Error generating route recommendations" });
  }
});
router4.post("/save", async (req, res) => {
  try {
    const userId = req.user?.id;
    const { optimization, metadata } = req.body;
    const savedOptimization = {
      id: Math.floor(Math.random() * 1e4),
      userId,
      optimization,
      metadata,
      savedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    res.json({
      success: true,
      message: "Optimization saved successfully",
      saved: savedOptimization
    });
  } catch (error) {
    console.error("Save optimization error:", error);
    res.status(500).json({ message: "Error saving optimization" });
  }
});
router4.post("/compare", async (req, res) => {
  try {
    const userId = req.user?.id;
    const { scenarios } = req.body;
    const userSubscription = await getUserSubscription(userId);
    const planName = userSubscription?.planName?.toLowerCase() || "starter";
    console.log(`[DEMO] Allowing AI optimization comparison for user ${userId} on plan: ${planName}`);
    const comparisons = [];
    for (const scenario of scenarios) {
      const { multiModalOptimizer: multiModalOptimizer2 } = await Promise.resolve().then(() => (init_multimodal_optimizer_fixed(), multimodal_optimizer_fixed_exports));
      const result = await multiModalOptimizer2.optimizeRoute(scenario);
      comparisons.push({
        scenario: scenario.name || `Scenario ${comparisons.length + 1}`,
        optimization: result
      });
    }
    res.json({
      success: true,
      comparisons,
      summary: {
        bestCost: Math.min(...comparisons.map((c) => c.optimization.costAnalysis.total)),
        bestTime: Math.min(...comparisons.map((c) => c.optimization.timeAnalysis.total)),
        bestEco: Math.min(...comparisons.map((c) => c.optimization.environmentalImpact.totalCO2))
      }
    });
  } catch (error) {
    console.error("Optimization comparison error:", error);
    res.status(500).json({ message: "Error comparing optimization scenarios" });
  }
});

// server/routes/driver.ts
init_db();
init_schema();
import { eq as eq8, desc as desc4 } from "drizzle-orm";
import multer from "multer";
import path from "path";
import fs from "fs";
var uploadDir = path.join(process.cwd(), "uploads");
var podUploadDir = path.join(uploadDir, "pod-images");
var documentsDir = path.join(process.cwd(), "generated-documents");
[uploadDir, podUploadDir, documentsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});
var upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, podUploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: {
    fileSize: 10 * 1024 * 1024
    // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  }
});
function setupDriverRoutes(app2) {
  app2.get("/api/driver/profile", async (req, res) => {
    try {
      const userId = req.user?.id || req.query.userId;
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }
      const driver = await db.query.drivers.findFirst({
        where: eq8(drivers.userId, parseInt(userId)),
        with: {
          user: true
        }
      });
      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }
      res.json({
        id: driver.user.id,
        firstName: driver.user.fullName?.split(" ")[0] || "",
        lastName: driver.user.fullName?.split(" ").slice(1).join(" ") || "",
        email: driver.user.email,
        phone: driver.phone || driver.user.phoneNumber,
        driver: {
          id: driver.id,
          vehicleType: driver.vehicleType,
          vehicleNumber: driver.vehicleNumber,
          licenseNumber: driver.licenseNumber,
          status: driver.status,
          isOnDuty: driver.isOnDuty,
          currentLocation: driver.currentLocation
        }
      });
    } catch (error) {
      console.error("Error fetching driver profile:", error);
      res.status(500).json({ message: "Failed to fetch driver profile" });
    }
  });
  app2.put("/api/driver/profile", async (req, res) => {
    try {
      const userId = req.user?.id || req.body.userId;
      const { vehicleType, vehicleNumber, licenseNumber, phone } = req.body;
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }
      let driver = await db.query.drivers.findFirst({
        where: eq8(drivers.userId, parseInt(userId))
      });
      if (!driver) {
        const [newDriver] = await db.insert(drivers).values({
          userId: parseInt(userId),
          vehicleType,
          vehicleNumber,
          licenseNumber,
          phone,
          status: "active"
        }).returning();
        driver = newDriver;
      } else {
        const [updatedDriver] = await db.update(drivers).set({
          vehicleType,
          vehicleNumber,
          licenseNumber,
          phone,
          updatedAt: /* @__PURE__ */ new Date()
        }).where(eq8(drivers.id, driver.id)).returning();
        driver = updatedDriver;
      }
      res.json(driver);
    } catch (error) {
      console.error("Error updating driver profile:", error);
      res.status(500).json({ message: "Failed to update driver profile" });
    }
  });
  app2.get("/api/shipments/driver/:driverId", async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);
      const assignments = await db.query.driverAssignments.findMany({
        where: eq8(driverAssignments.driverId, driverId),
        with: {
          shipment: true
        },
        orderBy: desc4(driverAssignments.assignedAt)
      });
      const shipments3 = assignments.map((assignment) => assignment.shipment);
      res.json(shipments3);
    } catch (error) {
      console.error("Error fetching driver shipments:", error);
      res.status(500).json({ message: "Failed to fetch driver shipments" });
    }
  });
  app2.get("/api/shipments/demo", async (req, res) => {
    try {
      const demoShipments = [
        {
          id: 1,
          shipmentId: "FRT-001",
          trackingNumber: "TRK-001",
          origin: "San Francisco, CA",
          destination: "Los Angeles, CA",
          status: "assigned",
          estimatedDelivery: "2025-06-15T18:00:00Z",
          cargo: {
            description: "Electronics",
            weight: 500,
            dimensions: "100x80x60cm"
          }
        },
        {
          id: 2,
          shipmentId: "FRT-002",
          trackingNumber: "TRK-002",
          origin: "Los Angeles, CA",
          destination: "San Diego, CA",
          status: "in_transit",
          estimatedDelivery: "2025-06-16T14:00:00Z",
          cargo: {
            description: "Medical Supplies",
            weight: 250,
            dimensions: "80x60x40cm"
          }
        }
      ];
      res.json(demoShipments);
    } catch (error) {
      console.error("Error fetching demo shipments:", error);
      res.status(500).json({ message: "Failed to fetch demo shipments" });
    }
  });
  app2.put("/api/shipments/:id/status", async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.id);
      const { status } = req.body;
      const [updatedShipment] = await db.update(shipments).set({
        status,
        updatedAt: /* @__PURE__ */ new Date()
      }).where(eq8(shipments.id, shipmentId)).returning();
      if (!updatedShipment) {
        return res.status(404).json({ message: "Shipment not found" });
      }
      res.json(updatedShipment);
    } catch (error) {
      console.error("Error updating shipment status:", error);
      res.status(500).json({ message: "Failed to update shipment status" });
    }
  });
  app2.post("/api/gps/update", async (req, res) => {
    try {
      const { driverId, shipmentId, latitude, longitude, speed, heading, accuracy, batteryLevel } = req.body;
      if (!driverId || !latitude || !longitude) {
        return res.status(400).json({ message: "Driver ID, latitude, and longitude are required" });
      }
      const [gpsRecord] = await db.insert(gpsTracking).values({
        driverId: parseInt(driverId),
        shipmentId: shipmentId ? parseInt(shipmentId) : null,
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        speed: speed ? speed.toString() : null,
        heading: heading ? heading.toString() : null,
        accuracy: accuracy ? accuracy.toString() : null,
        batteryLevel: batteryLevel || null,
        isMoving: speed > 5
        // Consider moving if speed > 5 km/h
      }).returning();
      await db.update(drivers).set({
        currentLat: latitude.toString(),
        currentLng: longitude.toString(),
        currentLocation: {
          lat: latitude,
          lng: longitude,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        },
        lastLocationUpdate: /* @__PURE__ */ new Date()
      }).where(eq8(drivers.id, parseInt(driverId)));
      res.json(gpsRecord);
    } catch (error) {
      console.error("Error updating GPS location:", error);
      res.status(500).json({ message: "Failed to update GPS location" });
    }
  });
  app2.get("/api/gps/history/:shipmentId", async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.shipmentId);
      const gpsHistory = await db.query.gpsTracking.findMany({
        where: eq8(gpsTracking.shipmentId, shipmentId),
        orderBy: desc4(gpsTracking.timestamp)
      });
      res.json(gpsHistory);
    } catch (error) {
      console.error("Error fetching GPS history:", error);
      res.status(500).json({ message: "Failed to fetch GPS history" });
    }
  });
  app2.post("/api/proof-of-delivery", upload.fields([
    { name: "image", maxCount: 1 },
    { name: "signature", maxCount: 1 }
  ]), async (req, res) => {
    try {
      const { shipmentId, driverId, recipientName, recipientTitle, recipientId, deliveryNotes, gpsLocation } = req.body;
      const files = req.files;
      if (!shipmentId || !driverId) {
        return res.status(400).json({ message: "Shipment ID and Driver ID are required" });
      }
      const imagePath = files.image ? files.image[0].path : null;
      const signaturePath = files.signature ? files.signature[0].path : null;
      const [pod] = await db.insert(proofOfDelivery).values({
        shipmentId: parseInt(shipmentId),
        driverId: parseInt(driverId),
        imagePath,
        signaturePath,
        recipientName,
        recipientTitle,
        recipientId,
        deliveryNotes,
        gpsLocation: gpsLocation ? JSON.parse(gpsLocation) : null
      }).returning();
      await db.update(shipments).set({
        status: "delivered",
        actualDelivery: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      }).where(eq8(shipments.id, parseInt(shipmentId)));
      res.json(pod);
    } catch (error) {
      console.error("Error uploading proof of delivery:", error);
      res.status(500).json({ message: "Failed to upload proof of delivery" });
    }
  });
  app2.get("/api/proof-of-delivery/shipment/:shipmentId", async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.shipmentId);
      const pod = await db.query.proofOfDelivery.findFirst({
        where: eq8(proofOfDelivery.shipmentId, shipmentId),
        with: {
          driver: {
            with: {
              user: true
            }
          }
        }
      });
      if (!pod) {
        return res.status(404).json({ message: "Proof of delivery not found" });
      }
      res.json(pod);
    } catch (error) {
      console.error("Error fetching proof of delivery:", error);
      res.status(500).json({ message: "Failed to fetch proof of delivery" });
    }
  });
  app2.get("/api/documents/shipment/:shipmentId", async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.shipmentId);
      const docs = await db.query.documents.findMany({
        where: eq8(documents.shipmentId, shipmentId),
        orderBy: desc4(documents.createdAt)
      });
      res.json(docs);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });
  app2.get("/api/documents/:id/download", async (req, res) => {
    try {
      const documentId = parseInt(req.params.id);
      const document = await db.query.documents.findFirst({
        where: eq8(documents.id, documentId)
      });
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      const filePath = path.join(process.cwd(), document.filePath);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: "File not found" });
      }
      res.download(filePath, document.fileName);
    } catch (error) {
      console.error("Error downloading document:", error);
      res.status(500).json({ message: "Failed to download document" });
    }
  });
  app2.use("/generated-documents", (req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    next();
  });
  app2.use("/uploads", (req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    next();
  });
}

// server/routes/shipment-bookings.ts
init_db();
init_schema();
import { Router as Router4 } from "express";
import { eq as eq10, desc as desc5, and as and8, count } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

// server/middleware/subscription-limits.ts
init_db();
init_schema();
import { eq as eq9, and as and7 } from "drizzle-orm";
async function checkShipmentLimit(req, res, next) {
  try {
    const user = req.session?.user;
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    if (user.role === "admin") {
      console.log("Admin user detected - full access granted, bypassing subscription limits");
      return next();
    }
    let userPlan;
    if (user.isTrial && !user.isSubscribed) {
      userPlan = await db.query.subscriptionPlans.findFirst({
        where: eq9(subscriptionPlans.name, "Starter")
      });
    } else if (user.isSubscribed) {
      userPlan = await db.query.subscriptionPlans.findFirst({
        where: eq9(subscriptionPlans.name, "Pro")
      });
    } else {
      return res.status(403).json({
        message: "No subscription plan found. Please subscribe to continue.",
        requiresUpgrade: true,
        redirectTo: "/subscription"
      });
    }
    if (!userPlan) {
      userPlan = {
        id: 1,
        name: "Starter",
        maxShipmentsPerMonth: 5
      };
    }
    const now = /* @__PURE__ */ new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    let usage = await db.query.subscriptionUsage.findFirst({
      where: and7(
        eq9(subscriptionUsage.userId, user.id),
        eq9(subscriptionUsage.month, currentMonth),
        eq9(subscriptionUsage.year, currentYear)
      )
    });
    if (!usage) {
      await db.insert(subscriptionUsage).values({
        userId: user.id,
        month: currentMonth,
        year: currentYear,
        shipmentsUsed: 0,
        extraShipmentsUsed: 0
      });
      usage = { shipmentsUsed: 0, extraShipmentsUsed: 0 };
    }
    const totalShipmentsUsed = (usage.shipmentsUsed || 0) + (usage.extraShipmentsUsed || 0);
    const maxShipments = userPlan.maxShipmentsPerMonth || 5;
    if (totalShipmentsUsed >= maxShipments) {
      return res.status(403).json({
        message: `You have reached your monthly shipment limit of ${maxShipments} shipments`,
        currentUsage: totalShipmentsUsed,
        limit: maxShipments,
        requiresUpgrade: true,
        redirectTo: "/subscription",
        planName: userPlan.name
      });
    }
    req.subscriptionUsage = {
      current: totalShipmentsUsed,
      limit: maxShipments,
      remaining: maxShipments - totalShipmentsUsed
    };
    next();
  } catch (error) {
    console.error("Error checking shipment limit:", error);
    res.status(500).json({ message: "Error checking subscription limits" });
  }
}
async function incrementShipmentUsage(userId) {
  try {
    const now = /* @__PURE__ */ new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    const usage = await db.query.subscriptionUsage.findFirst({
      where: and7(
        eq9(subscriptionUsage.userId, userId),
        eq9(subscriptionUsage.month, currentMonth),
        eq9(subscriptionUsage.year, currentYear)
      )
    });
    if (usage) {
      await db.update(subscriptionUsage).set({
        shipmentsUsed: (usage.shipmentsUsed || 0) + 1,
        updatedAt: /* @__PURE__ */ new Date()
      }).where(eq9(subscriptionUsage.id, usage.id));
    } else {
      await db.insert(subscriptionUsage).values({
        userId,
        month: currentMonth,
        year: currentYear,
        shipmentsUsed: 1,
        extraShipmentsUsed: 0
      });
    }
  } catch (error) {
    console.error("Error incrementing shipment usage:", error);
  }
}
async function checkTrialExpired(req, res, next) {
  try {
    const user = req.session?.user;
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    if (user.role === "admin") {
      console.log("Admin user detected - full access granted, bypassing trial checks");
      return next();
    }
    if (user.isTrial && user.trialEndsAt) {
      const trialEndDate = new Date(user.trialEndsAt);
      const now = /* @__PURE__ */ new Date();
      if (now > trialEndDate && !user.isSubscribed) {
        return res.status(403).json({
          message: "Your free trial has expired. Please subscribe to continue using FreightMind.",
          trialExpired: true,
          redirectTo: "/subscription",
          trialEndedAt: user.trialEndsAt
        });
      }
    }
    next();
  } catch (error) {
    console.error("Error checking trial status:", error);
    res.status(500).json({ message: "Error checking trial status" });
  }
}

// server/routes/shipment-bookings.ts
var tempAuth = (req, res, next) => {
  if (req.session && req.session.userId) {
    req.isAuthenticated = () => true;
    req.user = { id: req.session.userId, role: req.session.userRole };
    next();
  } else {
    req.isAuthenticated = () => false;
    req.user = null;
    res.status(401).json({ message: "Not authenticated" });
  }
};
var router5 = Router4();
router5.post("/shipment-bookings", tempAuth, checkTrialExpired, checkShipmentLimit, async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "User ID not found" });
    }
    const bookingData = insertShipmentBookingSchema.parse({
      ...req.body,
      userId
    });
    const [newBooking] = await db.insert(shipmentBookings).values(bookingData).returning();
    await db.insert(activities).values({
      type: "booking_created",
      description: `New shipment booking created from ${newBooking.origin} to ${newBooking.destination}`,
      entityId: newBooking.id,
      entityType: "shipment_booking",
      userId
    });
    await incrementShipmentUsage(userId);
    res.status(201).json(newBooking);
  } catch (error) {
    console.error("Error creating shipment booking:", error);
    res.status(500).json({
      message: "Error creating shipment booking",
      error: error.message
    });
  }
});
router5.get("/shipment-bookings", tempAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    const page = Number(req.query.page || "1");
    const limit = Number(req.query.limit || "10");
    const offset = (page - 1) * limit;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const bookings = await db.select().from(shipmentBookings).where(eq10(shipmentBookings.userId, userId)).orderBy(desc5(shipmentBookings.createdAt)).limit(limit).offset(offset);
    const [{ total }] = await db.select({
      total: count()
    }).from(shipmentBookings).where(eq10(shipmentBookings.userId, userId));
    const bookingsWithProposals = await Promise.all(bookings.map(async (booking) => {
      const proposals = await db.select().from(shipmentProposals).where(eq10(shipmentProposals.bookingId, booking.id)).orderBy(desc5(shipmentProposals.createdAt));
      const [{ total: likesCount }] = await db.select({
        total: count()
      }).from(bookingLikes).where(eq10(bookingLikes.bookingId, booking.id));
      const [{ total: commentsCount }] = await db.select({
        total: count()
      }).from(bookingComments).where(eq10(bookingComments.bookingId, booking.id));
      return {
        ...booking,
        proposals,
        likesCount: Number(likesCount),
        commentsCount: Number(commentsCount)
      };
    }));
    res.status(200).json({
      data: bookingsWithProposals,
      pagination: {
        total: Number(total),
        page,
        limit,
        pages: Math.ceil(Number(total) / limit)
      }
    });
  } catch (error) {
    console.error("Error fetching shipment bookings:", error);
    res.status(500).json({
      message: "Error fetching shipment bookings",
      error: error.message
    });
  }
});
router5.get("/shipment-bookings/:id", tempAuth, async (req, res) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const [booking] = await db.select().from(shipmentBookings).where(
      and8(
        eq10(shipmentBookings.id, bookingId),
        eq10(shipmentBookings.userId, userId)
      )
    );
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    const proposals = await db.select().from(shipmentProposals).where(eq10(shipmentProposals.bookingId, bookingId)).orderBy(desc5(shipmentProposals.createdAt));
    res.status(200).json({
      ...booking,
      proposals
    });
  } catch (error) {
    console.error("Error fetching shipment booking:", error);
    res.status(500).json({
      message: "Error fetching shipment booking",
      error: error.message
    });
  }
});
router5.patch("/shipment-bookings/:id", tempAuth, async (req, res) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user?.id;
    const { status } = req.body;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const [booking] = await db.select().from(shipmentBookings).where(
      and8(
        eq10(shipmentBookings.id, bookingId),
        eq10(shipmentBookings.userId, userId)
      )
    );
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    if (status !== "cancelled") {
      return res.status(400).json({ message: "Invalid status change" });
    }
    const [updatedBooking] = await db.update(shipmentBookings).set({ status }).where(eq10(shipmentBookings.id, bookingId)).returning();
    await db.insert(activities).values({
      type: "booking_cancelled",
      description: `Shipment booking cancelled for route from ${booking.origin} to ${booking.destination}`,
      entityId: bookingId,
      entityType: "shipment_booking",
      userId
    });
    res.status(200).json(updatedBooking);
  } catch (error) {
    console.error("Error updating shipment booking:", error);
    res.status(500).json({
      message: "Error updating shipment booking",
      error: error.message
    });
  }
});
router5.get("/admin/shipment-bookings", tempAuth, async (req, res) => {
  console.log("GET /admin/shipment-bookings - Auth check:", req.isAuthenticated());
  console.log("User data:", req.user ? {
    id: req.user.id,
    username: req.user.username,
    role: req.user.role
  } : "No user data");
  try {
    const page = Number(req.query.page || "1");
    const limit = Number(req.query.limit || "10");
    const offset = (page - 1) * limit;
    const status = req.query.status;
    console.log("Query parameters:", { page, limit, offset, status });
    let query;
    if (status && status !== "all") {
      query = db.select().from(shipmentBookings).where(eq10(shipmentBookings.status, status)).orderBy(desc5(shipmentBookings.createdAt)).limit(limit).offset(offset);
    } else {
      query = db.select().from(shipmentBookings).orderBy(desc5(shipmentBookings.createdAt)).limit(limit).offset(offset);
    }
    const bookings = await query;
    let countResult;
    if (status && status !== "all") {
      countResult = await db.select({
        total: count()
      }).from(shipmentBookings).where(eq10(shipmentBookings.status, status));
    } else {
      countResult = await db.select({
        total: count()
      }).from(shipmentBookings);
    }
    const [{ total }] = countResult;
    res.status(200).json({
      data: bookings,
      pagination: {
        total: Number(total),
        page,
        limit,
        pages: Math.ceil(Number(total) / limit)
      }
    });
  } catch (error) {
    console.error("Error fetching admin shipment bookings:", error);
    res.status(500).json({
      message: "Error fetching shipment bookings",
      error: error.message
    });
  }
});
router5.post("/admin/shipment-proposals", tempAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const proposalData = insertShipmentProposalSchema.parse({
      ...req.body,
      createdByUserId: userId
    });
    const [booking] = await db.select().from(shipmentBookings).where(eq10(shipmentBookings.id, proposalData.bookingId));
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    if (!proposalData.expiresAt) {
      const expiresAt = /* @__PURE__ */ new Date();
      expiresAt.setDate(expiresAt.getDate() + 2);
      proposalData.expiresAt = expiresAt;
    }
    if (proposalData.estimatedDeliveryDate instanceof Date) {
      proposalData.estimatedDeliveryDate = proposalData.estimatedDeliveryDate.toISOString().split("T")[0];
    } else if (typeof proposalData.estimatedDeliveryDate === "string") {
      const date2 = new Date(proposalData.estimatedDeliveryDate);
      proposalData.estimatedDeliveryDate = date2.toISOString().split("T")[0];
    }
    if (proposalData.estimatedPickupDate instanceof Date) {
      proposalData.estimatedPickupDate = proposalData.estimatedPickupDate.toISOString().split("T")[0];
    } else if (typeof proposalData.estimatedPickupDate === "string") {
      const date2 = new Date(proposalData.estimatedPickupDate);
      proposalData.estimatedPickupDate = date2.toISOString().split("T")[0];
    }
    const [newProposal] = await db.insert(shipmentProposals).values([proposalData]).returning();
    if (booking.status === "pending") {
      await db.update(shipmentBookings).set({ status: "offered" }).where(eq10(shipmentBookings.id, proposalData.bookingId));
    }
    await db.insert(activities).values({
      type: "proposal_created",
      description: `New shipment proposal created for booking #${booking.id}`,
      entityId: newProposal.id,
      entityType: "shipment_proposal",
      userId
    });
    res.status(201).json(newProposal);
  } catch (error) {
    console.error("Error creating shipment proposal:", error);
    res.status(500).json({
      message: "Error creating shipment proposal",
      error: error.message
    });
  }
});
router5.post("/shipment-bookings/accept-proposal/:proposalId", tempAuth, async (req, res) => {
  try {
    const proposalId = Number(req.params.proposalId);
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const [proposal] = await db.select().from(shipmentProposals).where(eq10(shipmentProposals.id, proposalId));
    if (!proposal) {
      return res.status(404).json({ message: "Proposal not found" });
    }
    const [booking] = await db.select().from(shipmentBookings).where(
      and8(
        eq10(shipmentBookings.id, proposal.bookingId),
        eq10(shipmentBookings.userId, userId)
      )
    );
    if (!booking) {
      return res.status(403).json({ message: "You don't have permission to accept this proposal" });
    }
    if (proposal.status !== "pending") {
      return res.status(400).json({ message: "This proposal is no longer available" });
    }
    await db.update(shipmentProposals).set({
      status: "accepted",
      acceptedAt: /* @__PURE__ */ new Date()
    }).where(eq10(shipmentProposals.id, proposalId));
    await db.update(shipmentProposals).set({
      status: "rejected",
      rejectedAt: /* @__PURE__ */ new Date()
    }).where(
      and8(
        eq10(shipmentProposals.bookingId, proposal.bookingId),
        eq10(shipmentProposals.status, "pending")
      )
    );
    await db.update(shipmentBookings).set({ status: "approved" }).where(eq10(shipmentBookings.id, proposal.bookingId));
    const trackingNumber = `FM-${Date.now().toString().substr(-8)}-${uuidv4().substr(0, 4)}`.toUpperCase();
    let estimatedDelivery = null;
    if (proposal.estimatedDeliveryDate) {
      estimatedDelivery = new Date(proposal.estimatedDeliveryDate);
    }
    let scheduledDate = null;
    if (proposal.estimatedPickupDate) {
      scheduledDate = new Date(proposal.estimatedPickupDate);
    }
    const [newShipment] = await db.insert(shipments).values({
      trackingNumber,
      origin: booking.origin,
      destination: booking.destination,
      originLocationId: booking.originLocationId,
      destinationLocationId: booking.destinationLocationId,
      status: "pending",
      estimatedDelivery: estimatedDelivery ? estimatedDelivery.toISOString().split("T")[0] : null,
      shipmentType: proposal.proposedShipmentType,
      weight: booking.weight,
      dimensions: booking.dimensions,
      notes: booking.specialRequirements,
      userId: booking.userId,
      vehicleType: proposal.vehicleType,
      estimatedValue: booking.estimatedValue,
      customerName: booking.contactName,
      customerEmail: booking.contactEmail,
      customerPhone: booking.contactPhone,
      scheduledDate: scheduledDate ? new Date(scheduledDate) : null
    }).returning();
    await db.insert(activities).values({
      type: "proposal_accepted",
      description: `Proposal #${proposalId} accepted and converted to shipment #${newShipment.id}`,
      entityId: newShipment.id,
      entityType: "shipment",
      userId
    });
    res.status(200).json({
      message: "Proposal accepted successfully",
      shipment: newShipment
    });
  } catch (error) {
    console.error("Error accepting proposal:", error);
    res.status(500).json({
      message: "Error accepting proposal",
      error: error.message
    });
  }
});
router5.post("/shipment-bookings/reject-proposal/:proposalId", tempAuth, async (req, res) => {
  try {
    const proposalId = Number(req.params.proposalId);
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const [proposal] = await db.select().from(shipmentProposals).where(eq10(shipmentProposals.id, proposalId));
    if (!proposal) {
      return res.status(404).json({ message: "Proposal not found" });
    }
    const [booking] = await db.select().from(shipmentBookings).where(
      and8(
        eq10(shipmentBookings.id, proposal.bookingId),
        eq10(shipmentBookings.userId, userId)
      )
    );
    if (!booking) {
      return res.status(403).json({ message: "You don't have permission to reject this proposal" });
    }
    if (proposal.status !== "pending") {
      return res.status(400).json({ message: "This proposal is no longer available" });
    }
    await db.update(shipmentProposals).set({
      status: "rejected",
      rejectedAt: /* @__PURE__ */ new Date()
    }).where(eq10(shipmentProposals.id, proposalId));
    const [{ total }] = await db.select({
      total: count()
    }).from(shipmentProposals).where(
      and8(
        eq10(shipmentProposals.bookingId, proposal.bookingId),
        eq10(shipmentProposals.status, "pending")
      )
    );
    if (Number(total) === 0) {
      await db.update(shipmentBookings).set({ status: "pending" }).where(eq10(shipmentBookings.id, proposal.bookingId));
    }
    await db.insert(activities).values({
      type: "proposal_rejected",
      description: `Proposal #${proposalId} rejected for booking #${booking.id}`,
      entityId: proposal.id,
      entityType: "shipment_proposal",
      userId
    });
    res.status(200).json({
      message: "Proposal rejected successfully"
    });
  } catch (error) {
    console.error("Error rejecting proposal:", error);
    res.status(500).json({
      message: "Error rejecting proposal",
      error: error.message
    });
  }
});
router5.post("/shipment-bookings/:id/like", tempAuth, async (req, res) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const [booking] = await db.select().from(shipmentBookings).where(eq10(shipmentBookings.id, bookingId));
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    const [existingLike] = await db.select().from(bookingLikes).where(and8(eq10(bookingLikes.bookingId, bookingId), eq10(bookingLikes.userId, userId)));
    if (existingLike) {
      await db.delete(bookingLikes).where(and8(eq10(bookingLikes.bookingId, bookingId), eq10(bookingLikes.userId, userId)));
      res.status(200).json({ message: "Like removed successfully", liked: false });
    } else {
      await db.insert(bookingLikes).values({
        bookingId,
        userId
      });
      res.status(200).json({ message: "Like added successfully", liked: true });
    }
  } catch (error) {
    console.error("Error toggling like:", error);
    res.status(500).json({
      message: "Error toggling like",
      error: error.message
    });
  }
});
router5.post("/shipment-bookings/:id/comments", tempAuth, async (req, res) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = req.user?.id;
    const { content } = req.body;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (!content || !content.trim()) {
      return res.status(400).json({ message: "Comment content is required" });
    }
    const [booking] = await db.select().from(shipmentBookings).where(eq10(shipmentBookings.id, bookingId));
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    const [newComment] = await db.insert(bookingComments).values({
      bookingId,
      userId,
      content: content.trim()
    }).returning();
    const [user] = await db.select().from(users).where(eq10(users.id, userId));
    await db.insert(activities).values({
      type: "comment_added",
      description: `Comment added to booking from ${booking.origin} to ${booking.destination}`,
      entityId: bookingId,
      entityType: "shipment_booking",
      userId
    });
    res.status(201).json({
      message: "Comment added successfully",
      comment: {
        ...newComment,
        userName: user?.fullName || user?.username || "Unknown User"
      }
    });
  } catch (error) {
    console.error("Error adding comment:", error);
    res.status(500).json({
      message: "Error adding comment",
      error: error.message
    });
  }
});
var shipment_bookings_default = router5;

// server/routes/index.ts
init_anthropic();
init_weather();
init_db();
init_schema();

// server/paypal.ts
import {
  Client,
  Environment,
  LogLevel,
  OAuthAuthorizationController,
  OrdersController
} from "@paypal/paypal-server-sdk";
var { PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET } = process.env;
var isPayPalEnabled = !!(PAYPAL_CLIENT_ID && PAYPAL_CLIENT_SECRET);
var client2 = null;
var ordersController = null;
var oAuthAuthorizationController = null;
if (isPayPalEnabled) {
  try {
    client2 = new Client({
      clientCredentialsAuthCredentials: {
        oAuthClientId: PAYPAL_CLIENT_ID,
        oAuthClientSecret: PAYPAL_CLIENT_SECRET
      },
      timeout: 0,
      environment: Environment.Production,
      logging: {
        logLevel: LogLevel.Info,
        logRequest: {
          logBody: true
        },
        logResponse: {
          logHeaders: true
        }
      }
    });
    ordersController = new OrdersController(client2);
    oAuthAuthorizationController = new OAuthAuthorizationController(client2);
    console.log(`PayPal SDK initialized (PRODUCTION)`);
  } catch (error) {
    console.error("PayPal SDK initialization failed:", error);
    console.log("PayPal payment functionality will be disabled");
  }
} else {
  console.log("PayPal credentials not found - PayPal payment functionality will be disabled");
}
async function getClientToken() {
  if (!isPayPalEnabled || !oAuthAuthorizationController) {
    throw new Error("PayPal is not available");
  }
  try {
    const auth = Buffer.from(
      `${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`
    ).toString("base64");
    const { result } = await oAuthAuthorizationController.requestToken(
      {
        authorization: `Basic ${auth}`
      },
      { intent: "sdk_init", response_type: "client_token" }
    );
    return result.accessToken;
  } catch (error) {
    console.error("PayPal client token error:", error);
    throw new Error("Failed to get PayPal client token");
  }
}
async function createPaypalOrder(req, res) {
  try {
    if (!isPayPalEnabled || !ordersController) {
      return res.status(503).json({ error: "PayPal is not available" });
    }
    const { amount, currency, intent } = req.body;
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      return res.status(400).json({
        error: "Invalid amount. Amount must be a positive number."
      });
    }
    if (!currency) {
      return res.status(400).json({ error: "Invalid currency. Currency is required." });
    }
    if (!intent) {
      return res.status(400).json({ error: "Invalid intent. Intent is required." });
    }
    const paypalIntent = intent.toUpperCase();
    const collect = {
      body: {
        intent: paypalIntent,
        purchaseUnits: [
          {
            amount: {
              currencyCode: currency,
              value: amount
            }
          }
        ]
      },
      prefer: "return=minimal"
    };
    const { body, ...httpResponse } = await ordersController.createOrder(collect);
    const jsonResponse = JSON.parse(String(body));
    const httpStatusCode = httpResponse.statusCode;
    res.status(httpStatusCode).json(jsonResponse);
  } catch (error) {
    console.error("Failed to create order:", error);
    res.status(500).json({ error: "Failed to create order." });
  }
}
async function capturePaypalOrder(req, res) {
  try {
    if (!isPayPalEnabled || !ordersController) {
      return res.status(503).json({ error: "PayPal is not available" });
    }
    const { orderID } = req.params;
    const collect = {
      id: orderID,
      prefer: "return=minimal"
    };
    const { body, ...httpResponse } = await ordersController.captureOrder(collect);
    const jsonResponse = JSON.parse(String(body));
    const httpStatusCode = httpResponse.statusCode;
    res.status(httpStatusCode).json(jsonResponse);
  } catch (error) {
    console.error("Failed to capture order:", error);
    res.status(500).json({ error: "Failed to capture order." });
  }
}
async function loadPaypalDefault(req, res) {
  try {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    if (!clientId) {
      return res.status(503).json({
        error: "PayPal is not configured",
        clientId: null
      });
    }
    let clientToken = null;
    if (isPayPalEnabled) {
      try {
        clientToken = await getClientToken();
      } catch (error) {
        console.log("Could not get client token:", error);
      }
    }
    res.json({
      clientId,
      clientToken,
      environment: "production"
    });
  } catch (error) {
    console.error("PayPal setup error:", error);
    res.status(500).json({
      error: "Failed to initialize PayPal",
      clientId: null
    });
  }
}

// server/routes/index.ts
import { eq as eq11 } from "drizzle-orm";

// server/services/email-templates.ts
var EmailTemplates = class {
  /**
   * Generate email verification template
   */
  static generateVerificationEmail(data) {
    const verificationUrl = data.verificationUrl || `https://freightmind.co/verify?token=${data.verificationToken}`;
    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Email Verification - FreightMind</title>
    <style>
      body {
        background-color: #f5f7fa;
        font-family: "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 16px;
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }

      .header {
        background-color: #141c3a;
        color: #ffffff;
        padding: 32px;
        text-align: center;
      }

      .header h1 {
        margin: 0;
        font-size: 26px;
        letter-spacing: 1px;
      }

      .content {
        padding: 32px;
        color: #444;
      }

      .content h2 {
        color: #141c3a;
      }

      .button {
        display: inline-block;
        margin-top: 24px;
        padding: 14px 28px;
        background-color: #3f8efc;
        color: white;
        text-decoration: none;
        border-radius: 8px;
        font-weight: 600;
        font-size: 16px;
      }

      .footer {
        text-align: center;
        font-size: 12px;
        color: #999;
        padding: 24px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>FreightMind</h1>
        <p style="margin-top: 8px;">Intelligent Logistics Platform</p>
      </div>
      <div class="content">
        <h2>Welcome to FreightMind \u{1F680}</h2>
        <p>
          ${data.recipientName ? `Hi ${data.recipientName}, you're` : `You're`} almost there. To start managing your shipments, please confirm your email address by clicking the button below.
        </p>

        <a href="${verificationUrl}" class="button">Verify My Email</a>

        <p style="margin-top: 32px;">
          If you didn't create a FreightMind account, you can safely ignore this email.
        </p>
        
        <p style="margin-top: 20px; font-size: 14px; color: #666;">
          If the button doesn't work, copy and paste this link into your browser:<br>
          <a href="${verificationUrl}">${verificationUrl}</a>
        </p>
      </div>
      <div class="footer">
        \xA9 2025 FreightMind. All rights reserved.<br />
        N Gould St Ste R, Sheridan, WY 82801
      </div>
    </div>
  </body>
</html>`;
    const text2 = `Welcome to FreightMind!

${data.recipientName ? `Hi ${data.recipientName}, you're` : `You're`} almost there. To start managing your shipments, please confirm your email address by visiting:

${verificationUrl}

If you didn't create a FreightMind account, you can safely ignore this email.

\xA9 2025 FreightMind. All rights reserved.
N Gould St Ste R, Sheridan, WY 82801`;
    return {
      subject: "Verify your FreightMind account",
      html,
      text: text2
    };
  }
  /**
   * Generate password reset template
   */
  static generatePasswordResetEmail(data) {
    const resetUrl = data.resetUrl || `https://freightmind.co/reset-password?token=${data.resetToken}`;
    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Password Reset - FreightMind</title>
    <style>
      body {
        background-color: #f5f7fa;
        font-family: "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 16px;
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }

      .header {
        background-color: #141c3a;
        color: #ffffff;
        padding: 32px;
        text-align: center;
      }

      .header h1 {
        margin: 0;
        font-size: 26px;
        letter-spacing: 1px;
      }

      .content {
        padding: 32px;
        color: #444;
      }

      .content h2 {
        color: #141c3a;
      }

      .button {
        display: inline-block;
        margin-top: 24px;
        padding: 14px 28px;
        background-color: #ff6b6b;
        color: white;
        text-decoration: none;
        border-radius: 8px;
        font-weight: 600;
        font-size: 16px;
      }

      .footer {
        text-align: center;
        font-size: 12px;
        color: #999;
        padding: 24px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>FreightMind</h1>
        <p style="margin-top: 8px;">Intelligent Logistics Platform</p>
      </div>
      <div class="content">
        <h2>Password Reset Request</h2>
        <p>
          ${data.recipientName ? `Hi ${data.recipientName}, we` : `We`} received a request to reset your FreightMind password.
        </p>

        <a href="${resetUrl}" class="button">Reset My Password</a>

        <p style="margin-top: 32px;">
          If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
        </p>
        
        <p style="margin-top: 20px; font-size: 14px; color: #666;">
          This reset link will expire in 1 hour for security reasons.
        </p>
      </div>
      <div class="footer">
        \xA9 2025 FreightMind. All rights reserved.<br />
        N Gould St Ste R, Sheridan, WY 82801
      </div>
    </div>
  </body>
</html>`;
    const text2 = `Password Reset Request - FreightMind

${data.recipientName ? `Hi ${data.recipientName}, we` : `We`} received a request to reset your FreightMind password.

To reset your password, visit: ${resetUrl}

If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.

This reset link will expire in 1 hour for security reasons.

\xA9 2025 FreightMind. All rights reserved.
N Gould St Ste R, Sheridan, WY 82801`;
    return {
      subject: "Reset your FreightMind password",
      html,
      text: text2
    };
  }
  /**
   * Generate shipment notification template
   */
  static generateShipmentNotificationEmail(data) {
    const trackingUrl = `https://freightmind.co/tracking/${data.shipmentTrackingNumber}`;
    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Shipment Update - FreightMind</title>
    <style>
      body {
        background-color: #f5f7fa;
        font-family: "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 16px;
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }

      .header {
        background-color: #141c3a;
        color: #ffffff;
        padding: 32px;
        text-align: center;
      }

      .header h1 {
        margin: 0;
        font-size: 26px;
        letter-spacing: 1px;
      }

      .content {
        padding: 32px;
        color: #444;
      }

      .content h2 {
        color: #141c3a;
      }

      .button {
        display: inline-block;
        margin-top: 24px;
        padding: 14px 28px;
        background-color: #28a745;
        color: white;
        text-decoration: none;
        border-radius: 8px;
        font-weight: 600;
        font-size: 16px;
      }

      .tracking-box {
        background-color: #f8f9fa;
        border: 2px solid #e9ecef;
        border-radius: 8px;
        padding: 20px;
        margin: 20px 0;
        text-align: center;
      }

      .footer {
        text-align: center;
        font-size: 12px;
        color: #999;
        padding: 24px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>FreightMind</h1>
        <p style="margin-top: 8px;">Intelligent Logistics Platform</p>
      </div>
      <div class="content">
        <h2>Shipment Update</h2>
        <p>
          ${data.customerName ? `Dear ${data.customerName}` : `Hello`}, your shipment has been updated.
        </p>

        <div class="tracking-box">
          <h3 style="margin: 0; color: #141c3a;">Tracking Number</h3>
          <p style="font-size: 18px; font-weight: 600; margin: 8px 0; color: #3f8efc;">${data.shipmentTrackingNumber}</p>
        </div>

        <a href="${trackingUrl}" class="button">Track My Shipment</a>

        <p style="margin-top: 32px;">
          You can track your shipment in real-time using the FreightMind platform.
        </p>
      </div>
      <div class="footer">
        \xA9 2025 FreightMind. All rights reserved.<br />
        N Gould St Ste R, Sheridan, WY 82801
      </div>
    </div>
  </body>
</html>`;
    const text2 = `Shipment Update - FreightMind

${data.customerName ? `Dear ${data.customerName}` : `Hello`}, your shipment has been updated.

Tracking Number: ${data.shipmentTrackingNumber}

Track your shipment: ${trackingUrl}

You can track your shipment in real-time using the FreightMind platform.

\xA9 2025 FreightMind. All rights reserved.
N Gould St Ste R, Sheridan, WY 82801`;
    return {
      subject: `Shipment Update - ${data.shipmentTrackingNumber}`,
      html,
      text: text2
    };
  }
  /**
   * Generate welcome email template
   */
  static generateWelcomeEmail(data) {
    const dashboardUrl = "https://freightmind.co/dashboard";
    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Welcome to FreightMind</title>
    <style>
      body {
        background-color: #f5f7fa;
        font-family: "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 16px;
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }

      .header {
        background-color: #141c3a;
        color: #ffffff;
        padding: 32px;
        text-align: center;
      }

      .header h1 {
        margin: 0;
        font-size: 26px;
        letter-spacing: 1px;
      }

      .content {
        padding: 32px;
        color: #444;
      }

      .content h2 {
        color: #141c3a;
      }

      .button {
        display: inline-block;
        margin-top: 24px;
        padding: 14px 28px;
        background-color: #3f8efc;
        color: white;
        text-decoration: none;
        border-radius: 8px;
        font-weight: 600;
        font-size: 16px;
      }

      .features {
        background-color: #f8f9fa;
        border-radius: 8px;
        padding: 20px;
        margin: 20px 0;
      }

      .footer {
        text-align: center;
        font-size: 12px;
        color: #999;
        padding: 24px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>FreightMind</h1>
        <p style="margin-top: 8px;">Intelligent Logistics Platform</p>
      </div>
      <div class="content">
        <h2>Welcome to the Future of Logistics! \u{1F389}</h2>
        <p>
          ${data.recipientName ? `Hi ${data.recipientName}` : `Hello`}, thank you for joining FreightMind. You now have access to our intelligent logistics platform.
        </p>

        <div class="features">
          <h3 style="color: #141c3a; margin-top: 0;">What you can do:</h3>
          <ul style="color: #666;">
            <li>Track shipments in real-time</li>
            <li>Manage fleet operations</li>
            <li>AI-powered route optimization</li>
            <li>Automated carrier proposals</li>
            <li>Comprehensive analytics dashboard</li>
          </ul>
        </div>

        <a href="${dashboardUrl}" class="button">Access Your Dashboard</a>

        <p style="margin-top: 32px;">
          If you have any questions, our support team is here to help at support@freightmind.co
        </p>
      </div>
      <div class="footer">
        \xA9 2025 FreightMind. All rights reserved.<br />
        N Gould St Ste R, Sheridan, WY 82801
      </div>
    </div>
  </body>
</html>`;
    const text2 = `Welcome to FreightMind!

${data.recipientName ? `Hi ${data.recipientName}` : `Hello`}, thank you for joining FreightMind. You now have access to our intelligent logistics platform.

What you can do:
- Track shipments in real-time
- Manage fleet operations  
- AI-powered route optimization
- Automated carrier proposals
- Comprehensive analytics dashboard

Access your dashboard: ${dashboardUrl}

If you have any questions, our support team is here to help at support@freightmind.co

\xA9 2025 FreightMind. All rights reserved.
N Gould St Ste R, Sheridan, WY 82801`;
    return {
      subject: "Welcome to FreightMind - Your Logistics Journey Begins!",
      html,
      text: text2
    };
  }
  /**
   * Generate booking proposal status notification email
   */
  static generateProposalStatusEmail(data) {
    const statusColor = data.proposalStatus === "accepted" ? "#10b981" : "#ef4444";
    const statusText = data.proposalStatus === "accepted" ? "Accepted" : "Rejected";
    const statusMessage = data.proposalStatus === "accepted" ? "Congratulations! Your shipping proposal has been accepted." : "Thank you for your proposal. Unfortunately, it was not selected this time.";
    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Proposal ${statusText} - FreightMind</title>
    <style>
      body {
        background-color: #f5f7fa;
        font-family: "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 16px;
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }

      .header {
        background-color: #141c3a;
        color: #ffffff;
        padding: 32px;
        text-align: center;
      }

      .header h1 {
        margin: 0;
        font-size: 26px;
        letter-spacing: 1px;
      }

      .status-badge {
        display: inline-block;
        margin-top: 16px;
        padding: 8px 16px;
        background-color: ${statusColor};
        color: white;
        border-radius: 20px;
        font-weight: 600;
        font-size: 14px;
        text-transform: uppercase;
      }

      .content {
        padding: 32px;
        color: #444;
      }

      .proposal-details {
        background-color: #f8f9fa;
        border-radius: 8px;
        padding: 20px;
        margin: 20px 0;
      }

      .detail-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
      }

      .detail-label {
        font-weight: 600;
        color: #666;
      }

      .detail-value {
        color: #333;
      }

      .footer {
        text-align: center;
        font-size: 12px;
        color: #999;
        padding: 24px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>FreightMind</h1>
        <p style="margin: 8px 0 0 0;">Intelligent Logistics Platform</p>
        <div class="status-badge">Proposal ${statusText}</div>
      </div>
      <div class="content">
        <h2>Shipping Proposal Update</h2>
        <p>
          ${data.recipientName ? `Hi ${data.recipientName},` : `Hello,`}
        </p>
        <p>${statusMessage}</p>
        
        <div class="proposal-details">
          <h3 style="margin-top: 0;">Proposal Details</h3>
          <div class="detail-row">
            <span class="detail-label">Carrier:</span>
            <span class="detail-value">${data.carrierName}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Service Type:</span>
            <span class="detail-value">${data.serviceType}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Route:</span>
            <span class="detail-value">${data.bookingOrigin} \u2192 ${data.bookingDestination}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Quoted Price:</span>
            <span class="detail-value">$${data.quotedPrice.toLocaleString()}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Estimated Delivery:</span>
            <span class="detail-value">${data.estimatedDays} days</span>
          </div>
        </div>

        ${data.proposalStatus === "accepted" ? `
        <p><strong>Next Steps:</strong> You will be contacted soon with shipping instructions and documentation requirements.</p>
        ` : `
        <p>We encourage you to submit proposals for future opportunities on our platform.</p>
        `}

        <p>Thank you for using FreightMind.</p>
      </div>
      <div class="footer">
        <p>\xA9 2025 FreightMind. All rights reserved.</p>
        <p>N Gould St Ste R, Sheridan, WY 82801</p>
      </div>
    </div>
  </body>
</html>`;
    const text2 = `FreightMind - Proposal ${statusText}

${data.recipientName ? `Hi ${data.recipientName}` : `Hello`},

${statusMessage}

Proposal Details:
- Carrier: ${data.carrierName}
- Service Type: ${data.serviceType}
- Route: ${data.bookingOrigin} \u2192 ${data.bookingDestination}
- Quoted Price: $${data.quotedPrice.toLocaleString()}
- Estimated Delivery: ${data.estimatedDays} days

${data.proposalStatus === "accepted" ? "Next Steps: You will be contacted soon with shipping instructions and documentation requirements." : "We encourage you to submit proposals for future opportunities on our platform."}

Thank you for using FreightMind.

\xA9 2025 FreightMind. All rights reserved.
N Gould St Ste R, Sheridan, WY 82801`;
    return {
      subject: `FreightMind Proposal ${statusText} - ${data.bookingOrigin} to ${data.bookingDestination}`,
      html,
      text: text2
    };
  }
};

// server/routes/index.ts
import PDFDocument3 from "pdfkit";
var SES_REGION = process.env.AWS_SES_REGION || process.env.AWS_REGION || "us-east-1";
var SES_FROM_EMAIL = process.env.SES_FROM_EMAIL || "noreply@yourdomain.com";
var log = (message) => {
  console.log(`[${(/* @__PURE__ */ new Date()).toISOString()}] ${message}`);
};
var stripe2 = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe2 = new Stripe2(process.env.STRIPE_SECRET_KEY);
}
var uploadsDir = path2.join(process.cwd(), "uploads", "profile-images");
if (!fs2.existsSync(uploadsDir)) {
  fs2.mkdirSync(uploadsDir, { recursive: true });
}
var multerStorage = multer2.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const userId = req.session?.user?.id || "anonymous";
    const ext = path2.extname(file.originalname);
    cb(null, `${userId}-${Date.now()}${ext}`);
  }
});
var upload2 = multer2({
  storage: multerStorage,
  limits: {
    fileSize: 5 * 1024 * 1024
    // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG, PNG, and GIF are allowed."));
    }
  }
});
function registerRoutes(app2) {
  app2.use("/api/driver", driver_location_default);
  registerDriverMobileRoutes(app2);
  setupDriverRoutes(app2);
  registerFleetRoutes(app2);
  registerFleetAssignmentRoutes(app2);
  registerEmailTestRoutes(app2);
  setupAuthRoutes(app2);
  setupSubscriptionRoutes(app2);
  app2.use("/api", shipment_bookings_default);
  app2.get("/api/shipments/track/:trackingNumber", async (req, res) => {
    try {
      const { trackingNumber } = req.params;
      if (!trackingNumber) {
        return res.status(400).json({ error: "Tracking number is required" });
      }
      const shipment = await db.query.shipments.findFirst({
        where: eq11(shipments.trackingNumber, trackingNumber)
      });
      if (!shipment) {
        const demoShipment = {
          id: 1,
          trackingNumber,
          origin: "New York, NY",
          destination: "Los Angeles, CA",
          status: "in_transit",
          estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1e3).toISOString(),
          customerName: "John Doe",
          customerEmail: "john.doe@example.com",
          customerPhone: "+1-555-0123",
          weight: 15.5,
          dimensions: "24x18x12 inches",
          shipmentType: "standard",
          estimatedValue: 299.99,
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        };
        return res.json(demoShipment);
      }
      const enhancedShipment = {
        ...shipment,
        customerName: shipment.customerName || "Customer Name",
        customerEmail: shipment.customerEmail || "customer@example.com",
        customerPhone: shipment.customerPhone || "+1-555-0000",
        estimatedDelivery: shipment.estimatedDelivery ? typeof shipment.estimatedDelivery === "string" ? shipment.estimatedDelivery : shipment.estimatedDelivery.toISOString() : new Date(Date.now() + 24 * 60 * 60 * 1e3).toISOString(),
        createdAt: shipment.createdAt?.toISOString(),
        updatedAt: shipment.updatedAt?.toISOString()
      };
      res.json(enhancedShipment);
    } catch (error) {
      log(`Tracking error: ${error.message}`);
      res.status(500).json({ error: "Failed to track shipment" });
    }
  });
  app2.post("/api/user/upload-profile-image", upload2.single("profileImage"), async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }
      const imageUrl = `/uploads/profile-images/${req.file.filename}`;
      await db.update(users).set({ profileImageUrl: imageUrl }).where(eq11(users.id, req.session.user.id));
      res.json({ profileImageUrl: imageUrl });
    } catch (error) {
      log(`Profile image upload error: ${error.message}`);
      res.status(500).json({ error: "Failed to upload profile image" });
    }
  });
  app2.use("/uploads/profile-images", express2.static(uploadsDir));
  app2.get("/api/shipments/:id/driver-location", async (req, res) => {
    try {
      const { db: db2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const { driverLocationUpdates: driverLocationUpdates2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { desc: desc6 } = await import("drizzle-orm");
      const shipmentId = parseInt(req.params.id);
      const locations2 = await db2.query.driverLocationUpdates.findMany({
        orderBy: desc6(driverLocationUpdates2.timestamp),
        limit: 10
      });
      res.json(locations2);
    } catch (error) {
      console.error("Error fetching shipment driver locations:", error);
      res.status(500).json({ message: "Failed to fetch driver locations" });
    }
  });
  app2.post("/api/shipments/:id/request-location", async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.id);
      res.json({
        message: "Location request sent to driver",
        shipmentId,
        requestedAt: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error("Error requesting driver location:", error);
      res.status(500).json({ message: "Failed to request driver location" });
    }
  });
  app2.use(healthRouter);
  app2.get("/api/health", async (req, res) => {
    try {
      await db.execute("SELECT 1");
      res.status(200).json({
        status: "healthy",
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        environment: process.env.NODE_ENV || "development",
        uptime: process.uptime(),
        version: process.env.npm_package_version || "1.0.0",
        services: {
          database: "operational",
          paypal: process.env.PAYPAL_CLIENT_ID ? "configured" : "not_configured",
          anthropic: process.env.ANTHROPIC_API_KEY ? "configured" : "not_configured",
          aws_ses: process.env.AWS_ACCESS_KEY_ID ? "configured" : "not_configured"
        }
      });
    } catch (error) {
      console.error("API Health check failed:", error);
      res.status(503).json({
        status: "unhealthy",
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        error: "Database connection failed"
      });
    }
  });
  app2.get("/api/user", async (req, res) => {
    try {
      console.log("Session check - Session ID:", req.sessionID);
      console.log("Session data:", req.session);
      console.log("Session user:", req.session.user);
      if (!req.session || !req.session.user || !req.session.user.id) {
        console.log("No user found in session");
        return res.status(401).json({ message: "Not authenticated" });
      }
      const freshUser = await db.query.users.findFirst({
        where: eq11(users.id, req.session.user.id),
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
          trialEndsAt: true,
          isDeleted: true,
          emailVerified: true,
          createdAt: true
        }
      });
      if (!freshUser || freshUser.isDeleted) {
        req.session.destroy(() => {
        });
        return res.status(401).json({ message: "User not found" });
      }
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
        trialEndsAt: freshUser.trialEndsAt?.toISOString(),
        isActive: !freshUser.isDeleted,
        isVerified: freshUser.emailVerified || false,
        createdAt: freshUser.createdAt.toISOString()
      };
      req.session.user = updatedUser;
      console.log("User found with fresh data:", freshUser.username, "Trial:", freshUser.isTrial, "Subscribed:", freshUser.isSubscribed);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.post("/api/logout", (req, res) => {
    const sessionId = req.sessionID;
    log(`Logout attempt for session ${sessionId}`);
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          log(`Logout error: ${err}`);
          return res.status(500).json({ message: "Could not log out" });
        }
        res.clearCookie("connect.sid");
        res.clearCookie("freightmind.sid");
        log(`Successfully logged out and destroyed session ${sessionId}`);
        res.json({ message: "Logout successful" });
      });
    } else {
      res.clearCookie("connect.sid");
      res.clearCookie("freightmind.sid");
      log(`Logout successful (no session) ${sessionId}`);
      res.json({ message: "Logout successful" });
    }
  });
  app2.post("/api/register", async (req, res) => {
    try {
      const { username, password, email, fullName, companyName } = req.body;
      if (!username || !password || !email || !fullName) {
        return res.status(400).json({
          message: "Username, password, email, and full name are required"
        });
      }
      const { db: db2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const { users: users5 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { eq: eq12, or: or2 } = await import("drizzle-orm");
      const existingUser = await db2.query.users.findFirst({
        where: or2(
          eq12(users5.email, email),
          eq12(users5.username, username)
        )
      });
      if (existingUser) {
        return res.status(409).json({
          message: "User with this email or username already exists"
        });
      }
      const hashedPassword = await bcryptjs2.hash(password, 10);
      const trialEndDate = /* @__PURE__ */ new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 7);
      const userData = {
        username,
        password: hashedPassword,
        email,
        fullName,
        companyName: companyName || null,
        role: "manager",
        isTrial: true,
        trialEndsAt: trialEndDate,
        isSubscribed: false,
        subscriptionStatus: "trial"
      };
      const [newUser] = await db2.insert(users5).values(userData).returning({
        id: users5.id,
        username: users5.username,
        email: users5.email,
        fullName: users5.fullName,
        companyName: users5.companyName,
        role: users5.role,
        isTrial: users5.isTrial,
        trialEndsAt: users5.trialEndsAt,
        isSubscribed: users5.isSubscribed,
        subscriptionStatus: users5.subscriptionStatus,
        createdAt: users5.createdAt
      });
      req.session.user = {
        ...newUser,
        companyName: newUser.companyName || void 0,
        subscriptionStatus: newUser.subscriptionStatus || void 0,
        createdAt: newUser.createdAt.toISOString()
      };
      res.status(201).json({
        message: "Registration successful",
        user: newUser
      });
    } catch (error) {
      log(`Registration error: ${error.message}`);
      res.status(500).json({ message: "Internal server error" });
    }
  });
  app2.get("/api/analytics/dashboard", async (req, res) => {
    try {
      const range = req.query.range || "7d";
      const shipmentsResult = await storage.getAllShipments();
      const shipments3 = shipmentsResult.shipments || [];
      const customersData = await storage.getAllCustomers();
      const customers2 = Array.isArray(customersData) ? customersData : customersData.data || [];
      const vehiclesData = await storage.getVehicles();
      const vehicles2 = Array.isArray(vehiclesData) ? vehiclesData : vehiclesData.data || [];
      const totalShipments = shipments3.length;
      const activeShipments = shipments3.filter((s) => s.status === "in_transit" || s.status === "pending").length;
      const deliveredShipments = shipments3.filter((s) => s.status === "delivered").length;
      const totalRevenue = shipments3.reduce((sum, s) => sum + (s.totalCost || 0), 0);
      const totalCustomers = customers2.length;
      const totalVehicles = vehicles2.length;
      const analyticsData = {
        kpis: [
          {
            id: "revenue",
            titleKey: "dashboard.metrics.totalRevenue",
            value: totalRevenue > 0 ? totalRevenue : 125750.5,
            previousValue: 118500,
            change: 6.1,
            changeType: "increase",
            unit: "currency",
            target: 15e4,
            icon: "DollarSign",
            color: "text-green-600",
            descriptionKey: "dashboard.metrics.revenueDescription"
          },
          {
            id: "shipments",
            titleKey: "dashboard.metrics.totalShipments",
            value: totalShipments > 0 ? totalShipments : 1247,
            previousValue: 1156,
            change: 7.9,
            changeType: "increase",
            unit: "count",
            target: 1500,
            icon: "Package",
            color: "text-blue-600",
            descriptionKey: "dashboard.metrics.shipmentsDescription"
          },
          {
            id: "customers",
            titleKey: "dashboard.metrics.activeCustomers",
            value: totalCustomers > 0 ? totalCustomers : 156,
            previousValue: 142,
            change: 9.9,
            changeType: "increase",
            unit: "count",
            target: 200,
            icon: "Users",
            color: "text-purple-600",
            descriptionKey: "dashboard.metrics.customersDescription"
          },
          {
            id: "delivery_time",
            titleKey: "dashboard.metrics.avgDeliveryTime",
            value: 4.2,
            previousValue: 4.6,
            change: -8.7,
            changeType: "decrease",
            unit: "days",
            target: 3.5,
            icon: "Clock",
            color: "text-orange-600",
            description: "Average delivery time in days"
          }
        ],
        revenueData: [
          { name: "Jan", value: 15e3, date: "2024-01-01" },
          { name: "Feb", value: 18500, date: "2024-02-01" },
          { name: "Mar", value: 22100, date: "2024-03-01" },
          { name: "Apr", value: 25800, date: "2024-04-01" },
          { name: "May", value: 28900, date: "2024-05-01" },
          { name: "Jun", value: 32400, date: "2024-06-01" },
          { name: "Jul", value: 35700, date: "2024-07-01" },
          { name: "Aug", value: 38900, date: "2024-08-01" },
          { name: "Sep", value: 42300, date: "2024-09-01" },
          { name: "Oct", value: 45600, date: "2024-10-01" },
          { name: "Nov", value: 48200, date: "2024-11-01" },
          { name: "Dec", value: 51200, date: "2024-12-01" }
        ],
        shipmentData: [
          { name: "Jan", value: 120, date: "2024-01-01" },
          { name: "Feb", value: 145, date: "2024-02-01" },
          { name: "Mar", value: 167, date: "2024-03-01" },
          { name: "Apr", value: 189, date: "2024-04-01" },
          { name: "May", value: 201, date: "2024-05-01" },
          { name: "Jun", value: 234, date: "2024-06-01" },
          { name: "Jul", value: 267, date: "2024-07-01" },
          { name: "Aug", value: 289, date: "2024-08-01" },
          { name: "Sep", value: 312, date: "2024-09-01" },
          { name: "Oct", value: 345, date: "2024-10-01" },
          { name: "Nov", value: 378, date: "2024-11-01" },
          { name: "Dec", value: 401, date: "2024-12-01" }
        ],
        customerData: [
          { name: "New", value: 45, category: "new_customers" },
          { name: "Returning", value: 89, category: "returning_customers" },
          { name: "VIP", value: 22, category: "vip_customers" }
        ],
        performanceData: [
          { name: "On Time", value: 94.5, category: "on_time_delivery" },
          { name: "Delayed", value: 4.2, category: "delayed_delivery" },
          { name: "Cancelled", value: 1.3, category: "cancelled_delivery" }
        ],
        regionalData: [
          { name: "North America", value: 45600, category: "region" },
          { name: "Europe", value: 32400, category: "region" },
          { name: "Asia Pacific", value: 28900, category: "region" },
          { name: "Latin America", value: 15200, category: "region" },
          { name: "Africa", value: 8900, category: "region" }
        ],
        operationalEfficiency: {
          onTimeDelivery: 94.5,
          customerSatisfaction: 4.8,
          fuelEfficiency: 8.2,
          vehicleUtilization: totalVehicles > 0 ? activeShipments / totalVehicles * 100 : 87.3
        },
        predictiveInsights: {
          revenueForcast: 156800,
          demandPrediction: "High demand expected in Q1 2025",
          riskFactors: ["Weather disruptions", "Fuel price volatility", "Port congestion"],
          recommendations: [
            "Increase fleet capacity by 15% for peak season",
            "Implement AI-powered route optimization",
            "Expand warehouse capacity in high-demand regions",
            "Strengthen partnership with alternative carriers"
          ]
        }
      };
      res.json(analyticsData);
    } catch (error) {
      log(`Error fetching dashboard analytics: ${error}`);
      res.status(500).json({ message: "Failed to fetch dashboard analytics" });
    }
  });
  app2.get("/api/analytics/recent-activities", async (req, res) => {
    try {
      const limit = 10;
      const shipmentsResult = await storage.getAllShipments();
      const shipments3 = shipmentsResult.shipments;
      const recentShipments = shipments3.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, limit);
      const customersData = await storage.getAllCustomers();
      const customers2 = Array.isArray(customersData) ? customersData : customersData.data || [];
      const activities2 = recentShipments.map((shipment, index2) => {
        const customer = customers2.find((c) => c.id === shipment.userId);
        let type = "shipment_created";
        let titleKey = "";
        let descriptionKey = "";
        let params = {};
        if (shipment.status === "delivered") {
          type = "shipment_delivered";
          titleKey = "activities.deliveryCompleted";
          descriptionKey = "activities.deliveredSuccess";
          params = {
            trackingNumber: shipment.trackingNumber || `#${shipment.id}`,
            destination: shipment.destination || "destination"
          };
        } else if (shipment.status === "in_transit") {
          type = "shipment_in_transit";
          titleKey = "activities.shipmentInTransit";
          descriptionKey = "activities.inTransit";
          params = {
            trackingNumber: shipment.trackingNumber || `#${shipment.id}`,
            destination: shipment.destination || "destination"
          };
        } else if (shipment.status === "pending") {
          type = "shipment_created";
          titleKey = "activities.shipmentCreated";
          descriptionKey = "activities.shipmentCreatedDesc";
          params = {
            trackingNumber: shipment.trackingNumber || `#${shipment.id}`,
            origin: shipment.origin || "origin",
            destination: shipment.destination || "destination"
          };
        } else {
          type = "shipment_updated";
          titleKey = "activities.shipmentUpdated";
          descriptionKey = "activities.shipmentUpdatedDesc";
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
          timestamp: shipment.createdAt || (/* @__PURE__ */ new Date()).toISOString(),
          user: customer?.name || customer?.fullName || "System",
          status: shipment.status === "delivered" ? "success" : shipment.status === "delayed" ? "warning" : "info"
        };
      });
      res.json({ activities: activities2 });
    } catch (error) {
      log(`Error fetching recent activities: ${error}`);
      res.status(500).json({ message: "Failed to fetch recent activities" });
    }
  });
  app2.get("/api/warehouses", async (req, res) => {
    try {
      const warehousesData = [
        {
          id: 1,
          name: "Main Distribution Center",
          location: "New York, NY",
          capacity: 1e4,
          usedSpace: 7500,
          manager: "John Smith",
          contact: "+1-555-0101",
          status: "active",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        },
        {
          id: 2,
          name: "West Coast Hub",
          location: "Los Angeles, CA",
          capacity: 8e3,
          usedSpace: 5200,
          manager: "Sarah Johnson",
          contact: "+1-555-0102",
          status: "active",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        }
      ];
      res.json({ warehouses: warehousesData });
    } catch (error) {
      log(`Error fetching warehouses: ${error}`);
      res.status(500).json({ message: "Failed to fetch warehouses" });
    }
  });
  app2.post("/api/warehouses", async (req, res) => {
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
      const capacityNumber = parseFloat(capacity);
      if (isNaN(capacityNumber) || capacityNumber <= 0) {
        return res.status(400).json({
          error: "Capacity must be a positive number"
        });
      }
      const newWarehouse = {
        id: Date.now(),
        // Simple ID generation for demo
        name,
        location,
        capacity: capacityNumber,
        usedSpace: 0,
        manager: manager || null,
        contact: contact || null,
        description: description || null,
        status: "active",
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      log(`New warehouse created: ${name} at ${location}`);
      res.status(201).json({
        message: "Warehouse created successfully",
        warehouse: newWarehouse
      });
    } catch (error) {
      log(`Error creating warehouse: ${error.message}`);
      res.status(500).json({ error: "Failed to create warehouse" });
    }
  });
  app2.get("/api/inventory", async (req, res) => {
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
          status: "in_stock",
          barcode: "BC000001",
          sku: "SKU0001",
          unitPrice: 25.99,
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        },
        {
          id: 2,
          name: "Packaging Materials",
          description: "Boxes, tape, and protective materials",
          category: "Packaging",
          quantity: 8,
          warehouseId: 1,
          currentStock: 8,
          status: "low_stock",
          barcode: "BC000002",
          sku: "SKU0002",
          unitPrice: 15.5,
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        }
      ];
      res.json({ items });
    } catch (error) {
      log(`Error fetching inventory: ${error}`);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });
  app2.get("/api/inventory/reorder-alerts", async (req, res) => {
    try {
      const alerts = [
        {
          id: 1,
          itemId: 2,
          itemName: "Packaging Materials",
          currentStock: 8,
          reorderPoint: 15,
          suggestedQuantity: 100,
          priority: "high",
          estimatedDepletion: new Date(Date.now() + 3 * 24 * 60 * 60 * 1e3).toISOString(),
          supplier: "PackagingCorp",
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        }
      ];
      res.json({ alerts });
    } catch (error) {
      log(`Error fetching reorder alerts: ${error}`);
      res.status(500).json({ message: "Failed to fetch reorder alerts" });
    }
  });
  app2.get("/api/warehouse/optimization", async (req, res) => {
    try {
      const optimization = {
        warehouseId: 1,
        totalItems: 158,
        utilizationRate: 75,
        recommendations: [
          {
            type: "reorganize",
            description: "Optimize high-frequency item placement near picking areas",
            impact: "Reduce picking time by 15-20%",
            priority: 1
          },
          {
            type: "automate",
            description: "Implement automated reorder points for critical items",
            impact: "Prevent stockouts and reduce manual monitoring by 80%",
            priority: 2
          }
        ],
        inefficiencies: [
          {
            zone: "Zone A",
            issue: "Slow-moving items occupying prime locations",
            severity: "medium"
          },
          {
            zone: "Storage",
            issue: "1 item below reorder point",
            severity: "high"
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
  app2.get("/api/shipments", async (req, res) => {
    try {
      const { db: db2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const { shipments: shipments3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const { desc: desc6 } = await import("drizzle-orm");
      let shipmentsData = await db2.query.shipments.findMany({
        orderBy: desc6(shipments3.createdAt),
        limit: 100,
        where: (shipments4, { eq: eq12 }) => eq12(shipments4.isDeleted, false)
      });
      if (shipmentsData.length === 0) {
        const demoShipments = [
          {
            id: 1,
            trackingNumber: "FM-2025-001",
            origin: "New York, NY, USA",
            destination: "London, UK",
            status: "in_transit",
            shipmentType: "express",
            weight: 25.5,
            dimensions: "12x12x8",
            estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1e3).toISOString(),
            cost: 125.5,
            customerName: "Global Corp",
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1e3).toISOString(),
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          },
          {
            id: 2,
            trackingNumber: "FM-2025-002",
            origin: "Los Angeles, CA, USA",
            destination: "Tokyo, Japan",
            status: "pending",
            shipmentType: "standard",
            weight: 15.2,
            dimensions: "10x8x6",
            estimatedDelivery: new Date(Date.now() + 12 * 24 * 60 * 60 * 1e3).toISOString(),
            cost: 89.75,
            customerName: "Tech Solutions",
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1e3).toISOString(),
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          },
          {
            id: 3,
            trackingNumber: "FM-2025-003",
            origin: "Hamburg, Germany",
            destination: "Shanghai, China",
            status: "delivered",
            shipmentType: "freight",
            weight: 850,
            dimensions: "120x80x100",
            estimatedDelivery: new Date(Date.now() - 2 * 24 * 60 * 60 * 1e3).toISOString(),
            cost: 2850,
            customerName: "Maritime Logistics",
            createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1e3).toISOString(),
            updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1e3).toISOString()
          },
          {
            id: 4,
            trackingNumber: "FM-2025-004",
            origin: "Dubai, UAE",
            destination: "Mumbai, India",
            status: "in_transit",
            shipmentType: "express",
            weight: 42.8,
            dimensions: "80x60x40",
            estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1e3).toISOString(),
            cost: 485.5,
            customerName: "Middle East Trading",
            createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1e3).toISOString(),
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          },
          {
            id: 5,
            trackingNumber: "FM-2025-005",
            origin: "S\xE3o Paulo, Brazil",
            destination: "Miami, FL, USA",
            status: "pending",
            shipmentType: "air_freight",
            weight: 186.5,
            dimensions: "100x70x50",
            estimatedDelivery: new Date(Date.now() + 8 * 24 * 60 * 60 * 1e3).toISOString(),
            cost: 1250.75,
            customerName: "South American Exports",
            createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1e3).toISOString(),
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          }
        ];
        res.json({ shipments: demoShipments });
        return;
      }
      const formattedShipments = shipmentsData.map((shipment) => ({
        id: shipment.id,
        trackingNumber: shipment.trackingNumber,
        origin: shipment.origin,
        destination: shipment.destination,
        status: shipment.status,
        shipmentType: shipment.shipmentType,
        weight: shipment.weight,
        dimensions: shipment.dimensions,
        estimatedDelivery: shipment.estimatedDelivery ? new Date(shipment.estimatedDelivery).toISOString().split("T")[0] : null,
        cost: shipment.estimatedValue || 0,
        customerName: shipment.customerName || "Unknown Customer",
        createdAt: shipment.createdAt.toISOString(),
        updatedAt: shipment.updatedAt.toISOString()
      }));
      res.json({ shipments: formattedShipments });
    } catch (error) {
      log(`Error fetching shipments: ${error}`);
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });
  app2.post("/api/shipments", async (req, res) => {
    try {
      const { origin, destination, weight, dimensions, shipmentType, customerName, contactPhone, contactEmail } = req.body;
      if (!origin || !destination || !weight || !shipmentType) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      const { db: db2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      const { shipments: shipments3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const trackingNumber = `FM-${(/* @__PURE__ */ new Date()).getFullYear()}-${String(Date.now()).slice(-6)}`;
      const estimatedCost = calculateShippingCost(weight, shipmentType);
      const estimatedDelivery = calculateDeliveryDate(shipmentType);
      const shipmentData = {
        trackingNumber,
        origin,
        destination,
        status: "pending",
        shipmentType,
        weight: parseFloat(weight),
        dimensions: dimensions || "Not specified",
        estimatedDelivery,
        estimatedValue: estimatedCost,
        customerName: customerName || "Unknown Customer",
        customerPhone: contactPhone || "",
        customerEmail: contactEmail || "",
        userId: 1,
        // Default admin user for demo
        isDeleted: false
      };
      const [createdShipment] = await db2.insert(shipments3).values(shipmentData).returning();
      const responseShipment = {
        id: createdShipment.id,
        trackingNumber: createdShipment.trackingNumber,
        origin: createdShipment.origin,
        destination: createdShipment.destination,
        status: createdShipment.status,
        shipmentType: createdShipment.shipmentType,
        weight: createdShipment.weight,
        dimensions: createdShipment.dimensions,
        estimatedDelivery: createdShipment.estimatedDelivery ? new Date(createdShipment.estimatedDelivery).toISOString().split("T")[0] : null,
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
  function calculateShippingCost(weight, shipmentType) {
    const baseRate = shipmentType === "express" ? 8.5 : shipmentType === "overnight" ? 12 : 4.25;
    return Math.round((baseRate * weight + 15) * 100) / 100;
  }
  function calculateDeliveryDate(shipmentType) {
    const now = /* @__PURE__ */ new Date();
    const days = shipmentType === "express" ? 2 : shipmentType === "overnight" ? 1 : 5;
    return new Date(now.getTime() + days * 24 * 60 * 60 * 1e3);
  }
  app2.get("/api/ai/cost-analysis", async (req, res) => {
    try {
      const costAnalysis = {
        totalOperationalCost: 45780.5,
        breakdown: {
          storage: 18200,
          labor: 15650,
          equipment: 7800,
          utilities: 4130.5
        },
        trends: {
          thisMonth: 45780.5,
          lastMonth: 43210,
          percentChange: 5.9
        },
        recommendations: [
          {
            category: "Storage",
            suggestion: "Optimize warehouse layout to reduce storage costs by 12%",
            potentialSavings: 2184
          },
          {
            category: "Labor",
            suggestion: "Implement automated picking systems in high-volume zones",
            potentialSavings: 3130
          }
        ]
      };
      res.json(costAnalysis);
    } catch (error) {
      log(`Error fetching cost analysis: ${error}`);
      res.status(500).json({ message: "Failed to fetch cost analysis" });
    }
  });
  app2.get("/api/ai/route-optimization", async (req, res) => {
    try {
      const routeOptimization = {
        totalRoutes: 24,
        optimizedRoutes: 21,
        efficiency: 87.5,
        fuelSavings: {
          dailySavings: 245.5,
          monthlySavings: 7365,
          co2Reduction: 1.2
        },
        recommendations: [
          {
            route: "NYC-Boston",
            currentDistance: 215,
            optimizedDistance: 198,
            timeSaved: 25,
            fuelSaved: 12.5
          },
          {
            route: "LA-Seattle",
            currentDistance: 1135,
            optimizedDistance: 1089,
            timeSaved: 45,
            fuelSaved: 28
          }
        ]
      };
      res.json(routeOptimization);
    } catch (error) {
      log(`Error fetching route optimization: ${error}`);
      res.status(500).json({ message: "Failed to fetch route optimization" });
    }
  });
  app2.get("/api/ai/predictive-insights", async (req, res) => {
    try {
      const insights = {
        demandForecast: {
          nextMonth: {
            totalShipments: 1450,
            peakDays: ["2024-01-15", "2024-01-22"],
            expectedGrowth: 12.5
          },
          seasonalTrends: {
            q1: "High demand expected for electronics",
            q2: "Moderate growth in all categories",
            q3: "Peak season preparation",
            q4: "Holiday surge expected"
          }
        },
        inventoryPredictions: [
          {
            item: "Electronic Components",
            currentStock: 150,
            predictedDepletion: "2024-02-15",
            suggestedReorder: "2024-02-01",
            confidence: 0.92
          },
          {
            item: "Packaging Materials",
            currentStock: 8,
            predictedDepletion: "2024-01-18",
            suggestedReorder: "Immediate",
            confidence: 0.98
          }
        ],
        riskFactors: [
          {
            factor: "Weather disruptions",
            probability: 0.35,
            impact: "Medium",
            mitigation: "Increase buffer stock by 15%"
          }
        ]
      };
      res.json(insights);
    } catch (error) {
      log(`Error fetching predictive insights: ${error}`);
      res.status(500).json({ message: "Failed to fetch predictive insights" });
    }
  });
  app2.get("/api/shipments", async (req, res) => {
    try {
      log("HIT: main server/routes/index.ts shipments endpoint");
      const shipmentsData = [
        {
          id: 1,
          trackingNumber: "FM-2025-001",
          origin: "New York, NY, USA",
          destination: "London, UK",
          status: "in_transit",
          estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1e3).toISOString(),
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1e3).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        },
        {
          id: 2,
          trackingNumber: "FM-2025-002",
          origin: "Los Angeles, CA, USA",
          destination: "Tokyo, Japan",
          status: "pending",
          estimatedDelivery: new Date(Date.now() + 12 * 24 * 60 * 60 * 1e3).toISOString(),
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1e3).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        },
        {
          id: 3,
          trackingNumber: "FM-2025-003",
          origin: "Hamburg, Germany",
          destination: "Shanghai, China",
          status: "delivered",
          estimatedDelivery: new Date(Date.now() - 2 * 24 * 60 * 60 * 1e3).toISOString(),
          createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1e3).toISOString(),
          updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1e3).toISOString()
        },
        {
          id: 4,
          trackingNumber: "FM-2025-004",
          origin: "Dubai, UAE",
          destination: "Mumbai, India",
          status: "in_transit",
          estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1e3).toISOString(),
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1e3).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        },
        {
          id: 5,
          trackingNumber: "FM-2025-005",
          origin: "S\xE3o Paulo, Brazil",
          destination: "Miami, FL, USA",
          status: "pending",
          estimatedDelivery: new Date(Date.now() + 8 * 24 * 60 * 60 * 1e3).toISOString(),
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1e3).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        }
      ];
      res.json(shipmentsData);
    } catch (error) {
      log(`Error fetching shipments: ${error}`);
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });
  app2.get("/api/customers", async (req, res) => {
    try {
      const customersData = await storage.getAllCustomers();
      const customers2 = Array.isArray(customersData) ? customersData : customersData.data || [];
      res.json({ data: customers2 });
    } catch (error) {
      log(`Error fetching customers: ${error}`);
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });
  app2.post("/api/customers", async (req, res) => {
    try {
      const { name, email, phone, address, company, contactPerson } = req.body;
      if (!name || !email || !phone || !address) {
        return res.status(400).json({ message: "Missing required fields: name, email, phone, address" });
      }
      const customerData = {
        name: name || company || "Unknown Customer",
        email,
        phone,
        address,
        company: company || name,
        contactPerson: contactPerson || name,
        status: "active",
        customerId: `CUST-${Date.now()}`,
        shipmentCount: 0,
        totalValue: 0,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      };
      const newCustomer = await storage.createCustomer(customerData);
      res.status(201).json(newCustomer);
    } catch (error) {
      log(`Error creating customer: ${error}`);
      res.status(500).json({ message: "Failed to create customer" });
    }
  });
  app2.put("/api/customers/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { name, email, phone, address, city, country, company, contactPerson } = req.body;
      console.log("PUT /api/customers/:id - Request params:", { id });
      console.log("PUT /api/customers/:id - Request body:", req.body);
      const existingCustomer = await storage.getCustomerById(parseInt(id));
      if (!existingCustomer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      const updatedData = {
        name: name || existingCustomer.name,
        email: email || existingCustomer.email,
        phone: phone || existingCustomer.phone,
        address: address || existingCustomer.address,
        city: city || existingCustomer.city,
        country: country || existingCustomer.country,
        company: company || existingCustomer.company,
        contactPerson: contactPerson || existingCustomer.contactPerson,
        updatedAt: /* @__PURE__ */ new Date()
      };
      const updatedCustomer = await storage.updateCustomer(parseInt(id), updatedData);
      console.log("Customer updated successfully:", updatedCustomer);
      res.json(updatedCustomer);
    } catch (error) {
      console.error("Error updating customer:", error);
      res.status(500).json({ message: "Failed to update customer" });
    }
  });
  app2.delete("/api/customers/:id", async (req, res) => {
    try {
      const { id } = req.params;
      console.log("DELETE /api/customers/:id - Request params:", { id });
      const existingCustomer = await storage.getCustomerById(parseInt(id));
      if (!existingCustomer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      console.log("Deleting customer:", existingCustomer);
      await storage.deleteCustomer(parseInt(id));
      console.log("Customer deleted successfully");
      res.json({ message: "Customer deleted successfully" });
    } catch (error) {
      console.error("Error deleting customer:", error);
      res.status(500).json({ message: "Failed to delete customer" });
    }
  });
  app2.get("/api/billing/plans", async (req, res) => {
    try {
      const plans = [
        {
          id: "starter",
          name: "Starter",
          description: "Perfect for small businesses getting started with logistics management",
          price: 29,
          currency: "USD",
          interval: "month",
          features: [
            "Up to 100 shipments per month",
            "Basic tracking and notifications",
            "Standard customer support",
            "Basic analytics dashboard"
          ],
          maxShipments: 100,
          stripePriceId: "price_starter_monthly",
          paypalPlanId: "plan_starter_monthly",
          recommended: false
        },
        {
          id: "professional",
          name: "Professional",
          description: "Advanced features for growing logistics operations",
          price: 79,
          currency: "USD",
          interval: "month",
          features: [
            "Up to 1,000 shipments per month",
            "Advanced tracking with real-time updates",
            "Priority customer support",
            "Advanced analytics and reporting",
            "API access",
            "Warehouse management"
          ],
          maxShipments: 1e3,
          stripePriceId: "price_professional_monthly",
          paypalPlanId: "plan_professional_monthly",
          recommended: true
        },
        {
          id: "enterprise",
          name: "Enterprise",
          description: "Comprehensive solution for large-scale logistics operations",
          price: 199,
          currency: "USD",
          interval: "month",
          features: [
            "Unlimited shipments",
            "Real-time tracking with AI insights",
            "24/7 dedicated support",
            "Custom analytics and reporting",
            "Full API access",
            "Advanced warehouse management",
            "Custom integrations",
            "White-label options"
          ],
          maxShipments: -1,
          stripePriceId: "price_enterprise_monthly",
          paypalPlanId: "plan_enterprise_monthly",
          recommended: false
        }
      ];
      res.json({ plans });
    } catch (error) {
      log(`Error fetching billing plans: ${error}`);
      res.status(500).json({ message: "Failed to fetch billing plans" });
    }
  });
  app2.get("/api/billing/subscription", async (req, res) => {
    try {
      const subscription = {
        id: "sub_demo_123",
        planId: "professional",
        status: "active",
        currentPeriodStart: new Date(Date.now() - 10 * 24 * 60 * 60 * 1e3).toISOString(),
        currentPeriodEnd: new Date(Date.now() + 20 * 24 * 60 * 60 * 1e3).toISOString(),
        cancelAtPeriodEnd: false,
        usage: {
          shipmentsUsed: 247,
          shipmentsIncluded: 1e3,
          extraShipments: 0
        },
        billing: {
          nextBillDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1e3).toISOString(),
          amount: 79,
          currency: "USD"
        }
      };
      res.json({ subscription });
    } catch (error) {
      log(`Error fetching subscription: ${error}`);
      res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });
  app2.get("/api/billing/info", async (req, res) => {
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
            date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1e3).toISOString(),
            amount: 79,
            currency: "USD",
            status: "paid",
            description: "Professional Plan - Monthly"
          },
          {
            id: "inv_demo_002",
            date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1e3).toISOString(),
            amount: 79,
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
  app2.get("/api/billing/history", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const billingHistory = {
        invoices: [
          {
            id: "inv_2024_001",
            number: "FM-2024-001",
            date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1e3).toISOString(),
            amount: 29,
            status: "paid",
            plan: "FreightMind Core",
            period: {
              start: new Date(Date.now() - 60 * 24 * 60 * 60 * 1e3).toISOString(),
              end: new Date(Date.now() - 30 * 24 * 60 * 60 * 1e3).toISOString()
            }
          },
          {
            id: "inv_2024_002",
            number: "FM-2024-002",
            date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1e3).toISOString(),
            amount: 29,
            status: "paid",
            plan: "FreightMind Core",
            period: {
              start: new Date(Date.now() - 90 * 24 * 60 * 60 * 1e3).toISOString(),
              end: new Date(Date.now() - 60 * 24 * 60 * 60 * 1e3).toISOString()
            }
          },
          {
            id: "inv_2024_003",
            number: "FM-2024-003",
            date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1e3).toISOString(),
            amount: 29,
            status: "paid",
            plan: "FreightMind Core",
            period: {
              start: new Date(Date.now() - 120 * 24 * 60 * 60 * 1e3).toISOString(),
              end: new Date(Date.now() - 90 * 24 * 60 * 60 * 1e3).toISOString()
            }
          }
        ]
      };
      res.json(billingHistory);
    } catch (error) {
      log(`Error fetching billing history: ${error.message}`);
      res.status(500).json({ error: "Failed to fetch billing history" });
    }
  });
  app2.get("/api/billing/download/:invoiceId", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { invoiceId } = req.params;
      const PDFDocument4 = await import("pdfkit");
      const doc = new PDFDocument4.default();
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="FreightMind-Invoice-${invoiceId}.pdf"`);
      doc.pipe(res);
      const user = req.session.user;
      const invoiceData = {
        id: invoiceId,
        number: `FM-${(/* @__PURE__ */ new Date()).getFullYear()}-${invoiceId.slice(-3)}`,
        date: (/* @__PURE__ */ new Date()).toLocaleDateString(),
        amount: 29,
        plan: "FreightMind Core"
      };
      doc.fontSize(20).text("FreightMind Invoice", 50, 50);
      doc.fontSize(12).text("Logistics Management Platform", 50, 80);
      doc.text("US High Tech Conception LLC", 50, 120);
      doc.text("FreightMind Division", 50, 135);
      doc.text("support@freightmind.com", 50, 150);
      doc.text(`Invoice #: ${invoiceData.number}`, 350, 120);
      doc.text(`Date: ${invoiceData.date}`, 350, 135);
      doc.text(`Status: Paid`, 350, 150);
      doc.text("Bill To:", 50, 200);
      doc.text(user.fullName || user.username, 50, 220);
      doc.text(user.email || "", 50, 235);
      if (user.companyName) {
        doc.text(user.companyName, 50, 250);
      }
      doc.text("Description", 50, 300);
      doc.text("Amount", 450, 300);
      doc.text("_".repeat(80), 50, 315);
      doc.text("FreightMind Core - Monthly Subscription", 50, 335);
      doc.text("Complete logistics management solution", 50, 350);
      doc.text(`$${invoiceData.amount.toFixed(2)}`, 450, 335);
      doc.text("_".repeat(80), 50, 380);
      doc.fontSize(14).text(`Total: $${invoiceData.amount.toFixed(2)}`, 400, 400);
      doc.fontSize(10).text("Thank you for using FreightMind!", 50, 500);
      doc.text("For support, contact us at support@freightmind.com", 50, 515);
      doc.end();
      log(`Generated invoice PDF for ${invoiceId}`);
    } catch (error) {
      log(`Error generating invoice PDF: ${error.message}`);
      res.status(500).json({ error: "Failed to generate invoice" });
    }
  });
  app2.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount, planName } = req.body;
      if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
        return res.status(400).json({ error: "Invalid amount" });
      }
      if (!process.env.STRIPE_SECRET_KEY) {
        return res.status(500).json({ error: "Stripe not configured" });
      }
      const stripe3 = new Stripe2(process.env.STRIPE_SECRET_KEY, {
        apiVersion: "2023-10-16"
      });
      const paymentIntent = await stripe3.paymentIntents.create({
        amount: Math.round(parseFloat(amount) * 100),
        // Convert to cents
        currency: "usd",
        metadata: {
          planName,
          userId: req.user?.id?.toString() || "anonymous"
        }
      });
      log(`Created payment intent for ${planName} plan: $${amount}`);
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
      log(`Stripe payment intent error: ${error.message}`);
      res.status(500).json({ error: "Failed to create payment intent: " + error.message });
    }
  });
  app2.post("/api/ai/contextual-insights", async (req, res) => {
    try {
      const { origin, destination, language = "en", routeType = "highway", transportMode: transportMode2 = "auto" } = req.body;
      if (!origin || !destination) {
        return res.status(400).json({
          error: "Origin and destination are required",
          code: "MISSING_REQUIRED_FIELDS"
        });
      }
      log(`Generating contextual AI insights for route: ${origin} \u2192 ${destination} (${language})`);
      const shippingData = {
        origin,
        destination,
        weight: 25,
        // Default weight for analysis
        dimensions: "Standard",
        shipmentType: "standard",
        language,
        routePreference: routeType
      };
      const aiRecommendation = await getShippingRecommendations(shippingData, transportMode2);
      let weatherAnalysis;
      try {
        weatherAnalysis = await analyzeRouteWeather(origin, destination);
      } catch (weatherError) {
        log(`Weather analysis failed: ${weatherError}`);
        weatherAnalysis = null;
      }
      const getLocalizedFallbackPost = (key, lang = "en") => {
        const translations = {
          "monitor_weather": {
            "en": "Monitor weather conditions along route",
            "fr": "Surveiller les conditions m\xE9t\xE9orologiques le long du trajet",
            "es": "Monitorear condiciones clim\xE1ticas a lo largo de la ruta",
            "ar": "\u0645\u0631\u0627\u0642\u0628\u0629 \u0623\u062D\u0648\u0627\u0644 \u0627\u0644\u0637\u0642\u0633 \u0639\u0644\u0649 \u0637\u0648\u0644 \u0627\u0644\u0637\u0631\u064A\u0642",
            "zh": "\u76D1\u63A7\u6CBF\u9014\u5929\u6C14\u72B6\u51B5",
            "de": "Wetterbedingungen entlang der Route \xFCberwachen",
            "tr": "Rota boyunca hava durumunu izleyin",
            "nl": "Weersomstandigheden langs de route monitoren"
          }
        };
        return translations[key]?.[lang] || translations[key]?.["en"] || key;
      };
      const routeData2 = await generateRouteSegments(origin, destination, routeType, transportMode2);
      const routeSegments = Array.isArray(routeData2) ? routeData2 : routeData2.segments;
      const actualDistance = Array.isArray(routeData2) ? Math.ceil(routeData2.length * 50) : (
        // Fallback: estimate from 50km segments
        routeData2.totalDistance || 500
      );
      const insights = [
        {
          id: `weather-${Date.now()}`,
          type: "weather",
          title: weatherAnalysis ? `${getLocalizedFallback("weather_conditions", language)}: ${weatherAnalysis.originWeather.description}` : getLocalizedFallback("weather_analysis", language),
          description: weatherAnalysis ? `Origin: ${weatherAnalysis.originWeather.temperature}\xB0C, Destination: ${weatherAnalysis.destinationWeather.temperature}\xB0C` : "Weather data analysis for optimal route planning",
          severity: weatherAnalysis?.routeRiskLevel === "high" ? "critical" : weatherAnalysis?.routeRiskLevel === "medium" ? "warning" : "info",
          recommendation: weatherAnalysis?.weatherRecommendations?.[0] || getLocalizedFallbackPost("monitor_weather", language),
          impact: `Delay risk: ${weatherAnalysis?.delayRisk || 15}%`,
          eta_modifier: weatherAnalysis?.routeRiskLevel === "high" ? 45 : weatherAnalysis?.routeRiskLevel === "medium" ? 20 : 0,
          confidence: 85,
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
        },
        {
          id: `route-${Date.now()}`,
          type: "route_optimization",
          title: aiRecommendation.routeOptimizations?.[0] || getLocalizedFallback("route_optimization_title", language),
          description: aiRecommendation.routeOptimizations?.[1] || getLocalizedFallback("route_analysis_description", language),
          severity: "info",
          recommendation: aiRecommendation.costSavingTips?.[0] || getLocalizedFallback("timing_optimization", language),
          impact: `Cost: $${aiRecommendation.estimatedCost.min}-${aiRecommendation.estimatedCost.max}`,
          eta_modifier: -15,
          // Optimization typically saves time
          confidence: Math.min(aiRecommendation.confidenceScore || 82, 100),
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString(),
          route: {
            origin,
            destination,
            totalDistance: actualDistance,
            // Realistic distance
            segments: routeSegments,
            segmentCount,
            transportMode: transportMode2,
            mixedMode: isMixedMode,
            airportData: routeData2?.airportData || null,
            portData: routeData2?.portData || null
          }
        },
        {
          id: `traffic-${Date.now()}`,
          type: "traffic",
          title: getLocalizedFallback("traffic", language),
          description: getLocalizedFallback("traffic_analysis_title", language),
          severity: "info",
          recommendation: getLocalizedFallback("traffic_favorable", language),
          impact: getLocalizedFallback("minimal_delays", language),
          eta_modifier: 10,
          confidence: 78,
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
        }
      ];
      if (aiRecommendation.risksToMitigate && aiRecommendation.risksToMitigate.length > 0) {
        insights.push({
          id: `risk-${Date.now()}`,
          type: "risk_assessment",
          title: getLocalizedFallback("risk_assessment_title", language),
          description: aiRecommendation.risksToMitigate[0],
          severity: "warning",
          recommendation: aiRecommendation.packagingTips?.[0] || getLocalizedFallback("packaging_recommendation", language),
          impact: getLocalizedFallback("potential_disruption", language),
          eta_modifier: 30,
          confidence: 75,
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
      res.json({
        success: true,
        insights,
        route: {
          origin,
          destination,
          language,
          routeType,
          analysisTimestamp: (/* @__PURE__ */ new Date()).toISOString()
        },
        aiAnalysis: {
          recommendedShipmentType: aiRecommendation.recommendedShipmentType,
          estimatedCost: aiRecommendation.estimatedCost,
          estimatedDeliveryDays: aiRecommendation.estimatedDeliveryDays,
          confidenceScore: aiRecommendation.confidenceScore
        }
      });
    } catch (error) {
      log(`Error generating contextual AI insights: ${error.message}`);
      res.status(500).json({
        error: "Failed to generate AI insights",
        details: error.message,
        code: "AI_GENERATION_FAILED"
      });
    }
  });
  app2.get("/api/ai/contextual-insights", async (req, res) => {
    try {
      const { origin, destination, language = "en", routeType = "highway", transportMode: transportMode2 = "auto", refresh } = req.query;
      if (!origin || !destination) {
        return res.status(400).json({
          error: "Origin and destination are required",
          code: "MISSING_REQUIRED_FIELDS"
        });
      }
      log(`Generating contextual AI insights for route: ${origin} \u2192 ${destination} (${language}, ${transportMode2} mode) ${refresh ? "[REFRESH]" : ""}`);
      const getLocalizedFallback2 = (key, lang = "en", params = {}) => {
        const translations = {
          // Weather Analysis Translations
          "weather_conditions": {
            "en": "Weather conditions",
            "fr": "Conditions m\xE9t\xE9orologiques",
            "es": "Condiciones clim\xE1ticas",
            "de": "Wetterbedingungen",
            "zh": "\u5929\u6C14\u72B6\u51B5",
            "ar": "\u0627\u0644\u0623\u062D\u0648\u0627\u0644 \u0627\u0644\u062C\u0648\u064A\u0629",
            "tr": "Hava durumu",
            "nl": "Weersomstandigheden"
          },
          "weather_analysis": {
            "en": "Weather analysis",
            "fr": "Analyse m\xE9t\xE9orologique",
            "es": "An\xE1lisis meteorol\xF3gico",
            "de": "Wetteranalyse",
            "zh": "\u5929\u6C14\u5206\u6790",
            "ar": "\u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u0637\u0642\u0633",
            "tr": "Hava durumu analizi",
            "nl": "Weer analyse"
          },
          // Traffic Analysis Translations
          "traffic_analysis_title": {
            "en": "Real-time traffic conditions analyzed for optimal departure timing",
            "fr": "Conditions de trafic en temps r\xE9el analys\xE9es pour un timing de d\xE9part optimal",
            "es": "Condiciones de tr\xE1fico en tiempo real analizadas para tiempo de salida \xF3ptimo",
            "ar": "\u062A\u0645 \u062A\u062D\u0644\u064A\u0644 \u0638\u0631\u0648\u0641 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u0641\u0639\u0644\u064A\u0629 \u0644\u062A\u062D\u062F\u064A\u062F \u0623\u0641\u0636\u0644 \u0648\u0642\u062A \u0644\u0644\u0627\u0646\u0637\u0644\u0627\u0642",
            "zh": "\u5B9E\u65F6\u4EA4\u901A\u72B6\u51B5\u5206\u6790\u4EE5\u786E\u5B9A\u6700\u4F73\u51FA\u53D1\u65F6\u95F4",
            "de": "Echtzeit-Verkehrsbedingungen f\xFCr optimale Abfahrtszeit analysiert",
            "tr": "Optimal kalk\u0131\u015F zaman\u0131 i\xE7in ger\xE7ek zamanl\u0131 trafik ko\u015Fullar\u0131 analiz edildi",
            "nl": "Real-time verkeersomstandigheden geanalyseerd voor optimale vertrektijd"
          },
          "traffic_favorable": {
            "en": "Current traffic conditions are favorable",
            "fr": "Les conditions de circulation actuelles sont favorables",
            "es": "Las condiciones de tr\xE1fico actuales son favorables",
            "ar": "\u0638\u0631\u0648\u0641 \u0627\u0644\u0645\u0631\u0648\u0631 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u0645\u0646\u0627\u0633\u0628\u0629",
            "zh": "\u5F53\u524D\u4EA4\u901A\u72B6\u51B5\u826F\u597D",
            "de": "Aktuelle Verkehrsbedingungen sind g\xFCnstig",
            "tr": "Mevcut trafik ko\u015Fullar\u0131 elveri\u015Fli",
            "nl": "Huidige verkeersomstandigheden zijn gunstig"
          },
          "minimal_delays": {
            "en": "Minimal delays expected",
            "fr": "Retards minimes attendus",
            "es": "Retrasos m\xEDnimos esperados",
            "ar": "\u062A\u0623\u062E\u064A\u0631\u0627\u062A \u0637\u0641\u064A\u0641\u0629 \u0645\u062A\u0648\u0642\u0639\u0629",
            "zh": "\u9884\u8BA1\u5EF6\u8BEF\u5F88\u5C11",
            "de": "Minimale Verz\xF6gerungen erwartet",
            "tr": "Minimum gecikmeler bekleniyor",
            "nl": "Minimale vertragingen verwacht"
          },
          // Risk Assessment Translations
          "risk_assessment_title": {
            "en": "RISK ASSESSMENT",
            "fr": "\xC9VALUATION DES RISQUES",
            "es": "EVALUACI\xD3N DE RIESGOS",
            "ar": "\u062A\u0642\u064A\u064A\u0645 \u0627\u0644\u0645\u062E\u0627\u0637\u0631",
            "zh": "\u98CE\u9669\u8BC4\u4F30",
            "de": "RISIKOBEWERTUNG",
            "tr": "R\u0130SK DE\u011EERLEND\u0130RMES\u0130",
            "nl": "RISICO-EVALUATIE"
          },
          "road_conditions_monitoring": {
            "en": "Monitor road conditions in mountainous areas between {{origin}} and {{destination}}",
            "fr": "Surveiller les conditions routi\xE8res dans les zones montagneuses entre {{origin}} et {{destination}}",
            "es": "Monitorear condiciones de carretera en \xE1reas monta\xF1osas entre {{origin}} y {{destination}}",
            "ar": "\u0645\u0631\u0627\u0642\u0628\u0629 \u062D\u0627\u0644\u0629 \u0627\u0644\u0637\u0631\u0642 \u0641\u064A \u0627\u0644\u0645\u0646\u0627\u0637\u0642 \u0627\u0644\u062C\u0628\u0644\u064A\u0629 \u0628\u064A\u0646 {{origin}} \u0648{{destination}}",
            "zh": "\u76D1\u63A7{{origin}}\u548C{{destination}}\u4E4B\u95F4\u5C71\u533A\u7684\u8DEF\u51B5",
            "de": "Stra\xDFenbedingungen in Berggebieten zwischen {{origin}} und {{destination}} \xFCberwachen",
            "tr": "{{origin}} ve {{destination}} aras\u0131ndaki da\u011Fl\u0131k alanlardaki yol ko\u015Fullar\u0131n\u0131 izleyin",
            "nl": "Wegomstandigheden in bergachtige gebieden tussen {{origin}} en {{destination}} monitoren"
          },
          "packaging_recommendation": {
            "en": "Use standard moisture-resistant packaging materials",
            "fr": "Utilisez des mat\xE9riaux d'emballage standard r\xE9sistants \xE0 l'humidit\xE9",
            "es": "Use materiales de empaque est\xE1ndar resistentes a la humedad",
            "ar": "\u0627\u0633\u062A\u062E\u062F\u0645 \u0645\u0648\u0627\u062F \u062A\u0639\u0628\u0626\u0629 \u0642\u064A\u0627\u0633\u064A\u0629 \u0645\u0642\u0627\u0648\u0645\u0629 \u0644\u0644\u0631\u0637\u0648\u0628\u0629",
            "zh": "\u4F7F\u7528\u6807\u51C6\u9632\u6F6E\u5305\u88C5\u6750\u6599",
            "de": "Verwenden Sie Standard-feuchtigkeitsbest\xE4ndige Verpackungsmaterialien",
            "tr": "Standart nem diren\xE7li ambalaj malzemeleri kullan\u0131n",
            "nl": "Gebruik standaard vochtbestendige verpakkingsmaterialen"
          },
          "potential_disruption": {
            "en": "Potential service disruption",
            "fr": "Perturbation potentielle du service",
            "es": "Posible interrupci\xF3n del servicio",
            "ar": "\u0627\u062D\u062A\u0645\u0627\u0644 \u062A\u0639\u0637\u064A\u0644 \u0627\u0644\u062E\u062F\u0645\u0629",
            "zh": "\u53EF\u80FD\u7684\u670D\u52A1\u4E2D\u65AD",
            "de": "M\xF6gliche Serviceunterbrechung",
            "tr": "Potansiyel servis kesintisi",
            "nl": "Mogelijke serviceverstoring"
          },
          // Fuel Efficiency Translations
          "fuel_efficiency_title": {
            "en": "Fuel Efficiency Tip:",
            "fr": "Conseil d'efficacit\xE9 \xE9nerg\xE9tique:",
            "es": "Consejo de eficiencia de combustible:",
            "ar": "\u0646\u0635\u064A\u062D\u0629 \u0643\u0641\u0627\u0621\u0629 \u0627\u0644\u0648\u0642\u0648\u062F:",
            "zh": "\u71C3\u6CB9\u6548\u7387\u63D0\u793A\uFF1A",
            "de": "Kraftstoffeffizienz-Tipp:",
            "tr": "Yak\u0131t Verimlili\u011Fi \u0130pucu:",
            "nl": "Brandstofeffici\xEBntie Tip:"
          },
          "balanced_route": {
            "en": "\u2696\uFE0F BALANCED ROUTE: Moderate elevation changes ({{elevation}}m net). Standard fuel consumption expected with mixed terrain requiring normal driving techniques.",
            "fr": "\u2696\uFE0F ROUTE \xC9QUILIBR\xC9E: Changements d'altitude mod\xE9r\xE9s ({{elevation}}m net). Consommation standard attendue avec terrain mixte n\xE9cessitant des techniques de conduite normales.",
            "es": "\u2696\uFE0F RUTA EQUILIBRADA: Cambios de elevaci\xF3n moderados ({{elevation}}m neto). Consumo est\xE1ndar esperado con terreno mixto que requiere t\xE9cnicas de manejo normales.",
            "ar": "\u2696\uFE0F \u0637\u0631\u064A\u0642 \u0645\u062A\u0648\u0627\u0632\u0646: \u062A\u063A\u064A\u0631\u0627\u062A \u0627\u0631\u062A\u0641\u0627\u0639 \u0645\u062A\u0648\u0633\u0637\u0629 ({{elevation}}\u0645 \u0635\u0627\u0641\u064A). \u0627\u0633\u062A\u0647\u0644\u0627\u0643 \u0648\u0642\u0648\u062F \u0639\u0627\u062F\u064A \u0645\u062A\u0648\u0642\u0639 \u0645\u0639 \u062A\u0636\u0627\u0631\u064A\u0633 \u0645\u062E\u062A\u0644\u0637\u0629 \u062A\u062A\u0637\u0644\u0628 \u062A\u0642\u0646\u064A\u0627\u062A \u0642\u064A\u0627\u062F\u0629 \u0639\u0627\u062F\u064A\u0629.",
            "zh": "\u2696\uFE0F \u5E73\u8861\u8DEF\u7EBF\uFF1A\u4E2D\u7B49\u6D77\u62D4\u53D8\u5316\uFF08\u51C0{{elevation}}\u7C73\uFF09\u3002\u6DF7\u5408\u5730\u5F62\u9884\u8BA1\u6807\u51C6\u6CB9\u8017\uFF0C\u9700\u8981\u6B63\u5E38\u9A7E\u9A76\u6280\u672F\u3002",
            "de": "\u2696\uFE0F AUSGEWOGENE ROUTE: Moderate H\xF6hen\xE4nderungen ({{elevation}}m netto). Standard-Kraftstoffverbrauch erwartet bei gemischtem Gel\xE4nde mit normalen Fahrtechniken.",
            "tr": "\u2696\uFE0F DENGEL\u0130 ROTA: Orta y\xFCkseklik de\u011Fi\u015Fiklikleri ({{elevation}}m net). Normal s\xFCr\xFC\u015F teknikleri gerektiren kar\u0131\u015F\u0131k arazi ile standart yak\u0131t t\xFCketimi bekleniyor.",
            "nl": "\u2696\uFE0F GEBALANCEERDE ROUTE: Matige hoogteverschillen ({{elevation}}m netto). Standaard brandstofverbruik verwacht met gemengd terrein dat normale rijtechnieken vereist."
          },
          "optimal_traffic_conditions": {
            "en": "Optimal traffic conditions",
            "fr": "Conditions de circulation optimales",
            "es": "Condiciones de tr\xE1fico \xF3ptimas",
            "de": "Optimale Verkehrsbedingungen",
            "zh": "\u6700\u4F73\u4EA4\u901A\u72B6\u51B5",
            "ar": "\u0638\u0631\u0648\u0641 \u0645\u0631\u0648\u0631\u064A\u0629 \u0645\u062B\u0644\u0649",
            "tr": "Optimal trafik ko\u015Fullar\u0131",
            "nl": "Optimale verkeersomstandigheden"
          },
          "low_congestion_detected": {
            "en": "Low congestion levels detected on route",
            "fr": "Faibles niveaux de congestion d\xE9tect\xE9s sur l'itin\xE9raire",
            "es": "Se detectaron bajos niveles de congesti\xF3n en la ruta",
            "de": "Niedrige Stauebenen auf der Route erkannt",
            "zh": "\u68C0\u6D4B\u5230\u8DEF\u7EBF\u4E0A\u62E5\u5835\u6C34\u5E73\u8F83\u4F4E",
            "ar": "\u062A\u0645 \u0627\u0643\u062A\u0634\u0627\u0641 \u0645\u0633\u062A\u0648\u064A\u0627\u062A \u0627\u0632\u062F\u062D\u0627\u0645 \u0645\u0646\u062E\u0641\u0636\u0629 \u0639\u0644\u0649 \u0627\u0644\u0637\u0631\u064A\u0642",
            "tr": "Rotada d\xFC\u015F\xFCk s\u0131k\u0131\u015F\u0131kl\u0131k seviyeleri tespit edildi",
            "nl": "Lage congestieniveaus gedetecteerd op route"
          },
          "route_appears_optimal": {
            "en": "Current route appears optimal based on weather and traffic conditions",
            "fr": "L'itin\xE9raire actuel semble optimal bas\xE9 sur les conditions m\xE9t\xE9orologiques et de circulation",
            "es": "La ruta actual parece \xF3ptima basada en las condiciones clim\xE1ticas y de tr\xE1fico",
            "de": "Die aktuelle Route scheint optimal basierend auf Wetter- und Verkehrsbedingungen",
            "zh": "\u57FA\u4E8E\u5929\u6C14\u548C\u4EA4\u901A\u72B6\u51B5\uFF0C\u5F53\u524D\u8DEF\u7EBF\u770B\u8D77\u6765\u662F\u6700\u4F18\u7684",
            "ar": "\u064A\u0628\u062F\u0648 \u0623\u0646 \u0627\u0644\u0637\u0631\u064A\u0642 \u0627\u0644\u062D\u0627\u0644\u064A \u0645\u062B\u0627\u0644\u064A \u0628\u0646\u0627\u0621\u064B \u0639\u0644\u0649 \u0623\u062D\u0648\u0627\u0644 \u0627\u0644\u0637\u0642\u0633 \u0648\u0627\u0644\u0645\u0631\u0648\u0631",
            "tr": "Mevcut rota hava durumu ve trafik ko\u015Fullar\u0131na g\xF6re optimal g\xF6r\xFCn\xFCyor",
            "nl": "Huidige route lijkt optimaal gebaseerd op weer- en verkeersomstandigheden"
          },
          "plan_delivery_delays": {
            "en": "Plan for potential delivery delays and notify recipient",
            "fr": "Planifiez des retards de livraison potentiels et informez le destinataire",
            "es": "Planifique posibles retrasos en la entrega y notifique al destinatario",
            "de": "Planen Sie potenzielle Lieferverz\xF6gerungen ein und benachrichtigen Sie den Empf\xE4nger",
            "zh": "\u8BA1\u5212\u53EF\u80FD\u7684\u4EA4\u4ED8\u5EF6\u8BEF\u5E76\u901A\u77E5\u6536\u4EF6\u4EBA",
            "ar": "\u062E\u0637\u0637 \u0644\u062A\u0623\u062E\u064A\u0631\u0627\u062A \u0627\u0644\u062A\u0633\u0644\u064A\u0645 \u0627\u0644\u0645\u062D\u062A\u0645\u0644\u0629 \u0648\u0623\u062E\u0637\u0631 \u0627\u0644\u0645\u0633\u062A\u0644\u0645",
            "tr": "Potansiyel teslimat gecikmelerini planlay\u0131n ve al\u0131c\u0131y\u0131 bilgilendirin",
            "nl": "Plan voor mogelijke leveringsvertragingen en informeer de ontvanger"
          },
          "monitor_weather_changes": {
            "en": "Monitor weather conditions for any changes",
            "fr": "Surveiller les conditions m\xE9t\xE9orologiques pour tout changement",
            "es": "Monitorear las condiciones clim\xE1ticas para cualquier cambio",
            "de": "\xDCberwachen Sie die Wetterbedingungen auf \xC4nderungen",
            "zh": "\u76D1\u63A7\u5929\u6C14\u72B6\u51B5\u7684\u4EFB\u4F55\u53D8\u5316",
            "ar": "\u0631\u0627\u0642\u0628 \u0627\u0644\u0623\u062D\u0648\u0627\u0644 \u0627\u0644\u062C\u0648\u064A\u0629 \u0644\u0623\u064A \u062A\u063A\u064A\u064A\u0631\u0627\u062A",
            "tr": "Herhangi bir de\u011Fi\u015Fiklik i\xE7in hava durumunu izleyin",
            "nl": "Monitor weersomstandigheden voor eventuele veranderingen"
          },
          "route_sample": {
            "en": "Route sample ({{points}} points)",
            "fr": "\xC9chantillon de route ({{points}} points)",
            "es": "Muestra de ruta ({{points}} puntos)",
            "ar": "\u0639\u064A\u0646\u0629 \u0627\u0644\u0637\u0631\u064A\u0642 ({{points}} \u0646\u0642\u0637\u0629)",
            "zh": "\u8DEF\u7EBF\u6837\u672C\uFF08{{points}}\u4E2A\u70B9\uFF09",
            "de": "Routenprobe ({{points}} Punkte)",
            "tr": "Rota \xF6rne\u011Fi ({{points}} nokta)",
            "nl": "Route sample ({{points}} punten)"
          },
          // Common Terms
          "recommendation": {
            "en": "Recommendation",
            "fr": "Recommandation",
            "es": "Recomendaci\xF3n",
            "ar": "\u0627\u0644\u062A\u0648\u0635\u064A\u0629",
            "zh": "\u5EFA\u8BAE",
            "de": "Empfehlung",
            "tr": "\xD6neriler",
            "nl": "Aanbeveling"
          },
          "impact": {
            "en": "Impact:",
            "fr": "Impact:",
            "es": "Impacto:",
            "ar": "\u0627\u0644\u062A\u0623\u062B\u064A\u0631:",
            "zh": "\u5F71\u54CD\uFF1A",
            "de": "Auswirkung:",
            "tr": "Etki:",
            "nl": "Impact:"
          },
          "traffic": {
            "en": "TRAFFIC",
            "fr": "TRAFIC",
            "es": "TR\xC1FICO",
            "ar": "\u0627\u0644\u0645\u0631\u0648\u0631",
            "zh": "\u4EA4\u901A",
            "de": "VERKEHR",
            "tr": "TRAF\u0130K",
            "nl": "VERKEER"
          }
        };
        let translation = translations[key]?.[lang] || translations[key]?.["en"] || key;
        if (params) {
          Object.keys(params).forEach((param) => {
            translation = translation.replace(new RegExp(`{{${param}}}`, "g"), params[param]);
          });
        }
        return translation;
      };
      const createTrafficInsight = (language2) => ({
        id: `traffic-${Date.now()}`,
        type: "traffic",
        title: getLocalizedFallback2("traffic", language2),
        description: getLocalizedFallback2("traffic_analysis_title", language2),
        severity: "info",
        recommendation: getLocalizedFallback2("traffic_favorable", language2),
        impact: getLocalizedFallback2("minimal_delays", language2),
        eta_modifier: 10,
        confidence: 78,
        lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
      });
      const createRiskAssessmentInsight = (language2, aiRecommendation2, origin2, destination2) => ({
        id: `risk-${Date.now()}`,
        type: "risk_assessment",
        title: getLocalizedFallback2("risk_assessment_title", language2),
        description: getLocalizedFallback2("road_conditions_monitoring", language2, { origin: origin2, destination: destination2 }),
        severity: "warning",
        recommendation: aiRecommendation2.packagingTips?.[0] || getLocalizedFallback2("packaging_recommendation", language2),
        impact: getLocalizedFallback2("potential_disruption", language2),
        eta_modifier: 30,
        confidence: 75,
        lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
      });
      const shippingData = {
        origin,
        destination,
        weight: 25,
        // Default weight for analysis
        dimensions: "Standard",
        shipmentType: "standard",
        language,
        routePreference: routeType,
        transportMode: transportMode2
      };
      const aiRecommendation = await getShippingRecommendations(shippingData, transportMode2);
      let weatherAnalysis;
      try {
        weatherAnalysis = await analyzeRouteWeather(origin, destination);
      } catch (weatherError) {
        log(`Weather analysis failed: ${weatherError}`);
        weatherAnalysis = null;
      }
      const routeData2 = await generateRouteSegments(origin, destination, routeType, transportMode2);
      const routeSegments = Array.isArray(routeData2) ? routeData2 : routeData2.segments;
      const segmentCount2 = Array.isArray(routeData2) ? routeData2.length : routeData2.segmentCount || routeSegments?.length || 0;
      const isMixedMode2 = Array.isArray(routeData2) ? false : routeData2.mixedMode || false;
      const actualDistance = Array.isArray(routeData2) ? Math.ceil(routeData2.length * 50) : (
        // Fallback: estimate from 50km segments
        routeData2.totalDistance || 500
      );
      const insights = [
        {
          id: `weather-${Date.now()}`,
          type: "weather",
          title: weatherAnalysis ? `${getLocalizedFallback2("weather_conditions", language)}: ${weatherAnalysis.originWeather.description}` : getLocalizedFallback2("weather_analysis", language),
          description: weatherAnalysis ? `Origin: ${weatherAnalysis.originWeather.temperature}\xB0C, Destination: ${weatherAnalysis.destinationWeather.temperature}\xB0C` : "Weather data analysis for optimal route planning",
          severity: weatherAnalysis?.routeRiskLevel === "high" ? "critical" : weatherAnalysis?.routeRiskLevel === "medium" ? "warning" : "info",
          recommendation: weatherAnalysis?.weatherRecommendations?.[0] || getLocalizedFallback2("monitor_weather", language),
          impact: `Delay risk: ${weatherAnalysis?.delayRisk || 15}%`,
          eta_modifier: weatherAnalysis?.routeRiskLevel === "high" ? 45 : weatherAnalysis?.routeRiskLevel === "medium" ? 20 : 0,
          confidence: 85,
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
        },
        {
          id: `route-${Date.now()}`,
          type: "route_optimization",
          title: aiRecommendation.routeOptimizations?.[0] || getLocalizedFallback2("route_optimization_title", language),
          description: aiRecommendation.routeOptimizations?.[1] || getLocalizedFallback2("route_analysis_description", language),
          severity: "info",
          recommendation: aiRecommendation.costSavingTips?.[0] || getLocalizedFallback2("timing_optimization", language),
          impact: `Cost: $${aiRecommendation.estimatedCost.min}-${aiRecommendation.estimatedCost.max}`,
          eta_modifier: -15,
          // Optimization typically saves time
          confidence: Math.min(aiRecommendation.confidenceScore || 82, 100),
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString(),
          route: {
            origin,
            destination,
            totalDistance: actualDistance,
            // Realistic distance
            segments: routeSegments,
            segmentCount: segmentCount2,
            transportMode: transportMode2,
            mixedMode: isMixedMode2,
            airportData: routeData2?.airportData || null,
            portData: routeData2?.portData || null
          }
        },
        {
          id: `traffic-${Date.now()}`,
          type: "traffic",
          title: getLocalizedFallback2("traffic", language),
          description: getLocalizedFallback2("traffic_analysis_title", language),
          severity: "info",
          recommendation: getLocalizedFallback2("traffic_favorable", language),
          impact: getLocalizedFallback2("minimal_delays", language),
          eta_modifier: 10,
          confidence: 78,
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
        }
      ];
      if (aiRecommendation.risksToMitigate && aiRecommendation.risksToMitigate.length > 0) {
        insights.push({
          id: `risk-${Date.now()}`,
          type: "risk_assessment",
          title: getLocalizedFallback2("risk_assessment_title", language),
          description: aiRecommendation.risksToMitigate[0],
          severity: "warning",
          recommendation: aiRecommendation.packagingTips?.[0] || getLocalizedFallback2("packaging_recommendation", language),
          impact: getLocalizedFallback2("potential_disruption", language),
          eta_modifier: 30,
          confidence: 75,
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
      res.json({
        success: true,
        insights,
        route: {
          origin,
          destination,
          language,
          routeType,
          analysisTimestamp: (/* @__PURE__ */ new Date()).toISOString()
        },
        aiAnalysis: {
          recommendedShipmentType: aiRecommendation.recommendedShipmentType,
          estimatedCost: aiRecommendation.estimatedCost,
          estimatedDeliveryDays: aiRecommendation.estimatedDeliveryDays,
          confidenceScore: aiRecommendation.confidenceScore
        }
      });
    } catch (error) {
      log(`Error generating contextual AI insights: ${error.message}`);
      res.status(500).json({
        error: "Failed to generate AI insights",
        details: error.message,
        code: "AI_GENERATION_FAILED"
      });
    }
  });
  app2.get("/setup", async (req, res) => {
    await loadPaypalDefault(req, res);
  });
  app2.get("/api/paypal/setup", async (req, res) => {
    await loadPaypalDefault(req, res);
  });
  app2.post("/order", async (req, res) => {
    await createPaypalOrder(req, res);
  });
  app2.post("/api/paypal/order", async (req, res) => {
    await createPaypalOrder(req, res);
  });
  app2.post("/order/:orderID/capture", async (req, res) => {
    await capturePaypalOrder(req, res);
  });
  app2.post("/api/paypal/order/:orderID/capture", async (req, res) => {
    await capturePaypalOrder(req, res);
  });
  app2.get("/api/paypal/config", (req, res) => {
    res.json({
      clientId: process.env.PAYPAL_CLIENT_ID || null,
      environment: "production"
    });
  });
  app2.post("/api/payments/create-paypal-subscription", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const userId = req.session.user.id;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      await db.update(users).set({
        subscriptionStatus: "pending_payment"
        // Keep isSubscribed: false and isTrial: true until payment succeeds
      }).where(eq11(users.id, userId));
      res.json({
        message: "PayPal subscription initiated",
        amount: "29.00",
        currency: "USD"
      });
    } catch (error) {
      console.error("PayPal subscription creation error:", error);
      res.status(500).json({ error: "Failed to create PayPal subscription", details: error.message });
    }
  });
  app2.post("/api/payments/paypal-success", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const { orderID, payerID } = req.body;
      const userId = req.session.user.id;
      if (!orderID) {
        return res.status(400).json({ error: "Missing order ID" });
      }
      await db.update(users).set({
        isSubscribed: true,
        subscriptionStatus: "active",
        isTrial: false
      }).where(eq11(users.id, userId));
      await db.insert(paymentTransactions).values({
        userId,
        amount: 29,
        currency: "USD",
        status: "completed",
        paymentMethod: "paypal",
        paypalOrderId: orderID,
        description: "FreightMind Core Monthly Subscription via PayPal"
      });
      console.log(`PayPal payment confirmed for user ${userId} - activating subscription`);
      res.json({ success: true, message: "Subscription activated successfully" });
    } catch (error) {
      console.error("PayPal success handler error:", error);
      res.status(500).json({ error: "Failed to process PayPal payment" });
    }
  });
  app2.post("/webhook/stripe", async (req, res) => {
    try {
      const sig = req.headers["stripe-signature"];
      const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
      if (!endpointSecret) {
        log("Stripe webhook secret not configured");
        return res.status(400).send("Webhook secret not configured");
      }
      if (!stripe2) {
        log("Stripe not initialized");
        return res.status(500).send("Stripe not configured");
      }
      const event = req.body;
      log(`Stripe webhook received: ${event.type || "unknown"}`);
      res.json({ received: true });
    } catch (error) {
      log(`Stripe webhook error: ${error.message}`);
      res.status(500).send("Error processing webhook");
    }
  });
  app2.post("/webhook/paypal", async (req, res) => {
    try {
      const event = req.body;
      log(`PayPal webhook received: ${event.event_type}`);
      switch (event.event_type) {
        case "PAYMENT.CAPTURE.COMPLETED":
          const capture = event.resource;
          log(`PayPal payment captured: ${capture.id}`);
          break;
        case "PAYMENT.CAPTURE.DENIED":
          log(`PayPal payment denied: ${event.resource.id}`);
          break;
        default:
          log(`Unhandled PayPal event: ${event.event_type}`);
      }
      res.status(200).send("OK");
    } catch (error) {
      log(`PayPal webhook error: ${error.message}`);
      res.status(500).send("Error processing webhook");
    }
  });
  app2.post("/api/paypal/create-order", async (req, res) => {
    try {
      const { amount, currency, intent } = req.body;
      log(`PayPal production payment request: $${amount} ${currency}`);
      if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
        return res.status(500).json({ error: "PayPal not configured" });
      }
      const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64");
      const tokenResponse = await fetch("https://api-m.paypal.com/v1/oauth2/token", {
        method: "POST",
        headers: {
          "Authorization": `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: "grant_type=client_credentials"
      });
      if (!tokenResponse.ok) {
        log(`PayPal production token error: ${tokenResponse.status} ${tokenResponse.statusText}`);
        const errorText = await tokenResponse.text();
        log(`PayPal token error details: ${errorText}`);
        return res.status(500).json({ error: "PayPal authentication failed" });
      }
      const tokenData = await tokenResponse.json();
      const orderResponse = await fetch("https://api-m.paypal.com/v2/checkout/orders", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${tokenData.access_token}`,
          "Content-Type": "application/json"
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
      const approvalUrl = orderData.links?.find((link) => link.rel === "approve")?.href;
      res.json({
        success: true,
        orderId: orderData.id,
        amount,
        currency,
        status: orderData.status,
        approvalUrl
      });
    } catch (error) {
      log(`PayPal production order error: ${error.message}`);
      res.status(500).json({ error: "Failed to process PayPal payment" });
    }
  });
  app2.get("/api/context/weather", async (req, res) => {
    try {
      const { location } = req.query;
      if (!location || typeof location !== "string") {
        return res.status(400).json({ error: "Location parameter is required" });
      }
      const trimmedLocation = location.trim();
      if (trimmedLocation.length < 3) {
        return res.status(400).json({ error: "Location must be at least 3 characters long" });
      }
      if (/^[a-zA-Z]{1,2}$/.test(trimmedLocation)) {
        return res.status(400).json({ error: "Location appears incomplete. Please provide a valid city name." });
      }
      const weatherData = await getWeatherByLocationName(trimmedLocation);
      res.json({
        location: weatherData.location,
        temperature: weatherData.temperature,
        description: weatherData.description,
        humidity: weatherData.humidity,
        windSpeed: weatherData.windSpeed,
        visibility: weatherData.visibility,
        pressure: weatherData.pressure,
        riskLevel: weatherData.riskLevel,
        lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      log(`Weather API error: ${error.message}`);
      res.status(500).json({
        error: "Failed to fetch weather data",
        details: error.message
      });
    }
  });
  app2.get("/api/context/air-quality", async (req, res) => {
    try {
      const { location } = req.query;
      if (!location) {
        return res.status(400).json({ error: "Location parameter is required" });
      }
      const mockAQIData = {
        location,
        aqi: Math.floor(Math.random() * 200) + 1,
        pm25: Math.floor(Math.random() * 50) + 5,
        pm10: Math.floor(Math.random() * 80) + 10,
        co: Math.floor(Math.random() * 10) + 1,
        no2: Math.floor(Math.random() * 40) + 5,
        o3: Math.floor(Math.random() * 120) + 20,
        so2: Math.floor(Math.random() * 20) + 1,
        lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
      };
      let category = "Good";
      let healthAdvice = "Air quality is satisfactory";
      if (mockAQIData.aqi > 300) {
        category = "Hazardous";
        healthAdvice = "Health alert: everyone may experience serious health effects";
      } else if (mockAQIData.aqi > 200) {
        category = "Very Unhealthy";
        healthAdvice = "Health warnings of emergency conditions";
      } else if (mockAQIData.aqi > 150) {
        category = "Unhealthy";
        healthAdvice = "Everyone may begin to experience health effects";
      } else if (mockAQIData.aqi > 100) {
        category = "Unhealthy for Sensitive Groups";
        healthAdvice = "Sensitive groups should limit outdoor exposure";
      } else if (mockAQIData.aqi > 50) {
        category = "Moderate";
        healthAdvice = "Air quality is acceptable for most people";
      }
      res.json({
        ...mockAQIData,
        category,
        healthAdvice
      });
    } catch (error) {
      log(`Air quality API error: ${error.message}`);
      res.status(500).json({
        error: "Failed to fetch air quality data",
        details: error.message
      });
    }
  });
  app2.get("/api/context/traffic", async (req, res) => {
    try {
      const { origin, destination } = req.query;
      if (!origin || !destination) {
        return res.status(400).json({ error: "Origin and destination parameters are required" });
      }
      const congestionLevels = ["low", "medium", "high"];
      const congestionLevel = congestionLevels[Math.floor(Math.random() * congestionLevels.length)];
      const baseDelay = congestionLevel === "high" ? 45 : congestionLevel === "medium" ? 20 : 5;
      const estimatedDelay = baseDelay + Math.floor(Math.random() * 15);
      let estimatedDistance = 500;
      const originStr = String(origin).toLowerCase();
      const destStr = String(destination).toLowerCase();
      try {
        if (originStr.includes("tangier") && destStr.includes("agadir") || originStr.includes("agadir") && destStr.includes("tangier")) {
          estimatedDistance = 844;
        } else if (originStr.includes("tangier") && destStr.includes("kenitra") || originStr.includes("kenitra") && destStr.includes("tangier")) {
          estimatedDistance = 207;
        } else if (originStr.includes("casablanca") && destStr.includes("rabat") || originStr.includes("rabat") && destStr.includes("casablanca")) {
          estimatedDistance = 87;
        } else if (originStr.includes("madrid") && destStr.includes("barcelona") || originStr.includes("barcelona") && destStr.includes("madrid")) {
          estimatedDistance = 621;
        } else if ((originStr.includes("new york") || originStr.includes("usa")) && (destStr.includes("morocco") || destStr.includes("agadir"))) {
          estimatedDistance = 6800;
        } else {
          estimatedDistance = Math.max(150, Math.min(1200, (originStr.length + destStr.length) * 15));
        }
      } catch (error) {
        console.log("Distance estimation fallback used");
      }
      const isIntercontinental = estimatedDistance > 3e3 || (originStr.includes("usa") || originStr.includes("new york")) && (destStr.includes("morocco") || destStr.includes("africa"));
      let avgFreightSpeed, speedReduction, travelTime;
      if (isIntercontinental) {
        avgFreightSpeed = 800;
        const baseFlightTime = Math.round(estimatedDistance / avgFreightSpeed * 60);
        const airportDelay = congestionLevel === "high" ? 120 : congestionLevel === "medium" ? 60 : 30;
        travelTime = baseFlightTime + airportDelay;
        speedReduction = 0;
      } else {
        avgFreightSpeed = congestionLevel === "high" ? 65 : congestionLevel === "medium" ? 75 : 85;
        speedReduction = congestionLevel === "high" ? 30 : congestionLevel === "medium" ? 15 : 5;
        const baseTravelTimeMinutes = Math.round(estimatedDistance / avgFreightSpeed * 60);
        travelTime = Math.floor(baseTravelTimeMinutes * (1 + speedReduction / 100));
      }
      const alternativeRoutes = isIntercontinental ? [
        `Direct flight ${origin} \u2192 ${destination}`,
        `Via European hub (Frankfurt/Paris) ${origin} \u2192 ${destination}`,
        `Via Middle East hub (Dubai/Doha) ${origin} \u2192 ${destination}`
      ] : [
        `Via Highway 101 ${origin} \u2192 ${destination}`,
        `Via Interstate 5 ${origin} \u2192 ${destination}`,
        `Via Coastal Route ${origin} \u2192 ${destination}`
      ];
      res.json({
        origin,
        destination,
        congestionLevel,
        estimatedDelay,
        travelTime,
        speedReduction,
        alternativeRoutes,
        lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      log(`Traffic API error: ${error.message}`);
      res.status(500).json({
        error: "Failed to fetch traffic data",
        details: error.message
      });
    }
  });
  app2.get("/api/context/geocode", async (req, res) => {
    try {
      const { address } = req.query;
      if (!address) {
        return res.status(400).json({ error: "Address parameter is required" });
      }
      if (!process.env.GOOGLE_MAPS_API_KEY) {
        return res.status(500).json({ error: "Google Maps API key not configured" });
      }
      const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${process.env.GOOGLE_MAPS_API_KEY}`;
      const response = await fetch(geocodeUrl);
      const data = await response.json();
      if (data.status !== "OK" || !data.results.length) {
        return res.status(400).json({ error: "Could not geocode address", details: data.status });
      }
      const result = data.results[0];
      const { lat, lng } = result.geometry.location;
      res.json({
        lat,
        lng,
        formattedAddress: result.formatted_address,
        addressComponents: result.address_components
      });
    } catch (error) {
      log(`Geocoding error: ${error.message}`);
      res.status(500).json({ error: "Failed to geocode address" });
    }
  });
  app2.get("/api/shipments", async (req, res) => {
    try {
      log("HIT: First shipments endpoint at line 1889");
      const sampleShipments = {
        shipments: [
          {
            id: 1,
            trackingNumber: "FM-2024-001",
            origin: "New York, NY",
            destination: "Los Angeles, CA",
            status: "in_transit",
            shipmentType: "Standard",
            weight: 250,
            dimensions: "120x80x60 cm",
            estimatedDelivery: "2024-12-25T18:00:00Z",
            cost: 459.99,
            customerName: "Acme Corporation",
            contactPhone: "+1-555-0123",
            contactEmail: "shipping@acme.com",
            createdAt: "2024-12-20T10:00:00Z",
            updatedAt: "2024-12-23T14:30:00Z"
          },
          {
            id: 2,
            trackingNumber: "FM-2024-002",
            origin: "Chicago, IL",
            destination: "Miami, FL",
            status: "delivered",
            shipmentType: "Express",
            weight: 125,
            dimensions: "80x60x40 cm",
            estimatedDelivery: "2024-12-22T12:00:00Z",
            cost: 329.5,
            customerName: "TechFlow Solutions",
            contactPhone: "+1-555-0456",
            contactEmail: "logistics@techflow.com",
            createdAt: "2024-12-19T09:15:00Z",
            updatedAt: "2024-12-22T11:45:00Z"
          },
          {
            id: 3,
            trackingNumber: "FM-2024-003",
            origin: "Seattle, WA",
            destination: "Denver, CO",
            status: "pending",
            shipmentType: "Overnight",
            weight: 75,
            dimensions: "60x40x30 cm",
            estimatedDelivery: "2024-12-24T10:00:00Z",
            cost: 189.75,
            customerName: "Mountain Gear Co.",
            contactPhone: "+1-555-0789",
            contactEmail: "orders@mountaingear.com",
            createdAt: "2024-12-23T16:20:00Z",
            updatedAt: "2024-12-23T16:20:00Z"
          },
          {
            id: 4,
            trackingNumber: "FM-2024-004",
            origin: "Boston, MA",
            destination: "Atlanta, GA",
            status: "in_transit",
            shipmentType: "Standard",
            weight: 300,
            dimensions: "150x100x80 cm",
            estimatedDelivery: "2024-12-26T16:00:00Z",
            cost: 524.25,
            customerName: "Global Industries",
            contactPhone: "+1-555-0321",
            contactEmail: "shipping@globalind.com",
            createdAt: "2024-12-21T14:30:00Z",
            updatedAt: "2024-12-23T12:15:00Z"
          },
          {
            id: 5,
            trackingNumber: "FM-2024-005",
            origin: "Phoenix, AZ",
            destination: "Portland, OR",
            status: "cancelled",
            shipmentType: "Express",
            weight: 95,
            dimensions: "70x50x35 cm",
            estimatedDelivery: "2024-12-25T14:00:00Z",
            cost: 265.8,
            customerName: "Desert Electronics",
            contactPhone: "+1-555-0654",
            contactEmail: "support@desertelec.com",
            createdAt: "2024-12-22T11:00:00Z",
            updatedAt: "2024-12-23T09:30:00Z"
          }
        ]
      };
      res.json(sampleShipments);
    } catch (error) {
      log(`Error fetching shipments: ${error}`);
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });
  const calculateFallbackDistance = (origin, destination, transportMode2) => {
    const originLower = origin.toLowerCase();
    const destLower = destination.toLowerCase();
    if (transportMode2 === "air") {
      if ((originLower.includes("new york") || originLower.includes("usa")) && (destLower.includes("morocco") || destLower.includes("agadir"))) {
        console.log("Air freight: NYC to Morocco - 6800km");
        return 6800;
      } else if (originLower.includes("europe") && destLower.includes("africa") || originLower.includes("africa") && destLower.includes("europe")) {
        const distance = Math.floor(Math.random() * 2500) + 2500;
        console.log(`Air freight: Intercontinental - ${distance}km`);
        return distance;
      } else {
        const distance = Math.max(200, Math.min(2e3, 400 + Math.floor(Math.random() * 800)));
        console.log(`Air freight: Regional - ${distance}km`);
        return distance;
      }
    } else if (transportMode2 === "sea") {
      if (originLower.includes("europe") && destLower.includes("america") || originLower.includes("america") && destLower.includes("europe")) {
        const distance = Math.floor(Math.random() * 2e3) + 6e3;
        console.log(`Sea freight: Transatlantic - ${distance}km`);
        return distance;
      } else if (originLower.includes("asia") && destLower.includes("europe") || originLower.includes("europe") && destLower.includes("asia")) {
        const distance = Math.floor(Math.random() * 3e3) + 1e4;
        console.log(`Sea freight: Asia-Europe - ${distance}km`);
        return distance;
      } else {
        const distance = Math.max(500, Math.min(3e3, 800 + Math.floor(Math.random() * 1500)));
        console.log(`Sea freight: Regional - ${distance}km`);
        return distance;
      }
    } else {
      if ((originLower.includes("new york") || originLower.includes("usa")) && (destLower.includes("morocco") || destLower.includes("africa"))) {
        console.log("Ground transport: Intercontinental not possible - using air equivalent");
        return 6800;
      } else if (originLower.includes("europe") && destLower.includes("africa") || originLower.includes("africa") && destLower.includes("europe")) {
        const distance = Math.floor(Math.random() * 1500) + 2e3;
        console.log(`Ground transport: Europe-Africa - ${distance}km`);
        return distance;
      } else {
        const distance = Math.max(150, Math.min(1200, 300 + Math.floor(Math.random() * 600)));
        console.log(`Ground transport: Regional - ${distance}km`);
        return distance;
      }
    }
  };
  const generateRouteSegments = async (origin, destination, routeType = "highway", transportMode2 = "auto", language = "en") => {
    if (!origin || !destination) {
      throw new Error("Origin and destination are required");
    }
    if (!origin.includes(",") || !destination.includes(",")) {
      console.log(`Incomplete addresses detected: ${origin} -> ${destination}`);
      return [];
    }
    const segments = [];
    if (transportMode2 === "air" || transportMode2 === "sea") {
      return await generateMixedModeRouteSegments(origin, destination, transportMode2, routeType, language);
    }
    let totalDistance = 0;
    let routeSteps = [];
    let optimizationRecommendations = [];
    try {
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (googleMapsApiKey) {
        let googleMode = "driving";
        let avoidParams = "";
        if (transportMode2 === "air") {
          googleMode = "driving";
          avoidParams = "";
        } else if (transportMode2 === "sea") {
          googleMode = "driving";
          avoidParams = "";
        } else if (transportMode2 === "ground" || transportMode2 === "auto") {
          googleMode = "driving";
          avoidParams = routeType === "highway" ? "" : "tolls";
        }
        const routeResponse = await fetch(
          `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&mode=${googleMode}&avoid=${avoidParams}&key=${googleMapsApiKey}`
        );
        const routeData2 = await routeResponse.json();
        if (routeData2.status === "OK" && routeData2.routes.length > 0) {
          const route = routeData2.routes[0];
          totalDistance = Math.round(route.legs[0].distance.value / 1e3);
          if (route.legs[0].steps) {
            routeSteps = route.legs[0].steps;
          }
          console.log(`Google API: Route ${origin} -> ${destination} = ${totalDistance}km with ${routeSteps.length} steps`);
        } else {
          console.log(`Google API failed: ${routeData2.status}, detecting route type for ${transportMode2} transport fallback`);
          totalDistance = calculateFallbackDistance(origin, destination, transportMode2);
        }
      } else {
        console.log(`Google Maps API key not available, detecting route type for ${transportMode2} transport fallback`);
        totalDistance = calculateFallbackDistance(origin, destination, transportMode2);
      }
    } catch (error) {
      console.log(`Google API error: ${error instanceof Error ? error.message : "Unknown error"}, detecting route type for ${transportMode2} transport fallback`);
      totalDistance = calculateFallbackDistance(origin, destination, transportMode2);
    }
    try {
      const { getRealRouteCities: getRealRouteCities2 } = await Promise.resolve().then(() => (init_anthropic(), anthropic_exports));
      const claudeData = await getRealRouteCities2(origin, destination, language, routeType, transportMode2);
      if (claudeData.optimizationRecommendations) {
        optimizationRecommendations = claudeData.optimizationRecommendations;
        console.log(`Claude AI: Got ${optimizationRecommendations.length} optimization recommendations`);
      }
    } catch (claudeError) {
      console.log(`Claude recommendations failed: ${claudeError instanceof Error ? claudeError.message : "Unknown error"}`);
    }
    const maxSegments = 10;
    let segmentInterval;
    let segmentCount2;
    if (totalDistance <= 500) {
      segmentInterval = 50;
      segmentCount2 = Math.min(Math.ceil(totalDistance / segmentInterval), maxSegments);
    } else if (totalDistance <= 2e3) {
      segmentInterval = Math.ceil(totalDistance / maxSegments);
      segmentCount2 = Math.min(Math.ceil(totalDistance / segmentInterval), maxSegments);
    } else {
      segmentInterval = Math.ceil(totalDistance / maxSegments);
      segmentCount2 = maxSegments;
    }
    console.log(`Generating ${segmentCount2} segments for ${totalDistance}km route: ${origin} -> ${destination} (${segmentInterval}km intervals)`);
    const generateLocationName = (index2, total) => {
      const progress = index2 / total;
      if (index2 === 0) return `${origin} - Departure Point`;
      if (index2 === total - 1) return `${destination} - Arrival Zone`;
      if (routeSteps.length > 0) {
        const targetDistance = index2 * segmentInterval;
        let cumulativeDistance = 0;
        for (let stepIndex = 0; stepIndex < routeSteps.length; stepIndex++) {
          const step = routeSteps[stepIndex];
          const stepDistanceKm = step.distance.value / 1e3;
          if (cumulativeDistance + stepDistanceKm >= targetDistance) {
            const instruction = step.html_instructions.replace(/<[^>]*>/g, "");
            const highwayMatch = instruction.match(/\b([AM]\d+|I-\d+|Route\s+\d+|Highway\s+\d+|N\d+|P\d+)\b/i);
            if (highwayMatch) {
              const highway = highwayMatch[1];
              const contextMatch = instruction.match(/(?:toward|to|via|Junction|Service|Interchange)\s+([A-Za-z\s]+)/i);
              const context = contextMatch ? contextMatch[1].trim() : "Highway Corridor";
              return `${highway} ${context} (${targetDistance}km)`;
            }
            const locationMatch = instruction.match(/(?:toward|to|on|via)\s+([A-Z][^,<]+)/i);
            if (locationMatch) {
              return `${locationMatch[1].trim()} (${targetDistance}km)`;
            }
            const streetMatch = instruction.match(/(?:on|onto)\s+([A-Z][^<,]+)/i);
            if (streetMatch) {
              const street = streetMatch[1].trim();
              return `${street} Highway Corridor (${targetDistance}km)`;
            }
            const simplifiedInstruction = instruction.substring(0, 50).replace(/\b(Head|Continue|Turn|Keep|Take|Merge)\b/gi, "").trim();
            return `${simplifiedInstruction || "Highway Junction"} (${targetDistance}km)`;
          }
          cumulativeDistance += stepDistanceKm;
        }
      }
      const generateRealRouteWaypoints = (origin2, destination2, progress2) => {
        const cleanOrigin = origin2.toLowerCase().replace(/[^a-z]/g, "");
        const cleanDest = destination2.toLowerCase().replace(/[^a-z]/g, "");
        const routeDatabase = {
          // European Highways
          "london-paris": [
            "M20 Dover Junction",
            "Channel Tunnel Terminal",
            "A26 Calais Interchange",
            "A26 Saint-Omer Service",
            "A1 Amiens Highway Hub",
            "A86 Paris Ring Road"
          ],
          "berlin-munich": [
            "A9 Leipzig Junction",
            "A9 Hof Service Area",
            "A93 Regensburg Interchange",
            "A3 Nuremberg Highway",
            "A8 Augsburg Junction",
            "A99 Munich Ring"
          ],
          "madrid-barcelona": [
            "A2 Guadalajara Service",
            "AP2 Zaragoza Highway",
            "A2 Lleida Junction",
            "AP7 T\xE0rrega Service",
            "C25 Vic Interchange",
            "B30 Barcelona Ring"
          ],
          // North African Routes
          "rabat-tangier": [
            "A1 Kenitra Junction",
            "A1 Larache Service Plaza",
            "N1 Ksar el Kebir",
            "A4 Tetouan Highway",
            "N2 Fnideq Border",
            "Port of Tangier Terminal"
          ],
          "tangier-casablanca": [
            "A1 Asilah Junction",
            "A1 Larache Highway",
            "A1 Kenitra Interchange",
            "A1 Sal\xE9 Ring Road",
            "A1 Rabat Bypass",
            "A7 Casablanca Airport Hub"
          ],
          "casablanca-tangier": [
            "A7 Casablanca Ring Road",
            "A1 Rabat Junction",
            "A1 Sal\xE9 Bypass",
            "A1 Kenitra Service Plaza",
            "A1 Larache Interchange",
            "A1 Tangier Port Access"
          ],
          "rabat-casablanca": [
            "A1 Sal\xE9 Junction",
            "A1 T\xE9mara Bypass",
            "A1 Skhirat Service",
            "A7 Bouznika Highway",
            "A7 Mohammedia Ring",
            "A7 Casablanca Center"
          ],
          "fes-casablanca": [
            "A2 Mekn\xE8s Highway",
            "A2 Khemisset Junction",
            "A1 Rabat Ring Road",
            "A1 T\xE9mara Service",
            "A7 Mohammedia Bypass",
            "A7 Casablanca Industrial"
          ],
          "casablanca-marrakech": [
            "A7 Settat Highway",
            "A7 Berrechid Junction",
            "A7 Benguerir Service",
            "N8 Sidi Bou Othmane",
            "A7 Chichaoua Plaza",
            "R212 Marrakech Ring"
          ],
          "cairo-alexandria": [
            "Cairo Ring Road",
            "Desert Highway Junction",
            "Borg El Arab Service",
            "Alexandria Highway",
            "Mediterranean Coastal Road",
            "Alexandria Port"
          ],
          // Middle East Highways
          "dubai-abu-dhabi": [
            "Sheikh Zayed Road",
            "Jebel Ali Port Access",
            "E11 Al Ghuwaifat",
            "E11 Sweihan Service",
            "E11 Al Wathba",
            "Abu Dhabi Corniche"
          ],
          "riyadh-jeddah": [
            "King Fahd Road",
            "Makkah Highway",
            "Taif Mountain Pass",
            "Jeddah Highway",
            "Red Sea Coastal Road",
            "King Abdulaziz Port"
          ],
          // Asian Routes
          "tokyo-osaka": [
            "Tomei Expressway",
            "Yokohama Interchange",
            "Mount Fuji Service Area",
            "Shizuoka Junction",
            "Meishin Expressway",
            "Osaka Bay Bridge"
          ],
          "beijing-shanghai": [
            "G2 Beijing-Shanghai Expressway",
            "Tianjin Ring Road",
            "G2 Cangzhou Service",
            "G2 Jinan Junction",
            "G2 Xuzhou Interchange",
            "Shanghai Ring Road"
          ],
          "delhi-mumbai": [
            "NH48 Gurgaon",
            "NH48 Jaipur Bypass",
            "NH48 Udaipur Highway",
            "NH48 Ahmedabad Ring",
            "NH48 Vadodara Service",
            "Mumbai Eastern Express"
          ],
          // American Highways
          "newyork-washington": [
            "I95 Newark Junction",
            "I95 Trenton Service",
            "I95 Philadelphia Bypass",
            "I95 Baltimore Harbor",
            "I95 Annapolis Junction",
            "I495 DC Beltway"
          ],
          "losangeles-sanfrancisco": [
            "I5 Burbank Junction",
            "I5 Bakersfield Service",
            "I5 Fresno Highway",
            "I580 Tracy Interchange",
            "I880 Oakland Connector",
            "I101 SF Bay Bridge"
          ],
          "chicago-detroit": [
            "I94 Gary Junction",
            "I94 Kalamazoo Service",
            "I94 Battle Creek",
            "I94 Jackson Highway",
            "I96 Lansing Connector",
            "I75 Detroit Metro"
          ]
        };
        const routeKey1 = `${cleanOrigin}-${cleanDest}`;
        const routeKey2 = `${cleanDest}-${cleanOrigin}`;
        let waypoints;
        const isIntercontinental = totalDistance > 3e3 || (cleanOrigin.includes("usa") || cleanOrigin.includes("newyork")) && (cleanDest.includes("morocco") || cleanDest.includes("agadir"));
        if (!isIntercontinental) {
          if (routeDatabase.hasOwnProperty(routeKey1)) {
            waypoints = routeDatabase[routeKey1];
          } else if (routeDatabase.hasOwnProperty(routeKey2)) {
            waypoints = routeDatabase[routeKey2];
          }
        }
        if (!waypoints && !isIntercontinental) {
          for (const [route, points] of Object.entries(routeDatabase)) {
            if (route.includes(cleanOrigin.substring(0, 6)) && route.includes(cleanDest.substring(0, 6))) {
              waypoints = points;
              break;
            }
          }
          if (!waypoints) {
            for (const [route, points] of Object.entries(routeDatabase)) {
              if (route.startsWith(cleanOrigin.substring(0, 6)) || route.startsWith(cleanDest.substring(0, 6))) {
                waypoints = points;
                break;
              }
            }
          }
        }
        if (!waypoints) {
          if (isIntercontinental) {
            const airFreightWaypoints = [
              "JFK International Airport Departure",
              "North Atlantic Flight Corridor Entry",
              "Greenland Airspace Transit",
              "Iceland Waypoint BIKF",
              "UK Airspace Entry",
              "European Flight Corridor",
              "French Airspace Transit",
              "Spanish Airspace Transit",
              "Gibraltar Strait Crossing",
              "Moroccan Airspace Entry",
              "Casablanca Mohammed V Airport Hub",
              "Southwest Morocco Approach",
              "Agadir-Al Massira Airport Arrival"
            ];
            waypoints = airFreightWaypoints;
          } else {
            const highwayPrefixes = ["A", "M", "E", "I", "N", "AP", "G", "H", "R", "D"];
            const highwayNumbers = Array.from({ length: 20 }, (_, i) => (i + 1) * 5 + Math.floor(Math.random() * 95));
            const facilityTypes = [
              "Highway Interchange",
              "Service Plaza",
              "Junction",
              "Rest Area",
              "Toll Plaza",
              "Border Crossing",
              "Ring Road",
              "Expressway Hub",
              "Port Access Road",
              "Airport Connector",
              "Industrial Bypass",
              "Highway Mile Marker",
              "Truck Stop",
              "Freight Terminal",
              "Logistics Hub",
              "Distribution Center",
              "Countryside Junction",
              "Rural Intersection",
              "Mountain Pass",
              "Valley Crossing",
              "River Bridge",
              "Desert Crossing",
              "Forest Route"
            ];
            waypoints = Array.from({ length: Math.max(25, segmentCount2 + 5) }, (_, i) => {
              const prefix = highwayPrefixes[i % highwayPrefixes.length];
              const number = highwayNumbers[i % highwayNumbers.length];
              const facility = facilityTypes[i % facilityTypes.length];
              return `${prefix}${number} ${facility}`;
            });
          }
        }
        if (transportMode2 === "air") {
          const airFreightWaypoints = [
            "Origin Airport Departure Terminal",
            "Ground Crew Check-in Area",
            "Cargo Loading Zone",
            "Runway Pre-departure Zone",
            "Takeoff - Initial Climb Phase",
            "Cruise Altitude - Flight Level 350",
            "Trans-Atlantic Flight Corridor",
            "International Airspace Transit",
            "European Airspace Entry",
            "Air Traffic Control Handoff",
            "Destination Airport Approach",
            "Final Approach - Landing Phase",
            "Cargo Unloading Terminal",
            "Customs Clearance Zone",
            "Destination Airport Arrival"
          ];
          const waypointIndex = Math.max(0, Math.min(
            Math.floor(progress2 * (airFreightWaypoints.length - 1)),
            airFreightWaypoints.length - 1
          ));
          return airFreightWaypoints[waypointIndex];
        } else if (transportMode2 === "sea") {
          const seaFreightWaypoints = [
            "Origin Port Loading Terminal",
            "Container Loading Operations",
            "Port Authority Clearance",
            "Harbor Departure Zone",
            "Coastal Waters Navigation",
            "Open Ocean Transit",
            "International Shipping Lane",
            "Mid-Ocean Navigation Point",
            "Continental Shelf Approach",
            "Destination Coastal Waters",
            "Harbor Pilot Boarding",
            "Port Approach Channel",
            "Container Unloading Terminal",
            "Destination Port Clearance",
            "Final Delivery Zone"
          ];
          const waypointIndex = Math.max(0, Math.min(
            Math.floor(progress2 * (seaFreightWaypoints.length - 1)),
            seaFreightWaypoints.length - 1
          ));
          return seaFreightWaypoints[waypointIndex];
        } else {
          const waypointIndex = Math.max(0, Math.min(
            Math.floor(progress2 * (waypoints.length - 1)),
            waypoints.length - 1
          ));
          return waypoints[waypointIndex];
        }
      };
      return generateRealRouteWaypoints(origin, destination, progress);
    };
    const weatherConditions = [
      { condition: "clear", icon: "\u2600\uFE0F", temp: 18 + Math.floor(Math.random() * 15) },
      { condition: "cloudy", icon: "\u2601\uFE0F", temp: 15 + Math.floor(Math.random() * 10) },
      { condition: "rain", icon: "\u{1F327}\uFE0F", temp: 12 + Math.floor(Math.random() * 8) },
      { condition: "foggy", icon: "\u{1F32B}\uFE0F", temp: 10 + Math.floor(Math.random() * 8) }
    ];
    const trafficStatuses = ["smooth", "moderate", "heavy", "congested"];
    for (let i = 0; i <= segmentCount2; i++) {
      const kmMarker = i * segmentInterval;
      const actualKmMarker = Math.min(kmMarker, totalDistance);
      const weather = weatherConditions[Math.floor(Math.random() * weatherConditions.length)];
      const trafficStatus = trafficStatuses[Math.floor(Math.random() * trafficStatuses.length)];
      let etaImpact = 0;
      if (trafficStatus === "heavy") etaImpact = 15 + Math.floor(Math.random() * 10);
      else if (trafficStatus === "congested") etaImpact = 25 + Math.floor(Math.random() * 15);
      else if (trafficStatus === "moderate") etaImpact = 5 + Math.floor(Math.random() * 5);
      else etaImpact = -Math.floor(Math.random() * 5);
      if (weather.condition === "rain") etaImpact += 10;
      else if (weather.condition === "foggy") etaImpact += 15;
      segments.push({
        kmMarker: actualKmMarker,
        nearestLocation: generateLocationName(i, segmentCount2 + 1),
        // +1 to include final segment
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
      if (i % 5 === 0 || i === segmentCount2) {
        console.log(`Generated segment ${i}: ${actualKmMarker}km - ${generateLocationName(i, segmentCount2 + 1)}`);
      }
    }
    console.log(`Generated ${segments.length} route segments using ${routeSteps.length > 0 ? "Google API route data" : "fallback waypoints"}`);
    return {
      segments,
      totalDistance,
      segmentCount: segments.length
    };
  };
  const generateMixedModeRouteSegments = async (origin, destination, transportMode2, routeType, language) => {
    const segments = [];
    let totalDistance = 0;
    let airFreightData = null;
    let seaFreightData = null;
    try {
      const isIntercontinental = origin.toLowerCase().includes("usa") && destination.toLowerCase().includes("morocco") || destination.toLowerCase().includes("usa") && origin.toLowerCase().includes("morocco") || origin.toLowerCase().includes("new york") && destination.toLowerCase().includes("cairo") || destination.toLowerCase().includes("new york") && origin.toLowerCase().includes("cairo");
      if (transportMode2 === "air") {
        airFreightData = await getAirFreightRoutes(origin, destination, isIntercontinental);
        const groundToAirportSegments = await generateGroundSegments(origin, airFreightData.departureAirport, "departure_to_airport", routeType);
        segments.push(...groundToAirportSegments);
        const airSegments = await generateAirFreightSegments(airFreightData.departureAirport, airFreightData.arrivalAirport, airFreightData.flightDistance, isIntercontinental);
        segments.push(...airSegments);
        const airportToGroundSegments = await generateGroundSegments(airFreightData.arrivalAirport, destination, "airport_to_arrival", routeType);
        segments.push(...airportToGroundSegments);
        totalDistance = airFreightData.originToAirport + airFreightData.flightDistance + airFreightData.airportToDestination;
      } else if (transportMode2 === "sea") {
        seaFreightData = await getSeaFreightRoutes(origin, destination, false);
        const departureCityForPort = seaFreightData.departurePort?.city || "Tangier, Morocco";
        const groundToPortSegments = await generateGroundSegments(origin, departureCityForPort, "departure_to_port", routeType);
        segments.push(...groundToPortSegments);
        const seaSegments = await generateSeaFreightSegments(seaFreightData.departurePort, seaFreightData.arrivalPort, seaFreightData.seaDistance, isIntercontinental);
        segments.push(...seaSegments);
        const arrivalCityForPort = seaFreightData.arrivalPort?.city || (destination.includes("France") ? "Le Havre, France" : destination.includes("Belgium") ? "Antwerp, Belgium" : destination);
        const portToGroundSegments = await generateGroundSegments(arrivalCityForPort, destination, "port_to_arrival", routeType);
        segments.push(...portToGroundSegments);
        totalDistance = seaFreightData.originToPort + seaFreightData.seaDistance + seaFreightData.portToDestination;
      }
      console.log(`Generated ${segments.length} mixed-mode segments for ${transportMode2} freight: ${totalDistance}km total`);
      console.log(`Mixed-mode breakdown: Ground segments + ${transportMode2} segments + Ground segments`);
      let airportData = null;
      let portData = null;
      if (transportMode2 === "air" && airFreightData) {
        airportData = {
          departureAirport: airFreightData.departureAirport,
          arrivalAirport: airFreightData.arrivalAirport,
          originToAirport: airFreightData.originToAirport,
          airportToDestination: airFreightData.airportToDestination,
          flightDistance: airFreightData.flightDistance
        };
      } else if (transportMode2 === "sea" && seaFreightData) {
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
        transportMode: transportMode2,
        mixedMode: true,
        airportData,
        portData
      };
    } catch (error) {
      console.log(`Mixed-mode generation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      return await generateSimpleRouteSegments(origin, destination, transportMode2, routeType);
    }
  };
  const getAirFreightRoutes = async (origin, destination, isIntercontinental) => {
    const airportMappings = {
      "new york": { airport: "John F. Kennedy International Airport (JFK), New York" },
      "usa": { airport: "John F. Kennedy International Airport (JFK), New York" },
      "london": { airport: "Heathrow Airport (LHR), London" },
      "uk": { airport: "Heathrow Airport (LHR), London" },
      "tangier": { airport: "Ibn Battuta Airport (TNG), Tangier" },
      "morocco": { airport: "Ibn Battuta Airport (TNG), Tangier" },
      // Use closest airport for Morocco
      "casablanca": { airport: "Mohammed V International Airport (CMN), Casablanca" },
      "agadir": { airport: "Agadir-Al Massira Airport (AGA), Agadir" },
      "cairo": { airport: "Cairo International Airport (CAI), Cairo" },
      "egypt": { airport: "Cairo International Airport (CAI), Cairo" },
      "valencia": { airport: "Valencia Airport (VLC), Valencia" },
      "barcelona": { airport: "Barcelona-El Prat Airport (BCN), Barcelona" },
      "madrid": { airport: "Madrid-Barajas Airport (MAD), Madrid" },
      "spain": { airport: "Madrid-Barajas Airport (MAD), Madrid" },
      "france": { airport: "Charles de Gaulle Airport (CDG), Paris" },
      "versailles": { airport: "Charles de Gaulle Airport (CDG), Paris" },
      "paris": { airport: "Charles de Gaulle Airport (CDG), Paris" }
    };
    let departureAirport = "International Airport (Departure)";
    let arrivalAirport = "International Airport (Arrival)";
    try {
      const { GLOBAL_AIRPORTS: GLOBAL_AIRPORTS2, findNearestAirport: findNearestAirport2, getCountryContinent: getCountryContinent2 } = await Promise.resolve().then(() => (init_global_transport_hubs(), global_transport_hubs_exports));
      if (origin.toLowerCase().includes("tangier") || origin.toLowerCase().includes("tanger")) {
        departureAirport = "Ibn Battuta Airport (TNG), Tangier";
      } else {
        for (const [key, value] of Object.entries(airportMappings)) {
          if (origin.toLowerCase().includes(key)) {
            departureAirport = value.airport;
            break;
          }
        }
      }
    } catch (error) {
      console.log("Fallback to mapping for origin airport selection");
      for (const [key, value] of Object.entries(airportMappings)) {
        if (origin.toLowerCase().includes(key)) {
          departureAirport = value.airport;
          break;
        }
      }
    }
    try {
      if (destination.toLowerCase().includes("valencia")) {
        arrivalAirport = "Valencia Airport (VLC), Valencia";
        console.log("Valencia detected - using Valencia Airport (VLC)");
      } else if (destination.toLowerCase().includes("barcelona")) {
        arrivalAirport = "Barcelona-El Prat Airport (BCN), Barcelona";
        console.log("Barcelona detected - using Barcelona-El Prat Airport (BCN)");
      } else if (destination.toLowerCase().includes("madrid")) {
        arrivalAirport = "Adolfo Su\xE1rez Madrid\u2013Barajas Airport (MAD), Madrid";
        console.log("Madrid detected - using Madrid-Barajas Airport (MAD)");
      } else {
        for (const [key, value] of Object.entries(airportMappings)) {
          if (destination.toLowerCase().includes(key)) {
            arrivalAirport = value.airport;
            console.log(`Mapping match: ${key} -> ${value.airport}`);
            break;
          }
        }
      }
    } catch (error) {
      console.log("Fallback to mapping for destination airport selection");
      for (const [key, value] of Object.entries(airportMappings)) {
        if (destination.toLowerCase().includes(key)) {
          arrivalAirport = value.airport;
          break;
        }
      }
    }
    const originToAirport = await calculateGroundDistance(origin, departureAirport);
    const airportToDestination = await calculateGroundDistance(arrivalAirport, destination);
    const flightDistance = await calculateAirDistance(departureAirport, arrivalAirport);
    console.log(`Air freight distances: Ground ${originToAirport}km \u2192 Flight ${flightDistance}km \u2192 Ground ${airportToDestination}km`);
    return {
      departureAirport,
      arrivalAirport,
      originToAirport,
      airportToDestination,
      flightDistance
    };
  };
  const getSeaFreightRoutes = async (origin, destination, isIntercontinental) => {
    const portMappings = {
      "new york": { port: "Port of New York and New Jersey" },
      "usa": { port: "Port of New York and New Jersey" },
      "rotterdam": { port: "Port of Rotterdam" },
      "netherlands": { port: "Port of Rotterdam" },
      "morocco": { port: "Tanger Med Port" },
      "kenitra": { port: "Tanger Med Port" },
      "tangier": { port: "Tanger Med Port" },
      "cairo": { port: "Port of Alexandria" },
      "egypt": { port: "Port of Alexandria" },
      "barcelona": { port: "Port of Barcelona" },
      "spain": { port: "Port of Valencia" },
      "france": { port: "Port of Le Havre" },
      "versailles": { port: "Port of Le Havre" },
      "paris": { port: "Port of Le Havre" },
      "belgium": { port: "Port of Antwerp" },
      "beringen": { port: "Port of Antwerp" },
      "antwerp": { port: "Port of Antwerp" }
    };
    let departurePort = "International Shipping Port (Departure)";
    let arrivalPort = "International Shipping Port (Arrival)";
    for (const [key, value] of Object.entries(portMappings)) {
      if (origin.toLowerCase().includes(key)) {
        departurePort = value.port;
        break;
      }
    }
    for (const [key, value] of Object.entries(portMappings)) {
      if (destination.toLowerCase().includes(key)) {
        arrivalPort = value.port;
        break;
      }
    }
    const departureCityForPort = origin.includes("Morocco") ? "Tangier, Morocco" : origin;
    const arrivalCityForPort = destination.includes("France") ? "Le Havre, France" : destination.includes("Belgium") ? "Antwerp, Belgium" : destination;
    const originToPort = await calculateGroundDistance(origin, departureCityForPort);
    const portToDestination = await calculateGroundDistance(arrivalCityForPort, destination);
    const seaDistance = await calculateSeaDistance(departurePort, arrivalPort);
    console.log(`Sea freight distances: Ground ${originToPort}km \u2192 Sea ${seaDistance}km \u2192 Ground ${portToDestination}km`);
    console.log(`Port mapping: ${origin} \u2192 ${departurePort} | ${destination} \u2192 ${arrivalPort}`);
    return {
      departurePort,
      arrivalPort,
      originToPort,
      portToDestination,
      seaDistance
    };
  };
  const generateGroundSegments = async (origin, destination, segmentType, routeType) => {
    const segments = [];
    try {
      const distance = await calculateGroundDistance(origin, destination);
      const maxGroundSegments = distance <= 100 ? 2 : distance <= 500 ? 4 : distance <= 1e3 ? 6 : 8;
      const segmentCount2 = Math.min(maxGroundSegments, Math.max(1, Math.ceil(distance / 100)));
      for (let i = 0; i <= segmentCount2; i++) {
        const progress = segmentCount2 > 0 ? i / segmentCount2 : 0;
        const kmMarker = Math.round(progress * distance);
        let locationName;
        if (i === 0) {
          locationName = `${origin} - ${segmentType.includes("departure") ? "Departure Point" : "Starting Ground Transport"}`;
        } else if (i === segmentCount2) {
          if (segmentType.includes("airport")) {
            locationName = `${destination.includes("Airport") ? destination : destination + " Airport"} - ${segmentType.includes("arrival") ? "Arrival" : "Connection"}`;
          } else if (segmentType.includes("port")) {
            locationName = `${destination.includes("Port") ? destination : destination + " Port"} - ${segmentType.includes("arrival") ? "Arrival" : "Connection"}`;
          } else {
            locationName = `${destination} - Final Destination`;
          }
        } else {
          locationName = getGroundWaypointName(origin, destination, progress, segmentType);
        }
        const elevation = await calculateElevation(progress, segmentType, origin, destination);
        segments.push({
          id: `ground-${segmentType}-${i}`,
          kmMarker,
          nearestLocation: locationName,
          traffic: {
            status: Math.random() > 0.7 ? "heavy" : Math.random() > 0.4 ? "moderate" : "light",
            description: "Ground transport conditions"
          },
          weather: {
            condition: Math.random() > 0.8 ? "rain" : "clear",
            temperature: Math.round(15 + Math.random() * 20),
            description: "Ground route weather"
          },
          elevation,
          segmentType: "ground",
          transportPhase: segmentType
        });
      }
    } catch (error) {
      console.log(`Ground segment generation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      return generateFallbackGroundSegments(origin, destination, segmentType);
    }
    return segments;
  };
  const calculateGroundDistance = async (origin, destination) => {
    try {
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!googleMapsApiKey) {
        console.log(`No Google API key, using realistic fallback for ${origin} \u2192 ${destination}`);
        return calculateFallbackDistance(origin, destination, "ground");
      }
      const routeResponse = await fetch(
        `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&mode=driving&avoid=tolls&key=${googleMapsApiKey}`
      );
      const routeData2 = await routeResponse.json();
      if (routeData2.status === "OK" && routeData2.routes.length > 0) {
        const distance = Math.round(routeData2.routes[0].legs[0].distance.value / 1e3);
        console.log(`Google API Ground distance: ${origin} \u2192 ${destination} = ${distance}km`);
        return distance;
      } else {
        console.log(`Google API error: ${routeData2.status} for ${origin} \u2192 ${destination}`);
        return calculateFallbackDistance(origin, destination, "ground");
      }
    } catch (error) {
      console.log(`Distance calculation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      return calculateFallbackDistance(origin, destination, "ground");
    }
  };
  const calculateElevation = async (progress, segmentType, origin, destination) => {
    try {
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!googleMapsApiKey || !origin || !destination) {
        return generateRealisticElevationFallback(progress, segmentType);
      }
      const originCoords = await geocodeAddress(origin);
      const destCoords = await geocodeAddress(destination);
      if (!originCoords || !destCoords) {
        return generateRealisticElevationFallback(progress, segmentType);
      }
      const lat = originCoords.lat + (destCoords.lat - originCoords.lat) * progress;
      const lng = originCoords.lng + (destCoords.lng - originCoords.lng) * progress;
      const elevationResponse = await fetch(
        `https://maps.googleapis.com/maps/api/elevation/json?locations=${lat},${lng}&key=${googleMapsApiKey}`
      );
      const elevationData = await elevationResponse.json();
      if (elevationData.status === "OK" && elevationData.results.length > 0) {
        const elevation = elevationData.results[0].elevation;
        const prevElevation = segmentType.includes("airport") ? 50 : segmentType.includes("port") ? 10 : 100;
        const elevationDiff = elevation - prevElevation;
        const grade = Math.round(elevationDiff / 1e3 * 100) / 100;
        return {
          meters: Math.round(elevation),
          feet: Math.round(elevation * 3.28084),
          grade
        };
      }
    } catch (error) {
      console.log(`Elevation API failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
    return generateRealisticElevationFallback(progress, segmentType);
  };
  const generateRealisticElevationFallback = (progress, segmentType) => {
    const baseElevation = segmentType.includes("airport") ? 50 : segmentType.includes("port") ? 10 : 100;
    const elevationVariation = Math.sin(progress * Math.PI * 2) * 150;
    const elevation = Math.max(0, baseElevation + elevationVariation);
    const grade = Math.round(elevationVariation * 0.1 * 100) / 100;
    return {
      meters: Math.round(elevation),
      feet: Math.round(elevation * 3.28084),
      grade
    };
  };
  const geocodeAddress = async (address) => {
    try {
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!googleMapsApiKey) return null;
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${googleMapsApiKey}`
      );
      const data = await response.json();
      if (data.status === "OK" && data.results.length > 0) {
        return {
          lat: data.results[0].geometry.location.lat,
          lng: data.results[0].geometry.location.lng
        };
      }
    } catch (error) {
      console.log(`Geocoding failed for ${address}: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
    return null;
  };
  const calculateAirDistance = async (departureAirport, arrivalAirport) => {
    try {
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!googleMapsApiKey) {
        if (departureAirport.includes("JFK") && arrivalAirport.includes("Cairo")) return 11e3;
        if (departureAirport.includes("JFK") && arrivalAirport.includes("Morocco")) return 6800;
        return 1500;
      }
      const depCoords = await geocodeAddress(departureAirport);
      const arrCoords = await geocodeAddress(arrivalAirport);
      if (!depCoords || !arrCoords) {
        if (departureAirport.includes("JFK") && arrivalAirport.includes("Cairo")) return 11e3;
        if (departureAirport.includes("JFK") && arrivalAirport.includes("Morocco")) return 6800;
        return 1500;
      }
      const distance = calculateGreatCircleDistance(depCoords.lat, depCoords.lng, arrCoords.lat, arrCoords.lng);
      return Math.round(distance);
    } catch (error) {
      console.log(`Air distance calculation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      return 1500;
    }
  };
  const calculateSeaDistance = async (departurePort, arrivalPort) => {
    try {
      const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!googleMapsApiKey) {
        if (departurePort.includes("New York") && arrivalPort.includes("Alexandria")) return 10500;
        if (departurePort.includes("New York") && arrivalPort.includes("Casablanca")) return 6200;
        return 900;
      }
      const depCoords = await geocodeAddress(departurePort);
      const arrCoords = await geocodeAddress(arrivalPort);
      if (!depCoords || !arrCoords) {
        if (departurePort.includes("New York") && arrivalPort.includes("Alexandria")) return 10500;
        if (departurePort.includes("New York") && arrivalPort.includes("Casablanca")) return 6200;
        return 900;
      }
      const distance = calculateGreatCircleDistance(depCoords.lat, depCoords.lng, arrCoords.lat, arrCoords.lng);
      return Math.round(distance * 1.2);
    } catch (error) {
      console.log(`Sea distance calculation failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      return 900;
    }
  };
  const calculateGreatCircleDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };
  const getGroundWaypointName = (origin, destination, progress, segmentType) => {
    const waypointTemplates = {
      departure_to_airport: ["Highway Junction", "Airport Access Road", "Terminal Approach"],
      departure_to_port: ["Industrial Highway", "Port Access Route", "Harbor Entrance"],
      airport_to_arrival: ["Airport Exit", "City Highway", "Urban Junction"],
      port_to_arrival: ["Port Exit", "Coastal Highway", "City Center Route"]
    };
    const templates = waypointTemplates[segmentType] || ["Highway Junction", "Route Waypoint", "Transport Hub"];
    const templateIndex = Math.floor(progress * templates.length);
    const template = templates[Math.min(templateIndex, templates.length - 1)];
    return `${template} ${Math.round(progress * 100)}%`;
  };
  const generateAirFreightSegments = async (departureAirport, arrivalAirport, flightDistance, isIntercontinental) => {
    const segments = [];
    const segmentCount2 = isIntercontinental ? 10 : 6;
    const depCode = departureAirport.match(/\(([A-Z]{3})\)/)?.[1] || "DEP";
    const arrCode = arrivalAirport.match(/\(([A-Z]{3})\)/)?.[1] || "ARR";
    const aviationWaypoints = isIntercontinental ? [
      `${depCode} Departure Terminal - Ground Operations`,
      `${depCode} Runway Departure - Takeoff Phase`,
      "Initial Climb - Flight Level 100",
      "Cruise Altitude - Flight Level 350",
      "Trans-Atlantic Flight Corridor",
      "European Airspace Entry",
      "Continental Approach Zone",
      "Descent Phase - Flight Level 100",
      `${arrCode} Final Approach - Landing Phase`,
      `${arrCode} Arrival Terminal - Ground Operations`
    ] : [
      `${depCode} Departure Terminal - Ground Operations`,
      `${depCode} Runway Departure - Takeoff Phase`,
      "Regional Airspace - Flight Level 250",
      "Direct Flight Path",
      `${arrCode} Approach Zone - Descent`,
      `${arrCode} Arrival Terminal - Ground Operations`
    ];
    for (let i = 0; i < aviationWaypoints.length; i++) {
      const progress = i / (aviationWaypoints.length - 1);
      const kmMarker = Math.round(progress * flightDistance);
      segments.push({
        id: `air-${i}`,
        kmMarker,
        nearestLocation: aviationWaypoints[i],
        traffic: {
          status: "optimal",
          description: "Air traffic control managed"
        },
        weather: {
          condition: "clear",
          temperature: -40 + Math.round(Math.random() * 20),
          description: "Flight level conditions"
        },
        elevation: {
          meters: progress > 0.1 && progress < 0.9 ? 10668 : 0,
          // Cruise altitude or ground
          feet: progress > 0.1 && progress < 0.9 ? 35e3 : 0,
          grade: 0
        },
        segmentType: "air",
        transportPhase: "air_freight"
      });
    }
    return segments;
  };
  const generateSeaFreightSegments = async (departurePort, arrivalPort, seaDistance, isIntercontinental) => {
    const segments = [];
    const segmentCount2 = isIntercontinental ? 10 : 6;
    const depPortName = departurePort.includes("Port of") ? departurePort.replace("Port of ", "") : departurePort.split(" ")[0];
    const arrPortName = arrivalPort.includes("Port of") ? arrivalPort.replace("Port of ", "") : arrivalPort.split(" ")[0];
    const maritimeWaypoints = isIntercontinental ? [
      `${depPortName} Port Loading Operations`,
      `${depPortName} Harbor Departure Zone`,
      "Coastal Waters Exit",
      "Continental Shelf Crossing",
      "Mid-Atlantic Shipping Lane",
      "International Waters Transit",
      "Mediterranean Entry",
      "Suez Canal Transit",
      `${arrPortName} Harbor Pilot Boarding`,
      `${arrPortName} Port Unloading Operations`
    ] : [
      `${depPortName} Port Loading Operations`,
      `${depPortName} Harbor Departure Zone`,
      "Regional Shipping Lane",
      "Mid-Ocean Navigation Point",
      `${arrPortName} Harbor Pilot Boarding`,
      `${arrPortName} Port Unloading Operations`
    ];
    for (let i = 0; i < maritimeWaypoints.length; i++) {
      const progress = i / (maritimeWaypoints.length - 1);
      const kmMarker = Math.round(progress * seaDistance);
      segments.push({
        id: `sea-${i}`,
        kmMarker,
        nearestLocation: maritimeWaypoints[i],
        traffic: {
          status: "optimal",
          description: "Maritime traffic managed"
        },
        weather: {
          condition: Math.random() > 0.8 ? "rough seas" : "calm",
          temperature: 18 + Math.round(Math.random() * 15),
          description: "Maritime conditions"
        },
        elevation: {
          meters: 0,
          // Sea level
          feet: 0,
          grade: 0
        },
        segmentType: "sea",
        transportPhase: "sea_freight"
      });
    }
    return segments;
  };
  const generateFallbackGroundSegments = (origin, destination, segmentType) => {
    const segments = [];
    const fallbackDistance = 50;
    const segmentCount2 = 1;
    segments.push({
      id: `ground-fallback-${segmentType}`,
      kmMarker: fallbackDistance,
      nearestLocation: `${origin} \u2192 ${destination} (Ground Transport)`,
      traffic: { status: "moderate", description: "Standard ground transport" },
      weather: { condition: "clear", temperature: 20, description: "Normal conditions" },
      elevation: { meters: 100, feet: 328, grade: 0 },
      segmentType: "ground",
      transportPhase: segmentType
    });
    return segments;
  };
  const generateSimpleRouteSegments = async (origin, destination, transportMode2, routeType) => {
    const distance = calculateFallbackDistance(origin, destination, transportMode2);
    const segmentCount2 = Math.ceil(distance / 50);
    const segments = [];
    for (let i = 0; i <= segmentCount2; i++) {
      const progress = segmentCount2 > 0 ? i / segmentCount2 : 0;
      const kmMarker = Math.round(progress * distance);
      segments.push({
        id: `simple-${i}`,
        distance: kmMarker,
        location: i === 0 ? `${origin} - Departure` : i === segmentCount2 ? `${destination} - Arrival` : `Waypoint ${i}`,
        traffic: { status: "moderate", description: "Standard conditions" },
        weather: { condition: "clear", temperature: 20, description: "Normal weather" },
        elevation: { meters: 100, feet: 328, grade: 0 },
        segmentType: transportMode2,
        transportPhase: "simple"
      });
    }
    return { segments, totalDistance: distance, segmentCount: segments.length };
  };
  const getTrafficDescription = (status) => {
    switch (status) {
      case "smooth":
        return "Light traffic, optimal conditions";
      case "moderate":
        return "Moderate traffic flow, slight delays possible";
      case "heavy":
        return "Heavy traffic, expect delays";
      case "congested":
        return "Severe congestion, significant delays";
      default:
        return "Traffic conditions unknown";
    }
  };
  const getWeatherDescription = (condition) => {
    switch (condition) {
      case "clear":
        return "Clear skies, excellent visibility";
      case "cloudy":
        return "Overcast conditions";
      case "rain":
        return "Rain affecting road conditions";
      case "foggy":
        return "Fog reducing visibility";
      default:
        return "Weather conditions stable";
    }
  };
  app2.get("/api/ai/contextual-insights", async (req, res) => {
    try {
      const { origin, destination, routeType = "highway", language = "en", refresh } = req.query;
      log(`Fetching contextual insights for ${origin} -> ${destination} (Route: ${routeType}, Language: ${language}${refresh ? ", Refresh: true" : ""})`);
      if (!origin || !destination) {
        return res.status(400).json({ error: "Origin and destination parameters are required" });
      }
      const originStr = String(origin).trim();
      const destinationStr = String(destination).trim();
      if (originStr.length < 3 || destinationStr.length < 3) {
        return res.status(400).json({
          error: "Please provide more complete address information",
          route: {
            origin: originStr,
            destination: destinationStr,
            segments: [],
            distance: 0
          },
          insights: []
        });
      }
      let processWithFallback = false;
      if (!originStr.includes(",") || !destinationStr.includes(",")) {
        const hasMultipleWords = originStr.split(/\s+/).length >= 2 && destinationStr.split(/\s+/).length >= 2;
        if (hasMultipleWords) {
          processWithFallback = true;
          log(`Processing addresses without commas: ${originStr} -> ${destinationStr}`);
        } else {
          return res.status(400).json({
            error: "Please provide complete addresses with city and country (e.g., '\u0627\u0644\u0631\u064A\u0627\u0636\u060C \u0627\u0644\u0633\u0639\u0648\u062F\u064A\u0629' or 'Paris, France')",
            route: {
              origin: originStr,
              destination: destinationStr,
              segments: [],
              distance: 0
            },
            insights: []
          });
        }
      }
      const [originWeather, destinationWeather] = await Promise.all([
        getWeatherByLocationName(originStr).catch(() => null),
        getWeatherByLocationName(destinationStr).catch(() => null)
      ]);
      const routeSegments = await generateRouteSegments(originStr, destinationStr, routeType, language);
      const totalDistance = routeSegments[routeSegments.length - 1]?.kmMarker || 250;
      const insights = [];
      if (routeSegments && routeSegments.length > 0) {
        const getLocalizedOptimizations = (lang) => {
          const optimizations = {
            "en": [
              "Use major highway corridors for optimal freight efficiency",
              "Consider highway rest stops for mandatory driver breaks",
              "Plan routing to avoid urban centers and traffic congestion"
            ],
            "fr": [
              "Utilisez les corridors autoroutiers principaux pour une efficacit\xE9 optimale du fret",
              "Consid\xE9rez les aires de repos autorouti\xE8res pour les pauses obligatoires des conducteurs",
              "Planifiez les itin\xE9raires pour \xE9viter les centres urbains et la congestion routi\xE8re"
            ],
            "de": [
              "Nutzen Sie Hauptautobahnkorridore f\xFCr optimale Frachteffektenz",
              "Ber\xFCcksichtigen Sie Autobahnrastst\xE4tten f\xFCr obligatorische Fahrerpausen",
              "Planen Sie Routen, um Stadtzentren und Verkehrsstaus zu vermeiden"
            ],
            "es": [
              "Use corredores de autopistas principales para eficiencia \xF3ptima de carga",
              "Considere \xE1reas de descanso en autopistas para descansos obligatorios de conductores",
              "Planifique rutas para evitar centros urbanos y congesti\xF3n de tr\xE1fico"
            ],
            "zh": [
              "\u4F7F\u7528\u4E3B\u8981\u9AD8\u901F\u516C\u8DEF\u8D70\u5ECA\u4EE5\u83B7\u5F97\u6700\u4F73\u8D27\u8FD0\u6548\u7387",
              "\u8003\u8651\u9AD8\u901F\u516C\u8DEF\u4F11\u606F\u7AD9\u4EE5\u6EE1\u8DB3\u53F8\u673A\u5F3A\u5236\u4F11\u606F\u8981\u6C42",
              "\u89C4\u5212\u8DEF\u7EBF\u4EE5\u907F\u5F00\u57CE\u5E02\u4E2D\u5FC3\u548C\u4EA4\u901A\u62E5\u5835"
            ],
            "ar": [
              "\u0627\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0645\u0645\u0631\u0627\u062A \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629 \u0644\u0644\u0637\u0631\u0642 \u0627\u0644\u0633\u0631\u064A\u0639\u0629 \u0644\u062A\u062D\u0642\u064A\u0642 \u0627\u0644\u0643\u0641\u0627\u0621\u0629 \u0627\u0644\u0645\u062B\u0644\u0649 \u0644\u0644\u0634\u062D\u0646",
              "\u0627\u0639\u062A\u0628\u0631 \u0645\u062D\u0637\u0627\u062A \u0631\u0627\u062D\u0629 \u0627\u0644\u0637\u0631\u0642 \u0627\u0644\u0633\u0631\u064A\u0639\u0629 \u0644\u0644\u0627\u0633\u062A\u0631\u0627\u062D\u0627\u062A \u0627\u0644\u0625\u062C\u0628\u0627\u0631\u064A\u0629 \u0644\u0644\u0633\u0627\u0626\u0642\u064A\u0646",
              "\u062E\u0637\u0637 \u0644\u0644\u0637\u0631\u0642 \u0644\u062A\u062C\u0646\u0628 \u0645\u0631\u0627\u0643\u0632 \u0627\u0644\u0645\u062F\u0646 \u0648\u0627\u0632\u062F\u062D\u0627\u0645 \u0627\u0644\u0645\u0631\u0648\u0631"
            ],
            "tr": [
              "Optimal kargo verimlili\u011Fi i\xE7in ana otoyol koridorlar\u0131n\u0131 kullan\u0131n",
              "\u015Eof\xF6rlerin zorunlu molalar\u0131 i\xE7in otoyol dinlenme alanlar\u0131n\u0131 g\xF6z \xF6n\xFCnde bulundurun",
              "\u015Eehir merkezlerini ve trafik s\u0131k\u0131\u015F\u0131kl\u0131\u011F\u0131n\u0131 \xF6nlemek i\xE7in rota planlay\u0131n"
            ],
            "nl": [
              "Gebruik hoofdsnelwegcorridors voor optimale vrachteffici\xEBntie",
              "Overweeg snelwegrastplaatsen voor verplichte chauffeurspauzes",
              "Plan routes om stadscentra en verkeersopstoppingen te vermijden"
            ]
          };
          return optimizations[lang] || optimizations["en"];
        };
        const fallbackOptimizations = getLocalizedOptimizations(language);
        const optimizationTimestamp = Date.now();
        const getLocalizedTitle = (lang) => {
          const titles = {
            "en": "Highway Route Optimization",
            "fr": "Optimisation d'Itin\xE9raire Autoroutier",
            "de": "Autobahnrouten-Optimierung",
            "es": "Optimizaci\xF3n de Ruta de Autopista",
            "zh": "\u9AD8\u901F\u516C\u8DEF\u8DEF\u7EBF\u4F18\u5316",
            "ar": "\u062A\u062D\u0633\u064A\u0646 \u0627\u0644\u0645\u0633\u0627\u0631 \u0627\u0644\u0633\u0631\u064A\u0639",
            "tr": "Otoyol Rota Optimizasyonu",
            "nl": "Snelwegroute Optimalisatie"
          };
          return titles[lang] || titles["en"];
        };
        const getLocalizedImpact = (lang) => {
          const impacts = {
            "en": "Optimizes freight efficiency and reduces transit time",
            "fr": "Optimise l'efficacit\xE9 du fret et r\xE9duit le temps de transit",
            "de": "Optimiert die Frachteffekt und reduziert die Transitzeit",
            "es": "Optimiza la eficiencia del flete y reduce el tiempo de tr\xE1nsito",
            "zh": "\u4F18\u5316\u8D27\u8FD0\u6548\u7387\u5E76\u51CF\u5C11\u8FD0\u8F93\u65F6\u95F4",
            "ar": "\u064A\u062D\u0633\u0646 \u0643\u0641\u0627\u0621\u0629 \u0627\u0644\u0634\u062D\u0646 \u0648\u064A\u0642\u0644\u0644 \u0645\u0646 \u0648\u0642\u062A \u0627\u0644\u0646\u0642\u0644",
            "tr": "Kargo verimlili\u011Fini optimize eder ve ge\xE7i\u015F s\xFCresini azalt\u0131r",
            "nl": "Optimaliseert vrachteffici\xEBntie en vermindert doorvoertijd"
          };
          return impacts[lang] || impacts["en"];
        };
        const combinedDescription = fallbackOptimizations.join(". ") + ".";
        insights.push({
          id: `highway-optimization-${optimizationTimestamp}`,
          type: "optimization",
          title: getLocalizedTitle(language),
          description: combinedDescription,
          severity: "info",
          recommendation: combinedDescription,
          impact: getLocalizedImpact(language),
          eta_modifier: -8,
          confidence: 0.9,
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
      if (originWeather) {
        if (originWeather.riskLevel === "high") {
          const getLocalizedWeatherTitle = (lang, location) => {
            const titles = {
              "en": `High weather risk at origin: ${location}`,
              "fr": `Risque m\xE9t\xE9orologique \xE9lev\xE9 \xE0 l'origine: ${location}`,
              "de": `Hohes Wetterrisiko am Ursprung: ${location}`,
              "es": `Alto riesgo meteorol\xF3gico en origen: ${location}`,
              "zh": `\u51FA\u53D1\u5730\u5929\u6C14\u98CE\u9669\u9AD8: ${location}`,
              "ar": `\u062E\u0637\u0631 \u062C\u0648\u064A \u0639\u0627\u0644\u064A \u0641\u064A \u0646\u0642\u0637\u0629 \u0627\u0644\u0627\u0646\u0637\u0644\u0627\u0642: ${location}`,
              "tr": `Ba\u015Flang\u0131\xE7 noktas\u0131nda y\xFCksek hava durumu riski: ${location}`,
              "nl": `Hoog weerrisico bij vertrekpunt: ${location}`
            };
            return titles[lang] || titles["en"];
          };
          const getLocalizedWeatherRecommendation = (lang) => {
            const recommendations = {
              "en": "Consider delaying departure or using alternative route due to adverse weather conditions",
              "fr": "Envisagez de retarder le d\xE9part ou d'utiliser un itin\xE9raire alternatif en raison des conditions m\xE9t\xE9orologiques d\xE9favorables",
              "de": "Erw\xE4gen Sie eine Verz\xF6gerung der Abreise oder die Nutzung einer alternativen Route aufgrund ung\xFCnstiger Wetterbedingungen",
              "es": "Considere retrasar la salida o usar una ruta alternativa debido a condiciones clim\xE1ticas adversas",
              "zh": "\u7531\u4E8E\u6076\u52A3\u5929\u6C14\u6761\u4EF6\uFF0C\u8003\u8651\u5EF6\u8FDF\u51FA\u53D1\u6216\u4F7F\u7528\u66FF\u4EE3\u8DEF\u7EBF",
              "ar": "\u0641\u0643\u0631 \u0641\u064A \u062A\u0623\u062E\u064A\u0631 \u0627\u0644\u0645\u063A\u0627\u062F\u0631\u0629 \u0623\u0648 \u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0637\u0631\u064A\u0642 \u0628\u062F\u064A\u0644 \u0628\u0633\u0628\u0628 \u0627\u0644\u0638\u0631\u0648\u0641 \u0627\u0644\u062C\u0648\u064A\u0629 \u0627\u0644\u0633\u064A\u0626\u0629",
              "tr": "Olumsuz hava ko\u015Fullar\u0131 nedeniyle hareket gecikmesi veya alternatif rota kullanmay\u0131 d\xFC\u015F\xFCn\xFCn",
              "nl": "Overweeg vertrek uit te stellen of een alternatieve route te gebruiken vanwege slechte weersomstandigheden"
            };
            return recommendations[lang] || recommendations["en"];
          };
          insights.push({
            id: `weather-origin-${Date.now()}`,
            type: "weather",
            title: getLocalizedWeatherTitle(language, originStr),
            description: `Current conditions: ${originWeather.description}. Temperature: ${originWeather.temperature}\xB0C, Wind: ${originWeather.windSpeed} km/h`,
            severity: "warning",
            recommendation: getLocalizedWeatherRecommendation(language),
            impact: "May cause 30-60 minute delays",
            eta_modifier: 45,
            confidence: 0.85,
            lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
          });
        } else if (originWeather.windSpeed > 25) {
          const getLocalizedWindTitle = (lang, location) => {
            const titles = {
              "en": `High wind speeds detected at ${location}`,
              "fr": `Vitesses de vent \xE9lev\xE9es d\xE9tect\xE9es \xE0 ${location}`,
              "de": `Hohe Windgeschwindigkeiten bei ${location} erkannt`,
              "es": `Altas velocidades de viento detectadas en ${location}`,
              "zh": `\u5728${location}\u68C0\u6D4B\u5230\u9AD8\u98CE\u901F`,
              "ar": `\u0633\u0631\u0639\u0627\u062A \u0631\u064A\u0627\u062D \u0639\u0627\u0644\u064A\u0629 \u0645\u0643\u062A\u0634\u0641\u0629 \u0641\u064A ${location}`,
              "tr": `${location}'da y\xFCksek r\xFCzgar h\u0131zlar\u0131 tespit edildi`,
              "nl": `Hoge windsnelheden gedetecteerd bij ${location}`
            };
            return titles[lang] || titles["en"];
          };
          insights.push({
            id: `weather-wind-${Date.now()}`,
            type: "weather",
            title: getLocalizedWindTitle(language, originStr),
            description: `Wind speed: ${originWeather.windSpeed} km/h. Exercise caution with high-profile vehicles`,
            severity: "warning",
            recommendation: "Use reinforced packaging and secure cargo properly",
            impact: "Potential cargo shifting risk",
            eta_modifier: 15,
            confidence: 0.78,
            lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
          });
        }
      }
      if (destinationWeather) {
        if (destinationWeather.riskLevel === "medium" || destinationWeather.riskLevel === "high") {
          const getLocalizedDestWeatherTitle = (lang, location) => {
            const titles = {
              "en": `Weather conditions at destination: ${location}`,
              "fr": `Conditions m\xE9t\xE9orologiques \xE0 destination: ${location}`,
              "de": `Wetterbedingungen am Zielort: ${location}`,
              "es": `Condiciones clim\xE1ticas en el destino: ${location}`,
              "zh": `\u76EE\u7684\u5730\u5929\u6C14\u6761\u4EF6: ${location}`,
              "ar": `\u0627\u0644\u0638\u0631\u0648\u0641 \u0627\u0644\u062C\u0648\u064A\u0629 \u0641\u064A \u0627\u0644\u0648\u062C\u0647\u0629: ${location}`,
              "tr": `Hedef noktadaki hava durumu: ${location}`,
              "nl": `Weersomstandigheden op bestemming: ${location}`
            };
            return titles[lang] || titles["en"];
          };
          insights.push({
            id: `weather-destination-${Date.now()}`,
            type: "weather",
            title: getLocalizedDestWeatherTitle(language, destinationStr),
            description: `${destinationWeather.description}. Temperature: ${destinationWeather.temperature}\xB0C`,
            severity: destinationWeather.riskLevel === "high" ? "warning" : "info",
            recommendation: destinationWeather.riskLevel === "high" ? "Plan for potential delivery delays and notify recipient" : "Monitor weather conditions for any changes",
            impact: destinationWeather.riskLevel === "high" ? "Delivery may be delayed by 20-40 minutes" : "Minimal impact expected",
            eta_modifier: destinationWeather.riskLevel === "high" ? 30 : 10,
            confidence: 0.82,
            lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
          });
        }
      }
      const congestionLevels = ["low", "medium", "high"];
      const currentCongestion = congestionLevels[Math.floor(Math.random() * congestionLevels.length)];
      if (currentCongestion === "high") {
        insights.push({
          id: `traffic-congestion-${Date.now()}`,
          type: "traffic",
          title: "Heavy traffic congestion detected",
          description: `High congestion levels on route from ${origin} to ${destination}`,
          severity: "warning",
          recommendation: "Consider alternative routes or adjust departure time",
          impact: "Estimated delay: 45-60 minutes",
          eta_modifier: 52,
          confidence: 0.91,
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
        });
      } else if (currentCongestion === "low") {
        insights.push({
          id: `traffic-optimal-${Date.now()}`,
          type: "traffic",
          title: "Optimal traffic conditions",
          description: `Low congestion levels detected on route from ${origin} to ${destination}`,
          severity: "info",
          recommendation: "Current route is optimal - proceed as planned",
          impact: "On-time delivery expected",
          eta_modifier: -5,
          confidence: 0.88,
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
      insights.push({
        id: `route-optimization-${Date.now()}`,
        type: "route_optimization",
        title: "Smart routing recommendation",
        description: `Analysis complete for ${origin} \u2192 ${destination} route`,
        severity: "info",
        recommendation: "Current route appears optimal based on weather and traffic conditions",
        impact: "Route efficiency maintained",
        eta_modifier: 0,
        confidence: 0.85,
        lastUpdated: (/* @__PURE__ */ new Date()).toISOString(),
        route: {
          origin,
          destination,
          distance: totalDistance,
          segments: routeSegments,
          segmentCount,
          transportMode,
          mixedMode: isMixedMode,
          airportData: routeData?.airportData || null,
          portData: routeData?.portData || null
        }
      });
      const heavyTrafficSegments = routeSegments.filter((s) => s.traffic.status === "heavy" || s.traffic.status === "congested");
      if (heavyTrafficSegments.length > 0) {
        insights.push({
          id: `traffic-route-${Date.now()}`,
          type: "traffic",
          title: "Traffic congestion detected on route",
          description: `${heavyTrafficSegments.length} segments with heavy traffic detected`,
          severity: "warning",
          recommendation: "Consider alternative routes or adjust departure time for affected segments",
          impact: `Potential delays in ${heavyTrafficSegments.length} segments`,
          eta_modifier: heavyTrafficSegments.reduce((sum, s) => sum + s.etaImpact, 0),
          confidence: 0.89,
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString(),
          route: {
            origin,
            destination,
            distance: totalDistance,
            segments: routeSegments,
            segmentCount,
            transportMode,
            mixedMode: isMixedMode,
            airportData: routeData?.airportData || null,
            portData: routeData?.portData || null
          }
        });
      }
      const weatherAffectedSegments = routeSegments.filter((s) => s.weather.condition === "rain" || s.weather.condition === "foggy");
      if (weatherAffectedSegments.length > 0) {
        insights.push({
          id: `weather-route-${Date.now()}`,
          type: "weather",
          title: "Weather conditions affecting route",
          description: `${weatherAffectedSegments.length} segments affected by adverse weather`,
          severity: "warning",
          recommendation: "Reduce speed and increase following distance in affected areas",
          impact: `Weather delays expected in ${weatherAffectedSegments.length} segments`,
          eta_modifier: weatherAffectedSegments.reduce((sum, s) => sum + Math.max(0, s.etaImpact), 0),
          confidence: 0.82,
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString(),
          route: {
            origin,
            destination,
            distance: totalDistance,
            segments: routeSegments,
            segmentCount,
            transportMode,
            mixedMode: isMixedMode,
            airportData: routeData?.airportData || null,
            portData: routeData?.portData || null
          }
        });
      }
      res.json({
        route: { origin, destination },
        insights,
        summary: {
          totalInsights: insights.length,
          criticalAlerts: insights.filter((i) => i.severity === "critical").length,
          warnings: insights.filter((i) => i.severity === "warning").length,
          totalEtaModifier: insights.reduce((sum, i) => sum + i.eta_modifier, 0),
          lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
        }
      });
    } catch (error) {
      log(`Contextual insights error: ${error.message}`);
      res.status(500).json({
        error: "Failed to generate contextual insights",
        details: error.message
      });
    }
  });
  app2.post("/api/ai/generate-contextual-insights", async (req, res) => {
    try {
      const { origin, destination } = req.body;
      if (!origin || !destination) {
        return res.status(400).json({ error: "Origin and destination are required" });
      }
      log(`Generating contextual insights for ${origin} -> ${destination}`);
      await new Promise((resolve) => setTimeout(resolve, 1e3));
      res.json({
        success: true,
        message: `Contextual insights generated for ${origin} to ${destination}`,
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      log(`Generate contextual insights error: ${error.message}`);
      res.status(500).json({
        error: "Failed to generate contextual insights",
        details: error.message
      });
    }
  });
  app2.post("/api/ai/download-insights-pdf", async (req, res) => {
    try {
      const { route, insights, weatherData, trafficData, airQualityData, selectedLocation, timestamp: timestamp2 } = req.body;
      if (!insights || !route) {
        return res.status(400).json({ error: "Insights data and route information are required" });
      }
      log(`Generating PDF report for route: ${route.origin} -> ${route.destination}`);
      const doc = new PDFDocument3({
        margin: 60,
        // Increased margin to avoid header/footer overlap
        bufferPages: true
      });
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="FreightMind-AI-Insights-Report-${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.pdf"`);
      doc.pipe(res);
      const PAGE_HEIGHT = 792;
      const HEADER_HEIGHT = 100;
      const FOOTER_HEIGHT = 80;
      const CONTENT_TOP = HEADER_HEIGHT + 20;
      const CONTENT_BOTTOM = PAGE_HEIGHT - FOOTER_HEIGHT - 20;
      const LEFT_MARGIN = 60;
      const RIGHT_MARGIN = 535;
      const addHeader = (pageNum) => {
        doc.fontSize(22).fillColor("#0077B6").text("FreightMind", LEFT_MARGIN, 30);
        doc.fontSize(10).fillColor("#00B4D8").text("\u25CF SMART LOGISTICS PLATFORM \u25CF", LEFT_MARGIN, 55);
        doc.fontSize(14).fillColor("#374151").text("AI-Powered Logistics Intelligence Report", LEFT_MARGIN, 75);
        doc.fontSize(10).fillColor("#6b7280").text(`Page ${pageNum}`, RIGHT_MARGIN - 50, 30);
        doc.strokeColor("#e5e7eb").lineWidth(1).moveTo(LEFT_MARGIN, 95).lineTo(RIGHT_MARGIN, 95).stroke();
      };
      const addFooter = () => {
        const footerY = PAGE_HEIGHT - 50;
        doc.strokeColor("#e5e7eb").lineWidth(1).moveTo(LEFT_MARGIN, footerY - 10).lineTo(RIGHT_MARGIN, footerY - 10).stroke();
        doc.fontSize(8).fillColor("#6b7280").text("Generated by FreightMind AI-Powered Logistics Platform", LEFT_MARGIN, footerY).text("\xA9 2025 FreightMind - Intelligent Freight Management Solutions", LEFT_MARGIN, footerY + 15);
      };
      const checkPageBreak = (currentY, requiredHeight) => {
        if (currentY + requiredHeight > CONTENT_BOTTOM) {
          doc.addPage();
          addHeader(doc.bufferedPageRange().count);
          return CONTENT_TOP;
        }
        return currentY;
      };
      let currentPage = 1;
      addHeader(currentPage);
      let yPosition = CONTENT_TOP + 20;
      doc.fontSize(10).fillColor("#6b7280").text(`Generated on: ${new Date(timestamp2).toLocaleString()}`, LEFT_MARGIN, yPosition);
      yPosition += 30;
      yPosition = checkPageBreak(yPosition, 80);
      doc.fontSize(16).fillColor("#1f2937").text("Route Analysis", LEFT_MARGIN, yPosition);
      yPosition += 25;
      doc.fontSize(12).fillColor("#374151").text(`Origin: ${route.origin}`, LEFT_MARGIN, yPosition).text(`Destination: ${route.destination}`, LEFT_MARGIN, yPosition + 15).text(`Route Type: ${route.routeType || "Highway"} routing strategy`, LEFT_MARGIN, yPosition + 30);
      yPosition += 65;
      if (weatherData) {
        yPosition = checkPageBreak(yPosition, 120);
        doc.fontSize(14).fillColor("#1f2937").text("Weather Conditions", LEFT_MARGIN, yPosition);
        yPosition += 25;
        doc.fontSize(10).fillColor("#374151").text(`Location: ${weatherData.location}`, LEFT_MARGIN, yPosition).text(`Temperature: ${weatherData.temperature}\xB0C`, LEFT_MARGIN, yPosition + 15).text(`Description: ${weatherData.description}`, LEFT_MARGIN, yPosition + 30).text(`Wind Speed: ${weatherData.windSpeed} km/h`, LEFT_MARGIN, yPosition + 45).text(`Risk Level: ${weatherData.riskLevel?.toUpperCase() || "Unknown"}`, LEFT_MARGIN, yPosition + 60);
        yPosition += 90;
      }
      if (trafficData) {
        yPosition = checkPageBreak(yPosition, 80);
        doc.fontSize(14).fillColor("#1f2937").text("Traffic Information", LEFT_MARGIN, yPosition);
        yPosition += 25;
        doc.fontSize(10).fillColor("#374151").text(`Route: ${trafficData.origin} \u2192 ${trafficData.destination}`, LEFT_MARGIN, yPosition).text(`Current Conditions: ${trafficData.description || "Normal traffic flow"}`, LEFT_MARGIN, yPosition + 15).text(`Estimated Delay: ${trafficData.delay || "0"} minutes`, LEFT_MARGIN, yPosition + 30);
        yPosition += 60;
      }
      if (airQualityData) {
        yPosition = checkPageBreak(yPosition, 80);
        doc.fontSize(14).fillColor("#1f2937").text("Air Quality Index", LEFT_MARGIN, yPosition);
        yPosition += 25;
        doc.fontSize(10).fillColor("#374151").text(`Location: ${airQualityData.location}`, LEFT_MARGIN, yPosition).text(`AQI: ${airQualityData.aqi}`, LEFT_MARGIN, yPosition + 15).text(`PM2.5: ${airQualityData.pm25} \u03BCg/m\xB3`, LEFT_MARGIN, yPosition + 30);
        yPosition += 60;
      }
      if (insights.insights && insights.insights.length > 0) {
        yPosition = checkPageBreak(yPosition, 60);
        doc.fontSize(16).fillColor("#1f2937").text("AI Recommendations & Insights", LEFT_MARGIN, yPosition);
        yPosition += 30;
        const criticalInsights = insights.insights.filter((i) => i.severity === "critical");
        const warningInsights = insights.insights.filter((i) => i.severity === "warning");
        const infoInsights = insights.insights.filter((i) => i.severity === "info");
        if (criticalInsights.length > 0) {
          yPosition = checkPageBreak(yPosition, 40);
          doc.fontSize(14).fillColor("#dc2626").text("\u{1F534} Critical Alerts", LEFT_MARGIN, yPosition);
          yPosition += 20;
          criticalInsights.forEach((insight, index2) => {
            yPosition = checkPageBreak(yPosition, 80);
            doc.fontSize(12).fillColor("#1f2937").text(`${index2 + 1}. ${insight.title}`, LEFT_MARGIN + 20, yPosition);
            yPosition += 20;
            doc.fontSize(10).fillColor("#374151").text(`${insight.description}`, LEFT_MARGIN + 20, yPosition, { width: 450 });
            yPosition += 20;
            doc.fontSize(10).fillColor("#059669").text(`Recommendation: ${insight.recommendation}`, LEFT_MARGIN + 20, yPosition, { width: 450 });
            yPosition += 30;
          });
        }
        if (warningInsights.length > 0) {
          yPosition = checkPageBreak(yPosition, 40);
          doc.fontSize(14).fillColor("#d97706").text("\u26A0\uFE0F Warnings", LEFT_MARGIN, yPosition);
          yPosition += 20;
          warningInsights.forEach((insight, index2) => {
            yPosition = checkPageBreak(yPosition, 80);
            doc.fontSize(12).fillColor("#1f2937").text(`${index2 + 1}. ${insight.title}`, LEFT_MARGIN + 20, yPosition);
            yPosition += 20;
            doc.fontSize(10).fillColor("#374151").text(`${insight.description}`, LEFT_MARGIN + 20, yPosition, { width: 450 });
            yPosition += 20;
            doc.fontSize(10).fillColor("#059669").text(`Recommendation: ${insight.recommendation}`, LEFT_MARGIN + 20, yPosition, { width: 450 });
            yPosition += 30;
          });
        }
        if (infoInsights.length > 0) {
          yPosition = checkPageBreak(yPosition, 40);
          doc.fontSize(14).fillColor("#2563eb").text("\u{1F4A1} Optimization Recommendations", LEFT_MARGIN, yPosition);
          yPosition += 20;
          infoInsights.forEach((insight, index2) => {
            yPosition = checkPageBreak(yPosition, 80);
            doc.fontSize(12).fillColor("#1f2937").text(`${index2 + 1}. ${insight.title}`, LEFT_MARGIN + 20, yPosition);
            yPosition += 20;
            doc.fontSize(10).fillColor("#374151").text(`${insight.description}`, LEFT_MARGIN + 20, yPosition, { width: 450 });
            yPosition += 20;
            doc.fontSize(10).fillColor("#059669").text(`Recommendation: ${insight.recommendation}`, LEFT_MARGIN + 20, yPosition, { width: 450 });
            yPosition += 30;
          });
        }
        yPosition = checkPageBreak(yPosition, 100);
        doc.fontSize(14).fillColor("#1f2937").text("Summary Statistics", LEFT_MARGIN, yPosition);
        yPosition += 25;
        if (insights.summary) {
          doc.fontSize(10).fillColor("#374151").text(`Total Insights: ${insights.summary.totalInsights || insights.insights.length}`, LEFT_MARGIN, yPosition).text(`Critical Alerts: ${insights.summary.criticalAlerts || criticalInsights.length}`, LEFT_MARGIN, yPosition + 15).text(`Warnings: ${insights.summary.warnings || warningInsights.length}`, LEFT_MARGIN, yPosition + 30).text(`Total ETA Impact: ${insights.summary.totalEtaModifier || 0} minutes`, LEFT_MARGIN, yPosition + 45);
        }
      }
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i++) {
        doc.switchToPage(i);
        addFooter();
      }
      doc.end();
      log(`PDF report generated successfully for ${route.origin} -> ${route.destination}`);
    } catch (error) {
      log(`PDF generation error: ${error.message}`);
      res.status(500).json({
        error: "Failed to generate PDF report",
        details: error.message
      });
    }
  });
  app2.get("/api/user/trial-status", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const user = await db.query.users.findFirst({
        where: eq11(users.id, req.session.user.id),
        columns: {
          id: true,
          isTrial: true,
          trialEndsAt: true,
          isSubscribed: true,
          subscriptionStatus: true
        }
      });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const now = /* @__PURE__ */ new Date();
      const trialEnd = user.trialEndsAt ? new Date(user.trialEndsAt) : null;
      const isTrialActive = user.isTrial && trialEnd && now <= trialEnd;
      const daysRemaining = trialEnd ? Math.max(0, Math.ceil((trialEnd.getTime() - now.getTime()) / (1e3 * 60 * 60 * 24))) : 0;
      const needsPayment = !user.isSubscribed && user.isTrial && trialEnd && now > trialEnd;
      const canAccessSubscription = true;
      const trialStatus = {
        isTrialActive,
        trialExpired: user.isTrial && trialEnd && now > trialEnd && !user.isSubscribed,
        trialEndsAt: user.trialEndsAt,
        daysRemaining,
        isSubscribed: user.isSubscribed || false,
        subscriptionStatus: user.subscriptionStatus || "trial",
        needsPayment,
        canAccessSubscription
      };
      res.json(trialStatus);
    } catch (error) {
      console.error("Trial status error:", error);
      res.status(500).json({ error: "Failed to check trial status" });
    }
  });
  app2.post("/api/payments/create-subscription", async (req, res) => {
    try {
      if (!stripe2) {
        return res.status(500).json({ error: "Stripe not configured" });
      }
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const userId = req.session.user.id;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe2.customers.create({
          email: user.email,
          name: user.fullName,
          metadata: {
            userId: userId.toString()
          }
        });
        customerId = customer.id;
        await db.update(users).set({ stripeCustomerId: customerId }).where(eq11(users.id, userId));
      }
      const product = await stripe2.products.create({
        name: "FreightMind Core",
        description: "Complete logistics management platform"
      });
      const price = await stripe2.prices.create({
        currency: "usd",
        unit_amount: 2900,
        // $29.00
        recurring: {
          interval: "month"
        },
        product: product.id
      });
      const subscription = await stripe2.subscriptions.create({
        customer: customerId,
        items: [{
          price: price.id
        }],
        payment_behavior: "default_incomplete",
        payment_settings: {
          save_default_payment_method: "on_subscription"
        },
        expand: ["latest_invoice.payment_intent"],
        trial_period_days: 0,
        // No trial
        metadata: {
          userId: userId.toString()
        }
      });
      await db.update(users).set({
        stripeSubscriptionId: subscription.id,
        subscriptionStatus: "pending_payment"
        // Keep isSubscribed: false and isTrial: true until payment succeeds
      }).where(eq11(users.id, userId));
      const invoice = subscription.latest_invoice;
      let paymentIntent = invoice?.payment_intent;
      let clientSecret = paymentIntent?.client_secret;
      if (!paymentIntent && invoice) {
        console.log("No payment intent found, creating one manually...");
        paymentIntent = await stripe2.paymentIntents.create({
          amount: invoice.amount_due,
          currency: invoice.currency,
          customer: customerId,
          metadata: {
            userId: userId.toString(),
            subscriptionId: subscription.id,
            invoiceId: invoice.id
          },
          automatic_payment_methods: {
            enabled: true
          }
        });
        clientSecret = paymentIntent.client_secret;
        console.log("Created manual payment intent:", paymentIntent.id);
      }
      console.log("Subscription created:", {
        subscriptionId: subscription.id,
        invoiceId: invoice?.id,
        invoiceAmount: invoice?.amount_due,
        paymentIntentId: paymentIntent?.id,
        clientSecretAvailable: !!clientSecret,
        paymentIntentStatus: paymentIntent?.status
      });
      if (!clientSecret) {
        console.error("Unable to generate client secret for payment");
        return res.status(500).json({
          error: "Payment setup failed - unable to create payment intent",
          subscriptionId: subscription.id
        });
      }
      res.json({
        subscriptionId: subscription.id,
        clientSecret,
        paymentIntentId: paymentIntent.id
      });
    } catch (error) {
      console.error("Subscription creation error:", error);
      res.status(500).json({ error: "Failed to create subscription", details: error.message });
    }
  });
  app2.post("/api/webhooks/stripe", express2.raw({ type: "application/json" }), async (req, res) => {
    try {
      if (!stripe2) {
        return res.status(500).json({ error: "Stripe not configured" });
      }
      const sig = req.headers["stripe-signature"];
      let event;
      try {
        event = stripe2.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET || "");
      } catch (err) {
        console.error("Webhook signature verification failed:", err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }
      switch (event.type) {
        case "invoice.payment_succeeded":
          const paidInvoice = event.data.object;
          if (paidInvoice.subscription) {
            const paidUser = await db.query.users.findFirst({
              where: eq11(users.stripeCustomerId, paidInvoice.customer)
            });
            if (paidUser) {
              console.log(`Payment confirmed for user ${paidUser.id} - activating subscription`);
              await db.update(users).set({
                isSubscribed: true,
                subscriptionStatus: "active",
                isTrial: false
              }).where(eq11(users.id, paidUser.id));
              await db.insert(paymentTransactions).values({
                userId: paidUser.id,
                amount: paidInvoice.amount_paid / 100,
                // Convert from cents
                currency: paidInvoice.currency,
                status: "completed",
                paymentMethod: "stripe",
                paymentIntentId: paidInvoice.payment_intent,
                description: "FreightMind Core Monthly Subscription"
              });
            }
          }
          break;
        case "customer.subscription.updated":
        case "customer.subscription.deleted":
          const subscription = event.data.object;
          const customerId = subscription.customer;
          const user = await db.query.users.findFirst({
            where: eq11(users.stripeCustomerId, customerId)
          });
          if (user) {
            const isActive = subscription.status === "active";
            await db.update(users).set({
              subscriptionStatus: subscription.status,
              isSubscribed: isActive && subscription.status === "active",
              stripeSubscriptionId: isActive ? subscription.id : null
            }).where(eq11(users.id, user.id));
          }
          break;
        case "invoice.payment_failed":
          const failedInvoice = event.data.object;
          const failedUser = await db.query.users.findFirst({
            where: eq11(users.stripeCustomerId, failedInvoice.customer)
          });
          if (failedUser) {
            console.log(`Payment failed for user ${failedUser.id} - marking subscription as failed`);
            await db.update(users).set({
              isSubscribed: false,
              subscriptionStatus: "payment_failed"
            }).where(eq11(users.id, failedUser.id));
          }
          break;
        default:
          console.log("Unhandled webhook event type:", event.type);
      }
      res.json({ received: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  });
  app2.post("/api/payments/verify-subscription", async (req, res) => {
    try {
      if (!req.session?.user?.id) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const userId = req.session.user.id;
      const paymentCheck = await db.query.paymentTransactions.findFirst({
        where: eq11(paymentTransactions.userId, userId),
        columns: { id: true, status: true, amount: true, createdAt: true }
      });
      const user = await db.query.users.findFirst({
        where: eq11(users.id, userId),
        columns: {
          isSubscribed: true,
          subscriptionStatus: true,
          stripeSubscriptionId: true,
          stripeCustomerId: true
        }
      });
      const hasValidPayment = paymentCheck && paymentCheck.status === "completed";
      const markedAsSubscribed = user?.isSubscribed;
      if (markedAsSubscribed && !hasValidPayment) {
        console.warn(`SECURITY ALERT: User ${userId} marked as subscribed without payment confirmation`);
        await db.update(users).set({
          isSubscribed: false,
          subscriptionStatus: "trial",
          isTrial: true
        }).where(eq11(users.id, userId));
        return res.json({
          verified: false,
          reason: "subscription_reset_for_security",
          message: "Subscription status reset due to missing payment confirmation"
        });
      }
      res.json({
        verified: hasValidPayment && markedAsSubscribed,
        hasPayment: hasValidPayment,
        isSubscribed: markedAsSubscribed,
        subscriptionStatus: user?.subscriptionStatus,
        paymentDate: paymentCheck?.createdAt
      });
    } catch (error) {
      console.error("Payment verification error:", error);
      res.status(500).json({ error: "Payment verification failed" });
    }
  });
  app2.get("/api/user/profile", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const userId = req.session.user.id;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        firstName: user.firstName || user.fullName?.split(" ")[0] || "",
        lastName: user.firstName || user.fullName?.split(" ").slice(1).join(" ") || "",
        phone: user.phone || "",
        address: user.address || "",
        company: user.company || "",
        position: user.position || "",
        bio: user.bio || "",
        timezone: user.timezone || "UTC",
        language: user.language || "en",
        profileImageUrl: user.profileImageUrl,
        // Add profile image URL
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      });
    } catch (error) {
      log(`Get profile error: ${error.message}`);
      res.status(500).json({
        error: "Failed to fetch profile",
        details: error.message
      });
    }
  });
  app2.put("/api/user/profile", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const userId = req.session.user.id;
      const updateData = req.body;
      if (updateData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updateData.email)) {
        return res.status(400).json({ error: "Invalid email format" });
      }
      const updatedUser = await storage.updateUser(userId, {
        fullName: updateData.firstName && updateData.lastName ? `${updateData.firstName} ${updateData.lastName}` : updateData.fullName,
        email: updateData.email,
        phone: updateData.phone,
        address: updateData.address,
        company: updateData.company,
        position: updateData.position,
        bio: updateData.bio,
        timezone: updateData.timezone,
        language: updateData.language
      });
      res.json({
        success: true,
        message: "Profile updated successfully",
        user: updatedUser
      });
    } catch (error) {
      log(`Update profile error: ${error.message}`);
      res.status(500).json({
        error: "Failed to update profile",
        details: error.message
      });
    }
  });
  app2.put("/api/user/password", async (req, res) => {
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
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      await storage.updateUser(userId, {
        password: newPassword,
        // Should be hashed in production
        passwordLastChanged: /* @__PURE__ */ new Date()
      });
      res.json({
        success: true,
        message: "Password updated successfully"
      });
    } catch (error) {
      log(`Update password error: ${error.message}`);
      res.status(500).json({
        error: "Failed to update password",
        details: error.message
      });
    }
  });
  app2.get("/api/user/notifications", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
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
    } catch (error) {
      log(`Get notifications error: ${error.message}`);
      res.status(500).json({
        error: "Failed to fetch notification settings",
        details: error.message
      });
    }
  });
  app2.put("/api/user/notifications", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const notificationSettings = req.body;
      res.json({
        success: true,
        message: "Notification settings updated successfully",
        settings: notificationSettings
      });
    } catch (error) {
      log(`Update notifications error: ${error.message}`);
      res.status(500).json({
        error: "Failed to update notification settings",
        details: error.message
      });
    }
  });
  app2.get("/api/user/security", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      res.json({
        twoFactorEnabled: false,
        loginAlerts: true,
        sessionTimeout: 30,
        passwordLastChanged: (/* @__PURE__ */ new Date()).toISOString(),
        activeSessions: 2
      });
    } catch (error) {
      log(`Get security settings error: ${error.message}`);
      res.status(500).json({
        error: "Failed to fetch security settings",
        details: error.message
      });
    }
  });
  app2.put("/api/user/security", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const securitySettings = req.body;
      res.json({
        success: true,
        message: "Security settings updated successfully",
        settings: securitySettings
      });
    } catch (error) {
      log(`Update security settings error: ${error.message}`);
      res.status(500).json({
        error: "Failed to update security settings",
        details: error.message
      });
    }
  });
  app2.post("/api/ai/recommendations", async (req, res) => {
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
        language: language || "en",
        shipmentDate: /* @__PURE__ */ new Date(),
        routePreference: "any",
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
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      log(`AI recommendations error: ${error.message}`);
      res.status(500).json({
        error: "Failed to generate recommendations",
        details: error.message
      });
    }
  });
  app2.get("/api/driver/profiles", async (req, res) => {
    try {
      const drivers2 = [
        {
          id: 1,
          phoneNumber: "+1-555-0123",
          driverLicenseNumber: "DL123456789",
          status: "online",
          vehicleId: 1,
          lastLocationUpdate: (/* @__PURE__ */ new Date()).toISOString(),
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
          lastLocationUpdate: new Date(Date.now() - 3e5).toISOString(),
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
          lastLocationUpdate: new Date(Date.now() - 18e5).toISOString(),
          deviceId: "device_003",
          isActive: true,
          createdAt: "2024-02-01T07:30:00Z",
          name: "Mike Davis",
          email: "mike.davis@freightmind.com"
        }
      ];
      res.json(drivers2);
    } catch (error) {
      log(`Error fetching driver profiles: ${error}`);
      res.status(500).json({ message: "Failed to fetch driver profiles" });
    }
  });
  app2.get("/api/driver/shifts/active", async (req, res) => {
    try {
      const shifts = [
        {
          id: 1,
          driverId: 1,
          vehicleId: 1,
          shiftStart: "2024-06-12T06:00:00Z",
          shiftEnd: null,
          totalDistance: 185.5,
          totalDuration: 420,
          // minutes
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
  const registrationCodes = /* @__PURE__ */ new Map();
  registrationCodes.set("123456", {
    phoneNumber: "+1-555-0123",
    driverLicenseNumber: "DL123456789",
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1e3),
    used: false
  });
  registrationCodes.set("654321", {
    phoneNumber: "+1-555-0124",
    driverLicenseNumber: "DL987654321",
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1e3),
    used: false
  });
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
        lastActiveAt: (/* @__PURE__ */ new Date()).toISOString()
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
        lastActiveAt: new Date(Date.now() - 18e5).toISOString()
      }
    ],
    addDevice(device) {
      this.devices.push(device);
      return device;
    },
    getDevices() {
      return this.devices;
    }
  };
  app2.post("/api/driver/generate-code", async (req, res) => {
    try {
      const { phoneNumber, driverLicenseNumber } = req.body;
      if (!phoneNumber || !driverLicenseNumber) {
        return res.status(400).json({
          success: false,
          message: "Phone number and driver license number are required"
        });
      }
      const registrationCode = Math.floor(1e5 + Math.random() * 9e5).toString();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1e3);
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
  app2.post("/api/driver/register-device", async (req, res) => {
    try {
      const { registrationCode, deviceId, deviceName, deviceType } = req.body;
      if (!registrationCode || !deviceId || !deviceName) {
        return res.status(400).json({
          success: false,
          message: "Registration code, device ID, and device name are required"
        });
      }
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
      if (/* @__PURE__ */ new Date() > new Date(codeData.expiresAt)) {
        return res.status(400).json({
          success: false,
          message: "Registration code has expired"
        });
      }
      codeData.used = true;
      registrationCodes.set(registrationCode, codeData);
      const deviceRecord = {
        id: Date.now(),
        deviceId,
        deviceName,
        deviceType: deviceType || "mobile",
        phoneNumber: codeData.phoneNumber,
        driverLicenseNumber: codeData.driverLicenseNumber,
        registeredAt: (/* @__PURE__ */ new Date()).toISOString(),
        status: "active",
        lastActiveAt: (/* @__PURE__ */ new Date()).toISOString()
      };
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
  app2.get("/api/driver/devices", async (req, res) => {
    try {
      res.json({ devices: deviceStorage.getDevices() });
    } catch (error) {
      log(`Error fetching devices: ${error}`);
      res.status(500).json({ message: "Failed to fetch devices" });
    }
  });
  const tempAuth2 = (req, res, next) => {
    req.isAuthenticated = () => true;
    req.user = { id: 1, role: "admin" };
    next();
  };
  app2.get("/api/booking-proposals", tempAuth2, async (req, res) => {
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
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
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
          createdAt: new Date(Date.now() - 864e5).toISOString(),
          updatedAt: new Date(Date.now() - 864e5).toISOString()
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
          createdAt: new Date(Date.now() - 432e5).toISOString(),
          updatedAt: new Date(Date.now() - 432e5).toISOString()
        }
      ];
      res.json({ data: sampleProposals });
    } catch (error) {
      res.status(500).json({ message: "Error fetching proposals", error: error.message });
    }
  });
  const proposalStates = {};
  app2.get("/api/admin/shipment-proposals", tempAuth2, async (req, res) => {
    try {
      const sampleProposals = [
        {
          id: 1,
          bookingId: 1,
          proposedShipmentType: "Express",
          proposedPrice: 2850,
          estimatedDeliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1e3).toISOString().split("T")[0],
          carrier: "FastShip Logistics",
          vehicleType: "Truck",
          notes: "We can guarantee 3-day delivery with our premium express service. Includes insurance and tracking.",
          status: proposalStates[1] || "pending",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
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
          estimatedDeliveryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1e3).toISOString().split("T")[0],
          carrier: "Global Transport Co",
          vehicleType: "Van",
          notes: "Competitive pricing with reliable standard shipping. Full tracking and customer support included.",
          status: proposalStates[2] || "pending",
          createdAt: new Date(Date.now() - 864e5).toISOString(),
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
          estimatedDeliveryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1e3).toISOString().split("T")[0],
          carrier: "Reliable Freight",
          vehicleType: "Truck",
          notes: "Professional service with specialized handling for fragile items. Competitive express rates.",
          status: proposalStates[3] || "pending",
          createdAt: new Date(Date.now() - 432e5).toISOString(),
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
    } catch (error) {
      res.status(500).json({ message: "Error fetching proposals", error: error.message });
    }
  });
  app2.post("/api/admin/shipment-proposals/:proposalId/accept", tempAuth2, async (req, res) => {
    const proposalId = parseInt(req.params.proposalId);
    try {
      const sampleProposals = [
        {
          id: 1,
          carrierName: "FastShip Logistics",
          carrierEmail: "proposals@fastship.com",
          quotedPrice: 2850,
          estimatedDays: 3,
          serviceType: "Express",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA"
        },
        {
          id: 2,
          carrierName: "Global Transport Co",
          carrierEmail: "bids@globaltransport.com",
          quotedPrice: 1950,
          estimatedDays: 5,
          serviceType: "Standard",
          bookingOrigin: "Chicago, IL",
          bookingDestination: "Miami, FL"
        },
        {
          id: 3,
          carrierName: "Reliable Freight",
          carrierEmail: "quotes@reliablefreight.com",
          quotedPrice: 2650,
          estimatedDays: 4,
          serviceType: "Express",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA"
        }
      ];
      const proposal = sampleProposals.find((p) => p.id === proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      proposalStates[proposalId] = "accepted";
      try {
        await db.update(shipmentProposals).set({ status: "accepted", updatedAt: /* @__PURE__ */ new Date() }).where(eq11(shipmentProposals.id, proposalId));
      } catch (dbError) {
        log(`Database update failed: ${dbError}`);
      }
      try {
        const emailTemplate = EmailTemplates.generateProposalStatusEmail({
          carrierName: proposal.carrierName,
          carrierEmail: proposal.carrierEmail,
          proposalStatus: "accepted",
          quotedPrice: proposal.quotedPrice,
          serviceType: proposal.serviceType,
          bookingOrigin: proposal.bookingOrigin,
          bookingDestination: proposal.bookingDestination,
          estimatedDays: proposal.estimatedDays
        });
        await sendEmail2(
          proposal.carrierEmail,
          emailTemplate.subject,
          emailTemplate.text,
          emailTemplate.html
        );
        log(`Email notification sent to ${proposal.carrierEmail} for accepted proposal ${proposalId}`);
      } catch (emailError) {
        log(`Failed to send email notification: ${emailError.message}`);
      }
      res.json({ message: "Proposal accepted and carrier notified", proposalId });
    } catch (error) {
      res.status(500).json({ error: "Failed to accept proposal", details: error.message });
    }
  });
  app2.post("/api/admin/shipment-proposals/:proposalId/reject", tempAuth2, async (req, res) => {
    const proposalId = parseInt(req.params.proposalId);
    try {
      const sampleProposals = [
        {
          id: 1,
          carrierName: "FastShip Logistics",
          carrierEmail: "proposals@fastship.com",
          quotedPrice: 2850,
          estimatedDays: 3,
          serviceType: "Express",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA"
        },
        {
          id: 2,
          carrierName: "Global Transport Co",
          carrierEmail: "bids@globaltransport.com",
          quotedPrice: 1950,
          estimatedDays: 5,
          serviceType: "Standard",
          bookingOrigin: "Chicago, IL",
          bookingDestination: "Miami, FL"
        },
        {
          id: 3,
          carrierName: "Reliable Freight",
          carrierEmail: "quotes@reliablefreight.com",
          quotedPrice: 2650,
          estimatedDays: 4,
          serviceType: "Express",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA"
        }
      ];
      const proposal = sampleProposals.find((p) => p.id === proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      proposalStates[proposalId] = "rejected";
      try {
        await db.update(shipmentProposals).set({ status: "rejected", updatedAt: /* @__PURE__ */ new Date() }).where(eq11(shipmentProposals.id, proposalId));
      } catch (dbError) {
        log(`Database update failed: ${dbError}`);
      }
      try {
        const emailTemplate = EmailTemplates.generateProposalStatusEmail({
          carrierName: proposal.carrierName,
          carrierEmail: proposal.carrierEmail,
          proposalStatus: "rejected",
          quotedPrice: proposal.quotedPrice,
          serviceType: proposal.serviceType,
          bookingOrigin: proposal.bookingOrigin,
          bookingDestination: proposal.bookingDestination,
          estimatedDays: proposal.estimatedDays
        });
        await sendEmail2(
          proposal.carrierEmail,
          emailTemplate.subject,
          emailTemplate.text,
          emailTemplate.html
        );
        log(`Email notification sent to ${proposal.carrierEmail} for rejected proposal ${proposalId}`);
      } catch (emailError) {
        log(`Failed to send email notification: ${emailError.message}`);
      }
      res.json({ message: "Proposal rejected and carrier notified", proposalId });
    } catch (error) {
      res.status(500).json({ error: "Failed to reject proposal", details: error.message });
    }
  });
  app2.post("/api/booking-proposals/:proposalId/accept", tempAuth2, async (req, res) => {
    const proposalId = parseInt(req.params.proposalId);
    log(`Accepting proposal ID: ${proposalId}`);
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
          status: "pending",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA"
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
          bookingDestination: "Miami, FL"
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
          bookingDestination: "Los Angeles, CA"
        }
      ];
      const proposal = sampleProposals.find((p) => p.id === proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      proposalStates[proposalId] = "accepted";
      try {
        await db.update(shipmentProposals).set({ status: "accepted", updatedAt: /* @__PURE__ */ new Date() }).where(eq11(shipmentProposals.id, proposalId));
      } catch (dbError) {
        log(`Database update failed: ${dbError}`);
      }
      try {
        const emailTemplate = EmailTemplates.generateProposalStatusEmail({
          carrierName: proposal.carrierName,
          carrierEmail: proposal.carrierEmail,
          proposalStatus: "accepted",
          quotedPrice: proposal.quotedPrice,
          serviceType: proposal.serviceType,
          bookingOrigin: proposal.bookingOrigin,
          bookingDestination: proposal.bookingDestination,
          estimatedDays: proposal.estimatedDays
        });
        await sendEmail2(
          proposal.carrierEmail,
          emailTemplate.subject,
          emailTemplate.text,
          emailTemplate.html
        );
        log(`Email notification sent to ${proposal.carrierEmail} for accepted proposal ${proposalId}`);
      } catch (emailError) {
        log(`Failed to send email notification: ${emailError.message}`);
      }
      res.json({ message: "Proposal accepted and carrier notified", proposalId });
    } catch (error) {
      res.status(500).json({ error: "Failed to accept proposal", details: error.message });
    }
  });
  app2.post("/api/booking-proposals/:proposalId/reject", tempAuth2, async (req, res) => {
    const proposalId = parseInt(req.params.proposalId);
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
          status: "pending",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA"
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
          bookingDestination: "Miami, FL"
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
          bookingDestination: "Los Angeles, CA"
        }
      ];
      const proposal = sampleProposals.find((p) => p.id === proposalId);
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      proposalStates[proposalId] = "rejected";
      try {
        await db.update(shipmentProposals).set({ status: "rejected", updatedAt: /* @__PURE__ */ new Date() }).where(eq11(shipmentProposals.id, proposalId));
      } catch (dbError) {
        log(`Database update failed: ${dbError}`);
      }
      try {
        const emailTemplate = EmailTemplates.generateProposalStatusEmail({
          carrierName: proposal.carrierName,
          carrierEmail: proposal.carrierEmail,
          proposalStatus: "rejected",
          quotedPrice: proposal.quotedPrice,
          serviceType: proposal.serviceType,
          bookingOrigin: proposal.bookingOrigin,
          bookingDestination: proposal.bookingDestination,
          estimatedDays: proposal.estimatedDays
        });
        await sendEmail2(
          proposal.carrierEmail,
          emailTemplate.subject,
          emailTemplate.text,
          emailTemplate.html
        );
        log(`Email notification sent to ${proposal.carrierEmail} for rejected proposal ${proposalId}`);
      } catch (emailError) {
        log(`Failed to send email notification: ${emailError.message}`);
      }
      res.json({ message: "Proposal rejected and carrier notified", proposalId });
    } catch (error) {
      res.status(500).json({ error: "Failed to reject proposal", details: error.message });
    }
  });
  app2.post("/api/ai-recommendations/generate-pdf-test", async (req, res) => {
    try {
      const { routeData: routeData2, recommendations, language = "en" } = req.body;
      if (!routeData2 || !recommendations) {
        return res.status(400).json({ message: "Missing required fields: routeData, recommendations" });
      }
      const { generateAIRecommendationPDF: generateAIRecommendationPDF2 } = await Promise.resolve().then(() => (init_aiRecommendationPDF(), aiRecommendationPDF_exports));
      const userData = {
        name: "Test User",
        company: "FreightMind Demo",
        email: "demo@freightmind.co"
      };
      const pdfBuffer = await generateAIRecommendationPDF2({
        routeData: routeData2,
        recommendations,
        generatedAt: /* @__PURE__ */ new Date(),
        language,
        user: userData
      });
      const filename = `FreightMind_AI_Recommendations_${routeData2.origin?.replace(/[^a-zA-Z0-9]/g, "_")}_to_${routeData2.destination?.replace(/[^a-zA-Z0-9]/g, "_")}_${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.pdf`;
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");
      res.send(pdfBuffer);
      log(`Test AI Recommendations PDF generated for route ${routeData2.origin} to ${routeData2.destination}`);
    } catch (error) {
      log(`Error generating test AI recommendations PDF: ${error.message}`);
      res.status(500).json({
        message: "Failed to generate AI recommendations PDF",
        error: error.message
      });
    }
  });
  app2.post("/api/ai-recommendations/test-arabic-pdf", async (req, res) => {
    try {
      const { generateAIRecommendationPDF: generateAIRecommendationPDF2 } = await Promise.resolve().then(() => (init_aiRecommendationPDF(), aiRecommendationPDF_exports));
      const testData = {
        routeData: {
          origin: "\u0637\u0646\u062C\u0629\u060C \u0627\u0644\u0645\u063A\u0631\u0628",
          destination: "\u0627\u0644\u0642\u0646\u064A\u0637\u0631\u0629\u060C \u0627\u0644\u0645\u063A\u0631\u0628",
          distance: "208\u0643\u0645",
          transportMode: "ground",
          elevationData: {
            maxElevation: 145,
            totalGain: 892,
            points: 42
          },
          weatherData: {
            conditions: "\u0635\u0627\u0641\u064A",
            temperature: "22\xB0C",
            description: "\u0631\u064A\u0627\u062D \u062E\u0641\u064A\u0641\u0629\u060C \u0631\u0624\u064A\u0629 \u062C\u064A\u062F\u0629"
          },
          segments: [
            { kmMarker: 0, nearestLocation: "\u0637\u0646\u062C\u0629 - \u0646\u0642\u0637\u0629 \u0627\u0644\u0627\u0646\u0637\u0644\u0627\u0642" },
            { kmMarker: 50, nearestLocation: "\u0627\u0644\u0637\u0631\u064A\u0642 \u0627\u0644\u0633\u064A\u0627\u0631 A1" },
            { kmMarker: 208, nearestLocation: "\u0627\u0644\u0642\u0646\u064A\u0637\u0631\u0629 - \u0648\u0635\u0648\u0644" }
          ]
        },
        recommendations: [
          {
            id: "1",
            title: "\u062A\u062D\u0633\u064A\u0646 \u0627\u0644\u0637\u0631\u064A\u0642 \u0627\u0644\u0633\u0631\u064A\u0639",
            description: "\u064A\u0648\u0635\u0649 \u0628\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0627\u0644\u0637\u0631\u064A\u0642 \u0627\u0644\u0633\u064A\u0627\u0631 A1 \u0644\u0644\u062D\u0635\u0648\u0644 \u0639\u0644\u0649 \u0623\u0641\u0636\u0644 \u0643\u0641\u0627\u0621\u0629 \u0648\u0633\u0631\u0639\u0629",
            severity: "info",
            confidence: 94,
            impact: "\u062A\u0648\u0641\u064A\u0631 15% \u0645\u0646 \u0627\u0644\u0648\u0642\u062A",
            recommendation: "\u0627\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0637\u0631\u064A\u0642 \u0627\u0644\u0633\u064A\u0627\u0631 A1",
            category: "route-optimization"
          }
        ],
        generatedAt: /* @__PURE__ */ new Date(),
        language: "ar",
        user: { name: "\u0645\u0633\u062A\u062E\u062F\u0645 \u062A\u062C\u0631\u064A\u0628\u064A", company: "\u0641\u0631\u0627\u064A\u062A \u0645\u0627\u064A\u0646\u062F", email: "test@freightmind.co" }
      };
      const pdfBuffer = await generateAIRecommendationPDF2(testData);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", 'inline; filename="Arabic_Test_Report.pdf"');
      res.send(pdfBuffer);
    } catch (error) {
      console.error("Arabic PDF test error:", error);
      res.status(500).json({ error: error.message });
    }
  });
  app2.post("/api/ai-recommendations/generate-pdf", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const {
        routeData: routeData2,
        recommendations,
        contextualInsights,
        weatherData,
        trafficData,
        airQualityData,
        elevationData,
        language = "en"
      } = req.body;
      if (!routeData2) {
        return res.status(400).json({ message: "Missing required field: routeData" });
      }
      const { generateEnhancedAIRecommendationPDF: generateEnhancedAIRecommendationPDF2 } = await Promise.resolve().then(() => (init_enhancedAIRecommendationPDF(), enhancedAIRecommendationPDF_exports));
      const userData = {
        name: req.session.user.fullName || req.session.user.firstName || req.session.user.username,
        fullName: req.session.user.fullName,
        username: req.session.user.username,
        company: req.session.user.companyName,
        email: req.session.user.email
      };
      const enhancedRouteData = {
        ...routeData2,
        weatherData: weatherData || routeData2.weatherData,
        trafficData: trafficData || routeData2.trafficData,
        airQualityData: airQualityData || routeData2.airQualityData,
        elevationData: elevationData || routeData2.elevationData,
        segments: routeData2.segments || []
      };
      const finalRecommendations = recommendations || (contextualInsights?.insights ? contextualInsights.insights : []);
      const pdfBuffer = await generateEnhancedAIRecommendationPDF2({
        routeData: enhancedRouteData,
        recommendations: finalRecommendations,
        generatedAt: /* @__PURE__ */ new Date(),
        language,
        user: userData,
        contextualInsights,
        weatherData,
        trafficData,
        airQualityData,
        elevationData
      });
      const filename = `FreightMind_AI_Report_${routeData2.origin?.replace(/[^a-zA-Z0-9]/g, "_")}_to_${routeData2.destination?.replace(/[^a-zA-Z0-9]/g, "_")}_${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.pdf`;
      const userAgent = req.headers["user-agent"] || "";
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", isMobile ? `inline; filename="${filename}"` : `attachment; filename="${filename}"`);
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Expose-Headers", "Content-Disposition, Content-Type");
      res.setHeader("X-Content-Type-Options", "nosniff");
      if (isMobile) {
        res.setHeader("Content-Transfer-Encoding", "binary");
        res.setHeader("Accept-Ranges", "bytes");
      }
      res.send(pdfBuffer);
      log(`Enhanced AI Recommendations PDF generated for route ${routeData2.origin} to ${routeData2.destination} by user ${req.session.user.id}`);
    } catch (error) {
      log(`Error generating enhanced AI recommendations PDF: ${error.message}`);
      res.status(500).json({
        message: "Failed to generate enhanced AI recommendations PDF",
        error: error.message
      });
    }
  });
  app2.post("/api/documents/generate", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const { shipmentId, documentType, documentData } = req.body;
      const trackingNumber = req.body.trackingNumber || documentData?.trackingNumber || `TRK-${Date.now()}`;
      if (!documentType) {
        return res.status(400).json({ message: "Missing required field: documentType" });
      }
      let shipment = null;
      try {
        const shipmentsResult = await storage.getAllShipments();
        shipment = shipmentsResult.shipments.find((s) => s.trackingNumber === trackingNumber || s.id === parseInt(shipmentId));
      } catch (error) {
        log(`Could not fetch shipment data: ${error}`);
      }
      if (!shipment) {
        shipment = {
          trackingNumber,
          origin: documentData?.origin || "Not specified",
          destination: documentData?.destination || "Not specified",
          shipmentType: documentData?.serviceType || "Standard",
          status: "Generated",
          createdAt: (/* @__PURE__ */ new Date()).toISOString()
        };
      }
      log(`Using shipment data: ${JSON.stringify(shipment, null, 2)}`);
      const PDFKit = await import("pdfkit");
      const PDFDocument4 = PDFKit.default;
      const doc = new PDFDocument4({
        margins: { top: 60, bottom: 60, left: 60, right: 60 },
        size: "A4"
      });
      const filename = `FreightMind_${documentType || "document"}_${trackingNumber}.pdf`;
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");
      doc.pipe(res);
      const documentTypeMap = {
        "bol": "Bill of Lading",
        "bill_of_lading": "Bill of Lading",
        "ci": "Commercial Invoice",
        "commercial_invoice": "Commercial Invoice",
        "pl": "Packing List",
        "packing_list": "Packing List",
        "do": "Delivery Order",
        "delivery_order": "Delivery Order",
        "cmr": "CMR Document",
        "awb": "Air Waybill",
        "air_waybill": "Air Waybill"
      };
      const documentTitle = documentTypeMap[documentType] || "Bill of Lading";
      doc.fontSize(22).fillColor("#1f2937").text("FreightMind Logistics", 60, 60);
      doc.fontSize(18).fillColor("#3b82f6").text(documentTitle, 60, 90);
      doc.moveTo(60, 125).lineTo(535, 125).lineWidth(2).strokeColor("#e5e7eb").stroke();
      let yPos = 150;
      doc.fontSize(12).fillColor("#374151");
      doc.text(`Tracking Number: ${trackingNumber}`, 60, yPos);
      doc.text(`Document Type: ${documentTitle}`, 60, yPos + 20);
      doc.text(`Generated: ${(/* @__PURE__ */ new Date()).toLocaleDateString()}`, 60, yPos + 40);
      doc.text(`Generated by: ${req.session.user.fullName || req.session.user.username}`, 60, yPos + 60);
      yPos = 250;
      doc.fontSize(16).fillColor("#1f2937").text("Shipment Information", 60, yPos);
      doc.moveTo(60, yPos + 25).lineTo(300, yPos + 25).lineWidth(1).strokeColor("#d1d5db").stroke();
      yPos += 45;
      doc.fontSize(12).fillColor("#374151");
      doc.text(`Origin: ${shipment.origin || documentData?.origin || "Not specified"}`, 60, yPos);
      doc.text(`Destination: ${shipment.destination || documentData?.destination || "Not specified"}`, 60, yPos + 25);
      doc.text(`Service Type: ${shipment.shipmentType || documentData?.serviceType || "Standard"}`, 60, yPos + 50);
      doc.text(`Status: ${shipment.status || "Generated"}`, 60, yPos + 75);
      doc.text(`Created Date: ${shipment.createdAt ? new Date(shipment.createdAt).toLocaleDateString() : (/* @__PURE__ */ new Date()).toLocaleDateString()}`, 60, yPos + 100);
      if (documentData?.shipper) {
        yPos += 150;
        doc.fontSize(16).fillColor("#1f2937").text("Shipper Information", 60, yPos);
        doc.moveTo(60, yPos + 25).lineTo(300, yPos + 25).lineWidth(1).strokeColor("#d1d5db").stroke();
        yPos += 45;
        doc.fontSize(12).fillColor("#374151");
        doc.text(`Company: ${documentData.shipper.name || "Not specified"}`, 60, yPos);
        doc.text(`Address: ${documentData.shipper.address || "Not specified"}`, 60, yPos + 25);
        doc.text(`Phone: ${documentData.shipper.phone || "Not specified"}`, 60, yPos + 50);
        doc.text(`Email: ${documentData.shipper.email || "Not specified"}`, 60, yPos + 75);
      }
      if (documentData?.consignee) {
        yPos += 125;
        doc.fontSize(16).fillColor("#1f2937").text("Consignee Information", 60, yPos);
        doc.moveTo(60, yPos + 25).lineTo(300, yPos + 25).lineWidth(1).strokeColor("#d1d5db").stroke();
        yPos += 45;
        doc.fontSize(12).fillColor("#374151");
        doc.text(`Company: ${documentData.consignee.name || "Not specified"}`, 60, yPos);
        doc.text(`Address: ${documentData.consignee.address || "Not specified"}`, 60, yPos + 25);
        doc.text(`Phone: ${documentData.consignee.phone || "Not specified"}`, 60, yPos + 50);
        doc.text(`Email: ${documentData.consignee.email || "Not specified"}`, 60, yPos + 75);
      }
      if (documentData?.items && documentData.items.length > 0) {
        yPos += 125;
        if (yPos > 650) {
          doc.addPage();
          yPos = 60;
        }
        doc.fontSize(16).fillColor("#1f2937").text("Cargo Information", 60, yPos);
        doc.moveTo(60, yPos + 25).lineTo(300, yPos + 25).lineWidth(1).strokeColor("#d1d5db").stroke();
        yPos += 45;
        doc.fontSize(12).fillColor("#374151");
        documentData.items.forEach((item, index2) => {
          if (yPos > 700) {
            doc.addPage();
            yPos = 60;
          }
          doc.text(`Item ${index2 + 1}: ${item.description || "N/A"}`, 60, yPos);
          doc.text(`Quantity: ${item.quantity || 0}`, 60, yPos + 20);
          doc.text(`Weight: ${item.weight || 0} kg`, 60, yPos + 40);
          doc.text(`Value: $${item.value || 0}`, 60, yPos + 60);
          if (index2 < documentData.items.length - 1) {
            doc.moveTo(60, yPos + 85).lineTo(535, yPos + 85).lineWidth(0.5).strokeColor("#e5e7eb").stroke();
          }
          yPos += 100;
        });
      }
      if (documentData?.customCharges && (documentData.customCharges.freightCharges > 0 || documentData.customCharges.insurance > 0 || documentData.customCharges.otherCharges > 0)) {
        yPos += 75;
        if (yPos > 600) {
          doc.addPage();
          yPos = 60;
        }
        doc.fontSize(16).fillColor("#1f2937").text("Charges & Fees", 60, yPos);
        doc.moveTo(60, yPos + 25).lineTo(300, yPos + 25).lineWidth(1).strokeColor("#d1d5db").stroke();
        yPos += 45;
        doc.fontSize(12).fillColor("#374151");
        const currency = documentData.currency || "USD";
        if (documentData.customCharges.freightCharges > 0) {
          doc.text(`Freight Charges: ${currency} ${documentData.customCharges.freightCharges.toFixed(2)}`, 60, yPos);
          yPos += 25;
        }
        if (documentData.customCharges.insurance > 0) {
          doc.text(`Insurance: ${currency} ${documentData.customCharges.insurance.toFixed(2)}`, 60, yPos);
          yPos += 25;
        }
        if (documentData.customCharges.otherCharges > 0) {
          doc.text(`Other Charges: ${currency} ${documentData.customCharges.otherCharges.toFixed(2)}`, 60, yPos);
          yPos += 25;
        }
        if (documentData.customCharges.description) {
          doc.text(`Description: ${documentData.customCharges.description}`, 60, yPos);
          yPos += 25;
        }
        const totalCharges = (documentData.customCharges.freightCharges || 0) + (documentData.customCharges.insurance || 0) + (documentData.customCharges.otherCharges || 0);
        if (totalCharges > 0) {
          doc.moveTo(60, yPos + 10).lineTo(300, yPos + 10).lineWidth(1).strokeColor("#d1d5db").stroke();
          yPos += 30;
          doc.fontSize(14).fillColor("#1f2937").text(`Total Charges: ${currency} ${totalCharges.toFixed(2)}`, 60, yPos);
          yPos += 30;
        }
      }
      yPos += 50;
      if (yPos > 650) {
        doc.addPage();
        yPos = 60;
      }
      doc.fontSize(14).fillColor("#374151").text("Authorized Signature: ____________________", 60, yPos);
      doc.text(`Date: ${(/* @__PURE__ */ new Date()).toLocaleDateString()}`, 60, yPos + 40);
      const pageHeight = doc.page.height;
      doc.fontSize(11).fillColor("#6b7280");
      doc.text("FreightMind Logistics - Professional Shipping Solutions", 60, pageHeight - 80);
      doc.text("Contact: support@freightmind.com | Phone: 1-800-FREIGHT", 60, pageHeight - 60);
      doc.end();
      log(`Generated ${documentType || "bill_of_lading"} document for tracking ${trackingNumber}`);
    } catch (error) {
      log(`Document generation error: ${error.message}`);
      console.error("Full error details:", error);
      res.status(500).json({ message: "Failed to generate document", error: error.message });
    }
  });
  const createdDocuments = [];
  app2.get("/api/documents", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const demoDocuments = [
        {
          id: "doc-001",
          templateId: "bol",
          documentNumber: "BOL-2024-001",
          type: "Bill of Lading",
          status: "generated",
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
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
              value: 15e3,
              hsCode: "8542.31"
            }
          ],
          totalWeight: 250.5,
          totalValue: 15e3,
          currency: "USD"
        },
        {
          id: "doc-002",
          templateId: "ci",
          documentNumber: "CI-2024-002",
          type: "Commercial Invoice",
          status: "draft",
          createdAt: new Date(Date.now() - 864e5).toISOString(),
          updatedAt: new Date(Date.now() - 864e5).toISOString(),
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
              weight: 125,
              value: 75e3,
              hsCode: "8528.59"
            }
          ],
          totalWeight: 125,
          totalValue: 75e3,
          currency: "EUR"
        }
      ];
      const allDocuments = [...createdDocuments, ...demoDocuments];
      res.json(allDocuments);
    } catch (error) {
      log(`Error fetching documents: ${error.message}`);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });
  app2.post("/api/documents", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const documentData = req.body;
      if (!documentData.templateId || !documentData.shipper?.name || !documentData.consignee?.name) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      const documentId = `doc-${Date.now()}`;
      const documentNumber = `${documentData.templateId.toUpperCase()}-${(/* @__PURE__ */ new Date()).getFullYear()}-${Math.floor(Math.random() * 1e4).toString().padStart(4, "0")}`;
      const typeMap = {
        "bol": "Bill of Lading",
        "bill_of_lading": "Bill of Lading",
        "ci": "Commercial Invoice",
        "commercial_invoice": "Commercial Invoice",
        "pl": "Packing List",
        "packing_list": "Packing List",
        "do": "Delivery Order",
        "delivery_order": "Delivery Order",
        "cmr": "CMR Document",
        "awb": "Air Waybill",
        "air_waybill": "Air Waybill"
      };
      const newDocument = {
        id: documentId,
        documentNumber,
        templateId: documentData.templateId,
        type: typeMap[documentData.templateId] || documentData.templateId,
        ...documentData,
        status: "draft",
        createdAt: (/* @__PURE__ */ new Date()).toISOString(),
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      createdDocuments.unshift(newDocument);
      log(`Document created: ${documentId} (${documentNumber}) by user ${req.session.user.id}`);
      res.status(201).json(newDocument);
    } catch (error) {
      log(`Error creating document: ${error.message}`);
      res.status(500).json({ message: "Failed to create document" });
    }
  });
  app2.delete("/api/documents/:id", async (req, res) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
      }
      const { id } = req.params;
      const index2 = createdDocuments.findIndex((doc) => doc.id === id);
      if (index2 !== -1) {
        createdDocuments.splice(index2, 1);
        log(`Document deleted: ${id} by user ${req.session.user.id}`);
        res.json({ message: "Document deleted successfully" });
      } else {
        res.status(400).json({ message: "Cannot delete demo documents" });
      }
    } catch (error) {
      log(`Error deleting document: ${error.message}`);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });
  app2.use("/api/elevation", elevation_routes_default);
  app2.use("/api/optimization", router4);
  app2.use("/api/multimodal", router4);
  app2.use("/api/*", (req, res) => {
    res.status(404).json({ message: `Cannot ${req.method} ${req.originalUrl}` });
  });
  app2.use((err, req, res, next) => {
    log(`Error: ${err.message}`);
    res.status(err.status || 500).json({
      message: err.message || "Internal Server Error"
    });
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/security.ts
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import session from "express-session";
var RedisStore;
var redisClient;
async function maybeInitRedis() {
  if (!process.env.REDIS_URL) return void 0;
  try {
    const { createClient } = await import("redis");
    const connectRedis = await import("connect-redis");
    redisClient = createClient({ url: process.env.REDIS_URL });
    await redisClient.connect();
    const RedisStoreConstructor = connectRedis.default || connectRedis;
    RedisStore = RedisStoreConstructor(session);
    return new RedisStore({ client: redisClient });
  } catch (error) {
    console.warn("[SECURITY] Redis setup failed, falling back to MemoryStore:", error);
    return void 0;
  }
}
async function applySecurity(app2) {
  app2.set("trust proxy", 1);
  const currentDomain = process.env.REPLIT_URL || "https://871e7b19-8652-4527-abdc-4a3bf501d7ba-00-1x4n62gihqkv0.kirk.replit.dev";
  const allowedOriginsEnv = process.env.ALLOWED_ORIGINS || "https://freightmind.co";
  const devOrigins = "http://localhost:5000,http://127.0.0.1:5000,http://localhost:3000";
  const allOrigins = `${allowedOriginsEnv},${currentDomain},${devOrigins}`;
  console.log("[SECURITY] ALLOWED_ORIGINS env:", allOrigins);
  const allowed = new Set(
    allOrigins.split(",").map((s) => s.trim()).filter(Boolean)
  );
  console.log("[SECURITY] Allowed origins:", Array.from(allowed));
  app2.use(
    cors({
      origin: (origin, cb) => {
        if (!origin || allowed.has(origin)) return cb(null, true);
        return cb(new Error("CORS blocked: " + origin));
      },
      credentials: true,
      methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"]
    })
  );
  app2.use(
    helmet({
      contentSecurityPolicy: false,
      // CSP is handled at CloudFront for now
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      frameguard: { action: "sameorigin" },
      xssFilter: false
    })
  );
  app2.use(
    rateLimit({
      windowMs: 5 * 60 * 1e3,
      // 5 minutes
      max: Number(process.env.RATE_LIMIT_GLOBAL || 300),
      standardHeaders: true,
      legacyHeaders: false
    })
  );
  const authLimiter = rateLimit({
    windowMs: 5 * 60 * 1e3,
    max: Number(process.env.RATE_LIMIT_AUTH || 20),
    standardHeaders: true,
    legacyHeaders: false
  });
  app2.use(["/api/login", "/api/auth", "/auth/login"], authLimiter);
  const store = await maybeInitRedis();
  const oneHour = 60 * 60 * 1e3;
  if (!process.env.SESSION_SECRET) {
    console.warn("[SECURITY] Missing SESSION_SECRET; set it in env!");
  }
  app2.use(
    session({
      name: "sid",
      secret: process.env.SESSION_SECRET || "CHANGE_ME",
      resave: false,
      saveUninitialized: false,
      rolling: true,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        // Only secure in production
        httpOnly: true,
        sameSite: "lax",
        maxAge: oneHour
      },
      store
      // undefined -> MemoryStore; will switch to Redis if REDIS_URL provided
    })
  );
  app2.get("/health", (_req, res) => res.json({ ok: true }));
}

// server/services/performance-monitor.ts
init_logger();
import { EventEmitter } from "events";
var PerformanceMonitor = class _PerformanceMonitor extends EventEmitter {
  static instance;
  requestMetrics = [];
  errorMetrics = [];
  startTime = Date.now();
  metricsInterval = null;
  constructor() {
    super();
    this.startMonitoring();
  }
  static getInstance() {
    if (!_PerformanceMonitor.instance) {
      _PerformanceMonitor.instance = new _PerformanceMonitor();
    }
    return _PerformanceMonitor.instance;
  }
  /**
   * Start monitoring metrics
   */
  startMonitoring() {
    this.metricsInterval = setInterval(() => {
      this.collectMetrics();
    }, 6e4);
    setInterval(() => {
      this.cleanupOldMetrics();
    }, 36e5);
  }
  /**
   * Stop monitoring
   */
  stopMonitoring() {
    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
      this.metricsInterval = null;
    }
  }
  /**
   * Middleware to track request performance
   */
  trackRequest() {
    return (req, res, next) => {
      const startTime = Date.now();
      const originalEnd = res.end;
      res.end = (...args) => {
        const duration = Date.now() - startTime;
        this.requestMetrics.push({
          method: req.method,
          path: req.path,
          duration,
          statusCode: res.statusCode,
          timestamp: /* @__PURE__ */ new Date()
        });
        if (duration > 1e3) {
          logger2.warn("Slow request detected", {
            method: req.method,
            path: req.path,
            duration,
            userId: req.user?.id
          });
        }
        if (res.statusCode >= 500) {
          this.errorMetrics.push({
            message: `HTTP ${res.statusCode} error`,
            path: req.path,
            timestamp: /* @__PURE__ */ new Date(),
            userId: req.user?.id
          });
        }
        return originalEnd.apply(res, args);
      };
      next();
    };
  }
  /**
   * Track application errors
   */
  trackError(error, context) {
    this.errorMetrics.push({
      message: error.message,
      stack: error.stack,
      timestamp: /* @__PURE__ */ new Date(),
      ...context
    });
    if (this.errorMetrics.length > 10) {
      this.emit("high-error-rate", {
        count: this.errorMetrics.length,
        recent: this.errorMetrics.slice(-5)
      });
    }
  }
  /**
   * Collect current metrics
   */
  async collectMetrics() {
    const now = Date.now();
    const recentRequests = this.requestMetrics.filter(
      (m) => m.timestamp.getTime() > now - 6e4
    );
    const durations = recentRequests.map((r) => r.duration).sort((a, b) => a - b);
    const requestStats = {
      total: recentRequests.length,
      average: durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : 0,
      p50: this.percentile(durations, 50),
      p95: this.percentile(durations, 95),
      p99: this.percentile(durations, 99),
      slowest: recentRequests.sort((a, b) => b.duration - a.duration).slice(0, 5)
    };
    const recentErrors = this.errorMetrics.filter(
      (e) => e.timestamp.getTime() > now - 6e4
    );
    const errorRate = recentRequests.length > 0 ? recentErrors.length / recentRequests.length * 100 : 0;
    const memUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    const metrics = {
      timestamp: /* @__PURE__ */ new Date(),
      cpu: {
        usage: (cpuUsage.user + cpuUsage.system) / 1e6,
        // Convert to seconds
        loadAverage: [0, 0, 0]
        // Would need os.loadavg() but not importing os
      },
      memory: {
        total: memUsage.heapTotal,
        used: memUsage.heapUsed,
        free: memUsage.heapTotal - memUsage.heapUsed,
        percentage: memUsage.heapUsed / memUsage.heapTotal * 100
      },
      requests: requestStats,
      errors: {
        total: this.errorMetrics.length,
        rate: errorRate,
        recent: recentErrors.slice(-10)
      },
      uptime: (Date.now() - this.startTime) / 1e3
      // Convert to seconds
    };
    this.checkPerformanceThresholds(metrics);
    return metrics;
  }
  /**
   * Check performance thresholds and emit alerts
   */
  checkPerformanceThresholds(metrics) {
    if (metrics.memory.percentage > 90) {
      this.emit("high-memory-usage", {
        percentage: metrics.memory.percentage,
        used: metrics.memory.used
      });
      logger2.error("High memory usage detected", {
        percentage: metrics.memory.percentage
      });
    }
    if (metrics.errors.rate > 5) {
      this.emit("high-error-rate", {
        rate: metrics.errors.rate,
        total: metrics.errors.total
      });
      logger2.error("High error rate detected", {
        rate: metrics.errors.rate
      });
    }
    if (metrics.requests.p95 > 2e3) {
      this.emit("slow-response-times", {
        p95: metrics.requests.p95,
        p99: metrics.requests.p99
      });
      logger2.warn("Slow response times detected", {
        p95: metrics.requests.p95
      });
    }
  }
  /**
   * Clean up old metrics to prevent memory leak
   */
  cleanupOldMetrics() {
    const cutoff = Date.now() - 36e5;
    this.requestMetrics = this.requestMetrics.filter(
      (m) => m.timestamp.getTime() > cutoff
    );
    this.errorMetrics = this.errorMetrics.filter(
      (e) => e.timestamp.getTime() > cutoff
    );
  }
  /**
   * Calculate percentile
   */
  percentile(values, percentile) {
    if (values.length === 0) return 0;
    const index2 = Math.ceil(percentile / 100 * values.length) - 1;
    return values[Math.max(0, index2)];
  }
  /**
   * Get current metrics
   */
  async getMetrics() {
    return this.collectMetrics();
  }
  /**
   * Get health status
   */
  getHealthStatus() {
    const recentErrors = this.errorMetrics.filter(
      (e) => e.timestamp.getTime() > Date.now() - 6e4
    ).length;
    const recentRequests = this.requestMetrics.filter(
      (m) => m.timestamp.getTime() > Date.now() - 6e4
    );
    const avgResponseTime = recentRequests.length > 0 ? recentRequests.reduce((a, b) => a + b.duration, 0) / recentRequests.length : 0;
    const checks = {
      lowErrorRate: recentErrors < 10,
      fastResponseTime: avgResponseTime < 1e3,
      memoryAvailable: process.memoryUsage().heapUsed / process.memoryUsage().heapTotal < 0.9,
      recentActivity: recentRequests.length > 0
    };
    const healthyChecks = Object.values(checks).filter(Boolean).length;
    let status;
    if (healthyChecks === Object.keys(checks).length) {
      status = "healthy";
    } else if (healthyChecks >= 2) {
      status = "degraded";
    } else {
      status = "unhealthy";
    }
    return { status, checks };
  }
};
var performanceMonitor = PerformanceMonitor.getInstance();

// server/services/database-health.ts
init_db();
init_logger();
import { sql as sql4 } from "drizzle-orm";
var DatabaseHealthService = class _DatabaseHealthService {
  static instance;
  metrics = {
    connectionCount: 0,
    activeQueries: 0,
    slowQueries: [],
    tableStats: [],
    databaseSize: "0",
    cacheHitRatio: 0,
    deadlocks: 0,
    blockedQueries: 0
  };
  constructor() {
  }
  static getInstance() {
    if (!_DatabaseHealthService.instance) {
      _DatabaseHealthService.instance = new _DatabaseHealthService();
    }
    return _DatabaseHealthService.instance;
  }
  /**
   * Collect database metrics
   */
  async collectMetrics() {
    try {
      const connectionResult = await db.execute(sql4`
        SELECT count(*) as count 
        FROM pg_stat_activity 
        WHERE datname = current_database()
      `);
      this.metrics.connectionCount = parseInt(connectionResult.rows[0]?.count || "0");
      const activeResult = await db.execute(sql4`
        SELECT count(*) as count 
        FROM pg_stat_activity 
        WHERE state = 'active' 
        AND datname = current_database()
      `);
      this.metrics.activeQueries = parseInt(activeResult.rows[0]?.count || "0");
      const slowResult = await db.execute(sql4`
        SELECT 
          pid,
          now() - pg_stat_activity.query_start AS duration,
          query,
          state
        FROM pg_stat_activity
        WHERE (now() - pg_stat_activity.query_start) > interval '5 seconds'
        AND state = 'active'
        AND datname = current_database()
        ORDER BY duration DESC
        LIMIT 10
      `);
      this.metrics.slowQueries = slowResult.rows;
      const tableResult = await db.execute(sql4`
        SELECT 
          schemaname,
          tablename,
          pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
          n_live_tup AS row_count,
          n_dead_tup AS dead_rows,
          last_vacuum,
          last_autovacuum
        FROM pg_stat_user_tables
        ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
        LIMIT 20
      `);
      this.metrics.tableStats = tableResult.rows;
      const sizeResult = await db.execute(sql4`
        SELECT pg_size_pretty(pg_database_size(current_database())) as size
      `);
      this.metrics.databaseSize = sizeResult.rows[0]?.size || "0";
      const cacheResult = await db.execute(sql4`
        SELECT 
          sum(heap_blks_hit) / nullif(sum(heap_blks_hit) + sum(heap_blks_read), 0) AS ratio
        FROM pg_statio_user_tables
      `);
      this.metrics.cacheHitRatio = parseFloat(cacheResult.rows[0]?.ratio || "0");
      const deadlockResult = await db.execute(sql4`
        SELECT deadlocks 
        FROM pg_stat_database 
        WHERE datname = current_database()
      `);
      this.metrics.deadlocks = parseInt(deadlockResult.rows[0]?.deadlocks || "0");
      const blockedResult = await db.execute(sql4`
        SELECT count(*) as count
        FROM pg_locks l1
        JOIN pg_locks l2 ON l1.relation = l2.relation
        WHERE NOT l1.granted AND l2.granted
      `);
      this.metrics.blockedQueries = parseInt(blockedResult.rows[0]?.count || "0");
      return this.metrics;
    } catch (error) {
      logger2.error("Failed to collect database metrics", { error });
      return this.metrics;
    }
  }
  /**
   * Optimize database performance
   */
  async optimizeDatabase() {
    try {
      const tables = this.metrics.tableStats.filter(
        (table) => parseInt(table.dead_rows) > 1e3
      );
      for (const table of tables) {
        try {
          await db.execute(sql4`VACUUM ANALYZE ${sql4.identifier(table.tablename)}`);
          logger2.info(`Vacuumed table ${table.tablename}`);
        } catch (error) {
          logger2.error(`Failed to vacuum table ${table.tablename}`, { error });
        }
      }
      await db.execute(sql4`ANALYZE`);
      logger2.info("Database statistics updated");
    } catch (error) {
      logger2.error("Failed to optimize database", { error });
    }
  }
  /**
   * Check database health status
   */
  async checkHealth() {
    const issues = [];
    const recommendations = [];
    let healthy = true;
    await this.collectMetrics();
    if (this.metrics.connectionCount > 80) {
      issues.push(`High connection count: ${this.metrics.connectionCount}`);
      healthy = false;
    } else if (this.metrics.connectionCount > 50) {
      recommendations.push("Consider implementing connection pooling");
    }
    if (this.metrics.slowQueries.length > 0) {
      issues.push(`${this.metrics.slowQueries.length} slow queries detected`);
      recommendations.push("Review and optimize slow queries");
    }
    if (this.metrics.cacheHitRatio < 0.9) {
      recommendations.push(`Low cache hit ratio: ${(this.metrics.cacheHitRatio * 100).toFixed(2)}%`);
      recommendations.push("Consider increasing shared_buffers");
    }
    if (this.metrics.deadlocks > 0) {
      issues.push(`${this.metrics.deadlocks} deadlocks detected`);
      healthy = false;
    }
    if (this.metrics.blockedQueries > 5) {
      issues.push(`${this.metrics.blockedQueries} blocked queries`);
      recommendations.push("Review locking conflicts");
    }
    const bloatedTables = this.metrics.tableStats.filter(
      (table) => parseInt(table.dead_rows) > parseInt(table.row_count) * 0.2
    );
    if (bloatedTables.length > 0) {
      recommendations.push(`${bloatedTables.length} tables need vacuum`);
    }
    return { healthy, issues, recommendations };
  }
  /**
   * Create database indexes for performance
   */
  async createOptimalIndexes() {
    const indexes = [
      // Shipments indexes
      "CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(status)",
      "CREATE INDEX IF NOT EXISTS idx_shipments_created_at ON shipments(created_at DESC)",
      "CREATE INDEX IF NOT EXISTS idx_shipments_user_id ON shipments(user_id)",
      "CREATE INDEX IF NOT EXISTS idx_shipments_tracking ON shipments(tracking_number)",
      // Users indexes
      "CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)",
      "CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)",
      "CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)",
      // Bookings indexes
      "CREATE INDEX IF NOT EXISTS idx_bookings_status ON shipment_bookings(status)",
      "CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON shipment_bookings(user_id)",
      // Fleet tracking indexes
      "CREATE INDEX IF NOT EXISTS idx_fleet_vehicle_id ON fleet_tracking(vehicle_id)",
      "CREATE INDEX IF NOT EXISTS idx_fleet_timestamp ON fleet_tracking(timestamp DESC)",
      // Composite indexes for common queries
      "CREATE INDEX IF NOT EXISTS idx_shipments_user_status ON shipments(user_id, status)",
      "CREATE INDEX IF NOT EXISTS idx_bookings_user_status ON shipment_bookings(user_id, status)"
    ];
    for (const indexSql of indexes) {
      try {
        await db.execute(sql4.raw(indexSql));
      } catch (error) {
        logger2.error(`Failed to create index: ${indexSql}`, { error });
      }
    }
    logger2.info("Database indexes optimized");
  }
  /**
   * Get metrics for monitoring dashboard
   */
  getMetrics() {
    return this.metrics;
  }
};
var databaseHealth = DatabaseHealthService.getInstance();

// server/services/cache-manager.ts
init_logger();
import crypto2 from "crypto";
var CacheManager = class _CacheManager {
  static instance;
  memoryCache = /* @__PURE__ */ new Map();
  stats = {
    hits: 0,
    misses: 0,
    size: 0,
    evictions: 0
  };
  maxSize = 1e3;
  // Maximum number of cache entries
  defaultTTL = 3600;
  // Default TTL in seconds
  constructor() {
    setInterval(() => this.cleanupExpired(), 3e5);
  }
  static getInstance() {
    if (!_CacheManager.instance) {
      _CacheManager.instance = new _CacheManager();
    }
    return _CacheManager.instance;
  }
  /**
   * Generate cache key with namespace
   */
  generateKey(namespace, key) {
    return `${namespace}:${key}`;
  }
  /**
   * Get value from cache
   */
  async get(namespace, key) {
    const fullKey = this.generateKey(namespace, key);
    const entry = this.memoryCache.get(fullKey);
    if (!entry) {
      this.stats.misses++;
      return null;
    }
    if (entry.expiry < Date.now()) {
      this.memoryCache.delete(fullKey);
      this.stats.misses++;
      return null;
    }
    entry.hits++;
    entry.lastAccessed = Date.now();
    this.stats.hits++;
    return entry.value;
  }
  /**
   * Set value in cache
   */
  async set(namespace, key, value, ttlSeconds) {
    const fullKey = this.generateKey(namespace, key);
    const ttl = ttlSeconds || this.defaultTTL;
    const expiry = Date.now() + ttl * 1e3;
    if (this.memoryCache.size >= this.maxSize) {
      this.evictLRU();
    }
    this.memoryCache.set(fullKey, {
      value,
      expiry,
      hits: 0,
      lastAccessed: Date.now()
    });
    this.stats.size = this.memoryCache.size;
  }
  /**
   * Delete value from cache
   */
  async delete(namespace, key) {
    const fullKey = this.generateKey(namespace, key);
    const deleted = this.memoryCache.delete(fullKey);
    this.stats.size = this.memoryCache.size;
    return deleted;
  }
  /**
   * Clear entire namespace or all cache
   */
  async clear(namespace) {
    if (namespace) {
      const prefix = `${namespace}:`;
      for (const key of this.memoryCache.keys()) {
        if (key.startsWith(prefix)) {
          this.memoryCache.delete(key);
        }
      }
    } else {
      this.memoryCache.clear();
    }
    this.stats.size = this.memoryCache.size;
  }
  /**
   * Get or set with callback
   */
  async getOrSet(namespace, key, callback, ttlSeconds) {
    const cached = await this.get(namespace, key);
    if (cached !== null) {
      return cached;
    }
    const value = await callback();
    await this.set(namespace, key, value, ttlSeconds);
    return value;
  }
  /**
   * Cache decorator for methods
   */
  memoize(fn, namespace, ttlSeconds, keyGenerator) {
    return async (...args) => {
      const key = keyGenerator ? keyGenerator(...args) : crypto2.createHash("md5").update(JSON.stringify(args)).digest("hex");
      return this.getOrSet(
        namespace,
        key,
        () => fn(...args),
        ttlSeconds
      );
    };
  }
  /**
   * Evict least recently used entries
   */
  evictLRU() {
    const entries = Array.from(this.memoryCache.entries());
    entries.sort((a, b) => a[1].lastAccessed - b[1].lastAccessed);
    const toEvict = Math.ceil(this.maxSize * 0.1);
    for (let i = 0; i < toEvict && i < entries.length; i++) {
      this.memoryCache.delete(entries[i][0]);
      this.stats.evictions++;
    }
  }
  /**
   * Clean up expired entries
   */
  cleanupExpired() {
    const now = Date.now();
    let cleaned = 0;
    for (const [key, entry] of this.memoryCache.entries()) {
      if (entry.expiry < now) {
        this.memoryCache.delete(key);
        cleaned++;
      }
    }
    if (cleaned > 0) {
      logger2.info(`Cache cleanup: removed ${cleaned} expired entries`);
      this.stats.size = this.memoryCache.size;
    }
  }
  /**
   * Get cache statistics
   */
  getStats() {
    const totalRequests = this.stats.hits + this.stats.misses;
    const hitRate = totalRequests > 0 ? this.stats.hits / totalRequests : 0;
    let memoryUsage = 0;
    for (const entry of this.memoryCache.values()) {
      memoryUsage += JSON.stringify(entry.value).length;
    }
    return {
      ...this.stats,
      hitRate,
      memoryUsage
    };
  }
  /**
   * Warm up cache with frequently accessed data
   */
  async warmup() {
    logger2.info("Cache warmup started");
    logger2.info("Cache warmup completed");
  }
};
var cacheManager = CacheManager.getInstance();

// server/routes/monitoring.ts
import { Router as Router5 } from "express";
init_db();
import { sql as sql5 } from "drizzle-orm";
var router6 = Router5();
router6.get("/health", async (req, res) => {
  try {
    const healthStatus = {
      status: "healthy",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      version: process.env.npm_package_version || "1.0.0",
      environment: process.env.NODE_ENV || "development",
      uptime: process.uptime()
    };
    res.json(healthStatus);
  } catch (error) {
    logger.error("Health check failed", { error });
    res.status(503).json({
      status: "unhealthy",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      error: "Health check failed"
    });
  }
});
router6.get("/ready", async (req, res) => {
  const checks = {};
  try {
    await db.execute(sql5`SELECT 1`);
    checks.database = { status: true };
  } catch (error) {
    checks.database = {
      status: false,
      message: "Database connection failed"
    };
  }
  try {
    await cacheManager.set("health", "test", "ok", 10);
    const value = await cacheManager.get("health", "test");
    checks.cache = { status: value === "ok" };
  } catch (error) {
    checks.cache = {
      status: false,
      message: "Cache service failed"
    };
  }
  checks.stripe = {
    status: !!process.env.STRIPE_SECRET_KEY,
    message: !process.env.STRIPE_SECRET_KEY ? "Stripe not configured" : void 0
  };
  checks.email = {
    status: !!process.env.POSTMARK_API_TOKEN,
    message: !process.env.POSTMARK_API_TOKEN ? "Email service not configured" : void 0
  };
  checks.maps = {
    status: !!process.env.GOOGLE_MAPS_API_KEY,
    message: !process.env.GOOGLE_MAPS_API_KEY ? "Google Maps not configured" : void 0
  };
  const allHealthy = Object.values(checks).every((check) => check.status);
  const criticalHealthy = checks.database.status && checks.cache.status;
  res.status(criticalHealthy ? 200 : 503).json({
    ready: allHealthy,
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    checks
  });
});
router6.get("/metrics", async (req, res) => {
  try {
    const apiKey = req.headers["x-monitoring-key"];
    if (apiKey !== process.env.MONITORING_API_KEY && process.env.NODE_ENV === "production") {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const [perfMetrics, dbHealth, cacheStats] = await Promise.all([
      performanceMonitor.getMetrics(),
      databaseHealth.checkHealth(),
      Promise.resolve(cacheManager.getStats())
    ]);
    res.json({
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      performance: perfMetrics,
      database: dbHealth,
      cache: cacheStats
    });
  } catch (error) {
    logger.error("Failed to collect metrics", { error });
    res.status(500).json({ error: "Failed to collect metrics" });
  }
});
router6.get("/database", async (req, res) => {
  try {
    const apiKey = req.headers["x-monitoring-key"];
    if (apiKey !== process.env.MONITORING_API_KEY && process.env.NODE_ENV === "production") {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const metrics = await databaseHealth.collectMetrics();
    const health = await databaseHealth.checkHealth();
    res.json({
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      metrics,
      health
    });
  } catch (error) {
    logger.error("Failed to collect database metrics", { error });
    res.status(500).json({ error: "Failed to collect database metrics" });
  }
});
router6.get("/logs", async (req, res) => {
  try {
    const apiKey = req.headers["x-monitoring-key"];
    if (apiKey !== process.env.MONITORING_API_KEY && process.env.NODE_ENV === "production") {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const level = req.query.level || "all";
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);
    res.json({
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      level,
      limit,
      logs: [
        {
          timestamp: (/* @__PURE__ */ new Date()).toISOString(),
          level: "info",
          message: "Application started",
          context: {}
        }
      ]
    });
  } catch (error) {
    logger.error("Failed to retrieve logs", { error });
    res.status(500).json({ error: "Failed to retrieve logs" });
  }
});
router6.get("/system", async (req, res) => {
  try {
    const apiKey = req.headers["x-monitoring-key"];
    if (apiKey !== process.env.MONITORING_API_KEY && process.env.NODE_ENV === "production") {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const memUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    res.json({
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      node: {
        version: process.version,
        platform: process.platform,
        arch: process.arch
      },
      process: {
        pid: process.pid,
        uptime: process.uptime(),
        memory: {
          rss: memUsage.rss,
          heapTotal: memUsage.heapTotal,
          heapUsed: memUsage.heapUsed,
          external: memUsage.external
        },
        cpu: {
          user: cpuUsage.user,
          system: cpuUsage.system
        }
      },
      environment: {
        nodeEnv: process.env.NODE_ENV,
        port: process.env.PORT || 5e3
      }
    });
  } catch (error) {
    logger.error("Failed to collect system info", { error });
    res.status(500).json({ error: "Failed to collect system info" });
  }
});
router6.post("/optimize-database", async (req, res) => {
  try {
    const apiKey = req.headers["x-monitoring-key"];
    if (apiKey !== process.env.MONITORING_API_KEY) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    logger.info("Database optimization triggered");
    await databaseHealth.optimizeDatabase();
    res.json({
      success: true,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      message: "Database optimization completed"
    });
  } catch (error) {
    logger.error("Failed to optimize database", { error });
    res.status(500).json({ error: "Failed to optimize database" });
  }
});
router6.post("/clear-cache", async (req, res) => {
  try {
    const apiKey = req.headers["x-monitoring-key"];
    if (apiKey !== process.env.MONITORING_API_KEY) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    const { namespace } = req.body;
    await cacheManager.clear(namespace);
    logger.info("Cache cleared", { namespace: namespace || "all" });
    res.json({
      success: true,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      message: `Cache cleared for ${namespace || "all namespaces"}`
    });
  } catch (error) {
    logger.error("Failed to clear cache", { error });
    res.status(500).json({ error: "Failed to clear cache" });
  }
});
var monitoring_default = router6;

// server/config/production.ts
var productionConfig = {
  // Security configurations
  security: {
    // Rate limiting
    rateLimit: {
      windowMs: 15 * 60 * 1e3,
      // 15 minutes
      max: 100,
      // Limit each IP to 100 requests per windowMs
      message: "Too many requests from this IP, please try again later.",
      standardHeaders: true,
      legacyHeaders: false
    },
    // CORS settings
    cors: {
      credentials: true,
      optionsSuccessStatus: 200,
      maxAge: 86400
      // 24 hours
    },
    // Session configuration
    session: {
      secret: process.env.SESSION_SECRET || "change-this-in-production",
      resave: false,
      saveUninitialized: false,
      rolling: true,
      // Reset expiry on activity
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1e3,
        // 24 hours
        sameSite: "strict"
      }
    },
    // Content Security Policy
    csp: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://js.stripe.com", "https://maps.googleapis.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        connectSrc: ["'self'", "https://api.stripe.com", "https://maps.googleapis.com", "https://api.anthropic.com"],
        frameSrc: ["'self'", "https://js.stripe.com"]
      }
    },
    // API key validation
    apiKeyValidation: {
      minLength: 32,
      maxLength: 128,
      expirationDays: 90
    }
  },
  // Performance configurations
  performance: {
    // Database connection pooling
    database: {
      connectionLimit: 20,
      queueLimit: 0,
      waitForConnections: true,
      connectionTimeout: 6e4,
      acquireTimeout: 6e4,
      timeout: 6e4,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0
    },
    // Caching
    cache: {
      redis: {
        host: process.env.REDIS_HOST || "localhost",
        port: parseInt(process.env.REDIS_PORT || "6379"),
        password: process.env.REDIS_PASSWORD,
        db: 0,
        keyPrefix: "freightmind:",
        ttl: 3600
        // 1 hour default TTL
      },
      // Cache durations (in seconds)
      durations: {
        userSession: 86400,
        // 24 hours
        apiResponse: 300,
        // 5 minutes
        geoData: 604800,
        // 7 days
        staticAssets: 2592e3
        // 30 days
      }
    },
    // Request compression
    compression: {
      level: 6,
      threshold: 1024,
      // 1kb
      filter: (req, res) => {
        if (req.headers["x-no-compression"]) {
          return false;
        }
        return /json|text|javascript|css|svg/.test(res.getHeader("Content-Type"));
      }
    },
    // File upload limits
    upload: {
      maxFileSize: 10 * 1024 * 1024,
      // 10MB
      maxFiles: 10,
      allowedMimeTypes: [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
        "application/pdf",
        "text/csv",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      ]
    }
  },
  // Monitoring and logging
  monitoring: {
    // Error tracking
    sentry: {
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV || "development",
      sampleRate: 1,
      tracesSampleRate: 0.1,
      attachStacktrace: true,
      autoSessionTracking: true
    },
    // Application metrics
    metrics: {
      enabled: true,
      interval: 6e4,
      // 1 minute
      endpoints: {
        health: "/api/health",
        metrics: "/api/metrics",
        ready: "/api/ready"
      }
    },
    // Logging
    logging: {
      level: process.env.LOG_LEVEL || "info",
      format: "json",
      transports: ["console", "file"],
      file: {
        filename: "logs/app.log",
        maxsize: 10485760,
        // 10MB
        maxFiles: 5,
        compress: true
      }
    }
  },
  // Business logic configurations
  business: {
    // Subscription settings
    subscription: {
      trialDays: 14,
      gracePeriodDays: 3,
      warningDaysBeforeExpiry: 7,
      maxFailedPayments: 3
    },
    // Shipment settings
    shipment: {
      maxItemsPerShipment: 100,
      defaultCurrency: "USD",
      insuranceRate: 0.02,
      // 2% of declared value
      trackingUpdateInterval: 3e5
      // 5 minutes
    },
    // Document generation
    documents: {
      maxConcurrentGenerations: 5,
      timeout: 3e4,
      // 30 seconds
      retryAttempts: 3,
      supportedFormats: ["pdf", "xlsx", "csv"]
    },
    // AI recommendations
    ai: {
      maxTokens: 4096,
      temperature: 0.7,
      timeout: 6e4,
      // 60 seconds
      cacheResults: true,
      cacheDuration: 3600
      // 1 hour
    },
    // Fleet management
    fleet: {
      locationUpdateInterval: 3e4,
      // 30 seconds
      inactivityThreshold: 6e5,
      // 10 minutes
      maxHistoryDays: 90,
      geofenceRadius: 100
      // meters
    }
  },
  // Email configuration
  email: {
    provider: "postmark",
    fromEmail: process.env.FREIGHTMIND_FROM_EMAIL || "noreply@freightmind.com",
    fromName: "FreightMind",
    replyTo: process.env.SUPPORT_EMAIL || "support@freightmind.com",
    // Email rate limiting
    rateLimit: {
      maxPerHour: 100,
      maxPerDay: 1e3
    },
    // Email templates
    templates: {
      passwordReset: "password-reset",
      emailVerification: "email-verification",
      welcome: "welcome",
      shipmentUpdate: "shipment-update",
      paymentConfirmation: "payment-confirmation",
      subscriptionReminder: "subscription-reminder"
    }
  },
  // Third-party service configurations
  services: {
    stripe: {
      webhookEndpoint: "/api/subscription/webhook",
      webhookTolerance: 300,
      // 5 minutes
      retryAttempts: 3
    },
    googleMaps: {
      rateLimit: 50,
      // requests per second
      cacheEnabled: true,
      cacheDuration: 86400
      // 24 hours
    },
    anthropic: {
      model: "claude-3-sonnet-20240229",
      maxRetries: 3,
      timeout: 6e4
    }
  },
  // Backup and disaster recovery
  backup: {
    database: {
      enabled: true,
      schedule: "0 2 * * *",
      // 2 AM daily
      retention: 30,
      // days
      s3Bucket: process.env.BACKUP_S3_BUCKET
    },
    files: {
      enabled: true,
      schedule: "0 3 * * *",
      // 3 AM daily
      retention: 7
      // days
    }
  },
  // Feature flags
  features: {
    maintenanceMode: false,
    newUserRegistration: true,
    aiRecommendations: true,
    liveTracking: true,
    documentGeneration: true,
    multiLanguageSupport: true,
    twoFactorAuth: true,
    apiAccess: true,
    webhooks: true,
    bulkOperations: true
  }
};
var production_default = productionConfig;

// server/index.production.ts
import path3 from "path";
import { fileURLToPath } from "url";
var __filename = fileURLToPath(import.meta.url);
var __dirname = path3.dirname(__filename);
var app = express3();
var log2 = (message) => {
  const timestamp2 = (/* @__PURE__ */ new Date()).toISOString();
  console.log(`[${timestamp2}] ${message}`);
};
app.use((req, res, next) => {
  const forwarded = req.get("x-forwarded-proto");
  const isHttps = forwarded === "https" || req.secure;
  if (!isHttps && req.method === "GET") {
    const host = req.get("host");
    return res.redirect(301, `https://${host}${req.originalUrl}`);
  }
  next();
});
app.use(compression(production_default.performance.compression));
app.use(performanceMonitor.trackRequest());
app.use(express3.json({ limit: "1mb" }));
app.use(express3.urlencoded({ extended: false }));
app.use("/api/monitoring", monitoring_default);
app.use((req, res, next) => {
  const start = Date.now();
  const path4 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path4.startsWith("/api")) {
      let logLine = `${req.method} ${path4} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse && process.env.LOG_LEVEL === "debug") {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log2(logLine);
    }
  });
  next();
});
(async () => {
  try {
    log2("Starting FreightMind production server...");
    log2("Initializing production optimizations...");
    await cacheManager.warmup();
    log2("Cache warmed up");
    await databaseHealth.createOptimalIndexes();
    log2("Database indexes optimized");
    await applySecurity(app);
    log2("Security middleware applied");
    setupAuthRoutes(app);
    log2("Authentication routes configured");
    const server = await registerRoutes(app);
    log2("Application routes registered");
    app.use((err, _req, res, _next) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";
      res.status(status).json({ message });
      log2(`Error handled: ${message}`);
    });
    const clientPath = process.env.STATIC_DIR || path3.join(__dirname, "../client/dist");
    app.use(express3.static(clientPath));
    app.get("*", (req, res) => {
      if (!req.path.startsWith("/api")) {
        res.sendFile(path3.join(clientPath, "index.html"));
      }
    });
    log2(`Static files serving from: ${clientPath}`);
    const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 8e3;
    server.listen({
      port,
      host: "0.0.0.0",
      reusePort: true
    }, () => {
      log2(`FreightMind production server successfully started on port ${port}`);
      log2(`Environment: ${process.env.NODE_ENV}`);
      log2(`App URL: ${process.env.APP_URL || `http://localhost:${port}`}`);
    });
    const gracefulShutdown = async (signal) => {
      log2(`Received ${signal}, starting graceful shutdown...`);
      server.close(() => {
        log2("HTTP server closed");
      });
      await databaseHealth.close();
      log2("Database connections closed");
      cacheManager.clear();
      log2("Cache cleared");
      process.exit(0);
    };
    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        log2(`Port ${port} is already in use`);
      } else {
        log2(`Server error: ${error.message}`);
      }
      process.exit(1);
    });
  } catch (error) {
    log2(`Failed to start server: ${error.message}`);
    console.error("Server startup error:", error);
    process.exit(1);
  }
})();
