import 'dotenv/config';
import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { registerRoutes } from "./routes/index";
import { setupAuthRoutes } from "./routes/auth";
import { setupVite, serveStatic, log } from "./vite";
import helmet from "helmet";
import { pool } from "../db";

// Extend session interface
declare module "express-session" {
  interface SessionData {
    user?: {
      id: number;
      username: string;
      email?: string;
      firstName?: string;
      lastName?: string;
      fullName?: string;
      companyName?: string;
      role?: string;
      isActive?: boolean;
      isVerified?: boolean;
      isTrial?: boolean;
      trialEndsAt?: Date | null;
      isSubscribed?: boolean;
      subscriptionStatus?: string;
      createdAt?: string | Date;
      firebaseUid?: string;
    };
    googleOAuthState?: string;
  }
}

const app = express();

// FIX: Configure trust proxy for both local and production reverse proxy environments
app.set('trust proxy', process.env.NODE_ENV === 'production' ? true : ['loopback', 'linklocal', 'uniquelocal']);

// HTTPS enforcement middleware for production
app.use((req, res, next) => {
  const forwarded = req.get('x-forwarded-proto');
  const isHttps = forwarded === 'https' || req.secure;
  
  // For Replit environment, enforce HTTPS redirects
  if (process.env.NODE_ENV === 'production' && !isHttps && req.method === 'GET') {
    const host = req.get('host');
    return res.redirect(301, `https://${host}${req.originalUrl}`);
  }
  
  next();
});

// Apply security headers using Helmet
app.use(helmet({
  contentSecurityPolicy: process.env.NODE_ENV === 'development' ? false : {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://maps.googleapis.com", "https://js.stripe.com", "https://www.paypal.com", "https://www.sandbox.paypal.com", "https://accounts.google.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      imgSrc: ["'self'", "data:", "https://*.googleusercontent.com", "https://*.googleapis.com", "https://*.gstatic.com"],
      connectSrc: ["'self'", "https://api.stripe.com", "https://api.paypal.com", "https://maps.googleapis.com", "https://firebaseinstallations.googleapis.com", "https://accounts.google.com", "wss:", "ws:"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'self'", "https://js.stripe.com", "https://hooks.stripe.com", "https://www.paypal.com", "https://www.sandbox.paypal.com", "https://accounts.google.com"],
    },
  },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true
  },
  frameguard: { action: 'sameorigin' },
  noSniff: true,
  xssFilter: true,
  hidePoweredBy: true,
  referrerPolicy: { policy: 'same-origin' },
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

// FIX: PostgreSQL session store for production persistence (users stay logged in across deployments)
const PgSession = connectPg(session);
const sessionStore = new PgSession({
  pool: pool,
  tableName: "session", // FIX: Use standard table name that library expects
  createTableIfMissing: true,
  // Efficient cleanup configuration
  pruneSessionInterval: 24 * 60, // Clean expired sessions once daily (in minutes)
  // Error handling to prevent crashes
  errorLog: (error) => {
    console.error("PostgreSQL session store error:", error.message || error);
  },
});

app.use(session({
  store: sessionStore, // FIX: Use PostgreSQL instead of memory store
  secret: process.env.SESSION_SECRET || 'freightmind-secret-key',
  resave: false, // Don't save session if unmodified
  saveUninitialized: false, // Don't create session until something stored
  rolling: true, // Reset expiration on each request
  name: 'freightmind.sid',
  cookie: {
    // FIX: Dynamic secure flag for production HTTPS and local HTTPS testing
    secure: process.env.NODE_ENV === 'production' || process.env.HTTPS === 'true',
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000, // FIX: 7 days for better UX (was 1 day)
    sameSite: 'lax'
  }
}));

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
    if (app.get("env") === "development") {
      await setupVite(app, server);
    } else {
      serveStatic(app);
    }

    // ALWAYS serve the app on port 5000
    // this serves both the API and the client.
    // It is the only port that is not firewalled.
    const port = 5000;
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

  } catch (error: any) {
    log(`Failed to start server: ${error.message}`);
    console.error('Server startup error:', error);
    process.exit(1);
  }
})();
