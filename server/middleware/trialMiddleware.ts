import { Request, Response, NextFunction } from 'express';
import { db } from '@db';
import { users } from '@shared/schema';
import { eq } from 'drizzle-orm';

export interface TrialStatus {
  isTrialActive: boolean;
  trialEndsAt: Date | null;
  daysRemaining: number;
  isSubscribed: boolean;
  subscriptionStatus: string;
  needsPayment: boolean;
}

export async function checkTrialStatus(userId: number): Promise<TrialStatus> {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId)
  });

  if (!user) {
    throw new Error('User not found');
  }

  const now = new Date();
  const trialEndsAt = user.trialEndsAt;
  const isSubscribed = user.isSubscribed || false;
  const subscriptionStatus = user.subscriptionStatus || 'trial';

  // If user has active subscription, grant access
  if (isSubscribed && subscriptionStatus === 'active') {
    return {
      isTrialActive: true,
      trialEndsAt,
      daysRemaining: 0,
      isSubscribed: true,
      subscriptionStatus,
      needsPayment: false
    };
  }

  // Check trial status
  let isTrialActive = true;
  let daysRemaining = 7;
  let needsPayment = false;

  if (trialEndsAt) {
    const timeDiff = trialEndsAt.getTime() - now.getTime();
    daysRemaining = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    
    if (daysRemaining <= 0) {
      isTrialActive = false;
      needsPayment = true;
      daysRemaining = 0;
    }
  } else {
    // First time user - set trial end date
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + 7);
    
    await db.update(users)
      .set({ 
        trialEndsAt: trialEnd,
        isTrial: true 
      })
      .where(eq(users.id, userId));
    
    daysRemaining = 7;
  }

  return {
    isTrialActive,
    trialEndsAt,
    daysRemaining,
    isSubscribed,
    subscriptionStatus,
    needsPayment
  };
}

export const requireActiveSubscription = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.session?.user?.id) {
      return res.status(401).json({ 
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    const userId = req.session.user.id;
    const trialStatus = await checkTrialStatus(userId);

    // Allow access if trial is active or user is subscribed
    if (trialStatus.isTrialActive || trialStatus.isSubscribed) {
      // Attach trial status to request for use in routes
      (req as any).trialStatus = trialStatus;
      return next();
    }

    // Trial expired and no active subscription
    return res.status(402).json({
      error: 'Subscription required',
      code: 'TRIAL_EXPIRED',
      message: 'Your 7-day free trial has expired. Please subscribe to continue using FreightMind.',
      trialStatus
    });

  } catch (error) {
    console.error('Trial check error:', error);
    return res.status(500).json({ 
      error: 'Failed to verify subscription status',
      code: 'TRIAL_CHECK_ERROR'
    });
  }
};

export const requireActiveSubscriptionForRoute = (req: Request, res: Response, next: NextFunction) => {
  // Skip trial check for authentication and subscription routes
  const exemptRoutes = [
    '/api/auth/',
    '/api/user/trial-status',
    '/api/payments/',
    '/api/subscription',
    '/api/login',
    '/api/logout',
    '/api/register'
  ];

  const isExempt = exemptRoutes.some(route => req.path.startsWith(route));
  
  if (isExempt) {
    return next();
  }

  return requireActiveSubscription(req, res, next);
};