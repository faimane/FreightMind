import winston from 'winston';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

// Configure Winston logger
const winstonLogger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'logitrack-api' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    // Add file transports in production
    ...(process.env.NODE_ENV === 'production' 
      ? [
          new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
          new winston.transports.File({ filename: 'logs/combined.log' })
        ] 
      : [])
  ]
});

// Create a namespaced logger
export function createContextLogger(ctx: { context: string, [key: string]: any } = { context: 'app' }) {
  return {
    error: (message: string, meta: Record<string, any> = {}) => {
      winstonLogger.error(message, { ...ctx, ...meta });
    },
    warn: (message: string, meta: Record<string, any> = {}) => {
      winstonLogger.warn(message, { ...ctx, ...meta });
    },
    info: (message: string, meta: Record<string, any> = {}) => {
      winstonLogger.info(message, { ...ctx, ...meta });
    },
    debug: (message: string, meta: Record<string, any> = {}) => {
      winstonLogger.debug(message, { ...ctx, ...meta });
    }
  };
}

// Default logger instance
export const logger = createContextLogger();

// Create request ID middleware
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  req.id = req.headers['x-request-id'] as string || randomUUID();
  res.setHeader('X-Request-ID', req.id);
  next();
}

// Create logger middleware
export function loggerMiddleware(req: Request, res: Response, next: NextFunction) {
  const startTime = Date.now();
  
  // Log request
  logger.info(`${req.method} ${req.url}`, {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    requestId: req.id
  });
  
  // Capture response
  const originalEnd = res.end;
  
  // Override end method to log response
  res.end = function(chunk?: any, encoding?: any, cb?: any): any {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    
    if (statusCode >= 400) {
      logger.warn(`${req.method} ${req.url} ${statusCode} in ${duration}ms`, {
        method: req.method,
        url: req.url,
        statusCode,
        duration,
        ip: req.ip,
        requestId: req.id
      });
    } else {
      logger.info(`${req.method} ${req.url} ${statusCode} in ${duration}ms`, {
        method: req.method,
        url: req.url,
        statusCode,
        duration,
        ip: req.ip,
        requestId: req.id
      });
    }
    
    // Call original end method
    return originalEnd.call(this, chunk, encoding, cb);
  };
  
  next();
}

// Error logger middleware
export function errorLoggerMiddleware(err: Error, req: Request, res: Response, next: NextFunction) {
  logger.error(`Error processing request: ${err.message}`, {
    method: req.method,
    url: req.url,
    ip: req.ip,
    error: err.message,
    stack: err.stack,
    requestId: req.id
  });
  
  next(err);
}

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request {
      id?: string;
      startTime?: number;
    }
  }
}