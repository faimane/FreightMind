import { Request, Response, NextFunction } from 'express';
import { hasFeatureAccess } from '../services/stripe-subscription';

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

/**
 * Middleware to check if user has access to AI recommendations
 * DEVELOPMENT MODE: All restrictions removed for testing
 */
export async function requireAiAccess(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.session.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please log in to access AI recommendations'
      });
    }

    // DEVELOPMENT MODE: Grant all authenticated users full access
    next();
  } catch (error) {
    console.error('Error checking AI access:', error);
    return res.status(500).json({ 
      error: 'Server error',
      message: 'Unable to verify feature access'
    });
  }
}

/**
 * Middleware to check if user has access to document generation
 * DEVELOPMENT MODE: All restrictions removed for testing
 */
export async function requireDocumentAccess(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.session.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please log in to access document generation'
      });
    }

    // DEVELOPMENT MODE: Grant all authenticated users full access
    next();
  } catch (error) {
    console.error('Error checking document access:', error);
    return res.status(500).json({ 
      error: 'Server error',
      message: 'Unable to verify feature access'
    });
  }
}



/**
 * General middleware to check premium feature access
 * DEVELOPMENT MODE: All restrictions removed for testing
 */
export async function requirePremiumAccess(featureType: 'ai_recommendations' | 'document_generation' | 'advanced_analytics' | 'api_access') {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.session.user) {
        return res.status(401).json({ 
          error: 'Authentication required',
          message: 'Please log in to access premium features'
        });
      }

      // DEVELOPMENT MODE: Grant all authenticated users full access
      next();
    } catch (error) {
      console.error(`Error checking ${featureType} access:`, error);
      return res.status(500).json({ 
        error: 'Server error',
        message: 'Unable to verify feature access'
      });
    }
  };
}

/**
 * Middleware to check subscription status (non-blocking)
 */
export async function checkSubscriptionStatus(req: Request, res: Response, next: NextFunction) {
  try {
    if (req.user) {
      // You can add subscription status to the request object here
      // This is useful for displaying subscription info in the UI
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
    next(); // Continue without subscription info
  }
}