import winston from 'winston';

// Create a Winston logger
export const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp({
      format: 'YYYY-MM-DD HH:mm:ss'
    }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'logitrack-api' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf(({ timestamp, level, message, service, ...meta }) => {
          return `${timestamp} [${level}] ${message} ${Object.keys(meta).length ? JSON.stringify(meta, null, 2) : ''}`;
        })
      )
    }),
    // You can add more transports here (file, HTTP, etc.)
  ]
});

// Express middleware for logging HTTP requests
export const requestLogger = (req: any, res: any, next: any) => {
  const startTime = new Date().getTime();
  
  // Log request
  logger.info(`${req.method} ${req.url}`, {
    service: 'logitrack-api',
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.headers['user-agent']
  });
  
  // Intercept response to add timing info
  const oldEnd = res.end;
  res.end = function(chunk: any, encoding: any) {
    const responseTime = new Date().getTime() - startTime;
    
    // Call the original end method
    res.end = oldEnd;
    res.end(chunk, encoding);
    
    // Log response
    const logLevel = res.statusCode >= 400 ? 'warn' : 'info';
    
    logger[logLevel](`${req.method} ${req.url} ${res.statusCode} in ${responseTime}ms`, {
      service: 'logitrack-api',
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: responseTime,
      ip: req.ip
    });
  };
  
  next();
};

// Export a simple function to create a child logger with additional context
export const createContextLogger = (context: Record<string, any>) => {
  return logger.child(context);
};