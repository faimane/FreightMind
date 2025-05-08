import rateLimit from 'express-rate-limit';
import { log } from '../vite';

/**
 * Global API rate limiter to protect against brute force attacks
 * Limits each IP to 100 requests per 15 minutes
 */
export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: 'Too many requests from this IP, please try again after 15 minutes',
  handler: (req, res, next, options) => {
    log(`Rate limit exceeded for IP: ${req.ip}`, 'rate-limiter');
    res.status(options.statusCode).send(options.message);
  }
});

/**
 * Stricter rate limiter for authentication endpoints
 * Limits each IP to 10 requests per 15 minutes to prevent brute force attacks
 * Increased slightly from 5 to accommodate Firebase authentication flow
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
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
 * Limits each IP to 50 requests per 15 minutes
 */
export const apiServiceRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Limit each IP to 50 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many API service requests from this IP, please try again after 15 minutes',
  handler: (req, res, next, options) => {
    log(`API service rate limit exceeded for IP: ${req.ip}`, 'rate-limiter');
    res.status(options.statusCode).send(options.message);
  }
});