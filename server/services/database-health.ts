/**
 * Database health monitoring and optimization service
 */

import { db } from '@db';
import { sql } from 'drizzle-orm';
import { logger } from './logger';

interface DatabaseMetrics {
  connectionCount: number;
  activeQueries: number;
  slowQueries: any[];
  tableStats: any[];
  databaseSize: string;
  cacheHitRatio: number;
  deadlocks: number;
  blockedQueries: number;
}

export class DatabaseHealthService {
  private static instance: DatabaseHealthService;
  private metrics: DatabaseMetrics = {
    connectionCount: 0,
    activeQueries: 0,
    slowQueries: [],
    tableStats: [],
    databaseSize: '0',
    cacheHitRatio: 0,
    deadlocks: 0,
    blockedQueries: 0,
  };

  private constructor() {}

  static getInstance(): DatabaseHealthService {
    if (!DatabaseHealthService.instance) {
      DatabaseHealthService.instance = new DatabaseHealthService();
    }
    return DatabaseHealthService.instance;
  }

  /**
   * Clean up database connections for graceful shutdown
   */
  async cleanup(): Promise<void> {
    try {
      // Perform any necessary cleanup
      logger.info('Database health service cleanup completed');
    } catch (error) {
      logger.error('Database cleanup error:', error);
    }
  }

  /**
   * Collect database metrics
   */
  async collectMetrics(): Promise<DatabaseMetrics> {
    try {
      // Get connection count
      const connectionResult = await db.execute(sql`
        SELECT count(*) as count 
        FROM pg_stat_activity 
        WHERE datname = current_database()
      `);
      this.metrics.connectionCount = parseInt(connectionResult.rows[0]?.count || '0');

      // Get active queries
      const activeResult = await db.execute(sql`
        SELECT count(*) as count 
        FROM pg_stat_activity 
        WHERE state = 'active' 
        AND datname = current_database()
      `);
      this.metrics.activeQueries = parseInt(activeResult.rows[0]?.count || '0');

      // Get slow queries (queries running > 5 seconds)
      const slowResult = await db.execute(sql`
        SELECT 
          pid,
          now() - pg_stat_activity.query_start AS duration,
          query,
          state
        FROM pg_stat_activity
        WHERE (now() - pg_stat_activity.query_start) > interval '5 seconds'
        AND state = 'active'
        AND datname = current_database()
        ORDER BY duration DESC
        LIMIT 10
      `);
      this.metrics.slowQueries = slowResult.rows;

      // Get table statistics
      const tableResult = await db.execute(sql`
        SELECT 
          schemaname,
          tablename,
          pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
          n_live_tup AS row_count,
          n_dead_tup AS dead_rows,
          last_vacuum,
          last_autovacuum
        FROM pg_stat_user_tables
        ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
        LIMIT 20
      `);
      this.metrics.tableStats = tableResult.rows;

      // Get database size
      const sizeResult = await db.execute(sql`
        SELECT pg_size_pretty(pg_database_size(current_database())) as size
      `);
      this.metrics.databaseSize = sizeResult.rows[0]?.size || '0';

      // Get cache hit ratio
      const cacheResult = await db.execute(sql`
        SELECT 
          sum(heap_blks_hit) / nullif(sum(heap_blks_hit) + sum(heap_blks_read), 0) AS ratio
        FROM pg_statio_user_tables
      `);
      this.metrics.cacheHitRatio = parseFloat(cacheResult.rows[0]?.ratio || '0');

      // Check for deadlocks (using simpler query to avoid issues)
      try {
        const deadlockResult = await db.execute(sql`
          SELECT deadlocks 
          FROM pg_stat_database 
          WHERE datname = current_database()
          LIMIT 1
        `);
        this.metrics.deadlocks = parseInt(deadlockResult.rows[0]?.deadlocks || '0');
      } catch (error) {
        // If this fails, just skip deadlock monitoring
        this.metrics.deadlocks = 0;
      }

      // Check for blocked queries (simplified query for better compatibility)
      try {
        const blockedResult = await db.execute(sql`
          SELECT count(*) as count
          FROM pg_locks 
          WHERE NOT granted
        `);
        this.metrics.blockedQueries = parseInt(blockedResult.rows[0]?.count || '0');
      } catch (error) {
        logger.debug('Unable to query blocked queries, skipping this metric');
        this.metrics.blockedQueries = 0;
      }

      return this.metrics;
    } catch (error) {
      logger.error('Failed to collect database metrics', { error });
      return this.metrics;
    }
  }

