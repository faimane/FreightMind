/**
 * Driver location tracking database schema
 * 
 * This file defines the database tables and relationships for the
 * battery-efficient driver location tracking system
 */

import { pgTable, serial, text, timestamp, boolean, integer, jsonb, varchar, decimal, index } from 'drizzle-orm/pg-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { relations } from 'drizzle-orm';
import { z } from 'zod';
import { users } from '@shared/schema';

/**
 * Driver locations table - stores position history for all drivers
 */
export const driverLocations = pgTable('driver_locations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  latitude: decimal('latitude', { precision: 10, scale: 7 }).notNull(),
  longitude: decimal('longitude', { precision: 10, scale: 7 }).notNull(),
  accuracy: decimal('accuracy', { precision: 10, scale: 2 }),
  altitude: decimal('altitude', { precision: 10, scale: 2 }),
  heading: decimal('heading', { precision: 5, scale: 2 }),
  speed: decimal('speed', { precision: 5, scale: 2 }),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  batteryLevel: decimal('battery_level', { precision: 4, scale: 3 }),
  deviceId: varchar('device_id', { length: 255 }),
  locationSource: varchar('location_source', { length: 50 }).default('gps'),
  locationConfidence: varchar('location_confidence', { length: 10 }).default('high'),
  metadataJson: jsonb('metadata_json'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index('driver_locations_user_id_idx').on(table.userId),
    timestampIdx: index('driver_locations_timestamp_idx').on(table.timestamp),
    deviceIdIdx: index('driver_locations_device_id_idx').on(table.deviceId),
  }
});

/**
 * Driver devices table - stores registered tracking devices
 */
export const driverDevices = pgTable('driver_devices', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  deviceId: varchar('device_id', { length: 255 }).notNull(),
  deviceName: varchar('device_name', { length: 255 }),
  deviceType: varchar('device_type', { length: 50 }),
  browserName: varchar('browser_name', { length: 100 }),
  osName: varchar('os_name', { length: 100 }),
  lastActiveAt: timestamp('last_active_at').defaultNow().notNull(),
  registeredAt: timestamp('registered_at').defaultNow().notNull(),
  isLocationTrackingEnabled: boolean('is_location_tracking_enabled').default(false),
  activationToken: varchar('activation_token', { length: 255 }),
  activationTokenExpiry: timestamp('activation_token_expiry'),
  activatedAt: timestamp('activated_at'),
  metadataJson: jsonb('metadata_json'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index('driver_devices_user_id_idx').on(table.userId),
    deviceIdIdx: index('driver_devices_device_id_idx').on(table.deviceId),
    tokenIdx: index('driver_devices_activation_token_idx').on(table.activationToken),
  }
});

/**
 * Driver location events table - stores significant location events
 */
export const driverLocationEvents = pgTable('driver_location_events', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id),
  deviceId: varchar('device_id', { length: 255 }),
  eventType: varchar('event_type', { length: 50 }).notNull(),
  latitude: decimal('latitude', { precision: 10, scale: 7 }),
  longitude: decimal('longitude', { precision: 10, scale: 7 }),
  shipmentId: integer('shipment_id'),
  eventData: jsonb('event_data'),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => {
  return {
    userIdIdx: index('driver_location_events_user_id_idx').on(table.userId),
    eventTypeIdx: index('driver_location_events_event_type_idx').on(table.eventType),
    timestampIdx: index('driver_location_events_timestamp_idx').on(table.timestamp),
    shipmentIdIdx: index('driver_location_events_shipment_id_idx').on(table.shipmentId),
  }
});

// Define relationships
export const driverLocationsRelations = relations(driverLocations, ({ one }) => ({
  user: one(users, {
    fields: [driverLocations.userId],
    references: [users.id],
  }),
}));

export const driverDevicesRelations = relations(driverDevices, ({ one }) => ({
  user: one(users, {
    fields: [driverDevices.userId],
    references: [users.id],
  }),
}));

export const driverLocationEventsRelations = relations(driverLocationEvents, ({ one }) => ({
  user: one(users, {
    fields: [driverLocationEvents.userId],
    references: [users.id],
  }),
}));

// Zod schemas for validation
export const driverLocationsInsertSchema = createInsertSchema(driverLocations, {
  latitude: (schema) => schema.refine(val => Number(val) >= -90 && Number(val) <= 90, "Latitude must be between -90 and 90"),
  longitude: (schema) => schema.refine(val => Number(val) >= -180 && Number(val) <= 180, "Longitude must be between -180 and 180"),
});
export type DriverLocationInsert = z.infer<typeof driverLocationsInsertSchema>;
export const driverLocationsSelectSchema = createSelectSchema(driverLocations);
export type DriverLocation = z.infer<typeof driverLocationsSelectSchema>;

export const driverDevicesInsertSchema = createInsertSchema(driverDevices);
export type DriverDeviceInsert = z.infer<typeof driverDevicesInsertSchema>;
export const driverDevicesSelectSchema = createSelectSchema(driverDevices);
export type DriverDevice = z.infer<typeof driverDevicesSelectSchema>;

export const driverLocationEventsInsertSchema = createInsertSchema(driverLocationEvents);
export type DriverLocationEventInsert = z.infer<typeof driverLocationEventsInsertSchema>;
export const driverLocationEventsSelectSchema = createSelectSchema(driverLocationEvents);
export type DriverLocationEvent = z.infer<typeof driverLocationEventsSelectSchema>;