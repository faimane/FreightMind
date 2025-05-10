import rateLimit from 'express-rate-limit';
import { log } from '../vite';

// Determine if we're in a development environment
const isDevelopment = process.env.NODE_ENV !== 'production';

// Skip rate limiting for development environment to avoid issues during rapid development cycles
const skipRateLimit = (req, res, next) => {
  return next();
};

// Create a rate limiter factory that returns either a no-op middleware in development 
// or the actual rate limiter in production
const createRateLimiter = (options) => {
  if (isDevelopment) {
    // For development, use much higher limits or skip entirely for local requests
    return (req, res, next) => {
      // Check if request is from localhost or internal network
      const ip = req.ip || '';
      if (ip.includes('127.0.0.1') || ip.includes('localhost') || ip.startsWith('10.')) {
        return next(); // Skip rate limiting for local development
      }
      
      // Otherwise use a very permissive rate limiter
      const devLimiter = rateLimit({
        ...options,
        max: 5000, // Very high limit for development
        windowMs: 1 * 60 * 1000 // 1 minute window for development
      });
      
      return devLimiter(req, res, next);
    };
  }
  
  // For production, use the configured rate limiter
  return rateLimit(options);
};

/**
 * Global API rate limiter to protect against brute force attacks
 * Limits each IP to 100 requests per 15 minutes in production
 * Much more permissive in development
 */
export const globalRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // Increased limit for production
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: 'Too many requests from this IP, please try again after 15 minutes',
  handler: (req, res, next, options) => {
    log(`Rate limit exceeded for IP: ${req.ip}`, 'rate-limiter');
    res.status(options.statusCode).send(options.message);
  },
  skip: (req) => {
    // Skip rate limiting for static assets
    return req.path.endsWith('.js') || 
           req.path.endsWith('.css') || 
           req.path.endsWith('.png') || 
           req.path.endsWith('.jpg') || 
           req.path.endsWith('.svg') || 
           req.path.endsWith('.ico') ||
           req.path.endsWith('.tsx') ||
           req.path.endsWith('.ts');
  }
});

/**
 * Rate limiter for authentication endpoints
 * Limits each IP to 50 requests per 15 minutes in production
 * More permissive in development
 */
export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Increased for production
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many login attempts from this IP, please try again after 15 minutes',
  handler: (req, res, next, options) => {
    log(`Auth rate limit exceeded for IP: ${req.ip}`, 'rate-limiter');
    res.status(options.statusCode).send(options.message);
  }
});

/**
 * Rate limiter for API endpoints that consume external services
 * Limits each IP to 200 requests per 15 minutes in production
 * More permissive in development
 */
export const apiServiceRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // Increased for production
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many API service requests from this IP, please try again after 15 minutes',
  handler: (req, res, next, options) => {
    log(`API service rate limit exceeded for IP: ${req.ip}`, 'rate-limiter');
    res.status(options.statusCode).send(options.message);
  }
});

/**
 * Special rate limiter for Firebase authentication
 * Much higher limit to handle the Firebase authentication flow
 * More permissive in development
 */
export const firebaseAuthRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased for production
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many Firebase authentication requests from this IP, please try again after 15 minutes',
  handler: (req, res, next, options) => {
    log(`Firebase auth rate limit exceeded for IP: ${req.ip}`, 'rate-limiter');
    res.status(options.statusCode).send(options.message);
  }
});