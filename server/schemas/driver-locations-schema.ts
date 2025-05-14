/**
 * Schema definitions for driver location tracking
 */

import { pgTable, serial, integer, varchar, text, timestamp, boolean, jsonb, doublePrecision } from 'drizzle-orm/pg-core';
import { users } from '@shared/schema';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

/**
 * Table for storing driver location data
 */
export const driverLocations = pgTable('driver_locations', {
  id: serial('id').primaryKey(),
  driverId: integer('driver_id').notNull().references(() => users.id),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),
  accuracy: integer('accuracy'),
  rawData: jsonb('raw_data'),
  source: varchar('source', { length: 20 }).notNull().default('api'),
  confidence: varchar('confidence', { length: 20 }).notNull().default('low'),
  timestamp: timestamp('timestamp').notNull().defaultNow()
});

/**
 * Table for storing driver devices
 */
export const driverDevices = pgTable('driver_devices', {
  id: serial('id').primaryKey(),
  driverId: integer('driver_id').notNull().references(() => users.id),
  deviceId: varchar('device_id', { length: 255 }).notNull(),
  deviceName: varchar('device_name', { length: 255 }).notNull(),
  deviceType: varchar('device_type', { length: 50 }).notNull(),
  browserName: varchar('browser_name', { length: 100 }),
  osName: varchar('os_name', { length: 100 }).notNull(),
  isLocationTrackingEnabled: boolean('is_location_tracking_enabled').notNull().default(false),
  lastActiveAt: timestamp('last_active_at').notNull().defaultNow(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
});

/**
 * Table for tracking driver location-based events
 */
export const driverLocationEvents = pgTable('driver_location_events', {
  id: serial('id').primaryKey(),
  driverId: integer('driver_id').notNull().references(() => users.id),
  shipmentId: integer('shipment_id').references(() => users.id),
  eventType: varchar('event_type', { length: 50 }).notNull(),
  eventData: jsonb('event_data'),
  processed: boolean('processed').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow()
});

// Zod schemas for validation
export const driverLocationsInsertSchema = createInsertSchema(driverLocations);
export const driverLocationsSelectSchema = createSelectSchema(driverLocations);

export const driverDevicesInsertSchema = createInsertSchema(driverDevices);
export const driverDevicesSelectSchema = createSelectSchema(driverDevices);

export const driverLocationEventsInsertSchema = createInsertSchema(driverLocationEvents);
export const driverLocationEventsSelectSchema = createSelectSchema(driverLocationEvents);

// TypeScript types
export type DriverLocationInsert = z.infer<typeof driverLocationsInsertSchema>;
export type DriverLocation = z.infer<typeof driverLocationsSelectSchema>;

export type DriverDeviceInsert = z.infer<typeof driverDevicesInsertSchema>;
export type DriverDevice = z.infer<typeof driverDevicesSelectSchema>;

export type DriverLocationEventInsert = z.infer<typeof driverLocationEventsInsertSchema>;
export type DriverLocationEvent = z.infer<typeof driverLocationEventsSelectSchema>;