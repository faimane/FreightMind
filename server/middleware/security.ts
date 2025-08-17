/**
 * Enhanced security middleware for production
 */

import { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import crypto from 'crypto';
import { logger } from './logger';
import productionConfig from '../config/production';

// Security headers middleware
export const securityHeaders = helmet({
  contentSecurityPolicy: productionConfig.security.csp,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
  referrerPolicy: { policy: 'same-origin' },
  permittedCrossDomainPolicies: false,
});

// Request ID middleware for tracking
export const requestId = (req: Request, res: Response, next: NextFunction) => {
  req.id = crypto.randomUUID();
  res.setHeader('X-Request-ID', req.id);
  next();
};

// IP address extraction middleware
export const extractIpAddress = (req: Request, res: Response, next: NextFunction) => {
  const forwarded = req.headers['x-forwarded-for'] as string;
  req.ip = forwarded ? forwarded.split(',')[0].trim() : req.socket.remoteAddress || '';
  next();
};

// Request sanitization middleware
export const sanitizeRequest = (req: Request, res: Response, next: NextFunction) => {
  // Sanitize query parameters
  if (req.query) {
    Object.keys(req.query).forEach(key => {
      if (typeof req.query[key] === 'string') {
        // Remove potential XSS vectors
        req.query[key] = (req.query[key] as string)
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
          .replace(/javascript:/gi, '')
          .replace(/on\w+\s*=/gi, '');
      }
    });
  }
  
  // Sanitize body parameters
  if (req.body && typeof req.body === 'object') {
    const sanitizeObject = (obj: any): any => {
      Object.keys(obj).forEach(key => {
        if (typeof obj[key] === 'string') {
          obj[key] = obj[key]
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/javascript:/gi, '')
            .replace(/on\w+\s*=/gi, '');
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
          sanitizeObject(obj[key]);
        }
      });
    };
    sanitizeObject(req.body);
  }
  
  next();
};

// API key validation middleware
export const validateApiKey = async (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers['x-api-key'] as string;
  
  if (!apiKey) {
    return next(); // Skip if no API key provided
  }
  
  // Validate API key format
  if (apiKey.length < productionConfig.security.apiKeyValidation.minLength ||
      apiKey.length > productionConfig.security.apiKeyValidation.maxLength) {
    logger.warn('Invalid API key format', { ip: req.ip });
    return res.status(401).json({ error: 'Invalid API key format' });
  }
  
  // Additional API key validation logic would go here
  next();
};

// Security audit logging
export const auditLog = (action: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const logData = {
        action,
        requestId: req.id,
        method: req.method,
        path: req.path,
        ip: req.ip,
        userId: req.user?.id,
        statusCode: res.statusCode,
        duration,
        userAgent: req.headers['user-agent'],
      };
      
      if (res.statusCode >= 400) {
        logger.warn('Security audit', logData);
      } else {
        logger.info('Security audit', logData);
      }
    });
    
    next();
  };
};

// Prevent parameter pollution
export const preventParameterPollution = (req: Request, res: Response, next: NextFunction) => {
  // Convert arrays to last value for query parameters
  if (req.query) {
    Object.keys(req.query).forEach(key => {
      const value = req.query[key];
      if (Array.isArray(value)) {
        req.query[key] = value[value.length - 1];
      }
    });
  }
  next();
};

// Check for suspicious patterns
export const detectSuspiciousActivity = (req: Request, res: Response, next: NextFunction) => {
  const suspiciousPatterns = [
    /(\.\.|\/\/)/,  // Path traversal
    /(union|select|insert|delete|update|drop|create)\s/i,  // SQL injection
    /<(script|iframe|object|embed|img)/i,  // XSS attempts
    /\$\{.*\}/,  // Template injection
    /process\.|require\(|import\s/,  // Code injection
  ];
  
  const checkString = (str: string): boolean => {
    return suspiciousPatterns.some(pattern => pattern.test(str));
  };
  
  // Check URL
  if (checkString(req.url)) {
    logger.warn('Suspicious URL pattern detected', { 
      url: req.url, 
      ip: req.ip,
      userId: req.user?.id 
    });
    return res.status(400).json({ error: 'Invalid request' });
  }
  
  // Check headers
  const suspiciousHeaders = Object.entries(req.headers).find(([key, value]) => {
    return typeof value === 'string' && checkString(value);
  });
  
  if (suspiciousHeaders) {
    logger.warn('Suspicious header detected', { 
      header: suspiciousHeaders[0],
      ip: req.ip,
      userId: req.user?.id 
    });
    return res.status(400).json({ error: 'Invalid request headers' });
  }
  
  next();
};

// Combined security middleware
export const enhancedSecurity = [
  requestId,
  extractIpAddress,
  securityHeaders,
  preventParameterPollution,
  sanitizeRequest,
  detectSuspiciousActivity,
  validateApiKey,
];

export default enhancedSecurity;