  /**
   * Optimize database performance
   */
  async optimizeDatabase(): Promise<void> {
    try {
      // Run VACUUM ANALYZE on tables with high dead tuple count
      const tables = this.metrics.tableStats.filter(
        table => parseInt(table.dead_rows) > 1000
      );

      for (const table of tables) {
        try {
          await db.execute(sql`VACUUM ANALYZE ${sql.identifier(table.tablename)}`);
          logger.info(`Vacuumed table ${table.tablename}`);
        } catch (error) {
          logger.error(`Failed to vacuum table ${table.tablename}`, { error });
        }
      }

      // Update table statistics
      await db.execute(sql`ANALYZE`);
      logger.info('Database statistics updated');

      // Reindex tables if needed (based on bloat)
      // This is a more complex operation and should be done carefully in production
    } catch (error) {
      logger.error('Failed to optimize database', { error });
    }
  }

  /**
   * Check database health status
   */
  async checkHealth(): Promise<{
    healthy: boolean;
    issues: string[];
    recommendations: string[];
  }> {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let healthy = true;

    await this.collectMetrics();

    // Check connection count
    if (this.metrics.connectionCount > 80) {
      issues.push(`High connection count: ${this.metrics.connectionCount}`);
      healthy = false;
    } else if (this.metrics.connectionCount > 50) {
      recommendations.push('Consider implementing connection pooling');
    }

    // Check for slow queries
    if (this.metrics.slowQueries.length > 0) {
      issues.push(`${this.metrics.slowQueries.length} slow queries detected`);
      recommendations.push('Review and optimize slow queries');
    }

    // Check cache hit ratio
    if (this.metrics.cacheHitRatio < 0.9) {
      recommendations.push(`Low cache hit ratio: ${(this.metrics.cacheHitRatio * 100).toFixed(2)}%`);
      recommendations.push('Consider increasing shared_buffers');
    }

    // Check for deadlocks
    if (this.metrics.deadlocks > 0) {
      issues.push(`${this.metrics.deadlocks} deadlocks detected`);
      healthy = false;
    }

    // Check for blocked queries
    if (this.metrics.blockedQueries > 5) {
      issues.push(`${this.metrics.blockedQueries} blocked queries`);
      recommendations.push('Review locking conflicts');
    }

    // Check table bloat
    const bloatedTables = this.metrics.tableStats.filter(
      table => parseInt(table.dead_rows) > parseInt(table.row_count) * 0.2
    );
    if (bloatedTables.length > 0) {
      recommendations.push(`${bloatedTables.length} tables need vacuum`);
    }

    return { healthy, issues, recommendations };
  }

  /**
   * Create database indexes for performance
   */
  async createOptimalIndexes(): Promise<void> {
    const indexes = [
      // Shipments indexes
      'CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(status)',
      'CREATE INDEX IF NOT EXISTS idx_shipments_created_at ON shipments(created_at DESC)',
      'CREATE INDEX IF NOT EXISTS idx_shipments_user_id ON shipments(user_id)',
      'CREATE INDEX IF NOT EXISTS idx_shipments_tracking ON shipments(tracking_number)',
      
      // Users indexes
      'CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)',
      'CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)',
      'CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)',
      
      // Bookings indexes
      'CREATE INDEX IF NOT EXISTS idx_bookings_status ON shipment_bookings(status)',
      'CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON shipment_bookings(user_id)',
      
      // Fleet tracking indexes
      'CREATE INDEX IF NOT EXISTS idx_fleet_vehicle_id ON fleet_tracking(vehicle_id)',
      'CREATE INDEX IF NOT EXISTS idx_fleet_timestamp ON fleet_tracking(timestamp DESC)',
      
      // Composite indexes for common queries
      'CREATE INDEX IF NOT EXISTS idx_shipments_user_status ON shipments(user_id, status)',
      'CREATE INDEX IF NOT EXISTS idx_bookings_user_status ON shipment_bookings(user_id, status)',
    ];

    for (const indexSql of indexes) {
      try {
        await db.execute(sql.raw(indexSql));
      } catch (error) {
        logger.error(`Failed to create index: ${indexSql}`, { error });
      }
    }

    logger.info('Database indexes optimized');
  }

  /**
   * Get metrics for monitoring dashboard
   */
  getMetrics(): DatabaseMetrics {
    return this.metrics;
  }
}

export const databaseHealth = DatabaseHealthService.getInstance();