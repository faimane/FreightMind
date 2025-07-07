
/**
 * Data cleanup service for managing location data retention
 */

import { db } from "../../db";
import { driverLocations, driverLocationEvents } from "../schemas/driver-locations-schema";
import { lte } from "drizzle-orm";
import { logger } from "../middleware/logger";

/**
 * Clean up old location data based on retention policies
 */
export async function cleanupOldLocationData(): Promise<void> {
  try {
    // Define retention periods
    const LOCATION_RETENTION_DAYS = 90; // Keep 90 days of location data
    const EVENT_RETENTION_DAYS = 365; // Keep 1 year of events
    
    const locationCutoff = new Date();
    locationCutoff.setDate(locationCutoff.getDate() - LOCATION_RETENTION_DAYS);
    
    const eventCutoff = new Date();
    eventCutoff.setDate(eventCutoff.getDate() - EVENT_RETENTION_DAYS);

    // Delete old location records
    const deletedLocations = await db
      .delete(driverLocations)
      .where(lte(driverLocations.timestamp, locationCutoff))
      .returning({ id: driverLocations.id });

    // Delete old event records
    const deletedEvents = await db
      .delete(driverLocationEvents)
      .where(lte(driverLocationEvents.timestamp, eventCutoff))
      .returning({ id: driverLocationEvents.id });

    logger.info(`Data cleanup completed`, {
      deletedLocations: deletedLocations.length,
      deletedEvents: deletedEvents.length,
      locationCutoff: locationCutoff.toISOString(),
      eventCutoff: eventCutoff.toISOString(),
    });

  } catch (error) {
    logger.error(`Error during data cleanup`, {
      error: error.message,
    });
  }
}

/**
 * Archive old data instead of deleting (alternative approach)
 */
export async function archiveOldLocationData(): Promise<void> {
  try {
    const ARCHIVE_CUTOFF_DAYS = 30;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - ARCHIVE_CUTOFF_DAYS);

    // Update old records to mark as archived
    const archivedCount = await db
      .update(driverLocations)
      .set({ 
        metadataJson: { archived: true, archivedAt: new Date() }
      })
      .where(lte(driverLocations.timestamp, cutoffDate));

    logger.info(`Archived old location data`, {
      archivedCount,
      cutoffDate: cutoffDate.toISOString(),
    });

  } catch (error) {
    logger.error(`Error during data archiving`, {
      error: error.message,
    });
  }
}
