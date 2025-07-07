import axios from 'axios';
import { pool } from '../../db';

const GEOCODE_CACHE_EXPIRY_DAYS = 30; // Cache lifetime in days

interface GeocodeResult {
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    }
  }
  place_id?: string;
  address_components?: Array<{
    long_name: string;
    short_name: string;
    types: string[];
  }>;
}

/**
 * Service for caching geocoding operations to reduce Google Maps API costs
 */
export const geocodingCacheService = {
  /**
   * Geocode an address string to coordinates
   * Uses cache if available, otherwise calls Google Maps API and caches result
   * 
   * @param address The address to geocode
   * @returns Geocoding result or null if geocoding failed
   */
  async geocodeAddress(address: string): Promise<GeocodeResult | null> {
    // Normalize the address to improve cache hits
    const normalizedAddress = address.trim().toLowerCase();
    
    try {
      // Check cache first
      const cachedResult = await this.getCachedGeocodeResult(normalizedAddress);
      if (cachedResult) {
        console.log(`[geocode] Cache hit for address: ${normalizedAddress}`);
        return cachedResult;
      }
      
      // No cache hit, call Google Maps API
      console.log(`[geocode] Cache miss for address: ${normalizedAddress}, calling Google API`);
      const apiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        throw new Error('GOOGLE_MAPS_API_KEY is not set');
      }
      
      const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(normalizedAddress)}&key=${apiKey}`;
      const response = await axios.get(url);
      
      if (response.data.status !== 'OK') {
        console.warn(`[geocode] Google API error: ${response.data.status} for address: ${normalizedAddress}`);
        return null;
      }
      
      const result = response.data.results[0];
      
      // Cache the result
      await this.cacheGeocodeResult(normalizedAddress, result);
      
      return result;
    } catch (error) {
      console.error(`[geocode] Error geocoding address: ${normalizedAddress}`, error);
      return null;
    }
  },
  
  /**
   * Reverse geocode coordinates to address
   * Uses cache if available, otherwise calls Google Maps API and caches result
   * 
   * @param lat Latitude
   * @param lng Longitude
   * @returns Geocoding result or null if geocoding failed
   */
  async reverseGeocode(lat: number, lng: number): Promise<GeocodeResult | null> {
    // Create a normalized query string for the coordinates (4 decimal places precision)
    const normalizedQuery = `${lat.toFixed(4)},${lng.toFixed(4)}`;
    
    try {
      // Check cache first
      const cachedResult = await this.getCachedGeocodeResult(normalizedQuery);
      if (cachedResult) {
        console.log(`[geocode] Cache hit for coordinates: ${normalizedQuery}`);
        return cachedResult;
      }
      
      // No cache hit, call Google Maps API
      console.log(`[geocode] Cache miss for coordinates: ${normalizedQuery}, calling Google API`);
      const apiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        throw new Error('GOOGLE_MAPS_API_KEY is not set');
      }
      
      const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`;
      const response = await axios.get(url);
      
      if (response.data.status !== 'OK') {
        console.warn(`[geocode] Google API error: ${response.data.status} for coordinates: ${normalizedQuery}`);
        return null;
      }
      
      const result = response.data.results[0];
      
      // Cache the result
      await this.cacheGeocodeResult(normalizedQuery, result);
      
      return result;
    } catch (error) {
      console.error(`[geocode] Error reverse geocoding coordinates: ${normalizedQuery}`, error);
      return null;
    }
  },
  
  /**
   * Get cached geocode result
   * 
   * @param query The query string (can be address or coordinates)
   * @returns Cached result or null if not in cache or expired
   */
  async getCachedGeocodeResult(query: string): Promise<GeocodeResult | null> {
    try {
      const client = await pool.connect();
      try {
        // Get cache entry that's not expired
        const result = await client.query(
          `SELECT result FROM geocode_cache 
           WHERE query = $1 AND expires_at > NOW()`,
          [query]
        );
        
        if (result.rows && result.rows.length > 0) {
          return result.rows[0].result;
        }
        
        return null;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('[geocode] Error fetching from cache:', error);
      return null;
    }
  },
  
  /**
   * Cache geocode result
   * 
   * @param query The query string (can be address or coordinates)
   * @param result The geocoding result to cache
   */
  async cacheGeocodeResult(query: string, result: GeocodeResult): Promise<void> {
    try {
      const client = await pool.connect();
      try {
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + GEOCODE_CACHE_EXPIRY_DAYS);
        
        await client.query(
          `INSERT INTO geocode_cache (query, result, expires_at)
           VALUES ($1, $2, $3)
           ON CONFLICT (query) DO UPDATE
           SET result = $2, expires_at = $3`,
          [query, result, expiryDate]
        );
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('[geocode] Error caching result:', error);
    }
  },
  
  /**
   * Clean up expired cache entries
   * Should be called periodically via cron job or similar
   * 
   * @returns Number of removed entries
   */
  async cleanupExpiredCache(): Promise<number> {
    try {
      const client = await pool.connect();
      try {
        const result = await client.query(
          `DELETE FROM geocode_cache WHERE expires_at <= NOW() RETURNING id`
        );
        
        return result.rows.length;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('[geocode] Error cleaning up cache:', error);
      return 0;
    }
  }
};