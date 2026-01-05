import * as Sentry from '@sentry/node';
import { log } from '../static';

/**
 * Initialize Sentry for server-side error monitoring
 * Only enabled if SENTRY_DSN is provided
 */
export function initializeServerMonitoring() {
  const dsn = process.env.SENTRY_DSN;
  
  if (!dsn) {
    log('Sentry DSN not provided, error monitoring is disabled', 'monitoring');
    return;
  }
  
  try {
    Sentry.init({
      dsn,
      environment: process.env.NODE_ENV || 'development',
      // Set tracesSampleRate to 1.0 to capture 100% of transactions for performance monitoring
      // We recommend adjusting this value in production
      tracesSampleRate: 1.0
    });
    
    log('Sentry initialized for server monitoring', 'monitoring');
  } catch (error) {
    log(`Failed to initialize Sentry: ${error}`, 'monitoring');
  }
}

/**
 * Create a simplified middleware for Sentry request handling
 */
export function sentryRequestHandler(req: any, res: any, next: any) {
  try {
    // Add request data to Sentry context
    Sentry.setExtra('url', req.url);
    Sentry.setExtra('method', req.method);
    
    if (req.user) {
      Sentry.setUser({
        id: req.user.id.toString(),
        username: req.user.username,
        role: req.user.role
      });
    }
    next();
  } catch (error) {
    next();
  }
}

/**
 * Create a simplified middleware for Sentry error handling
 */
export function sentryErrorHandler(error: Error, req: any, res: any, next: any) {
  try {
    Sentry.captureException(error);
  } catch (sentryError) {
    log(`Error sending exception to Sentry: ${sentryError}`, 'monitoring');
  }
  next(error);
}

/**
 * Capture and report an error to Sentry
 */
export function captureError(error: Error, context: Record<string, any> = {}) {
  Sentry.captureException(error, {
    extra: context
  });
}

/**
 * Set user context for better error tracking
 */
export function setUserContext(userId: number, username: string, role: string) {
  Sentry.setUser({
    id: userId.toString(),
    username,
    role
  });
}

/**
 * Clear user context when user logs out
 */
export function clearUserContext() {
  Sentry.setUser(null);
}

/**
 * Start monitoring a transaction for performance tracking
 * Note: This is a simplified version that doesn't rely on Sentry's startTransaction
 * which might not be available in all versions
 */
export function startTransaction(name: string, op: string) {
  // Add a breadcrumb to track the transaction start
  Sentry.addBreadcrumb({
    category: 'transaction',
    message: `Started transaction: ${name} (${op})`,
    level: 'info' as any
  });
  
  // Return a simple transaction object that allows finishing
  return {
    finish: () => {
      Sentry.addBreadcrumb({
        category: 'transaction',
        message: `Finished transaction: ${name} (${op})`,
        level: 'info' as any
      });
    }
  };
}

/**
 * Add breadcrumb to the current scope
 */
export function addBreadcrumb(category: string, message: string, level: string = 'info') {
  Sentry.addBreadcrumb({
    category,
    message,
    level: level as any
  });
}