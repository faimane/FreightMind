import 'dotenv/config';
import express, { type Request, Response, NextFunction } from "express";
import compression from 'compression';
import cookiePkg from 'cookie';
import { createServer } from "http";
import { registerRoutes } from "./routes/index";
import { setupAuthRoutes } from "./routes/auth";
import { applySecurity } from "./security";
import { performanceMonitor } from './services/performance-monitor';
import { databaseHealth } from './services/database-health';
import { cacheManager } from './services/cache-manager';
import monitoringRoutes from './routes/monitoring';
import { validateServerEnvironment } from './env-validator';
import { setupVite, serveStatic, log } from "./vite";

import './types/session';
import { startTrialReminderJob } from './jobs/trial-reminders';

const app = express();

app.set('trust proxy', true);
app.disable('x-powered-by');

app.use((req, res, next) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/webhook/')) {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Vary', 'Cookie, Authorization');
  }
  next();
});

app.use(compression());
app.use(performanceMonitor.trackRequest());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Lightweight cookie parsing — populates req.cookies for all routes
// (uses the `cookie` package that is already a transitive dependency)
app.use((req: express.Request, _res: express.Response, next: express.NextFunction) => {
  const header = req.headers.cookie ?? '';
  (req as any).cookies = cookiePkg.parse(header);
  next();
});

app.use('/api/monitoring', monitoringRoutes);

try {
  validateServerEnvironment();
  console.log('✅ Server environment variables validated');
} catch (error) {
  console.error('❌ Environment validation failed:', error);
  process.exit(1);
}

(async () => {
  try {
    await cacheManager.warmup();
    log('Cache ready');

    await databaseHealth.checkHealth();
    log('Database ready');

    await applySecurity(app);
    log('Security applied');

    setupAuthRoutes(app);
    log('Auth routes ready');

    registerRoutes(app);
    log('App routes ready');

    startTrialReminderJob();
    log('Trial reminder job started');

    const server = createServer(app);

    const isDev = process.env.NODE_ENV !== 'production';
    if (isDev) {
      await setupVite(app, server);
    } else {
      serveStatic(app);
    }

    const port = 5000;
    server.listen({
      port,
      host: '0.0.0.0'
    }, () => {
      log(`Server started on port ${port} (${isDev ? 'development' : 'production'})`);
    });

    app.use((err: any, req: express.Request, res: express.Response, next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      console.error(`[${new Date().toISOString()}] ERROR ${status} ${req.method} ${req.path}`);
      console.error(err.stack || err.message);
      if (!res.headersSent) {
        res.status(status).json({
          error: err.message || 'Internal server error',
          path: req.path,
          timestamp: new Date().toISOString(),
        });
      }
    });

    const gracefulShutdown = (signal: string) => {
      console.log(`[${new Date().toISOString()}] Received ${signal}, shutting down...`);
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (error) {
    console.error('Init failed:', error);
    process.exit(1);
  }
})();
