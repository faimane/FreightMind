import { Request, Response, NextFunction } from "express";
import { AnyZodObject, ZodError } from "zod";
import logger from "../services/logger";
import { fromZodError } from "zod-validation-error";

/**
 * Middleware to validate request against a Zod schema
 * @param schema Zod schema to validate against
 * @param source Where to validate data from (body, query, params)
 */
export const validate = (
  schema: AnyZodObject,
  source: "body" | "query" | "params" = "body"
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = req[source];
      const validatedData = await schema.parseAsync(data);
      
      // Replace request data with validated data
      req[source] = validatedData;
      
      next();
    } catch (error: any) {
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);
        logger.warn(`Validation error on ${req.originalUrl}: ${validationError.message}`);
        
        return res.status(400).json({
          message: "Validation failed",
          errors: error.errors.map(err => ({
            path: err.path.join('.'),
            message: err.message
          }))
        });
      }
      
      const errorMessage = error.message || 'Unknown validation error';
      logger.error(`Unexpected validation error: ${errorMessage}`);
      res.status(500).json({ message: "An unexpected error occurred during validation" });
    }
  };
};

/**
 * Helper to validate a specific object against a schema
 * This can be used inside route handlers for complex validations
 * @param data Data to validate
 * @param schema Zod schema to validate against
 */
export const validateData = async <T>(data: unknown, schema: AnyZodObject): Promise<{
  success: boolean;
  data?: T;
  errors?: Array<{ path: string; message: string }>;
}> => {
  try {
    const validatedData = await schema.parseAsync(data);
    return { success: true, data: validatedData as T };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        success: false,
        errors: error.errors.map(err => ({
          path: err.path.join('.'),
          message: err.message
        }))
      };
    }
    
    throw error; // Re-throw unexpected errors
  }
};