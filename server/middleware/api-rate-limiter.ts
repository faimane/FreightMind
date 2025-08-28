import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';

/**
 * Rate limiting middleware for expensive external API calls
 * to prevent abuse and manage costs
 */

// AI Services rate limiting (Anthropic)
export const aiServiceRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 AI requests per minute per IP
  message: {
    error: 'Too many AI requests. Please wait before requesting more AI recommendations.',
    retryAfter: 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    // Rate limit by user ID if authenticated, otherwise by IP
    return (req.session?.userId?.toString()) || req.ip;
  }
});

// Google Maps API rate limiting
export const mapsApiRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 map requests per minute per IP
  message: {
    error: 'Too many map requests. Please wait before making more location requests.',
    retryAfter: 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    return (req.session?.userId?.toString()) || req.ip;
  }
});

// Weather API rate limiting
export const weatherApiRateLimit = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 50, // 50 weather requests per 5 minutes per IP
  message: {
    error: 'Too many weather requests. Please wait before requesting more weather data.',
    retryAfter: 300
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    return (req.session?.userId?.toString()) || req.ip;
  }
});

// AviationStack API rate limiting
export const aviationApiRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // 20 aviation requests per minute per IP
  message: {
    error: 'Too many aviation data requests. Please wait before requesting more flight information.',
    retryAfter: 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    return (req.session?.userId?.toString()) || req.ip;
  }
});

// General external API rate limiting (for other third-party services)
export const externalApiRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 25, // 25 external API requests per minute per IP
  message: {
    error: 'Too many external API requests. Please wait before making more requests.',
    retryAfter: 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    return (req.session?.userId?.toString()) || req.ip;
  }
});

/**
 * Enhanced rate limiter with cost tracking for premium services
 */
export class APIUsageTracker {
  private static usageMap = new Map<string, { count: number, cost: number, lastReset: number }>();
  private static readonly RESET_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours

  static trackUsage(userId: string, service: string, cost: number = 0) {
    const key = `${userId}:${service}`;
    const now = Date.now();
    
    let usage = this.usageMap.get(key);
    if (!usage || (now - usage.lastReset) > this.RESET_INTERVAL) {
      usage = { count: 0, cost: 0, lastReset: now };
    }
    
    usage.count++;
    usage.cost += cost;
    this.usageMap.set(key, usage);
    
    return usage;
  }
  
  static getUsage(userId: string, service: string) {
    const key = `${userId}:${service}`;
    const usage = this.usageMap.get(key);
    const now = Date.now();
    
    if (!usage || (now - usage.lastReset) > this.RESET_INTERVAL) {
      return { count: 0, cost: 0, lastReset: now };
    }
    
    return usage;
  }
  
  static createCostTrackingMiddleware(service: string, baseCost: number = 0.01) {
    return (req: Request, res: Response, next: NextFunction) => {
      const userId = req.session?.userId?.toString() || 'anonymous';
      
      // Track the API usage
      const usage = this.trackUsage(userId, service, baseCost);
      
      // Add usage info to request for potential logging
      (req as any).apiUsage = { service, cost: baseCost, totalUsage: usage };
      
      next();
    };
  }
}

// Export cost tracking middleware for different services
export const trackAIUsage = APIUsageTracker.createCostTrackingMiddleware('anthropic', 0.05);
export const trackMapsUsage = APIUsageTracker.createCostTrackingMiddleware('google_maps', 0.02);
export const trackWeatherUsage = APIUsageTracker.createCostTrackingMiddleware('weather', 0.01);
export const trackAviationUsage = APIUsageTracker.createCostTrackingMiddleware('aviation', 0.03);