import { Request, Response, NextFunction } from 'express';
import { db } from '@db';
import { shipments, subscriptionPlans, subscriptionUsage } from '@shared/schema';
import { eq, and, sql } from 'drizzle-orm';

// Check if user has exceeded their shipment limit
export async function checkShipmentLimit(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.session?.user;
    
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    // Admin users have full access - bypass all limits
    if (user.role === 'admin') {
      console.log('Admin user detected - full access granted, bypassing subscription limits');
      return next();
    }

    // For trial users, use Starter plan limits (5 shipments per month)
    // For subscribed users, get their actual plan
    let userPlan;
    
    if (user.isTrial && !user.isSubscribed) {
      // Trial users get Starter plan limits
      userPlan = await db.query.subscriptionPlans.findFirst({
        where: eq(subscriptionPlans.name, 'Starter')
      });
    } else if (user.isSubscribed) {
      // Get actual subscription plan - for now default to Pro plan for subscribed users
      userPlan = await db.query.subscriptionPlans.findFirst({
        where: eq(subscriptionPlans.name, 'Pro')
      });
    } else {
      // No trial and no subscription - shouldn't happen but handle it
      return res.status(403).json({ 
        message: "No subscription plan found. Please subscribe to continue.",
        requiresUpgrade: true,
        redirectTo: '/subscription'
      });
    }

    if (!userPlan) {
      // Fallback if plans are missing from database
      userPlan = {
        id: 1,
        name: 'Starter',
        maxShipmentsPerMonth: 5
      };
    }

    // Get current month and year
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    // Get or create usage record for current month
    let usage = await db.query.subscriptionUsage.findFirst({
      where: and(
        eq(subscriptionUsage.userId, user.id),
        eq(subscriptionUsage.month, currentMonth),
        eq(subscriptionUsage.year, currentYear)
      )
    });

    if (!usage) {
      // Create usage record if it doesn't exist
      await db.insert(subscriptionUsage).values({
        userId: user.id,
        month: currentMonth,
        year: currentYear,
        shipmentsUsed: 0,
        extraShipmentsUsed: 0
      });
      usage = { shipmentsUsed: 0, extraShipmentsUsed: 0 };
    }

    // Check if user has exceeded their limit
    const totalShipmentsUsed = (usage.shipmentsUsed || 0) + (usage.extraShipmentsUsed || 0);
    const maxShipments = userPlan.maxShipmentsPerMonth || 5; // Default to 5 for Starter

    if (totalShipmentsUsed >= maxShipments) {
      // For Starter plan, offer both upgrade and additional shipments
      const canPurchaseExtra = userPlan.name === 'Starter';
      
      return res.status(403).json({
        message: `You have reached your monthly shipment limit of ${maxShipments} shipments`,
        currentUsage: totalShipmentsUsed,
        limit: maxShipments,
        requiresUpgrade: true,
        redirectTo: '/subscription',
        planName: userPlan.name,
        options: canPurchaseExtra ? {
          upgrade: {
            message: 'Upgrade to Pro plan for 150 shipments/month',
            action: 'upgrade',
            redirectTo: '/subscription'
          },
          purchaseExtra: {
            message: 'Purchase additional shipments ($5 for 10 shipments)',
            action: 'purchase_extra',
            redirectTo: '/billing/extra-shipments'
          }
        } : {
          upgrade: {
            message: 'Upgrade your subscription for more shipments',
            action: 'upgrade', 
            redirectTo: '/subscription'
          }
        }
      });
    }

    // Add usage info to request for tracking
    req.subscriptionUsage = {
      current: totalShipmentsUsed,
      limit: maxShipments,
      remaining: maxShipments - totalShipmentsUsed
    };

    next();
  } catch (error) {
    console.error('Error checking shipment limit:', error);
    res.status(500).json({ message: 'Error checking subscription limits' });
  }
}

