import React, { useEffect } from 'react';
import * as Sentry from '@sentry/react';
import { useAuth } from '@/hooks/use-auth';

/**
 * Initialize Sentry for client-side error monitoring
 * Only enabled if VITE_SENTRY_DSN is provided
 */
export function initializeClientMonitoring() {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  
  if (!dsn) {
    console.log('Sentry DSN not provided, client-side error monitoring is disabled');
    return;
  }
  
  try {
    Sentry.init({
      dsn,
      environment: import.meta.env.MODE || 'development',
      // Set tracesSampleRate to 1.0 to capture 100% of transactions for performance monitoring
      // We recommend adjusting this value in production
      tracesSampleRate: 1.0,
      integrations: [
        new Sentry.BrowserTracing({
          // Controls the generation of transactions for route changes
          routingInstrumentation: Sentry.reactRouterV6Instrumentation(
            React.useEffect,
            // Pass router instance if available
            // router
          ),
        }),
      ],
      // This sets the sample rate to be 10%. You may want this to be 100% while
      // in development and sample at a lower rate in production
      replaysSessionSampleRate: 0.1,
      // If the entire session is not sampled, use the below sample rate to sample
      // on error. This is tradeoff on how many sessions you want to see vs how many
      // errors you want to sample.
      replaysOnErrorSampleRate: 1.0,
      // Enable performance monitoring
      enableTracing: true,
    });
    
    console.log('Sentry initialized for client monitoring');
  } catch (error) {
    console.error('Failed to initialize Sentry:', error);
  }
}

/**
 * Sentry user context provider
 * Sets user information for better error tracking
 */
export function SentryUserProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  
  useEffect(() => {
    if (user) {
      Sentry.setUser({
        id: user.id.toString(),
        username: user.username,
        email: user.email,
        role: user.role
      });
    } else {
      Sentry.setUser(null);
    }
  }, [user]);
  
  return <>{children}</>;
}

/**
 * Report an error to Sentry
 */
export function reportError(error: Error, context: Record<string, any> = {}) {
  Sentry.captureException(error, {
    extra: context
  });
}

/**
 * Add breadcrumb to the current scope
 */
export function addBreadcrumb(category: string, message: string, level: Sentry.Severity = 'info') {
  Sentry.addBreadcrumb({
    category,
    message,
    level
  });
}

/**
 * Higher-order component that adds Sentry error boundary around a component
 */
export function withErrorBoundary<P>(Component: React.ComponentType<P>) {
  return Sentry.withErrorBoundary(Component, {
    fallback: ({ error, componentStack, resetError }) => (
      <div className="flex flex-col items-center justify-center min-h-[200px] p-6 bg-gray-50 border border-gray-200 rounded-lg text-center">
        <div className="text-red-500 text-3xl mb-4">⚠️</div>
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Something went wrong</h2>
        <p className="text-gray-600 mb-4 max-w-md">
          {error?.message || "An unexpected error occurred."}
        </p>
        <button
          onClick={resetError}
          className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark transition"
        >
          Try Again
        </button>
      </div>
    ),
  });
}