import { pgTable, serial, text, integer, timestamp, decimal, boolean, varchar } from 'drizzle-orm/pg-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { relations } from 'drizzle-orm';
import { z } from 'zod';

// Driver profiles for mobile app users
export const driverProfiles = pgTable('driver_profiles', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  driverLicenseNumber: varchar('driver_license_number', { length: 50 }).notNull(),
  phoneNumber: varchar('phone_number', { length: 20 }).notNull().unique(),
  vehicleId: integer('vehicle_id').references(() => vehicles.id),
  status: varchar('status', { length: 20 }).notNull().default('offline'), // offline, online, driving, break
  isActive: boolean('is_active').notNull().default(true),
  lastLocationUpdate: timestamp('last_location_update'),
  registrationCode: varchar('registration_code', { length: 8 }).unique(), // For mobile app pairing
  registrationCodeExpiry: timestamp('registration_code_expiry'),
  deviceId: varchar('device_id', { length: 255 }), // Mobile device identifier
  fcmToken: varchar('fcm_token', { length: 255 }), // For push notifications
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
  status: varchar('status', { length: 20 }).notNull().default('active'), // active, completed, interrupted
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

// Mobile app sessions for security and analytics
export const driverSessions = pgTable('driver_sessions', {
  id: serial('id').primaryKey(),
  driverId: integer('driver_id').references(() => driverProfiles.id).notNull(),
  sessionToken: varchar('session_token', { length: 255 }).notNull().unique(),
  deviceInfo: text('device_info'), // JSON with device details
  appVersion: varchar('app_version', { length: 20 }),
  loginTime: timestamp('login_time').notNull(),
  lastActivity: timestamp('last_activity').notNull(),
  logoutTime: timestamp('logout_time'),
  ipAddress: varchar('ip_address', { length: 45 }),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// Driver notifications and alerts
export const driverNotifications = pgTable('driver_notifications', {
  id: serial('id').primaryKey(),
  driverId: integer('driver_id').references(() => driverProfiles.id).notNull(),
  type: varchar('type', { length: 50 }).notNull(), // route_update, emergency, system, delivery
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  priority: varchar('priority', { length: 20 }).notNull().default('normal'), // low, normal, high, urgent
  isRead: boolean('is_read').notNull().default(false),
  readAt: timestamp('read_at'),
  actionRequired: boolean('action_required').notNull().default(false),
  actionData: text('action_data'), // JSON with action details
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

// Relations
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

// Validation schemas
export const driverProfileInsertSchema = createInsertSchema(driverProfiles, {
  phoneNumber: (schema) => schema.regex(/^\+?[1-9]\d{1,14}$/, "Valid phone number required"),
  driverLicenseNumber: (schema) => schema.min(5, "License number must be at least 5 characters"),
  status: (schema) => schema.refine(val => ['offline', 'online', 'driving', 'break'].includes(val))
});

export const driverLocationInsertSchema = createInsertSchema(driverLocationHistory, {
  latitude: (schema) => schema.refine(val => parseFloat(val as string) >= -90 && parseFloat(val as string) <= 90),
  longitude: (schema) => schema.refine(val => parseFloat(val as string) >= -180 && parseFloat(val as string) <= 180)
});

export const driverShiftInsertSchema = createInsertSchema(driverShifts);
export const driverSessionInsertSchema = createInsertSchema(driverSessions);
export const driverNotificationInsertSchema = createInsertSchema(driverNotifications);

const driverProfileSelectSchema = createSelectSchema(driverProfiles);
const driverLocationSelectSchema = createSelectSchema(driverLocationHistory);
const driverShiftSelectSchema = createSelectSchema(driverShifts);
const driverSessionSelectSchema = createSelectSchema(driverSessions);
const driverNotificationSelectSchema = createSelectSchema(driverNotifications);

export type DriverProfile = z.infer<typeof driverProfileSelectSchema>;
export type DriverLocation = z.infer<typeof driverLocationSelectSchema>;
export type DriverShift = z.infer<typeof driverShiftSelectSchema>;
export type DriverSession = z.infer<typeof driverSessionSelectSchema>;
export type DriverNotification = z.infer<typeof driverNotificationSelectSchema>;

// Note: Import references for users and vehicles tables
// These should be imported from the main schema file
declare const users: any;
declare const vehicles: any;