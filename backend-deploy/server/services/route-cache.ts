import { pool } from '../../db';
import axios from 'axios';

const ROUTE_CACHE_EXPIRY_DAYS = 14; // Cache lifetime in days
const COORDINATE_PRECISION = 4; // Decimal places for coordinate comparison
const MAX_DISTANCE_DIFF = 0.001; // ~110 meters at the equator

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

/**
 * Service for caching route data between locations to reduce Google Maps API costs
 */
export const routeCacheService = {
  /**
   * Store a route segment in the cache
   * @param segment The route segment to store
   * @returns The ID of the stored segment
   */
  async storeRouteSegment(segment: Omit<RouteSegment, 'id' | 'createdAt' | 'expiresAt'>): Promise<number> {
    try {
      const client = await pool.connect();
      try {
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + ROUTE_CACHE_EXPIRY_DAYS);
        
        const result = await client.query(
          `INSERT INTO route_segments (
            origin_lat, origin_lng, destination_lat, destination_lng,
            route_points, distance_meters, duration_seconds, expires_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
          [
            segment.originLat,
            segment.originLng,
            segment.destinationLat,
            segment.destinationLng,
            JSON.stringify(segment.routePoints),
            segment.distanceMeters,
            segment.durationSeconds,
            expiryDate
          ]
        );
        
        return result.rows[0].id;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('[route-cache] Error storing route segment:', error);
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
      const client = await pool.connect();
      try {
        // Round coordinates to specified precision
        const oLat = parseFloat(originLat.toFixed(COORDINATE_PRECISION));
        const oLng = parseFloat(originLng.toFixed(COORDINATE_PRECISION));
        const dLat = parseFloat(destinationLat.toFixed(COORDINATE_PRECISION));
        const dLng = parseFloat(destinationLng.toFixed(COORDINATE_PRECISION));
        
        // Find approximate matches (within a small distance)
        const result = await client.query(
          `SELECT 
            id, origin_lat, origin_lng, destination_lat, destination_lng,
            route_points, distance_meters, duration_seconds, created_at, expires_at
          FROM route_segments
          WHERE 
            ABS(origin_lat - $1) < $5 AND ABS(origin_lng - $2) < $5 AND
            ABS(destination_lat - $3) < $5 AND ABS(destination_lng - $4) < $5 AND
            expires_at > NOW()
          ORDER BY created_at DESC
          LIMIT 1`,
          [oLat, oLng, dLat, dLng, MAX_DISTANCE_DIFF]
        );
        
        if (result.rowCount === 0) {
          return null;
        }
        
        // Map the DB result to our interface
        const row = result.rows[0];
        return {
          id: row.id,
          originLat: row.origin_lat,
          originLng: row.origin_lng,
          destinationLat: row.destination_lat,
          destinationLng: row.destination_lng,
          routePoints: row.route_points,
          distanceMeters: row.distance_meters,
          durationSeconds: row.duration_seconds,
          createdAt: row.created_at,
          expiresAt: row.expires_at
        };
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('[route-cache] Error finding route segment:', error);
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
      const client = await pool.connect();
      try {
        const result = await client.query(
          `SELECT 
            id, origin_lat, origin_lng, destination_lat, destination_lng,
            route_points, distance_meters, duration_seconds, created_at, expires_at
          FROM route_segments
          WHERE id = $1`,
          [id]
        );
        
        if (result.rowCount === 0) {
          return null;
        }
        
        // Map the DB result to our interface
        const row = result.rows[0];
        return {
          id: row.id,
          originLat: row.origin_lat,
          originLng: row.origin_lng,
          destinationLat: row.destination_lat,
          destinationLng: row.destination_lng,
          routePoints: row.route_points,
          distanceMeters: row.distance_meters,
          durationSeconds: row.duration_seconds,
          createdAt: row.created_at,
          expiresAt: row.expires_at
        };
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('[route-cache] Error getting route segment by ID:', error);
      return null;
    }
  },
  
  /**
   * Find route directions between two points
   * Uses cache if available, otherwise calls Google Maps API and caches result
   * 
   * @param originLat Origin latitude
   * @param originLng Origin longitude
   * @param destinationLat Destination latitude
   * @param destinationLng Destination longitude
   * @returns Route data or null if route planning failed
   */
  async getRouteDirections(
    originLat: number,
    originLng: number,
    destinationLat: number,
    destinationLng: number
  ): Promise<RouteSegment | null> {
    try {
      // Check cache first
      const cachedRoute = await this.findRouteSegment(
        originLat,
        originLng,
        destinationLat,
        destinationLng
      );
      
      if (cachedRoute) {
        console.log('[route-cache] Cache hit for route segment');
        return cachedRoute;
      }
      
      console.log('[route-cache] Cache miss for route segment, calling Google API');
      
      // No cache hit, call Google Maps API
      const apiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        throw new Error('GOOGLE_MAPS_API_KEY is not set');
      }
      
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${originLat},${originLng}&destination=${destinationLat},${destinationLng}&key=${apiKey}`;
      const response = await axios.get(url);
      
      if (response.data.status !== 'OK' || !response.data.routes || response.data.routes.length === 0) {
        console.warn(`[route-cache] Google API error: ${response.data.status} for route planning`);
        return null;
      }
      
      const route = response.data.routes[0];
      const leg = route.legs[0];
      
      // Extract the polyline points for the route
      const routePoints: RoutePoint[] = this.decodePolyline(route.overview_polyline.points);
      
      // Create and store the route segment
      const segment: Omit<RouteSegment, 'id' | 'createdAt' | 'expiresAt'> = {
        originLat,
        originLng,
        destinationLat,
        destinationLng,
        routePoints,
        distanceMeters: leg.distance.value,
        durationSeconds: leg.duration.value
      };
      
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + ROUTE_CACHE_EXPIRY_DAYS);
      
      const id = await this.storeRouteSegment(segment);
      
      return {
        ...segment,
        id,
        expiresAt: expiryDate
      };
    } catch (error) {
      console.error('[route-cache] Error getting route directions:', error);
      return null;
    }
  },
  
  /**
   * Clean up expired route segments from the cache
   * @returns The number of segments removed
   */
  async cleanupExpiredRoutes(): Promise<number> {
    try {
      const client = await pool.connect();
      try {
        const result = await client.query(
          `DELETE FROM route_segments WHERE expires_at <= NOW() RETURNING id`
        );
        
        return result.rows.length;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('[route-cache] Error cleaning up expired routes:', error);
      return 0;
    }
  },
  
  /**
   * Utility method to decode a Google Maps encoded polyline to an array of coordinates
   * @param encoded The encoded polyline string
   * @returns Array of lat/lng coordinates
   */
  decodePolyline(encoded: string): RoutePoint[] {
    const points: RoutePoint[] = [];
    let index = 0, lat = 0, lng = 0;
    
    while (index < encoded.length) {
      let b, shift = 0, result = 0;
      
      // Decode latitude
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      
      const dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lat += dlat;
      
      // Decode longitude
      shift = 0;
      result = 0;
      
      do {
        b = encoded.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      
      const dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lng += dlng;
      
      points.push({
        lat: lat / 1e5,
        lng: lng / 1e5
      });
    }
    
    return points;
  }
};