import { pool } from '../../db';
import axios from 'axios';

const AUTOCOMPLETE_CACHE_EXPIRY_MINUTES = 60; // Cache lifetime in minutes

interface PlaceAutocompleteResult {
  description: string;
  place_id: string;
  structured_formatting?: {
    main_text: string;
    secondary_text: string;
  };
  matched_substrings?: Array<{
    length: number;
    offset: number;
  }>;
  terms?: Array<{
    offset: number;
    value: string;
  }>;
  types?: string[];
}

/**
 * Service for caching Google Places Autocomplete API results to reduce API costs
 */
export const placesAutocompleteCacheService = {
  /**
   * Get place autocomplete predictions
   * Uses cache if available, otherwise calls Google Places Autocomplete API and caches result
   * 
   * @param query The search query
   * @param sessionToken A session token for grouping related queries
   * @returns Array of place predictions or empty array if query failed
   */
  async getPlaceAutocomplete(
    query: string,
    sessionToken: string
  ): Promise<PlaceAutocompleteResult[]> {
    if (!query || query.length < 2) {
      return [];
    }
    
    // Normalize the query
    const normalizedQuery = query.trim().toLowerCase();
    
    try {
      // Check cache first
      const cachedResult = await this.getCachedAutocompleteResult(normalizedQuery, sessionToken);
      if (cachedResult) {
        console.log(`[places] Cache hit for query: ${normalizedQuery}`);
        return cachedResult;
      }
      
      // No cache hit, call Google Places API
      console.log(`[places] Cache miss for query: ${normalizedQuery}, calling Google API`);
      const apiKey = process.env.GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        throw new Error('GOOGLE_MAPS_API_KEY is not set');
      }
      
      const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(normalizedQuery)}&key=${apiKey}&sessiontoken=${sessionToken}`;
      const response = await axios.get(url);
      
      if (response.data.status !== 'OK' && response.data.status !== 'ZERO_RESULTS') {
        console.warn(`[places] Google API error: ${response.data.status} for query: ${normalizedQuery}`);
        return [];
      }
      
      const predictions = response.data.predictions || [];
      
      // Cache the result
      await this.cacheAutocompleteResult(normalizedQuery, sessionToken, predictions);
      
      return predictions;
    } catch (error) {
      console.error(`[places] Error getting place autocomplete for query: ${normalizedQuery}`, error);
      return [];
    }
  },
  
  /**
   * Get cached autocomplete result
   * 
   * @param query The search query
   * @param sessionToken The session token
   * @returns Cached result or null if not in cache or expired
   */
  async getCachedAutocompleteResult(
    query: string,
    sessionToken: string
  ): Promise<PlaceAutocompleteResult[] | null> {
    try {
      const client = await pool.connect();
      try {
        // Get cache entry that's not expired
        const result = await client.query(
          `SELECT result FROM place_autocomplete_cache 
           WHERE query = $1 AND sessiontoken = $2 AND expires_at > NOW()`,
          [query, sessionToken]
        );
        
        if (result.rows && result.rows.length > 0) {
          return result.rows[0].result;
        }
        
        return null;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('[places] Error fetching from cache:', error);
      return null;
    }
  },
  
  /**
   * Cache autocomplete result
   * 
   * @param query The search query
   * @param sessionToken The session token
   * @param result The autocomplete results to cache
   */
  async cacheAutocompleteResult(
    query: string,
    sessionToken: string,
    result: PlaceAutocompleteResult[]
  ): Promise<void> {
    try {
      const client = await pool.connect();
      try {
        const expiryDate = new Date();
        expiryDate.setMinutes(expiryDate.getMinutes() + AUTOCOMPLETE_CACHE_EXPIRY_MINUTES);
        
        await client.query(
          `INSERT INTO place_autocomplete_cache (query, sessiontoken, result, expires_at)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (query, sessiontoken) DO UPDATE
           SET result = $3, expires_at = $4`,
          [query, sessionToken, JSON.stringify(result), expiryDate]
        );
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('[places] Error caching result:', error);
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
          `DELETE FROM place_autocomplete_cache WHERE expires_at <= NOW() RETURNING id`
        );
        
        return result.rows.length;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('[places] Error cleaning up cache:', error);
      return 0;
    }
  }
};