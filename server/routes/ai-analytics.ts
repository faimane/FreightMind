import { Router, Request, Response } from 'express';
import { getUserAIUsageStats, getOrganizationAIUsageStats, checkAIUsageLimits } from '../services/ai-usage-tracker';

const router = Router();

/**
 * AI Usage Analytics Routes
 */

// Get current user's AI usage statistics
router.get('/usage/user', async (req: Request, res: Response) => {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const days = parseInt(req.query.days as string) || 30;
    const stats = await getUserAIUsageStats(userId, days);
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching user AI usage stats:', error);
    res.status(500).json({ error: 'Failed to fetch usage statistics' });
  }
});

// Get organization-wide AI usage statistics (admin only)
router.get('/usage/organization', async (req: Request, res: Response) => {
  try {
    // Check if user is admin
    const userRole = req.session?.userRole;
    if (userRole !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const days = parseInt(req.query.days as string) || 30;
    const stats = await getOrganizationAIUsageStats(days);
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching organization AI usage stats:', error);
    res.status(500).json({ error: 'Failed to fetch usage statistics' });
  }
});

// Check current user's AI usage limits
router.get('/limits/check', async (req: Request, res: Response) => {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const limits = await checkAIUsageLimits(userId);
    
    res.json(limits);
  } catch (error) {
    console.error('Error checking AI usage limits:', error);
    res.status(500).json({ error: 'Failed to check usage limits' });
  }
});

// Get AI usage summary for dashboard
router.get('/summary', async (req: Request, res: Response) => {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    // Get basic usage stats for the last 7 days
    const [weeklyStats, limits] = await Promise.all([
      getUserAIUsageStats(userId, 7),
      checkAIUsageLimits(userId)
    ]);
    
    const summary = {
      weeklyStats: {
        totalCalls: weeklyStats.total.totalCalls,
        totalCost: parseFloat(weeklyStats.total.totalCost || "0").toFixed(2),
        averageCostPerCall: weeklyStats.total.totalCalls > 0 
          ? (parseFloat(weeklyStats.total.totalCost || "0") / weeklyStats.total.totalCalls).toFixed(4)
          : "0.0000"
      },
      limits: {
        dailyUsage: limits.dailyUsage.toFixed(2),
        dailyLimit: limits.dailyLimit.toFixed(2),
        dailyPercentage: ((limits.dailyUsage / limits.dailyLimit) * 100).toFixed(1),
        monthlyUsage: limits.monthlyUsage.toFixed(2),
        monthlyLimit: limits.monthlyLimit.toFixed(2),
        monthlyPercentage: ((limits.monthlyUsage / limits.monthlyLimit) * 100).toFixed(1),
        warningLevel: limits.warningLevel
      },
      recommendations: generateUsageRecommendations(limits, weeklyStats)
    };
    
    res.json(summary);
  } catch (error) {
    console.error('Error fetching AI usage summary:', error);
    res.status(500).json({ error: 'Failed to fetch usage summary' });
  }
});

/**
 * Generate usage recommendations based on current usage patterns
 */
function generateUsageRecommendations(limits: any, weeklyStats: any): string[] {
  const recommendations = [];
  
  if (limits.warningLevel === 'critical') {
    recommendations.push('You are approaching your daily/monthly AI usage limits. Consider optimizing your requests.');
  } else if (limits.warningLevel === 'warning') {
    recommendations.push('You are at 80% of your AI usage limits. Monitor your usage carefully.');
  }
  
  const avgCostPerCall = weeklyStats.total.totalCalls > 0 
    ? parseFloat(weeklyStats.total.totalCost || "0") / weeklyStats.total.totalCalls
    : 0;
    
  if (avgCostPerCall > 0.10) {
    recommendations.push('Your average cost per AI request is high. Consider using more efficient prompts or models.');
  }
  
  if (weeklyStats.total.totalCalls === 0) {
    recommendations.push('You haven\'t used AI features recently. Explore AI-powered route optimization and recommendations.');
  } else if (weeklyStats.total.totalCalls > 100) {
    recommendations.push('You\'re a heavy AI user! Consider upgrading to a plan with higher limits for better value.');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('Your AI usage is well within limits and cost-effective. Keep up the good work!');
  }
  
  return recommendations;
}

export default router;