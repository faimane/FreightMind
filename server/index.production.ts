import 'dotenv/config';
import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { registerRoutes } from "./routes/index";
import { setupAuthRoutes } from "./routes/auth";
import helmet from "helmet";
import { applySecurity } from "./security";
import fs from "fs";
import path from "path";

// Import session types
import './types/session';

const app = express();

// Production logging function
function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

// Production static file serving
function serveStatic(app: express.Express) {
  // Use process.cwd() for production as import.meta.dirname may not be available after bundling
  const distPath = path.resolve(process.cwd(), "public");

  if (!fs.existsSync(distPath)) {
    // Try alternative path
    const altPath = path.resolve(__dirname, "public");
    if (fs.existsSync(altPath)) {
      app.use(express.static(altPath));
      app.use("*", (_req, res) => {
        res.sendFile(path.resolve(altPath, "index.html"));
      });
      return;
    }
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  app.use(express.static(distPath));

  // fall through to index.html if the file doesn't exist
  app.use("*", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}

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

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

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

    // Serve static files for production
    serveStatic(app);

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
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
})();