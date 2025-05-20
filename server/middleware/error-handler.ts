import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import logger from "../services/logger";

// Define custom error classes
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    // Capture stack trace
    Error.captureStackTrace(this, this.constructor);
  }
}

// Error handling middleware function
export const errorHandler = (
  err: Error | AppError | ZodError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Default error status and message
  let statusCode = 500;
  let message = "Internal Server Error";
  let errors: any[] = [];
  let isOperational = false;

  // Extract request information for logging
  const requestInfo = {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userId: (req.user as any)?.id || 'unauthenticated'
  };

  // Handle application-specific errors
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    isOperational = err.isOperational;
    
    logger.warn(`Application error: ${message}`, {
      ...requestInfo,
      statusCode,
      stack: err.stack
    });
  } 
  // Handle Zod validation errors
  else if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";
    const validationError = fromZodError(err);
    
    errors = err.errors.map(e => ({
      path: e.path.join('.'),
      message: e.message
    }));
    
    isOperational = true;
    
    logger.warn(`Validation error: ${validationError.message}`, {
      ...requestInfo,
      errors
    });
  } 
  // Handle unknown errors
  else {
    logger.error(`Unhandled error: ${err.message || 'Unknown error'}`, {
      ...requestInfo,
      stack: err.stack
    });
  }

  // If in development, include the stack trace
  const stack = process.env.NODE_ENV === 'development' ? err.stack : undefined;

  res.status(statusCode).json({
    success: false,
    message,
    errors: errors.length > 0 ? errors : undefined,
    stack,
    isOperational
  });
};

// Not Found middleware - for undefined routes
export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  logger.warn(`Not found: ${req.originalUrl}`, {
    method: req.method,
    ip: req.ip
  });
  
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
};