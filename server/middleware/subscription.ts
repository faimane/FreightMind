import { Request, Response, NextFunction } from 'express';
import { db } from '../../db';
import { users } from '../../shared/schema';
import { eq } from 'drizzle-orm';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        email: string;
        username: string;
        role: string;
        [key: string]: any;
      };
    }
  }
}

const EXACT_PUBLIC_PATHS = new Set([
  '/api/login',
  '/api/register',
  '/api/logout',
  '/api/health',
  '/api/user',
  '/api/user/trial-status',
  '/api/user/profile',
  '/api/user/password',
  '/api/user/notifications',
  '/api/user/security',
  '/api/billing/plans',
  '/api/billing/subscribe',
  '/api/billing/subscription',
  '/api/billing/info',
  '/api/billing/history',
  '/api/create-payment-intent',
  '/api/version',
  '/setup',
  '/order',
  '/ready',
  '/metrics',
  '/api/fulfillment',
  '/api/contact-sales',
  '/api/driver/shipment',
  '/api/driver/update-location',
  '/api/driver/confirm-pickup',
  '/api/driver/confirm-delivery',
  '/api/fuel-prices',
]);

const PREFIX_PUBLIC_PATHS = [
  '/api/auth/',
  '/api/subscription/',
  '/api/billing/download/',
  '/api/paypal/',
  '/api/payment/',
  '/api/payments/',
  '/api/monitoring/',
  '/api/public/',
  '/api/dashboard/',
  '/webhook/',
  '/api/fulfillment/',
];

function isPublicPath(path: string): boolean {
  if (EXACT_PUBLIC_PATHS.has(path)) return true;
  return PREFIX_PUBLIC_PATHS.some(prefix => path.startsWith(prefix));
}

async function verifySubscriptionFromDb(userId: number): Promise<{ allowed: boolean; reason?: string; code?: string; redirect?: string }> {
  try {
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
      columns: {
        id: true,
        role: true,
        isTrial: true,
        trialEndsAt: true,
        isSubscribed: true,
        subscriptionStatus: true,
        acquisitionSource: true,
      }
    });

    if (!user) {
      return { allowed: false, reason: 'User not found', code: 'USER_NOT_FOUND' };
    }

    if (user.role === 'admin') {
      return { allowed: true };
    }

    if (user.isSubscribed && user.subscriptionStatus === 'active') {
      return { allowed: true };
    }

    // Affiliate-referred users with no subscription — direct to billing, no grace period
    if (user.acquisitionSource === 'affiliate' && user.subscriptionStatus === 'requires_payment') {
      return {
        allowed: false,
        reason: 'Your account requires an active subscription to get started.',
        code: 'SUBSCRIPTION_REQUIRED',
        redirect: '/billing',
      };
    }

    if (user.isTrial && user.trialEndsAt) {
      const now = new Date();
      const trialEnd = new Date(user.trialEndsAt);
      if (now <= trialEnd) {
        return { allowed: true };
      } else {
        // Auto-update status to expired in the database
        if (user.subscriptionStatus !== 'expired') {
          db.update(users)
            .set({ subscriptionStatus: 'expired' })
            .where(eq(users.id, userId))
            .catch(err => console.error('[subscription] Failed to auto-expire user:', err));
        }
        return { allowed: false, reason: 'Trial expired. Please subscribe to continue.', code: 'TRIAL_EXPIRED' };
      }
    }

    return { allowed: false, reason: 'Active subscription required to access this feature.', code: 'SUBSCRIPTION_REQUIRED' };
  } catch (error) {
    console.error('Error verifying subscription:', error);
    return { allowed: false, reason: 'Unable to verify subscription status', code: 'VERIFICATION_ERROR' };
  }
}

