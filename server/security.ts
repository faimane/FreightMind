
/**
 * Phase A security hardening
 * Env vars:
 *   - ALLOWED_ORIGINS: comma-separated origins (e.g. "https://freightmind.co,https://dXXXXXXXX.cloudfront.net")
 *   - SESSION_SECRET: long random string for sessions
 *   - RATE_LIMIT_GLOBAL: optional number (default 500 req/15m/IP)
 *   - RATE_LIMIT_AUTH: optional number (default 50 req/15m/IP)
 *   - REDIS_URL: optional redis connection URL; if absent, MemoryStore is used
 */
import type { Application, Request } from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import session from "express-session";
import connectPg from "connect-pg-simple";

// Initialize PostgreSQL session store
const PostgresStore = connectPg(session);

// Lazy Redis init so app runs without Redis
let RedisStore: any;
let redisClient: any;
async function maybeInitRedis() {
  if (!process.env.REDIS_URL) return undefined;
  try {
    const { createClient } = await import("redis");
    const connectRedis = await import("connect-redis");
    redisClient = createClient({ url: process.env.REDIS_URL });
    await redisClient.connect();
    // Handle different export patterns for connect-redis
    const RedisStoreConstructor = (connectRedis as any).default || connectRedis;
    RedisStore = RedisStoreConstructor(session);
    return new RedisStore({ client: redisClient });
  } catch (error) {
    console.warn("[SECURITY] Redis setup failed, falling back to PostgreSQL:", error);
    return undefined;
  }
}

// Create PostgreSQL session store as fallback
function createPostgresStore() {
  if (!process.env.DATABASE_URL) {
    console.warn("[SECURITY] Missing DATABASE_URL, using MemoryStore");
    return undefined;
  }
  
  try {
    return new PostgresStore({
      conString: process.env.DATABASE_URL,
      tableName: 'sessions',
      createTableIfMissing: true, // Auto-create sessions table if missing
    });
  } catch (error) {
    console.warn("[SECURITY] PostgreSQL session store failed:", error);
    return undefined;
  }
}

