import winston from 'winston';
import path from 'path';

// Define logger levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Determine log level based on environment
const level = () => {
  const env = process.env.NODE_ENV || 'development';
  return env === 'development' ? 'debug' : 'warn';
};

// Define log colors
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'blue',
};

// Add colors to winston
winston.addColors(colors);

// Define the custom format with timestamp and colorization
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} [${info.level}] [${info.service || 'server'}]: ${info.message}`
  )
);

// Define transport options
const transports = [
  // Console transport
  new winston.transports.Console(),
  
  // File transport for all logs
  new winston.transports.File({
    filename: 'logs/all.log',
    level: 'debug',
  }),
  
  // File transport for error logs
  new winston.transports.File({
    filename: 'logs/error.log',
    level: 'error',
  }),
];

// Create a logger instance
const logger = winston.createLogger({
  level: level(),
  levels,
  format,
  transports,
  defaultMeta: { service: 'logitrack-api' },
});

// Export custom loggers for different services
export const createServiceLogger = (serviceName: string) => {
  return {
    error: (message: string, meta: Record<string, any> = {}) => 
      logger.error(message, { ...meta, service: serviceName }),
    warn: (message: string, meta: Record<string, any> = {}) => 
      logger.warn(message, { ...meta, service: serviceName }),
    info: (message: string, meta: Record<string, any> = {}) => 
      logger.info(message, { ...meta, service: serviceName }),
    http: (message: string, meta: Record<string, any> = {}) => 
      logger.http(message, { ...meta, service: serviceName }),
    debug: (message: string, meta: Record<string, any> = {}) => 
      logger.debug(message, { ...meta, service: serviceName }),
  };
};

// Express middleware to log HTTP requests
export const requestLogger = (req: any, res: any, next: any) => {
  // Create a unique request ID
  const requestId = Math.random().toString(36).substring(2, 15);
  
  // Set start time
  const start = Date.now();
  
  // Log the request
  logger.http(`${req.method} ${req.url}`, {
    service: 'http',
    requestId,
    ip: req.ip,
    method: req.method,
    url: req.url,
    userAgent: req.get('user-agent'),
  });
  
  // Log when the response is finished
  res.on('finish', () => {
    const duration = Date.now() - start;
    
    // Determine if the response is an error
    const isError = res.statusCode >= 400;
    const logMethod = isError ? 'error' : 'http';
    
    logger[logMethod](`${req.method} ${req.url} ${res.statusCode} ${duration}ms`, {
      service: 'http',
      requestId,
      statusCode: res.statusCode,
      duration,
      responseSize: res.get('content-length'),
    });
  });
  
  next();
};

// Default logger instance
export default logger;