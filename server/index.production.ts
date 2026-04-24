import 'dotenv/config';
import express, { type Request, Response, NextFunction } from "express";
import compression from 'compression';
import cookiePkg from 'cookie';
import { registerRoutes } from "./routes/index";
import { setupAuthRoutes } from "./routes/auth";
import { applySecurity } from "./security";
import { performanceMonitor } from './services/performance-monitor';
import { databaseHealth } from './services/database-health';
import { cacheManager } from './services/cache-manager';
import monitoringRoutes from './routes/monitoring';
import productionConfig from './config/production';
import path from 'path';
import { fileURLToPath } from 'url';
import { validateServerEnvironment } from './env-validator';

// Import session types
import './types/session';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

/** REQUIRED for load balancer - Express reads X-Forwarded-* headers */
app.set('trust proxy', true);
app.disable('x-powered-by');

// Production logging
const log = (message: string) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
};

// NOTE: HTTPS enforcement is handled by CloudFront — no server-side redirect needed.
// CloudFront forwards x-forwarded-proto: http to origin, so a redirect here
// would create an infinite 301 loop.

// Prevent CloudFront from caching API responses and ensure cookies are passed through
app.use((req, res, next) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/webhook/')) {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Vary', 'Cookie, Authorization');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
  }
  next();
});

// Add compression for production
app.use(compression(productionConfig.performance.compression));

// Add performance monitoring
app.use(performanceMonitor.trackRequest());

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Lightweight cookie parsing — populates req.cookies for all routes
// (uses the `cookie` package that is already a transitive dependency)
// MUST be before applySecurity / route registration so req.cookies.fm_ref
// is available when the registration handler runs.
console.log('[BOOT] Cookie parsing middleware ACTIVE — req.cookies will be populated for all routes');
app.use((req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.cookie ?? '';
  (req as any).cookies = cookiePkg.parse(header);
  next();
});

// Add monitoring routes
app.use('/api/monitoring', monitoringRoutes);

// Request logging middleware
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
      if (capturedJsonResponse && process.env.LOG_LEVEL === 'debug') {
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
    log('Starting FreightMind production server...');
    
    // Validate environment variables on startup
    validateServerEnvironment();
    log('Environment variables validated');
    
    // Initialize production services
    log('Initializing production optimizations...');
    
    // Warm up cache
    await cacheManager.warmup();
    log('Cache warmed up');
    
    // Create database indexes
    await databaseHealth.createOptimalIndexes();
    log('Database indexes optimized');
    
    // Apply security hardening
    await applySecurity(app);
    log('Security middleware applied');

    // Setup authentication routes
    setupAuthRoutes(app);
    log('Authentication routes configured');
    
    // Register application routes
    const server = await registerRoutes(app);
    log('Application routes registered');

    // Global error handler
    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      res.status(status).json({ message });
      log(`Error handled: ${message}`);
    });

    // Serve static files in production
    const clientPath = process.env.STATIC_DIR || path.join(__dirname, '../dist/public');
    app.use(express.static(clientPath));

    // Serve PWA files with explicit Content-Type headers (must be before catch-all)
    app.get('/sw.js', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript');
      res.setHeader('Service-Worker-Allowed', '/');
      res.sendFile(path.join(clientPath, 'sw.js'));
    });
    app.get('/manifest.json', (_req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.sendFile(path.join(clientPath, 'manifest.json'));
    });
    
    // Serve index.html for all non-API routes (SPA support)
    app.get('*', (req, res) => {
      if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(clientPath, 'index.html'));
      }
    });
    
    log(`Static files serving from: ${clientPath}`);

    // Use PORT from environment
    const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 8000;
    
    server.listen({
      port,
      host: "0.0.0.0",
      reusePort: true,
    }, () => {
      log(`FreightMind production server successfully started on port ${port}`);
      log(`Environment: ${process.env.NODE_ENV}`);
      log(`App URL: ${process.env.APP_URL || `http://localhost:${port}`}`);
    });

    // Graceful shutdown handling
    const gracefulShutdown = async (signal: string) => {
      log(`Received ${signal}, starting graceful shutdown...`);
      
      server.close(() => {
        log('HTTP server closed');
      });
      
      // Close database connections  
      if (databaseHealth && typeof databaseHealth.cleanup === 'function') {
        await databaseHealth.cleanup();
        log('Database connections closed');
      }
      
      // Clear cache
      cacheManager.clear();
      log('Cache cleared');
      
      process.exit(0);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle server errors
    server.on('error', (error: any) => {
      if (error.code === 'EADDRINUSE') {
        log(`Port ${port} is already in use`);
      } else {
        log(`Server error: ${error.message}`);
      }
      process.exit(1);
    });

  } catch (error: any) {
    log(`Failed to start server: ${error.message}`);
    console.error('Server startup error:', error);
    process.exit(1);
  }
})();