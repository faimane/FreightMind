import { Request, Response, NextFunction } from 'express';
import { ZodSchema, z } from 'zod';
import { log } from '../static';

/**
 * Middleware to validate request body against a Zod schema
 * @param schema The Zod schema to validate against
 * @returns Express middleware function
 */
export function validateBody<T extends ZodSchema>(schema: T) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = schema.parse(req.body);
      req.body = validatedData;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        log(`Validation error: ${JSON.stringify(error.errors)}`, 'validator');
        return res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: error.errors.map(err => ({
            path: err.path.join('.'),
            message: err.message
          }))
        });
      }
      next(error);
    }
  };
}

/**
 * Middleware to validate query parameters against a Zod schema
 * @param schema The Zod schema to validate against
 * @returns Express middleware function
 */
export function validateQuery<T extends ZodSchema>(schema: T) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = schema.parse(req.query);
      req.query = validatedData as any;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        log(`Query validation error: ${JSON.stringify(error.errors)}`, 'validator');
        return res.status(400).json({
          status: 'error',
          message: 'Query parameter validation failed',
          errors: error.errors.map(err => ({
            path: err.path.join('.'),
            message: err.message
          }))
        });
      }
      next(error);
    }
  };
}

/**
 * Middleware to validate URL parameters against a Zod schema
 * @param schema The Zod schema to validate against
 * @returns Express middleware function
 */
export function validateParams<T extends ZodSchema>(schema: T) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const validatedData = schema.parse(req.params);
      req.params = validatedData as any;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        log(`URL parameter validation error: ${JSON.stringify(error.errors)}`, 'validator');
        return res.status(400).json({
          status: 'error',
          message: 'URL parameter validation failed',
          errors: error.errors.map(err => ({
            path: err.path.join('.'),
            message: err.message
          }))
        });
      }
      next(error);
    }
  };
}