export async function enforceSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.path.startsWith('/api/') && !req.path.startsWith('/webhook/')) {
      return next();
    }

    if (isPublicPath(req.path)) {
      return next();
    }

    if (!req.session?.user) {
      const isProduction = process.env.NODE_ENV === 'production';
      if (isProduction) {
        console.warn(`[SUBSCRIPTION] No session user for ${req.method} ${req.path} | sessionID: ${req.sessionID || 'none'} | cookie: ${req.headers.cookie ? 'present' : 'MISSING'} | x-forwarded-for: ${req.get('x-forwarded-for') || 'none'}`);
      }
      return res.status(401).json({
        message: 'Authentication required',
        error: 'UNAUTHORIZED',
      });
    }

    if (req.session.user.role === 'admin') {
      return next();
    }

    const result = await verifySubscriptionFromDb(req.session.user.id);

    if (result.allowed) {
      return next();
    }

    const statusCode = result.code === 'TRIAL_EXPIRED' ? 402 : 403;
    const redirectUrl = result.redirect ?? (result.code === 'TRIAL_EXPIRED' ? '/pricing' : undefined);
    return res.status(statusCode).json({
      message: result.reason,
      error: result.code,
      code: result.code,
      subscriptionRequired: true,
      redirect: redirectUrl,
    });
  } catch (error) {
    console.error('Subscription enforcement error:', error);
    return res.status(503).json({
      message: 'Unable to verify subscription status. Please try again.',
      error: 'VERIFICATION_ERROR',
    });
  }
}

export async function requireAiAccess(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.session.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please log in to access AI recommendations'
      });
    }

    if (req.session.user.role === 'admin') {
      return next();
    }

    const result = await verifySubscriptionFromDb(req.session.user.id);
    if (result.allowed) {
      return next();
    }

    return res.status(403).json({
      error: result.code || 'SUBSCRIPTION_REQUIRED',
      message: result.reason || 'Active subscription required for AI features',
      subscriptionRequired: true,
    });
  } catch (error) {
    console.error('Error checking AI access:', error);
    return res.status(500).json({ 
      error: 'Server error',
      message: 'Unable to verify feature access'
    });
  }
}

export async function requireDocumentAccess(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.session.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please log in to access document generation'
      });
    }

    if (req.session.user.role === 'admin') {
      return next();
    }

    const result = await verifySubscriptionFromDb(req.session.user.id);
    if (result.allowed) {
      return next();
    }

    return res.status(403).json({
      error: result.code || 'SUBSCRIPTION_REQUIRED',
      message: result.reason || 'Active subscription required for document generation',
      subscriptionRequired: true,
    });
  } catch (error) {
    console.error('Error checking document access:', error);
    return res.status(500).json({ 
      error: 'Server error',
      message: 'Unable to verify feature access'
    });
  }
}

export async function requirePremiumAccess(featureType: 'ai_recommendations' | 'document_generation' | 'advanced_analytics' | 'api_access') {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ 
          error: 'Authentication required',
          message: 'Please log in to access premium features'
        });
      }

      if (req.session.user.role === 'admin') {
        return next();
      }

      const result = await verifySubscriptionFromDb(req.session.user.id);
      if (result.allowed) {
        return next();
      }

      return res.status(403).json({
        error: result.code || 'SUBSCRIPTION_REQUIRED',
        message: result.reason || `Active subscription required for ${featureType}`,
        subscriptionRequired: true,
      });
    } catch (error) {
      console.error(`Error checking ${featureType} access:`, error);
      return res.status(500).json({ 
        error: 'Server error',
        message: 'Unable to verify feature access'
      });
    }
  };
}

export async function checkSubscriptionStatus(req: Request, res: Response, next: NextFunction) {
  try {
    if (req.user) {
      req.user.subscriptionInfo = await import('../services/stripe-subscription')
        .then(module => module.getUserSubscriptionStatus(req.user!.id))
        .catch(error => {
          console.error('Error getting subscription status:', error);
          return null;
        });
    }
    next();
  } catch (error) {
    console.error('Error in subscription status middleware:', error);
    next();
  }
}