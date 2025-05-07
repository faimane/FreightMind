import { db } from "../../db";
import { sql } from "drizzle-orm";
import logger from "./logger";

interface RoutePoint {
  lat: number;
  lng: number;
}

interface RouteSegment {
  id?: number;
  originLat: number;
  originLng: number;
  destinationLat: number;
  destinationLng: number;
  routePoints: RoutePoint[];
  distanceMeters: number;
  durationSeconds: number;
  createdAt?: Date;
  expiresAt: Date;
}

// Cache configuration
const ROUTE_CACHE_EXPIRY_DAYS = 90; // How long to keep routes in the cache
const COORDINATE_PRECISION = 6; // Decimal places for coordinate comparison
const MATCH_TOLERANCE = 0.001; // Tolerance for coordinate matches (about 100m)

/**
 * Service for caching and retrieving route data to minimize Google Maps API usage
 */
export const routeCacheService = {
  /**
   * Store a route segment in the cache
   * @param segment The route segment to store
   * @returns The ID of the stored segment
   */
  async storeRouteSegment(segment: Omit<RouteSegment, 'id' | 'createdAt' | 'expiresAt'>): Promise<number> {
    try {
      // Set expiration date
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + ROUTE_CACHE_EXPIRY_DAYS);
      
      // Insert into database
      const result = await db.execute(sql`
        INSERT INTO route_segment_cache (
          origin_lat, origin_lng, destination_lat, destination_lng,
          route_points, distance_meters, duration_seconds, expires_at
        ) VALUES (
          ${segment.originLat.toFixed(COORDINATE_PRECISION)},
          ${segment.originLng.toFixed(COORDINATE_PRECISION)},
          ${segment.destinationLat.toFixed(COORDINATE_PRECISION)},
          ${segment.destinationLng.toFixed(COORDINATE_PRECISION)},
          ${JSON.stringify(segment.routePoints)},
          ${segment.distanceMeters},
          ${segment.durationSeconds},
          ${expiresAt.toISOString()}
        ) RETURNING id
      `);
      
      if (result.rows.length > 0) {
        const id = result.rows[0].id;
        logger.debug("Stored route segment in cache", { id });
        return id;
      }
      
      throw new Error("Failed to store route segment");
    } catch (error) {
      logger.error("Error storing route segment in cache", { error });
      throw error;
    }
  },
  
  /**
   * Find a cached route segment that approximately matches the provided coordinates
   * @param originLat Origin latitude
   * @param originLng Origin longitude
   * @param destinationLat Destination latitude
   * @param destinationLng Destination longitude
   * @returns The matching route segment or null if not found
   */
  async findRouteSegment(
    originLat: number,
    originLng: number,
    destinationLat: number,
    destinationLng: number
  ): Promise<RouteSegment | null> {
    try {
      // Use a bounding box query for efficiency, then filter for more precise matches
      const result = await db.execute(sql`
        SELECT 
          id, origin_lat, origin_lng, destination_lat, destination_lng,
          route_points, distance_meters, duration_seconds, created_at, expires_at
        FROM route_segment_cache
        WHERE
          origin_lat BETWEEN ${(originLat - MATCH_TOLERANCE).toFixed(COORDINATE_PRECISION)} AND ${(originLat + MATCH_TOLERANCE).toFixed(COORDINATE_PRECISION)}
          AND origin_lng BETWEEN ${(originLng - MATCH_TOLERANCE).toFixed(COORDINATE_PRECISION)} AND ${(originLng + MATCH_TOLERANCE).toFixed(COORDINATE_PRECISION)}
          AND destination_lat BETWEEN ${(destinationLat - MATCH_TOLERANCE).toFixed(COORDINATE_PRECISION)} AND ${(destinationLat + MATCH_TOLERANCE).toFixed(COORDINATE_PRECISION)}
          AND destination_lng BETWEEN ${(destinationLng - MATCH_TOLERANCE).toFixed(COORDINATE_PRECISION)} AND ${(destinationLng + MATCH_TOLERANCE).toFixed(COORDINATE_PRECISION)}
          AND expires_at > NOW()
        ORDER BY created_at DESC
        LIMIT 1
      `);
      
      if (result.rows.length > 0) {
        const row = result.rows[0];
        logger.debug("Found matching route segment in cache", { id: row.id });
        
        return {
          id: row.id,
          originLat: parseFloat(row.origin_lat),
          originLng: parseFloat(row.origin_lng),
          destinationLat: parseFloat(row.destination_lat),
          destinationLng: parseFloat(row.destination_lng),
          routePoints: row.route_points,
          distanceMeters: row.distance_meters,
          durationSeconds: row.duration_seconds,
          createdAt: new Date(row.created_at),
          expiresAt: new Date(row.expires_at)
        };
      }
      
      logger.debug("No matching route segment found in cache", {
        origin: `${originLat.toFixed(COORDINATE_PRECISION)},${originLng.toFixed(COORDINATE_PRECISION)}`,
        destination: `${destinationLat.toFixed(COORDINATE_PRECISION)},${destinationLng.toFixed(COORDINATE_PRECISION)}`
      });
      
      return null;
    } catch (error) {
      logger.error("Error finding route segment in cache", { error });
      return null;
    }
  },
  
  /**
   * Get a route segment by ID
   * @param id The route segment ID
   * @returns The route segment or null if not found
   */
  async getRouteSegmentById(id: number): Promise<RouteSegment | null> {
    try {
      const result = await db.execute(sql`
        SELECT 
          id, origin_lat, origin_lng, destination_lat, destination_lng,
          route_points, distance_meters, duration_seconds, created_at, expires_at
        FROM route_segment_cache
        WHERE id = ${id}
      `);
      
      if (result.rows.length > 0) {
        const row = result.rows[0];
        return {
          id: row.id,
          originLat: parseFloat(row.origin_lat),
          originLng: parseFloat(row.origin_lng),
          destinationLat: parseFloat(row.destination_lat),
          destinationLng: parseFloat(row.destination_lng),
          routePoints: row.route_points,
          distanceMeters: row.distance_meters,
          durationSeconds: row.duration_seconds,
          createdAt: new Date(row.created_at),
          expiresAt: new Date(row.expires_at)
        };
      }
      
      return null;
    } catch (error) {
      logger.error("Error getting route segment by ID", { id, error });
      return null;
    }
  },
  
  /**
   * Clean up expired route segments from the cache
   * @returns The number of segments removed
   */
  async cleanupExpiredRoutes(): Promise<number> {
    try {
      const result = await db.execute(sql`
        DELETE FROM route_segment_cache
        WHERE expires_at < NOW()
        RETURNING id
      `);
      
      const removedCount = result.rows.length;
      if (removedCount > 0) {
        logger.info("Cleaned up expired route segments", { removedCount });
      }
      
      return removedCount;
    } catch (error) {
      logger.error("Error cleaning up expired route segments", { error });
      return 0;
    }
  }
};