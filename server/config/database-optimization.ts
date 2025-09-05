import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

/**
 * Database Connection Pool Optimization
 * Optimizes PostgreSQL connection pooling for production performance
 */

export interface DatabaseConfig {
  connectionString: string;
  ssl?: boolean | object;
  poolConfig?: {
    min?: number;
    max?: number;
    idleTimeoutMillis?: number;
    connectionTimeoutMillis?: number;
    maxUses?: number;
    allowExitOnIdle?: boolean;
  };
}

/**
 * Get optimized database configuration based on environment
 */
export function getDatabaseConfig(): DatabaseConfig {
  const isProduction = process.env.NODE_ENV === 'production';
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  const baseConfig: DatabaseConfig = {
    connectionString: databaseUrl,
    ssl: isProduction ? { rejectUnauthorized: false } : false,
  };

  if (isProduction) {
    // Production optimized connection pool
    baseConfig.poolConfig = {
      min: 5,                     // Minimum number of connections
      max: 20,                    // Maximum number of connections
      idleTimeoutMillis: 30000,   // 30 seconds idle timeout
      connectionTimeoutMillis: 10000, // 10 seconds connection timeout
      maxUses: 7500,              // Max uses per connection before rotation
      allowExitOnIdle: true       // Allow process to exit when idle
    };
  } else {
    // Development configuration - lighter footprint
    baseConfig.poolConfig = {
      min: 2,                     // Minimum number of connections
      max: 10,                    // Maximum number of connections
      idleTimeoutMillis: 60000,   // 60 seconds idle timeout
      connectionTimeoutMillis: 5000, // 5 seconds connection timeout
      maxUses: 1000,              // Max uses per connection
      allowExitOnIdle: true
    };
  }

  return baseConfig;
}

/**
 * Create optimized PostgreSQL connection pool
 */
export function createOptimizedPool(): Pool {
  const config = getDatabaseConfig();
  
  const pool = new Pool({
    connectionString: config.connectionString,
    ssl: config.ssl,
    ...config.poolConfig,
  });

  // Add connection pool event listeners for monitoring
  pool.on('connect', (client) => {
    console.log(`[DB Pool] New client connected. Total: ${pool.totalCount}, Idle: ${pool.idleCount}, Waiting: ${pool.waitingCount}`);
  });

  pool.on('acquire', (client) => {
    console.log(`[DB Pool] Client acquired. Total: ${pool.totalCount}, Idle: ${pool.idleCount}, Waiting: ${pool.waitingCount}`);
  });

  pool.on('remove', (client) => {
    console.log(`[DB Pool] Client removed. Total: ${pool.totalCount}, Idle: ${pool.idleCount}, Waiting: ${pool.waitingCount}`);
  });

  pool.on('error', (err, client) => {
    console.error('[DB Pool] Unexpected error on idle client:', err);
  });

  return pool;
}

/**
 * Database connection health monitoring
 */
export class DatabaseHealthMonitor {
  private pool: Pool;
  private healthCheckInterval: NodeJS.Timeout | null = null;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Start monitoring database health
   */
  startMonitoring(intervalMs: number = 60000) { // Default: 1 minute
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    this.healthCheckInterval = setInterval(async () => {
      await this.performHealthCheck();
    }, intervalMs);

    console.log(`[DB Health] Monitoring started with ${intervalMs}ms interval`);
  }

  /**
   * Stop monitoring
   */
  stopMonitoring() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
      console.log('[DB Health] Monitoring stopped');
    }
  }

  /**
   * Perform a health check
   */
  async performHealthCheck(): Promise<boolean> {
    try {
      const start = Date.now();
      const client = await this.pool.connect();
      
      try {
        await client.query('SELECT 1');
        const duration = Date.now() - start;
        
        console.log(`[DB Health] ✅ Health check passed in ${duration}ms. Pool stats - Total: ${this.pool.totalCount}, Idle: ${this.pool.idleCount}, Waiting: ${this.pool.waitingCount}`);
        
        // Log warning if response time is slow
        if (duration > 1000) {
          console.warn(`[DB Health] ⚠️ Slow database response: ${duration}ms`);
        }
        
        return true;
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('[DB Health] ❌ Health check failed:', error);
      return false;
    }
  }

  /**
   * Get current pool statistics
   */
  getPoolStats() {
    return {
      totalCount: this.pool.totalCount,
      idleCount: this.pool.idleCount,
      waitingCount: this.pool.waitingCount,
    };
  }

  /**
   * Close all connections and clean up
   */
  async shutdown() {
    this.stopMonitoring();
    
    try {
      await this.pool.end();
      console.log('[DB Health] Connection pool closed successfully');
    } catch (error) {
      console.error('[DB Health] Error closing connection pool:', error);
    }
  }
}

/**
 * Database query performance monitoring
 */
export class QueryPerformanceMonitor {
  private slowQueryThreshold: number;
  private queryStats: Map<string, { count: number; totalTime: number; avgTime: number }> = new Map();

  constructor(slowQueryThreshold: number = 1000) { // Default: 1 second
    this.slowQueryThreshold = slowQueryThreshold;
  }

  /**
   * Monitor a database query execution
   */
  async monitorQuery<T>(queryName: string, queryFn: () => Promise<T>): Promise<T> {
    const start = Date.now();
    
    try {
      const result = await queryFn();
      const duration = Date.now() - start;
      
      // Update query statistics
      this.updateStats(queryName, duration);
      
      // Log slow queries
      if (duration > this.slowQueryThreshold) {
        console.warn(`[DB Query] 🐌 Slow query detected: ${queryName} took ${duration}ms`);
      }
      
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      console.error(`[DB Query] ❌ Query failed: ${queryName} after ${duration}ms:`, error);
      throw error;
    }
  }

  /**
   * Update query statistics
   */
  private updateStats(queryName: string, duration: number) {
    const stats = this.queryStats.get(queryName) || { count: 0, totalTime: 0, avgTime: 0 };
    stats.count++;
    stats.totalTime += duration;
    stats.avgTime = stats.totalTime / stats.count;
    this.queryStats.set(queryName, stats);
  }

  /**
   * Get query performance statistics
   */
  getStats() {
    const stats = Array.from(this.queryStats.entries()).map(([queryName, data]) => ({
      queryName,
      ...data
    }));
    
    return stats.sort((a, b) => b.avgTime - a.avgTime); // Sort by average time desc
  }

  /**
   * Reset statistics
   */
  resetStats() {
    this.queryStats.clear();
  }
}

/**
 * Create optimized database instance with monitoring
 */
export function createOptimizedDatabase() {
  const pool = createOptimizedPool();
  const db = drizzle(pool);
  const healthMonitor = new DatabaseHealthMonitor(pool);
  const queryMonitor = new QueryPerformanceMonitor();

  // Start health monitoring in production
  if (process.env.NODE_ENV === 'production') {
    healthMonitor.startMonitoring(60000); // Every minute
  }

  return {
    db,
    pool,
    healthMonitor,
    queryMonitor,
    
    // Graceful shutdown
    async shutdown() {
      await healthMonitor.shutdown();
    }
  };
}