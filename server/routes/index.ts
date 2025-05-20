/**
 * Main route registry
 * Configures all application routes
 */

import { Express } from "express";
import { createServer, Server } from "http";
import session from "express-session";
import passport from "passport";
import apiV1Routes from "./v1";
import logger from "../services/logger";
import { requestLogger } from "../services/logger";
import { errorHandler, notFoundHandler } from "../middleware/error-handler";
import { WebSocketServer } from "ws";

// Import existing specific route modules
// These will gradually be migrated to the new structure
import authRoutes from "./auth";

export function registerRoutes(app: Express): Server {
  // Apply global middleware
  app.use(requestLogger);
  
  // Set up session (ensure this is configured properly in production)
  app.use(session({
    secret: process.env.SESSION_SECRET || 'dev-secret-do-not-use-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    }
  }));
  
  // Initialize passport for authentication
  app.use(passport.initialize());
  app.use(passport.session());
  
  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });
  
  // Register API routes
  app.use('/api/v1', apiV1Routes);
  
  // Register existing routes (these will be moved to the new structure gradually)
  app.use('/api/auth', authRoutes);
  
  // Import and register other existing route modules
  // This allows for incremental migration to the new architecture
  
  // Register fallback routes
  app.use('/api/*', notFoundHandler);
  app.use(errorHandler);
  
  // Create HTTP server
  const httpServer = createServer(app);
  
  // Set up WebSocket server (if needed)
  const wss = new WebSocketServer({ 
    server: httpServer,
    path: '/ws'
  });
  
  // Basic WebSocket setup
  wss.on('connection', (ws) => {
    logger.info('New WebSocket connection established');
    
    ws.on('message', (message) => {
      try {
        // Process incoming WebSocket messages
        const data = JSON.parse(message.toString());
        logger.info(`WebSocket message received: ${JSON.stringify(data)}`);
        
        // Handle message based on type
        if (data.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
        }
      } catch (error: any) {
        logger.error(`WebSocket error: ${error.message}`);
      }
    });
    
    ws.on('close', () => {
      logger.info('WebSocket connection closed');
    });
    
    // Send initial connection confirmation
    ws.send(JSON.stringify({ 
      type: 'connected',
      message: 'Connected to FreightMind WebSocket server',
      timestamp: Date.now()
    }));
  });
  
  return httpServer;
}