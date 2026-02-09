import 'dotenv/config';
import express, { type Request, Response, NextFunction } from "express";
import compression from 'compression';
import helmet from "helmet";
import { registerRoutes } from "./routes/index";
import { setupAuthRoutes } from "./routes/auth";
import { applySecurity } from "./security";
import { performanceMonitor } from './services/performance-monitor';
import { databaseHealth } from './services/database-health';
import { cacheManager } from './services/cache-manager';
import monitoringRoutes from './routes/monitoring';
import path from 'path';
import { fileURLToPath } from 'url';
import { validateServerEnvironment } from './env-validator';

// Import session types
import './types/session';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

/** 
 * REQUIRED for CloudFront / ALB architecture
 * Express reads X-Forwarded-* headers to detect original protocol/host
 */
app.set('trust proxy', true);

/**
 * NO HTTPS redirect needed!
 * CloudFront handles HTTPS, ALB forwards as HTTP to EC2
 * The only exception is localhost for health checks
 */
// No HTTPS redirect in development - CloudFront handles it in production
app.use((req, res, next) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/webhook/')) {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Vary', 'Cookie, Authorization');
  }
  next();
});

// Add compression
app.use(compression());

// Add performance monitoring
app.use(performanceMonitor.trackRequest());

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

// Add monitoring routes
app.use('/api/monitoring', monitoringRoutes);

// Validate environment variables
try {
  validateServerEnvironment();
  console.log('✅ Server environment variables validated');
} catch (error) {
  console.error('❌ Environment validation failed:', error);
  process.exit(1);
}

console.log('[%s] Initializing production optimizations...', new Date().toISOString());


// Initialize application in proper async order
(async () => {
  try {
    console.log('[%s] Initializing...', new Date().toISOString());
    
    await cacheManager.warmup();
    console.log('[%s] Cache ready', new Date().toISOString());
    
    await databaseHealth.checkHealth();
    console.log('[%s] Database ready', new Date().toISOString());
    
    await applySecurity(app);
    console.log('[%s] Security applied', new Date().toISOString());
    
    setupAuthRoutes(app);
    console.log('[%s] Auth routes ready', new Date().toISOString());
    
    registerRoutes(app);
    console.log('[%s] App routes ready', new Date().toISOString());
    
    const publicPath = path.join(__dirname, 'public');
    app.use(express.static(publicPath, { maxAge: '1y', etag: true }));
    
    app.get('*', (req, res) => {
      if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(publicPath, 'index.html'));
      } else {
        res.status(404).json({ error: 'Not found' });
      }
    });
    
    console.log('[%s] Ready!', new Date().toISOString());
  } catch (error) {
    console.error('Init failed:', error);
    process.exit(1);
  }
})();

// Start server
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 8000;

app.listen({
  port,
  host: '0.0.0.0'
}, () => {
  console.log('[%s] FreightMind production server successfully started on port %d', new Date().toISOString(), port);
  console.log('[%s] Environment: %s', new Date().toISOString(), process.env.NODE_ENV);
  console.log('[%s] App URL: http://localhost:%d', new Date().toISOString(), port);
});

// Register shutdown handlers
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
