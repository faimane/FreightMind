import 'dotenv/config';
import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { registerRoutes } from "./routes/index";
import { setupAuthRoutes } from "./routes/auth";
import { serveStatic, log } from "./static";
import helmet from "helmet";
import { applySecurity } from "./security";
import compression from 'compression';
import { performanceMonitor } from './services/performance-monitor';
import { databaseHealth } from './services/database-health';
import { cacheManager } from './services/cache-manager';
import monitoringRoutes from './routes/monitoring';
import productionConfig from './config/production';
import { validateServerEnvironment } from './env-validator';
import { pool } from '@db';

// Import session types
import './types/session';

const app = express();

/** REQUIRED when behind CloudFront / ALB - Express reads X-Forwarded-* headers */
app.set('trust proxy', true);

// HTTPS enforcement middleware for production
// req.protocol automatically uses X-Forwarded-Proto when trust proxy is enabled
app.use((req, res, next) => {
  if (req.protocol !== 'https' && req.get('x-forwarded-proto') !== 'https') {
    // Force host to your domain instead of whatever Host header came in
    const host = 'freightmind.co';
    return res.redirect(301, `https://${host}${req.originalUrl}`);
  }
  next();
});

// Add compression for production
if (process.env.NODE_ENV === 'production') {
  app.use(compression(productionConfig.performance.compression));
}

// Add performance monitoring
app.use(performanceMonitor.trackRequest());

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

// Add monitoring routes
app.use('/api/monitoring', monitoringRoutes);

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  try {
    // Validate environment variables on startup
    validateServerEnvironment();
    
    // Initialize production services
    if (process.env.NODE_ENV === 'production') {
      // Warm up cache
      await cacheManager.warmup();
      
      // Create database indexes
      await databaseHealth.createOptimalIndexes();
      
      // Start monitoring
      log('Production optimizations initialized');
    }
    
    // Apply Phase A security hardening BEFORE all other middleware
    await applySecurity(app);

    // Setup authentication routes first
    setupAuthRoutes(app);
    
    const server = await registerRoutes(app);

    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      res.status(status).json({ message });
      // Don't rethrow the error to prevent server crash
      log(`Error handled: ${message}`);
    });

    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    const isProd = process.env.NODE_ENV === 'production';
    
    if (!isProd) {
      // Dynamic import: vite is ONLY loaded in development
      const { setupVite } = await import('./vite');
      await setupVite(app, server);
    } else {
      serveStatic(app);
    }

    // Use PORT from environment or default to 5000 for Replit
    const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;
    server.listen({
      port,
      host: "0.0.0.0",
      reusePort: true,
    }, () => {
      log(`FreightMind server successfully started on port ${port}`);
    });

    // Handle server errors
    server.on('error', (error: any) => {
      if (error.code === 'EADDRINUSE') {
        log(`Port ${port} is already in use`);
      } else {
        log(`Server error: ${error.message}`);
      }
    });

    // Graceful shutdown handlers for rolling deployments
    let isShuttingDown = false;

    const gracefulShutdown = async (signal: string) => {
      if (isShuttingDown) return;
      isShuttingDown = true;

      log(`Received ${signal}. Starting graceful shutdown...`);

      // Stop accepting new connections
      server.close(async () => {
        log('HTTP server closed');

        try {
          // Close database connections
          await pool.end();
          log('Database pool closed');

          // Clear cache
          cacheManager.clear();
          log('Cache cleared');

          log('Graceful shutdown complete');
          process.exit(0);
        } catch (error: any) {
          log(`Error during shutdown: ${error.message}`);
          process.exit(1);
        }
      });

      // Force shutdown after 30 seconds
      setTimeout(() => {
        log('Forcing shutdown after timeout');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error: any) {
    log(`Failed to start server: ${error.message}`);
    console.error('Server startup error:', error);
    process.exit(1);
  }
})();