// Increment shipment usage after successful creation
export async function incrementShipmentUsage(userId: number) {
  try {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    // Get current usage
    const usage = await db.query.subscriptionUsage.findFirst({
      where: and(
        eq(subscriptionUsage.userId, userId),
        eq(subscriptionUsage.month, currentMonth),
        eq(subscriptionUsage.year, currentYear)
      )
    });

    if (usage) {
      // Update existing usage
      await db.update(subscriptionUsage)
        .set({ 
          shipmentsUsed: (usage.shipmentsUsed || 0) + 1,
          updatedAt: new Date()
        })
        .where(eq(subscriptionUsage.id, usage.id));
    } else {
      // Create new usage record
      await db.insert(subscriptionUsage).values({
        userId,
        month: currentMonth,
        year: currentYear,
        shipmentsUsed: 1,
        extraShipmentsUsed: 0
      });
    }
  } catch (error) {
    console.error('Error incrementing shipment usage:', error);
  }
}

// Check if trial has expired
export async function checkTrialExpired(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.session?.user;
    
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    // Admin users have full access - bypass trial checks  
    if (user.role === 'admin') {
      console.log('Admin user detected - full access granted, bypassing trial checks');
      return next();
    }

    // Check if user is on trial and if it has expired
    if (user.isTrial && user.trialEndsAt) {
      const trialEndDate = new Date(user.trialEndsAt);
      const now = new Date();
      
      if (now > trialEndDate && !user.isSubscribed) {
        return res.status(403).json({
          message: "Your free trial has expired. Please subscribe to continue using FreightMind.",
          trialExpired: true,
          redirectTo: '/subscription',
          trialEndedAt: user.trialEndsAt
        });
      }
    }

    next();
  } catch (error) {
    console.error('Error checking trial status:', error);
    res.status(500).json({ message: 'Error checking trial status' });
  }
}

// Middleware to check user limits for various features
export async function checkFeatureLimit(feature: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.session?.user;
      
      if (!user) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      // Admin users bypass all limits
      if (user.role === 'admin') {
        return next();
      }

      // Get user's current plan
      const userPlan = await db.query.subscriptionPlans.findFirst({
        where: eq(subscriptionPlans.id, user.subscriptionPlanId || 1)
      });

      if (!userPlan) {
        return res.status(403).json({ 
          message: "No subscription plan found",
          requiresUpgrade: true
        });
      }

      // Check specific feature limits
      switch (feature) {
        case 'ai_recommendations':
          if (!userPlan.includesAiRecommendations) {
            return res.status(403).json({
              message: "AI recommendations are not available in your current plan",
              requiresUpgrade: true,
              requiredPlan: 'Pro or Business',
              redirectTo: '/subscription'
            });
          }
          break;

        case 'unlimited_ai':
          if (userPlan.name !== 'Business') {
            return res.status(403).json({
              message: "Unlimited AI optimization is only available in the Business plan",
              requiresUpgrade: true,
              requiredPlan: 'Business',
              redirectTo: '/subscription'
            });
          }
          break;

        case 'api_access':
          if (userPlan.name === 'Starter') {
            return res.status(403).json({
              message: "API access is not available in your current plan",
              requiresUpgrade: true,
              requiredPlan: 'Pro or Business',
              redirectTo: '/subscription'
            });
          }
          break;

        case 'full_api_access':
          if (userPlan.name !== 'Business') {
            return res.status(403).json({
              message: "Full API access is only available in the Business plan",
              requiresUpgrade: true,
              requiredPlan: 'Business',
              redirectTo: '/subscription'
            });
          }
          break;

        case 'multilingual':
          if (userPlan.name !== 'Business') {
            return res.status(403).json({
              message: "Multilingual support (8 languages) is only available in the Business plan",
              requiresUpgrade: true,
              requiredPlan: 'Business',
              redirectTo: '/subscription'
            });
          }
          break;

        case 'crm_customers':
          if (userPlan.name === 'Starter') {
            return res.status(403).json({
              message: "CRM customer management is not available in your current plan",
              requiresUpgrade: true,
              requiredPlan: 'Pro or Business',
              redirectTo: '/subscription'
            });
          }
          // Additional logic to check customer count against maxCrmCustomers would go here
          break;

        case 'warehouse_management':
          const maxWarehouses = userPlan.maxWarehouses || 1;
          // You would check actual warehouse count here
          break;

        case 'fleet_tracking':
          if (!userPlan.includesDeviceTracking) {
            return res.status(403).json({
              message: "Real-time fleet tracking is not available in your current plan",
              requiresUpgrade: true,
              requiredPlan: 'Pro or Business',
              redirectTo: '/subscription'
            });
          }
          break;
      }

      next();
    } catch (error) {
      console.error('Error checking feature limit:', error);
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