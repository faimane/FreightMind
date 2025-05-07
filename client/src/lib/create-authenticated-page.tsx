import React from 'react';
import AppLayout from '@/components/layout/AppLayout';
import { RouteComponentProps } from 'wouter';

// HOC to wrap a component with the AppLayout
export function createAuthenticatedPage<T>(Component: React.ComponentType<T>) {
  // The returned component will receive all props passed to it including route params
  return function AuthenticatedPage(props: T & RouteComponentProps) {
    return (
      <AppLayout>
        <Component {...props} />
      </AppLayout>
    );
  };
}