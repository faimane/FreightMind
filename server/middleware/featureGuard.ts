import { Request, Response, NextFunction } from 'express';
import { hasFeature, getRequiredPlan, PLANS, type PlanFeaturesMap } from '../services/pricing';

const PLAN_DISPLAY: Record<string, string> = {
  starter:    'Starter',
  pro:        'Pro',
  business:   'Business',
  enterprise: 'Enterprise',
};

/**
 * Middleware factory: blocks requests if the authenticated user's plan
 * does not include the given feature.  Admins always pass.
 *
 * Returns HTTP 403 with a machine-readable JSON body:
 *   { error, feature, current_plan, required_plan, upgrade_url, message }
 */
export function requireFeature(feature: keyof PlanFeaturesMap) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.session?.user as any;

    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (user.role === 'admin') {
      return next();
    }

    const currentPlan: string = user.subscriptionPlan ?? 'starter';
    const requiredPlan = getRequiredPlan(feature as string);

    if (!hasFeature(currentPlan, feature)) {
      const featureLabel = (feature as string)
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      return res.status(403).json({
        error: 'Feature not available on your plan',
        feature,
        current_plan: currentPlan,
        required_plan: requiredPlan,
        upgrade_url: '/pricing',
        message: `Upgrade to ${PLAN_DISPLAY[requiredPlan] ?? requiredPlan} to access ${featureLabel}`,
      });
    }

    next();
  };
}
