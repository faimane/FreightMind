import { Request, Response, NextFunction } from 'express';
import { db } from '@db';
import { users } from '@shared/schema';
import { eq } from 'drizzle-orm';
import { hasFeature, type PlanFeaturesMap } from '../services/pricing';

/**
 * Middleware: checks the trial has not expired.
 * Admins bypass this check.
 */
export async function checkTrialExpired(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.session?.user;

    if (!user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    if (user.role === 'admin') {
      return next();
    }

    if (user.isTrial && user.trialEndsAt) {
      const trialEndDate = new Date(user.trialEndsAt);
      if (new Date() > trialEndDate && !user.isSubscribed) {
        return res.status(403).json({
          message: 'Your free trial has expired. Please subscribe to continue using FreightMind.',
          trialExpired: true,
          redirectTo: '/subscription',
          trialEndedAt: user.trialEndsAt,
        });
      }
    }

    next();
  } catch (error) {
    console.error('Error checking trial status:', error);
    res.status(500).json({ message: 'Error checking trial status' });
  }
}

/**
 * Factory: returns middleware that checks whether the user's plan includes
 * the given feature key (from PlanFeaturesMap).
 * Admins always pass.
 */
export function checkFeatureAccess(feature: keyof PlanFeaturesMap) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.session?.user;

      if (!user) {
        return res.status(401).json({ message: 'Not authenticated' });
      }

      if (user.role === 'admin') {
        return next();
      }

      const planId: string = (user as any).subscriptionPlan ?? 'starter';

      if (!hasFeature(planId, feature)) {
        return res.status(403).json({
          message: `This feature is not available on your current plan. Please upgrade to access it.`,
          feature,
          requiresUpgrade: true,
          redirectTo: '/pricing',
        });
      }

      next();
    } catch (error) {
      console.error('Error checking feature access:', error);
      res.status(500).json({ message: 'Error checking feature access' });
    }
  };
}

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      subscriptionUsage?: {
        current: number;
        limit: number;
        remaining: number;
      };
    }
  }
}
