/**
 * Base Controller
 * Provides common methods and error handling for all controllers
 */

import { Request, Response, NextFunction } from "express";
import { sendSuccess, sendError } from "../utils/api-response";
import { AppError } from "../middleware/error-handler";
import logger from "../services/logger";

export abstract class BaseController {
  /**
   * Executes controller action and handles errors
   * @param action Controller action function
   */
  protected handleRequest = (
    action: (req: Request, res: Response, next: NextFunction) => Promise<any>
  ) => {
    return async (req: Request, res: Response, next: NextFunction) => {
      try {
        await action(req, res, next);
      } catch (error: any) {
        // Pass AppError instances to the error handler middleware
        if (error instanceof AppError) {
          return next(error);
        }

        // Log unexpected errors
        logger.error(`Unhandled controller error: ${error.message || 'Unknown error'}`, {
          method: req.method,
          url: req.originalUrl,
          stack: error.stack,
          userId: (req.user as any)?.id || 'unauthenticated'
        });

        // Send a generic error response for unhandled errors
        return sendError(
          res,
          "An unexpected error occurred",
          500
        );
      }
    };
  };

  /**
   * Send a success response
   */
  protected sendSuccess<T>(
    res: Response,
    data?: T,
    message?: string,
    statusCode = 200,
    meta?: any
  ) {
    return sendSuccess(res, data, message, statusCode, meta);
  }

  /**
   * Send an error response
   */
  protected sendError(
    res: Response,
    message: string,
    statusCode = 400,
    errors?: any[]
  ) {
    return sendError(res, message, statusCode, errors);
  }

  /**
   * Throw an application error
   * This will be caught by the error handler middleware
   */
  protected throwError(message: string, statusCode = 400): never {
    throw new AppError(message, statusCode);
  }
}