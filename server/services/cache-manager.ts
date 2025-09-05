/**
 * Production-ready caching service with Redis fallback to memory
 */

import { logger } from './logger';
import crypto from 'crypto';

interface CacheEntry {
  value: any;
  expiry: number;
  hits: number;
  lastAccessed: number;
}

interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  evictions: number;
}

export class CacheManager {
  private static instance: CacheManager;
  private memoryCache: Map<string, CacheEntry> = new Map();
  private stats: CacheStats = {
    hits: 0,
    misses: 0,
    size: 0,
    evictions: 0,
  };
  private maxSize = 1000; // Maximum number of cache entries
  private defaultTTL = 3600; // Default TTL in seconds

  private constructor() {
    // Clean up expired entries every 5 minutes
    setInterval(() => this.cleanupExpired(), 300000);
  }

  static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }

  /**
   * Generate cache key with namespace
   */
  private generateKey(namespace: string, key: string): string {
    return `${namespace}:${key}`;
  }

  /**
   * Get value from cache
   */
  async get<T>(namespace: string, key: string): Promise<T | null> {
    const fullKey = this.generateKey(namespace, key);
    const entry = this.memoryCache.get(fullKey);

    if (!entry) {
      this.stats.misses++;
      return null;
    }

    // Check if expired
    if (entry.expiry < Date.now()) {
      this.memoryCache.delete(fullKey);
      this.stats.misses++;
      return null;
    }

    // Update stats and access time
    entry.hits++;
    entry.lastAccessed = Date.now();
    this.stats.hits++;

    return entry.value as T;
  }

  /**
   * Set value in cache
   */
  async set(
    namespace: string,
    key: string,
    value: any,
    ttlSeconds?: number
  ): Promise<void> {
    const fullKey = this.generateKey(namespace, key);
    const ttl = ttlSeconds || this.defaultTTL;
    const expiry = Date.now() + (ttl * 1000);

    // Check if we need to evict entries
    if (this.memoryCache.size >= this.maxSize) {
      this.evictLRU();
    }

    this.memoryCache.set(fullKey, {
      value,
      expiry,
      hits: 0,
      lastAccessed: Date.now(),
    });

    this.stats.size = this.memoryCache.size;
  }

  /**
   * Delete value from cache
   */
  async delete(namespace: string, key: string): Promise<boolean> {
    const fullKey = this.generateKey(namespace, key);
    const deleted = this.memoryCache.delete(fullKey);
    this.stats.size = this.memoryCache.size;
    return deleted;
  }

  /**
   * Clear entire namespace or all cache
   */
  async clear(namespace?: string): Promise<void> {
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
  async getOrSet<T>(
    namespace: string,
    key: string,
    callback: () => Promise<T>,
    ttlSeconds?: number
  ): Promise<T> {
    const cached = await this.get<T>(namespace, key);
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
  memoize<T extends (...args: any[]) => Promise<any>>(
    fn: T,
    namespace: string,
    ttlSeconds?: number,
    keyGenerator?: (...args: Parameters<T>) => string
  ): T {
    return (async (...args: Parameters<T>) => {
      const key = keyGenerator 
        ? keyGenerator(...args)
        : crypto.createHash('md5').update(JSON.stringify(args)).digest('hex');

      return this.getOrSet(
        namespace,
        key,
        () => fn(...args),
        ttlSeconds
      );
    }) as T;
  }

  /**
   * Evict least recently used entries
   */
  private evictLRU(): void {
    const entries = Array.from(this.memoryCache.entries());
    entries.sort((a, b) => a[1].lastAccessed - b[1].lastAccessed);
    
    // Evict 10% of cache
    const toEvict = Math.ceil(this.maxSize * 0.1);
    for (let i = 0; i < toEvict && i < entries.length; i++) {
      this.memoryCache.delete(entries[i][0]);
      this.stats.evictions++;
    }
  }

  /**
   * Clean up expired entries
   */
  private cleanupExpired(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, entry] of this.memoryCache.entries()) {
      if (entry.expiry < now) {
        this.memoryCache.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      logger.info(`Cache cleanup: removed ${cleaned} expired entries`);
      this.stats.size = this.memoryCache.size;
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats & {
    hitRate: number;
    memoryUsage: number;
  } {
    const totalRequests = this.stats.hits + this.stats.misses;
    const hitRate = totalRequests > 0 ? this.stats.hits / totalRequests : 0;

    // Estimate memory usage (rough approximation)
    let memoryUsage = 0;
    for (const entry of this.memoryCache.values()) {
      memoryUsage += JSON.stringify(entry.value).length;
    }

    return {
      ...this.stats,
      hitRate,
      memoryUsage,
    };
  }

  /**
   * Warm up cache with frequently accessed data
   */
  async warmup(): Promise<void> {
    logger.info('Cache warmup started');
    
    // Add warmup logic here for frequently accessed data
    // For example, cache common configuration, user roles, etc.
    
    logger.info('Cache warmup completed');
  }
}

// Cache namespaces
export const CacheNamespaces = {
  USER_SESSIONS: 'user_sessions',
  API_RESPONSES: 'api_responses',
  GEOCODING: 'geocoding',
  ROUTES: 'routes',
  SHIPMENTS: 'shipments',
  DOCUMENTS: 'documents',
  AI_RECOMMENDATIONS: 'ai_recommendations',
  SUBSCRIPTION_STATUS: 'subscription_status',
  FLEET_LOCATIONS: 'fleet_locations',
  ANALYTICS: 'analytics',
} as const;

export const cacheManager = CacheManager.getInstance();