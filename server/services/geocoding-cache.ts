import { db } from "../../db";
import { sql } from "drizzle-orm";
import { getGeocodingService } from "./geocoding";
import logger from "./logger";

// Simple in-memory cache to reduce API calls
// These caches get cleared on server restart, so they act as temporary buffer
// For long-term caching, we use the database
interface GeocodeResult {
  formatted_address: string;
  lat: number;
  lng: number;
  timestamp: number;
}

const geocodeCache: Map<string, GeocodeResult> = new Map();
const reverseGeocodeCache: Map<string, string> = new Map();

// Cache configuration
const CACHE_EXPIRY = 1000 * 60 * 60 * 24 * 30; // 30 days in milliseconds
const MAX_CACHE_SIZE = 10000; // Maximum items in memory cache

/**
 * Cache service for geocoding operations to reduce Google Maps API calls
 */
export const geocodingCache = {
  /**
   * Get the cached geocoding result or fetch from the API
   * @param address The address to geocode
   * @returns Promise with the geocoding result
   */
  async geocodeAddress(address: string): Promise<GeocodeResult | null> {
    const normalizedAddress = address.trim().toLowerCase();
    
    // Check in-memory cache first (fastest)
    const cachedResult = geocodeCache.get(normalizedAddress);
    if (cachedResult && Date.now() - cachedResult.timestamp < CACHE_EXPIRY) {
      logger.debug("Geocode cache hit (memory)", { address: normalizedAddress });
      return cachedResult;
    }
    
    // Check database cache next
    try {
      const result = await db.execute(sql`
        SELECT formatted_address, latitude, longitude, created_at
        FROM geocode_cache
        WHERE address = ${normalizedAddress}
      `);
      
      if (result.rows.length > 0) {
        const row = result.rows[0];
        const dbResult = {
          formatted_address: row.formatted_address,
          lat: parseFloat(row.latitude),
          lng: parseFloat(row.longitude),
          timestamp: new Date(row.created_at).getTime()
        };
        
        // If result is not expired, use it
        if (Date.now() - dbResult.timestamp < CACHE_EXPIRY) {
          logger.debug("Geocode cache hit (database)", { address: normalizedAddress });
          
          // Update in-memory cache
          geocodeCache.set(normalizedAddress, dbResult);
          this._pruneCache(geocodeCache);
          
          return dbResult;
        }
      }
    } catch (error) {
      logger.error("Error checking database geocode cache", { error });
    }
    
    // If not in cache or expired, fetch from API
    try {
      logger.info("Geocode cache miss, fetching from API", { address: normalizedAddress });
      const geocodingService = getGeocodingService();
      const result = await geocodingService.geocodeAddress(address);
      
      if (result) {
        const newResult = {
          formatted_address: result.formattedAddress,
          lat: result.latitude,
          lng: result.longitude,
          timestamp: Date.now()
        };
        
        // Store in caches
        geocodeCache.set(normalizedAddress, newResult);
        this._pruneCache(geocodeCache);
        
        // Store in database for persistence
        try {
          await db.execute(sql`
            INSERT INTO geocode_cache (address, formatted_address, latitude, longitude)
            VALUES (${normalizedAddress}, ${newResult.formatted_address}, ${newResult.lat}, ${newResult.lng})
            ON CONFLICT (address) 
            DO UPDATE SET 
              formatted_address = ${newResult.formatted_address}, 
              latitude = ${newResult.lat}, 
              longitude = ${newResult.lng},
              created_at = NOW()
          `);
        } catch (dbError) {
          logger.error("Error storing geocode in database cache", { error: dbError });
        }
        
        return newResult;
      }
      
      return null;
    } catch (error) {
      logger.error("Error geocoding address", { address: normalizedAddress, error });
      return null;
    }
  },
  
  /**
   * Get the cached reverse geocoding result or fetch from the API
   * @param lat Latitude
   * @param lng Longitude
   * @returns Promise with the formatted address
   */
  async reverseGeocode(lat: number, lng: number): Promise<string | null> {
    const cacheKey = `${lat.toFixed(6)},${lng.toFixed(6)}`;
    
    // Check in-memory cache first
    const cachedResult = reverseGeocodeCache.get(cacheKey);
    if (cachedResult) {
      logger.debug("Reverse geocode cache hit (memory)", { coordinates: cacheKey });
      return cachedResult;
    }
    
    // Check database cache
    try {
      const result = await db.execute(sql`
        SELECT formatted_address
        FROM reverse_geocode_cache
        WHERE latitude = ${lat.toFixed(6)} AND longitude = ${lng.toFixed(6)}
      `);
      
      if (result.rows.length > 0) {
        const address = result.rows[0].formatted_address;
        logger.debug("Reverse geocode cache hit (database)", { coordinates: cacheKey });
        
        // Update in-memory cache
        reverseGeocodeCache.set(cacheKey, address);
        this._pruneCache(reverseGeocodeCache);
        
        return address;
      }
    } catch (error) {
      logger.error("Error checking database reverse geocode cache", { error });
    }
    
    // If not in cache, fetch from API
    try {
      logger.info("Reverse geocode cache miss, fetching from API", { coordinates: cacheKey });
      const geocodingService = getGeocodingService();
      const address = await geocodingService.reverseGeocode(lat, lng);
      
      if (address) {
        // Store in caches
        reverseGeocodeCache.set(cacheKey, address);
        this._pruneCache(reverseGeocodeCache);
        
        // Store in database for persistence
        try {
          await db.execute(sql`
            INSERT INTO reverse_geocode_cache (latitude, longitude, formatted_address)
            VALUES (${lat.toFixed(6)}, ${lng.toFixed(6)}, ${address})
            ON CONFLICT (latitude, longitude) 
            DO UPDATE SET 
              formatted_address = ${address},
              created_at = NOW()
          `);
        } catch (dbError) {
          logger.error("Error storing reverse geocode in database cache", { error: dbError });
        }
        
        return address;
      }
      
      return null;
    } catch (error) {
      logger.error("Error reverse geocoding", { coordinates: cacheKey, error });
      return null;
    }
  },
  
  /**
   * Prune the cache if it exceeds the maximum size
   * @param cache The cache Map to prune
   */
  _pruneCache<K, V>(cache: Map<K, V>): void {
    if (cache.size > MAX_CACHE_SIZE) {
      // Convert to array, sort by insertion order, and remove oldest entries
      const entries = Array.from(cache.entries());
      const entriesToRemove = entries.slice(0, Math.floor(MAX_CACHE_SIZE * 0.2)); // Remove 20% of oldest entries
      
      for (const [key] of entriesToRemove) {
        cache.delete(key);
      }
      
      logger.debug("Pruned cache", { 
        cacheType: cache === geocodeCache ? "geocode" : "reverseGeocode",
        removedCount: entriesToRemove.length, 
        newSize: cache.size 
      });
    }
  }
};