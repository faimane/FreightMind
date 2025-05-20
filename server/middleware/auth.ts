import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import logger from "../services/logger";

/**
 * Authentication middleware that verifies if a user is logged in
 * This middleware should be used on all protected routes
 */
export const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.isAuthenticated()) {
      logger.warn(`Unauthorized access attempt to ${req.originalUrl} from ${req.ip}`);
      return res.status(401).json({ message: "Unauthorized - Login required" });
    }

    // Add authentication timestamp for debugging purposes
    req.authTimestamp = new Date();
    next();
  } catch (error: any) {
    logger.error(`Authentication error: ${error.message}`);
    res.status(500).json({ message: "Authentication error occurred" });
  }
};

/**
 * Role-based access control middleware
 * Verifies if the authenticated user has the required role
 * @param allowedRoles Array of roles that are permitted to access the route
 */
export const hasRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.isAuthenticated()) {
        logger.warn(`Unauthorized access attempt to ${req.originalUrl} from ${req.ip}`);
        return res.status(401).json({ message: "Unauthorized - Login required" });
      }

      const userRole = (req.user as any).role;
      
      if (!allowedRoles.includes(userRole)) {
        logger.warn(`Forbidden access attempt to ${req.originalUrl} from user ${(req.user as any).id} with role ${userRole}`);
        return res.status(403).json({ message: "Forbidden - Insufficient permissions" });
      }

      next();
    } catch (error: any) {
      logger.error(`Role verification error: ${error.message}`);
      res.status(500).json({ message: "Role verification error occurred" });
    }
  };
};

/**
 * Rate limiting helper for sensitive routes
 * This should be used with express-rate-limit in the routes.ts file
 */
export const createRateLimiter = (windowMs: number, maxRequests: number, message: string) => {
  const rateLimit = require("express-rate-limit");
  
  return rateLimit({
    windowMs,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message },
    skip: (req: Request) => {
      // Skip rate limiting for trusted sources if needed
      // For example, internal API calls or specific IP ranges
      const trustedIps = ['127.0.0.1']; // Add your trusted IPs here
      if (!req.ip) return false;
      return trustedIps.includes(req.ip);
    }
  });
};

// Extend Express Request interface to include our custom properties
declare global {
  namespace Express {
    interface Request {
      authTimestamp?: Date;
    }
  }
}