import rateLimit from 'express-rate-limit';

// Rate limiter for GPS updates - more frequent updates allowed
export const gpsRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // limit each IP to 60 requests per windowMs (1 per second)
  message: 'Too many GPS updates, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter for document generation - more restrictive
export const documentRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 document generations per windowMs
  message: 'Too many document generation requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// General API rate limiter
export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// File upload rate limiter
export const uploadRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // limit each IP to 20 uploads per windowMs
  message: 'Too many file uploads, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
