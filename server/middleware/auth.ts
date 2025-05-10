import { Request, Response, NextFunction } from 'express';
import { logger } from './logger';

/**
 * Middleware to check if user is authenticated
 */
export function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    logger.warn('Unauthorized access attempt', {
      service: 'auth-middleware',
      action: 'check-auth',
      status: 'unauthorized',
      ip: req.ip,
      path: req.path
    });
    return res.status(401).json({ message: "Not authenticated" });
  }
  next();
}

/**
 * Middleware to check if user is an admin
 */
export function checkAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    logger.warn('Non-admin access attempt to admin-only resource', {
      service: 'auth-middleware',
      action: 'check-admin',
      status: 'forbidden',
      ip: req.ip,
      path: req.path,
      userId: req.user?.id,
      userRole: req.user?.role
    });
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

/**
 * Middleware to check if user is a warehouse staff
 */
export function checkWarehouseStaff(req: Request, res: Response, next: NextFunction) {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'warehouse_staff')) {
    logger.warn('Unauthorized warehouse staff access attempt', {
      service: 'auth-middleware',
      action: 'check-warehouse-staff',
      status: 'forbidden',
      ip: req.ip,
      path: req.path,
      userId: req.user?.id,
      userRole: req.user?.role
    });
    return res.status(403).json({ message: "Warehouse staff access required" });
  }
  next();
}

/**
 * Middleware to check if user is a driver
 */
export function checkDriver(req: Request, res: Response, next: NextFunction) {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'driver')) {
    logger.warn('Unauthorized driver access attempt', {
      service: 'auth-middleware',
      action: 'check-driver',
      status: 'forbidden',
      ip: req.ip,
      path: req.path,
      userId: req.user?.id,
      userRole: req.user?.role
    });
    return res.status(403).json({ message: "Driver access required" });
  }
  next();
}

/**
 * Middleware to check if user owns the requested resource or is an admin
 * @param getResourceUserId Function to extract the owner user ID from the request
 */
export function checkResourceOwner(getResourceUserId: (req: Request) => Promise<number | null>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Always allow admins
      if (req.user && req.user.role === 'admin') {
        return next();
      }
      
      const resourceUserId = await getResourceUserId(req);
      
      if (!resourceUserId) {
        return res.status(404).json({ message: "Resource not found" });
      }
      
      if (req.user && req.user.id === resourceUserId) {
        return next();
      }
      
      logger.warn('Unauthorized resource access attempt', {
        service: 'auth-middleware',
        action: 'check-resource-owner',
        status: 'forbidden',
        ip: req.ip,
        path: req.path,
        userId: req.user?.id,
        resourceUserId
      });
      
      return res.status(403).json({ message: "Access denied" });
    } catch (error: any) {
      logger.error(`Error in checkResourceOwner middleware: ${error.message}`, {
        service: 'auth-middleware',
        action: 'check-resource-owner',
        status: 'error',
        error: error.message,
        stack: error.stack
      });
      return res.status(500).json({ message: "Server error" });
    }
  };
}