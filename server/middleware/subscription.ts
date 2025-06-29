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
 */
export async function requireAiAccess(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.session.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please log in to access AI recommendations'
      });
    }

    const hasAccess = await hasFeatureAccess(req.session.user.id, 'ai_recommendations');
    
    if (!hasAccess) {
      return res.status(403).json({
        error: 'Premium feature',
        message: 'AI recommendations are available with a paid subscription. Upgrade to unlock AI-powered route optimization and shipping insights.',
        featureType: 'ai_recommendations',
        upgradeRequired: true
      });
    }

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
 */
export async function requireDocumentAccess(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.session.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please log in to access document generation'
      });
    }

    const hasAccess = await hasFeatureAccess(req.session.user.id, 'document_generation');
    
    if (!hasAccess) {
      return res.status(403).json({
        error: 'Premium feature',
        message: 'Document generation is available with a paid subscription. Upgrade to unlock professional shipping documents and automated invoice generation.',
        featureType: 'document_generation',
        upgradeRequired: true
      });
    }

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