
import { Request, Response, NextFunction } from 'express';
import logger from '../services/logger';

export interface AWSError extends Error {
  name: string;
  code?: string;
  statusCode?: number;
  retryable?: boolean;
}

export const awsErrorHandler = (error: AWSError, req: Request, res: Response, next: NextFunction) => {
  logger.error('AWS Service Error', {
    name: error.name,
    code: error.code,
    message: error.message,
    statusCode: error.statusCode,
    retryable: error.retryable,
    url: req.url,
    method: req.method,
    userAgent: req.get('user-agent'),
    ip: req.ip
  });

  // Handle specific AWS errors
  switch (error.name) {
    case 'InvalidTokenException':
      return res.status(400).json({
        error: 'Invalid AWS Marketplace token',
        message: 'The provided token is invalid or malformed',
        code: 'INVALID_TOKEN'
      });

    case 'ExpiredTokenException':
      return res.status(400).json({
        error: 'Expired AWS Marketplace token',
        message: 'The provided token has expired',
        code: 'EXPIRED_TOKEN'
      });

    case 'ThrottlingException':
      return res.status(429).json({
        error: 'Request throttled',
        message: 'Too many requests to AWS services',
        code: 'THROTTLED'
      });

    case 'CredentialsError':
    case 'UnauthorizedOperation':
      return res.status(503).json({
        error: 'AWS service unavailable',
        message: 'Unable to authenticate with AWS services',
        code: 'SERVICE_UNAVAILABLE'
      });

    default:
      return res.status(500).json({
        error: 'AWS service error',
        message: 'An unexpected error occurred with AWS services',
        code: 'INTERNAL_ERROR'
      });
  }
};