export async function applySecurity(app: Application) {
  // Inject x-forwarded-proto FIRST so trust proxy + session see it correctly
  app.use((req, _res, next) => {
    if (!req.headers['x-forwarded-proto']) {
      req.headers['x-forwarded-proto'] = 'https';
    }
    next();
  });

  // Required when behind ALB/CloudFront for 'secure' cookies
  app.set("trust proxy", 1);

  // ----- CORS allow-list -----
  // Include current Replit domain dynamically
  const currentDomain = process.env.REPLIT_URL || 'https://871e7b19-8652-4527-abdc-4a3bf501d7ba-00-1x4n62gihqkv0.kirk.replit.dev';
  const allowedOriginsEnv = process.env.ALLOWED_ORIGINS || "https://freightmind.co";
  // Add development localhost addresses
  const devOrigins = "http://localhost:5000,http://127.0.0.1:5000,http://localhost:3000";
  const allOrigins = `${allowedOriginsEnv},${currentDomain},${devOrigins}`;
  console.log("[SECURITY] ALLOWED_ORIGINS env:", allOrigins);
  const allowed = new Set<string>(
    allOrigins
      .split(",")
      .map(s => s.trim())
      .filter(Boolean)
  );
  console.log("[SECURITY] Allowed origins:", Array.from(allowed));

  app.use(
    cors({
      origin: (origin, cb) => {
        // Allow same-origin/no-origin (e.g., curl, health checks)
        if (!origin || allowed.has(origin)) return cb(null, true);
        return cb(new Error("CORS blocked: " + origin));
      },
      credentials: true,
      methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    })
  );

  const isDev = process.env.NODE_ENV !== 'production';

  // ----- Security headers -----
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://js.stripe.com", "https://maps.googleapis.com", "https://*.googleapis.com", "https://*.gstatic.com", "https://www.paypal.com", "https://*.paypal.com", "https://*.paypalobjects.com", "https://accounts.google.com", "https://unpkg.com", "https://connect.facebook.net"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com", "https://*.gstatic.com"],
          imgSrc: ["'self'", "data:", "https:", "blob:"],
          connectSrc: ["'self'", "https://api.stripe.com", "https://q.stripe.com", "https://maps.googleapis.com", "https://*.googleapis.com", "https://*.google.com", "https://maps.gstatic.com", "https://*.gstatic.com", "https://api.anthropic.com", "https://www.paypal.com", "https://*.paypal.com", "https://*.paypalobjects.com", "https://connect.facebook.net", "https://www.facebook.com", "https://capig.madgicx.ai", ...(isDev ? ["https://*.replit.dev", "https://*.replit.com", "wss://*.replit.dev", "ws://localhost:*", "wss://localhost:*"] : [])],
          frameSrc: ["'self'", "https://js.stripe.com", "https://*.stripe.com", "https://www.paypal.com", "https://*.paypal.com", "https://www.facebook.com"],
          formAction: ["'self'", "https://www.facebook.com"],
          workerSrc: ["'self'", "blob:"],
          // Allow Replit workspace to embed the app preview (dev) + production domains
          frameAncestors: isDev
            ? ["'self'", "https://*.replit.dev", "https://*.replit.com", "https://*.kirk.replit.dev"]
            : ["'self'", "https://freightmind.co", "https://*.cloudfront.net"],
        },
      },
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
      // Disable X-Frame-Options — CSP frame-ancestors is the modern standard and takes precedence
      frameguard: false,
      xssFilter: false,
    })
  );

  // Trust CloudFront/ALB/nginx proxy so req.ip is the real client IP
  app.set('trust proxy', 1);

  // Real-IP key generator — reads the first untrusted hop from X-Forwarded-For
  const clientIp = (req: Request): string =>
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0].trim()
      : null) || req.ip || 'unknown';

  // ----- Global rate limit -----
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: Number(process.env.RATE_LIMIT_GLOBAL || 500),
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: clientIp,
      skip: (req) =>
        req.path === '/health' ||
        req.path === '/ready' ||
        req.path.startsWith('/api/monitoring'),
      message: {
        error: 'Too many requests. Please wait a moment and try again.',
        retryAfter: 900,
      },
    })
  );

  // ----- Auth route rate limit -----
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_AUTH || 50),
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: clientIp,
    message: {
      error: 'Too many login attempts. Please wait 15 minutes before trying again.',
      retryAfter: 900,
    },
  });
  app.use(["/api/login", "/api/auth", "/auth/login"], authLimiter);

  // ----- Sessions with secure cookies; Redis or PostgreSQL store -----
  let store = await maybeInitRedis();
  
  // If Redis is not available, use PostgreSQL as fallback
  if (!store) {
    store = createPostgresStore();
    console.log("[SECURITY] Using PostgreSQL session store");
  } else {
    console.log("[SECURITY] Using Redis session store");
  }
  
  const oneWeek = 1000 * 60 * 60 * 24 * 7; // 7 days

  if (!process.env.SESSION_SECRET) {
    console.warn("[SECURITY] Missing SESSION_SECRET; set it in env!");
  }

  // Production-safe session config for CloudFront/ALB
  const isProduction = process.env.NODE_ENV === 'production';
  
  console.log(`[SECURITY] Session config: secure=${isProduction}, sameSite=lax, proxy=true, NODE_ENV=${process.env.NODE_ENV}`);
  
  app.use(
    session({
      name: "freightmind.sid",
      secret: process.env.SESSION_SECRET || "CHANGE_ME",
      resave: false,
      saveUninitialized: false,
      proxy: true, // Required for CloudFront/ALB to trust X-Forwarded-Proto
      store: store, // Redis or PostgreSQL store; MemoryStore if neither available
      cookie: {
        httpOnly: true,
        secure: 'auto',
        sameSite: 'lax',
        maxAge: oneWeek,
        path: '/',
      },
    })
  );

  // Diagnostic middleware: logs session/cookie details on auth routes
  app.use("/api/auth", (req: Request, _res, next) => {
    console.log(`[SESSION-DEBUG] ${req.method} ${req.path} | protocol=${req.protocol} secure=${req.secure} x-forwarded-proto=${req.get('x-forwarded-proto')} | sessionID=${req.sessionID?.slice(0, 8)}... | hasSession=${!!req.session} | hasUser=${!!(req.session as any)?.user}`);
    next();
  });

  // keep health simple; avoids confusing rate-limit on probes
  app.get("/health", (_req: Request, res) => res.json({ ok: true }));
}
