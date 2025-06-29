import { Request, Response, NextFunction } from 'express';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        username: string;
        email: string;
        fullName: string;
        role: string;
        companyName?: string;
        isTrial?: boolean;
        isSubscribed?: boolean;
        subscriptionStatus?: string;
        [key: string]: any;
      };
    }
  }
}

/**
 * Middleware to check if user is authenticated
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.user) {
    return res.status(401).json({ 
      message: 'Authentication required',
      error: 'UNAUTHORIZED'
    });
  }
  
  // Attach user to request for convenience
  req.user = req.session.user;
  next();
}

/**
 * Middleware to check if user has a specific role
 * Future-proofed for multiple roles
 */
export function requireRole(role: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.user) {
      return res.status(401).json({ 
        message: 'Authentication required',
        error: 'UNAUTHORIZED'
      });
    }
    
    if (req.session.user.role !== role) {
      return res.status(403).json({ 
        message: `Access denied. ${role} role required.`,
        error: 'FORBIDDEN',
        requiredRole: role,
        userRole: req.session.user.role
      });
    }
    
    req.user = req.session.user;
    next();
  };
}

/**
 * Middleware to check if user is a manager (current primary role)
 */
export function requireManager(req: Request, res: Response, next: NextFunction) {
  return requireRole('manager')(req, res, next);
}

/**
 * Middleware to check subscription or trial status
 * Based on subscription status, not role
 */
export function requireSubscriptionAccess(req: Request, res: Response, next: NextFunction) {
  if (!req.session.user) {
    return res.status(401).json({ 
      message: 'Authentication required',
      error: 'UNAUTHORIZED'
    });
  }
  
  const user = req.session.user;
  const now = new Date();
  
  // Check if user has active subscription
  if (user.isSubscribed && user.subscriptionStatus === 'active') {
    req.user = user;
    return next();
  }
  
  // Check if user is on trial and trial hasn't expired
  if (user.isTrial && user.trialEndsAt) {
    const trialEnd = new Date(user.trialEndsAt);
    if (now <= trialEnd) {
      req.user = user;
      return next();
    }
  }
  
  return res.status(403).json({
    message: 'Active subscription or trial required',
    error: 'SUBSCRIPTION_REQUIRED',
    subscriptionStatus: user.subscriptionStatus,
    isTrial: user.isTrial,
    trialExpired: user.isTrial && user.trialEndsAt && now > new Date(user.trialEndsAt)
  });
}

/**
 * Middleware to attach user info without requiring authentication
 * Useful for optional authentication scenarios
 */
export function attachUser(req: Request, res: Response, next: NextFunction) {
  if (req.session.user) {
    req.user = req.session.user;
  }
  next();
}