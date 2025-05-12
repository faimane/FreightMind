import { Request, Response, NextFunction } from 'express';
import { logger } from './logger';
import { db } from '../../db';
import { users } from '../../shared/schema';
import { eq } from 'drizzle-orm';

// Interface for custom Express request with user data
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

/**
 * Middleware to check if a user is authenticated
 */
export const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if (req.session && req.session.userId) {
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
 */
export const isAdmin = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.session || !req.session.userId) {
    logger.warn('Unauthorized access attempt to admin route', {
      url: req.url,
      method: req.method,
      ip: req.ip
    });
    
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    // Get the user from the database
    const [user] = await db.select()
      .from(users)
      .where(eq(users.id, req.session.userId))
      .limit(1);

    if (!user || user.role !== 'admin') {
      logger.warn('Forbidden access attempt to admin route', {
        userId: req.session.userId,
        url: req.url,
        method: req.method,
        ip: req.ip
      });
      
      return res.status(403).json({ message: "Access denied" });
    }

    // Add the user object to the request for use in route handlers
    req.user = user;
    return next();
  } catch (error: any) {
    logger.error(`Error checking admin status: ${error.message}`, {
      userId: req.session.userId,
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Middleware to check if a user has warehouse_staff role
 */
export const isWarehouseStaff = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.session || !req.session.userId) {
    logger.warn('Unauthorized access attempt to warehouse staff route', {
      url: req.url,
      method: req.method,
      ip: req.ip
    });
    
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    // Get the user from the database
    const [user] = await db.select()
      .from(users)
      .where(eq(users.id, req.session.userId))
      .limit(1);

    if (!user || (user.role !== 'warehouse_staff' && user.role !== 'admin')) {
      logger.warn('Forbidden access attempt to warehouse staff route', {
        userId: req.session.userId,
        url: req.url,
        method: req.method,
        ip: req.ip
      });
      
      return res.status(403).json({ message: "Access denied" });
    }

    // Add the user object to the request for use in route handlers
    req.user = user;
    return next();
  } catch (error: any) {
    logger.error(`Error checking warehouse staff status: ${error.message}`, {
      userId: req.session.userId,
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Middleware to check if a user has driver role
 */
export const isDriver = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.session || !req.session.userId) {
    logger.warn('Unauthorized access attempt to driver route', {
      url: req.url,
      method: req.method,
      ip: req.ip
    });
    
    return res.status(401).json({ message: "Not authenticated" });
  }

  try {
    // Get the user from the database
    const [user] = await db.select()
      .from(users)
      .where(eq(users.id, req.session.userId))
      .limit(1);

    if (!user || (user.role !== 'driver' && user.role !== 'admin')) {
      logger.warn('Forbidden access attempt to driver route', {
        userId: req.session.userId,
        url: req.url,
        method: req.method,
        ip: req.ip
      });
      
      return res.status(403).json({ message: "Access denied" });
    }

    // Add the user object to the request for use in route handlers
    req.user = user;
    return next();
  } catch (error: any) {
    logger.error(`Error checking driver status: ${error.message}`, {
      userId: req.session.userId,
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ message: "Internal server error" });
  }
};

/**
 * Middleware to load the authenticated user
 */
export const loadUser = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.session || !req.session.userId) {
    return next();
  }

  try {
    // Get the user from the database
    const [user] = await db.select()
      .from(users)
      .where(eq(users.id, req.session.userId))
      .limit(1);

    if (user) {
      // Remove sensitive data
      const { password, ...userWithoutPassword } = user;
      req.user = userWithoutPassword;
    }

    return next();
  } catch (error: any) {
    logger.error(`Error loading user: ${error.message}`, {
      userId: req.session.userId,
      error: error.message,
      stack: error.stack
    });
    
    return next();
  }
};

/**
 * Middleware to check if the user is the owner of a resource or an admin
 * 
 * @param getUserId Function to extract the user ID from the request
 */
/**
 * Middleware to check if a user has any of the specified roles
 * 
 * @param roles Array of roles that are allowed access
 */
export const hasRole = (roles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.session || !req.session.userId) {
      logger.warn('Unauthorized access attempt to role-protected route', {
        url: req.url,
        method: req.method,
        ip: req.ip,
        requiredRoles: roles
      });
      
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      // Get the user from the database
      const [user] = await db.select()
        .from(users)
        .where(eq(users.id, req.session.userId))
        .limit(1);

      if (!user || !roles.includes(user.role)) {
        logger.warn('Forbidden access attempt to role-protected route', {
          userId: req.session.userId,
          userRole: user?.role,
          requiredRoles: roles,
          url: req.url,
          method: req.method,
          ip: req.ip
        });
        
        return res.status(403).json({ message: "Access denied" });
      }

      // Add the user object to the request for use in route handlers
      req.user = user;
      return next();
    } catch (error: any) {
      logger.error(`Error checking role status: ${error.message}`, {
        userId: req.session.userId,
        requiredRoles: roles,
        error: error.message,
        stack: error.stack
      });
      
      return res.status(500).json({ message: "Internal server error" });
    }
  };
};

export const isOwnerOrAdmin = (getUserId: (req: Request) => number) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.session || !req.session.userId) {
      logger.warn('Unauthorized access attempt to protected resource', {
        url: req.url,
        method: req.method,
        ip: req.ip
      });
      
      return res.status(401).json({ message: "Not authenticated" });
    }

    try {
      // Get the user from the database
      const [user] = await db.select()
        .from(users)
        .where(eq(users.id, req.session.userId))
        .limit(1);

      if (!user) {
        logger.warn('User not found for owner/admin check', {
          userId: req.session.userId,
          url: req.url,
          method: req.method,
          ip: req.ip
        });
        
        return res.status(403).json({ message: "Access denied" });
      }

      // Admin always has access
      if (user.role === 'admin') {
        req.user = user;
        return next();
      }

      // Check if the user is the owner
      const resourceUserId = getUserId(req);
      
      if (resourceUserId === user.id) {
        req.user = user;
        return next();
      }

      logger.warn('Forbidden access attempt - not owner or admin', {
        userId: req.session.userId,
        resourceUserId,
        url: req.url,
        method: req.method,
        ip: req.ip
      });
      
      return res.status(403).json({ message: "Access denied" });
    } catch (error: any) {
      logger.error(`Error checking owner/admin status: ${error.message}`, {
        userId: req.session.userId,
        error: error.message,
        stack: error.stack
      });
      
      return res.status(500).json({ message: "Internal server error" });
    }
  };
};