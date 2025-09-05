/**
 * Production monitoring and health check endpoints
 */

import { Router, Request, Response } from 'express';
import { databaseHealth } from '../services/database-health';
import { performanceMonitor } from '../services/performance-monitor';
import { cacheManager } from '../services/cache-manager';
import { logger } from '../middleware/logger';
import { db } from '@db';
import { sql } from 'drizzle-orm';

const router = Router();

/**
 * Basic health check endpoint
 * GET /api/monitoring/health
 */
router.get('/health', async (req: Request, res: Response) => {
  try {
    const healthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      uptime: process.uptime(),
    };

    res.json(healthStatus);
  } catch (error) {
    logger.error('Health check failed', { error });
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Health check failed',
    });
  }
});

/**
 * Detailed readiness check
 * GET /api/monitoring/ready
 */
router.get('/ready', async (req: Request, res: Response) => {
  const checks: Record<string, { status: boolean; message?: string }> = {};

  // Check database connection
  try {
    await db.execute(sql`SELECT 1`);
    checks.database = { status: true };
  } catch (error) {
    checks.database = { 
      status: false, 
      message: 'Database connection failed' 
    };
  }

  // Check cache service
  try {
    await cacheManager.set('health', 'test', 'ok', 10);
    const value = await cacheManager.get('health', 'test');
    checks.cache = { status: value === 'ok' };
  } catch (error) {
    checks.cache = { 
      status: false, 
      message: 'Cache service failed' 
    };
  }

  // Check external services
  checks.stripe = { 
    status: !!process.env.STRIPE_SECRET_KEY,
    message: !process.env.STRIPE_SECRET_KEY ? 'Stripe not configured' : undefined
  };

  checks.email = {
    status: !!process.env.POSTMARK_API_TOKEN,
    message: !process.env.POSTMARK_API_TOKEN ? 'Email service not configured' : undefined
  };

  checks.maps = {
    status: !!process.env.GOOGLE_MAPS_API_KEY,
    message: !process.env.GOOGLE_MAPS_API_KEY ? 'Google Maps not configured' : undefined
  };

  // Overall readiness
  const allHealthy = Object.values(checks).every(check => check.status);
  const criticalHealthy = checks.database.status && checks.cache.status;

  res.status(criticalHealthy ? 200 : 503).json({
    ready: allHealthy,
    timestamp: new Date().toISOString(),
    checks,
  });
});

/**
 * Performance metrics endpoint
 * GET /api/monitoring/metrics
 */
router.get('/metrics', async (req: Request, res: Response) => {
  try {
    // Require authentication or API key for metrics
    const apiKey = req.headers['x-monitoring-key'];
    if (apiKey !== process.env.MONITORING_API_KEY && process.env.NODE_ENV === 'production') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const [perfMetrics, dbHealth, cacheStats] = await Promise.all([
      performanceMonitor.getMetrics(),
      databaseHealth.checkHealth(),
      Promise.resolve(cacheManager.getStats()),
    ]);

    res.json({
      timestamp: new Date().toISOString(),
      performance: perfMetrics,
      database: dbHealth,
      cache: cacheStats,
    });
  } catch (error) {
    logger.error('Failed to collect metrics', { error });
    res.status(500).json({ error: 'Failed to collect metrics' });
  }
});

/**
 * Database metrics endpoint
 * GET /api/monitoring/database
 */
router.get('/database', async (req: Request, res: Response) => {
  try {
    // Require authentication
    const apiKey = req.headers['x-monitoring-key'];
    if (apiKey !== process.env.MONITORING_API_KEY && process.env.NODE_ENV === 'production') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const metrics = await databaseHealth.collectMetrics();
    const health = await databaseHealth.checkHealth();

    res.json({
      timestamp: new Date().toISOString(),
      metrics,
      health,
    });
  } catch (error) {
    logger.error('Failed to collect database metrics', { error });
    res.status(500).json({ error: 'Failed to collect database metrics' });
  }
});

/**
 * Application logs endpoint (last 100 entries)
 * GET /api/monitoring/logs
 */
router.get('/logs', async (req: Request, res: Response) => {
  try {
    // Require authentication
    const apiKey = req.headers['x-monitoring-key'];
    if (apiKey !== process.env.MONITORING_API_KEY && process.env.NODE_ENV === 'production') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const level = req.query.level as string || 'all';
    const limit = Math.min(parseInt(req.query.limit as string) || 100, 500);

    // This would typically read from a log file or logging service
    // For now, return a placeholder
    res.json({
      timestamp: new Date().toISOString(),
      level,
      limit,
      logs: [
        {
          timestamp: new Date().toISOString(),
          level: 'info',
          message: 'Application started',
          context: {},
        },
      ],
    });
  } catch (error) {
    logger.error('Failed to retrieve logs', { error });
    res.status(500).json({ error: 'Failed to retrieve logs' });
  }
});

/**
 * System information endpoint
 * GET /api/monitoring/system
 */
router.get('/system', async (req: Request, res: Response) => {
  try {
    // Require authentication
    const apiKey = req.headers['x-monitoring-key'];
    if (apiKey !== process.env.MONITORING_API_KEY && process.env.NODE_ENV === 'production') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const memUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();

    res.json({
      timestamp: new Date().toISOString(),
      node: {
        version: process.version,
        platform: process.platform,
        arch: process.arch,
      },
      process: {
        pid: process.pid,
        uptime: process.uptime(),
        memory: {
          rss: memUsage.rss,
          heapTotal: memUsage.heapTotal,
          heapUsed: memUsage.heapUsed,
          external: memUsage.external,
        },
        cpu: {
          user: cpuUsage.user,
          system: cpuUsage.system,
        },
      },
      environment: {
        nodeEnv: process.env.NODE_ENV,
        port: process.env.PORT || 5000,
      },
    });
  } catch (error) {
    logger.error('Failed to collect system info', { error });
    res.status(500).json({ error: 'Failed to collect system info' });
  }
});

/**
 * Trigger database optimization
 * POST /api/monitoring/optimize-database
 */
router.post('/optimize-database', async (req: Request, res: Response) => {
  try {
    // Require authentication
    const apiKey = req.headers['x-monitoring-key'];
    if (apiKey !== process.env.MONITORING_API_KEY) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    logger.info('Database optimization triggered');
    await databaseHealth.optimizeDatabase();
    
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      message: 'Database optimization completed',
    });
  } catch (error) {
    logger.error('Failed to optimize database', { error });
    res.status(500).json({ error: 'Failed to optimize database' });
  }
});

/**
 * Clear cache
 * POST /api/monitoring/clear-cache
 */
router.post('/clear-cache', async (req: Request, res: Response) => {
  try {
    // Require authentication
    const apiKey = req.headers['x-monitoring-key'];
    if (apiKey !== process.env.MONITORING_API_KEY) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { namespace } = req.body;
    await cacheManager.clear(namespace);
    
    logger.info('Cache cleared', { namespace: namespace || 'all' });
    
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      message: `Cache cleared for ${namespace || 'all namespaces'}`,
    });
  } catch (error) {
    logger.error('Failed to clear cache', { error });
    res.status(500).json({ error: 'Failed to clear cache' });
  }
});

export default router;