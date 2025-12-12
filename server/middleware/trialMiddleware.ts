import { Request, Response, NextFunction } from 'express';
import { db } from '../../db';
import { users } from '../../shared/schema';
import { eq } from 'drizzle-orm';

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
}

export async function checkTrialAccess(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    // Skip trial check if user is not authenticated
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Admin users always have full access - bypass all trial checks
    if (req.user.role === 'admin') {
      return next();
    }

    // Get user's trial status from database
    const user = await db.query.users.findFirst({
      where: eq(users.id, req.user.id),
      columns: {
        id: true,
        isTrial: true,
        trialEndsAt: true,
        isSubscribed: true,
        subscriptionStatus: true,
        role: true,
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Admin users always have full access (double-check from database)
    if (user.role === 'admin') {
      return next();
    }

    // Allow access if user has active subscription
    if (user.isSubscribed && user.subscriptionStatus === 'active') {
      return next();
    }

    // Check if trial is still active
    if (user.isTrial && user.trialEndsAt) {
      const now = new Date();
      const trialEnd = new Date(user.trialEndsAt);
      
      if (now <= trialEnd) {
        // Trial is still active
        return next();
      } else {
        // Trial has expired
        return res.status(403).json({ 
          message: 'Trial expired. Please subscribe to continue.',
          code: 'TRIAL_EXPIRED'
        });
      }
    }

    // No trial or subscription - deny access
    return res.status(403).json({ 
      message: 'Access denied. Please subscribe to use this feature.',
      code: 'SUBSCRIPTION_REQUIRED'
    });

  } catch (error) {
    console.error('Trial middleware error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// Middleware specifically for premium features
export async function requireSubscription(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Admin users always have full access to premium features
    if (req.user.role === 'admin') {
      return next();
    }

    const user = await db.query.users.findFirst({
      where: eq(users.id, req.user.id),
      columns: {
        isSubscribed: true,
        subscriptionStatus: true,
        role: true,
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Admin users always have full access (double-check from database)
    if (user.role === 'admin') {
      return next();
    }

    // Only allow access with active subscription
    if (user.isSubscribed && user.subscriptionStatus === 'active') {
      return next();
    }

    return res.status(403).json({ 
      message: 'Premium subscription required for this feature.',
      code: 'PREMIUM_REQUIRED'
    });

  } catch (error) {
    console.error('Subscription middleware error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}