import { Response } from "express";
import logger from "../services/logger";

/**
 * Standard API response format
 * Used to maintain consistent response structure throughout the application
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: any[];
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      totalItems: number;
      totalPages: number;
    };
    [key: string]: any;
  };
}

/**
 * Success response helper
 * @param res Express response object
 * @param data Response data
 * @param message Optional success message
 * @param statusCode HTTP status code (default: 200)
 * @param meta Optional metadata (pagination, etc)
 */
export function sendSuccess<T>(
  res: Response,
  data?: T,
  message?: string,
  statusCode = 200,
  meta?: ApiResponse["meta"]
): Response {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message,
    meta
  };

  // Log successful responses for monitoring (optional)
  if (statusCode >= 200 && statusCode < 300 && process.env.NODE_ENV === 'development') {
    logger.info(`API Response: ${statusCode} ${message || 'Success'}`, {
      url: res.req?.originalUrl,
      statusCode
    });
  }

  return res.status(statusCode).json(response);
}

/**
 * Error response helper
 * @param res Express response object
 * @param message Error message
 * @param statusCode HTTP status code (default: 400)
 * @param errors Optional array of detailed errors
 */
export function sendError(
  res: Response,
  message: string,
  statusCode = 400,
  errors?: any[]
): Response {
  const response: ApiResponse = {
    success: false,
    message,
    errors
  };

  // Only log client errors (4xx) as warnings, server errors (5xx) are logged elsewhere
  if (statusCode >= 400 && statusCode < 500) {
    logger.warn(`Client error: ${statusCode} ${message}`, {
      url: res.req?.originalUrl,
      statusCode,
      errors
    });
  }

  return res.status(statusCode).json(response);
}

/**
 * Pagination helper
 * Calculates pagination metadata from query parameters
 * @param page Current page number
 * @param pageSize Number of items per page
 * @param totalItems Total number of items
 */
export function getPaginationMeta(
  page: number,
  pageSize: number,
  totalItems: number
): ApiResponse["meta"] {
  const totalPages = Math.ceil(totalItems / pageSize);
  
  return {
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages
    }
  };
}