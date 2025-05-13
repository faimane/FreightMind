import { Request, Response, NextFunction } from 'express';
import { logger } from './logger';
import { db } from '../../db';
import { users, User } from '../../shared/schema';
import { eq } from 'drizzle-orm';

// We don't need to declare user here as it's already declared by Passport.js
// The type will be properly set by the Request interface in the express-session module

/**
 * Middleware to check if a user is authenticated
 * Uses Passport.js req.isAuthenticated() to check authentication status
 */
export const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }

  logger.warn('Unauthorized access attempt', {
    url: req.url,
    method: req.method,
    ip: req.ip
  });
  
  return res.status(401).json({ message: "Not authenticated" });
};

/**
 * Middleware to check if a user has admin role
 * Uses Passport.js authentication + user object
 */
export const isAdmin = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    logger.warn('Unauthorized access attempt to admin route', {
      url: req.url,
      method: req.method,
      ip: req.ip
    });
    
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    // User should already be loaded by Passport
    const user = req.user;

    if (!user || user.role !== 'admin') {
      logger.warn('Forbidden access attempt to admin route', {
        userId: user?.id,
        url: req.url,
        method: req.method,
        ip: req.ip
      });
      
      return res.status(403).json({ message: "Access denied" });
    }

    return next();
  } catch (error: any) {
    logger.error(`Error checking admin status: ${error.message}`, {
      userId: req.user?.id,
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Middleware to check if a user has warehouse_staff role
 * Uses Passport.js authentication + user object
 */
export const isWarehouseStaff = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    logger.warn('Unauthorized access attempt to warehouse staff route', {
      url: req.url,
      method: req.method,
      ip: req.ip
    });
    
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    // User should already be loaded by Passport
    const user = req.user;

    if (!user || (user.role !== 'warehouse_staff' && user.role !== 'admin')) {
      logger.warn('Forbidden access attempt to warehouse staff route', {
        userId: user?.id,
        url: req.url,
        method: req.method,
        ip: req.ip
      });
      
      return res.status(403).json({ message: "Access denied" });
    }

    return next();
  } catch (error: any) {
    logger.error(`Error checking warehouse staff status: ${error.message}`, {
      userId: req.user?.id,
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Middleware to check if a user has driver role
 * Uses Passport.js authentication + user object
 */
export const isDriver = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    logger.warn('Unauthorized access attempt to driver route', {
      url: req.url,
      method: req.method,
      ip: req.ip
    });
    
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    // User should already be loaded by Passport
    const user = req.user;

    if (!user || (user.role !== 'driver' && user.role !== 'admin')) {
      logger.warn('Forbidden access attempt to driver route', {
        userId: user?.id,
        url: req.url,
        method: req.method,
        ip: req.ip
      });
      
      return res.status(403).json({ message: "Access denied" });
    }

    return next();
  } catch (error: any) {
    logger.error(`Error checking driver status: ${error.message}`, {
      userId: req.user?.id,
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Middleware to load the authenticated user
 * Note: With Passport.js, this is typically not needed as Passport handles user serialization/deserialization
 */
export const loadUser = async (req: Request, res: Response, next: NextFunction) => {
  // With Passport, we don't need to manually load the user
  // as req.user will already be populated if authenticated
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return next();
  }

  // User already loaded by Passport, just proceed
  return next();
};

/**
 * Middleware to check if the user is the owner of a resource or an admin
 * 
 * @param getUserId Function to extract the user ID from the request
 */
/**
 * Middleware to check if a user has any of the specified roles
 * Uses Passport.js authentication + user object
 * 
 * @param roles Array of roles that are allowed access
 */
export const hasRole = (roles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
      logger.warn('Unauthorized access attempt to role-protected route', {
        url: req.url,
        method: req.method,
        ip: req.ip,
        requiredRoles: roles
      });
      
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      // User should already be loaded by Passport
      const user = req.user;

      if (!user || !roles.includes(user.role)) {
        logger.warn('Forbidden access attempt to role-protected route', {
          userId: user?.id,
          userRole: user?.role,
          requiredRoles: roles,
          url: req.url,
          method: req.method,
          ip: req.ip
        });
        
        return res.status(403).json({ message: "Access denied" });
      }

      return next();
    } catch (error: any) {
      logger.error(`Error checking role status: ${error.message}`, {
        userId: req.user?.id,
        requiredRoles: roles,
        error: error.message,
        stack: error.stack
      });
      
      return res.status(500).json({ message: "Internal server error" });
    }
  };
};

/**
 * Middleware to check if the user is the owner of a resource or an admin
 * Uses Passport.js authentication + user object
 * 
 * @param getUserId Function to extract the user ID from the request
 */
export const isOwnerOrAdmin = (getUserId: (req: Request) => number) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
      logger.warn('Unauthorized access attempt to protected resource', {
        url: req.url,
        method: req.method,
        ip: req.ip
      });
      
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      // User should already be loaded by Passport
      const user = req.user;

      if (!user) {
        logger.warn('User not found for owner/admin check', {
          userId: req.user?.id,
          url: req.url,
          method: req.method,
          ip: req.ip
        });
        
        return res.status(403).json({ message: "Access denied" });
      }

      // Admin always has access
      if (user.role === 'admin') {
        return next();
      }

      // Check if the user is the owner
      const resourceUserId = getUserId(req);
      
      if (resourceUserId === user.id) {
        return next();
      }

      logger.warn('Forbidden access attempt - not owner or admin', {
        userId: user.id,
        resourceUserId,
        url: req.url,
        method: req.method,
        ip: req.ip
      });
      
      return res.status(403).json({ message: "Access denied" });
    } catch (error: any) {
      logger.error(`Error checking owner/admin status: ${error.message}`, {
        userId: req.user?.id,
        error: error.message,
        stack: error.stack
      });
      
      return res.status(500).json({ message: "Internal server error" });
    }
  };
};