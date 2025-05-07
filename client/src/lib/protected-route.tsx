import React from "react";
import { useAuth } from "@/lib/auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route, RouteComponentProps } from "wouter";

interface ProtectedRouteProps {
  path: string;
  component: React.ComponentType<any>;
  roles?: string[];
}

export function ProtectedRoute({
  path,
  component: Component,
  roles
}: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();

  // Create a wrapper component that receives route params
  const WrappedComponent = (props: RouteComponentProps) => {
    // Show loading spinner while checking authentication
    if (isLoading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      );
    }

    // Redirect to auth page if not authenticated
    if (!isAuthenticated) {
      // Only save and redirect if the session check is complete (not still loading)
      if (!isLoading) {
        // To avoid redirect loops, add a timestamp to know if we've just logged in
        const lastLoginTime = parseInt(localStorage.getItem("lastLoginTime") || "0", 10);
        const currentTime = Date.now();
        
        // If we just logged in (within the last 3 seconds), don't redirect again
        if (currentTime - lastLoginTime > 3000) {
          // Save the current path for redirection after login
          localStorage.setItem("redirectAfterLogin", path);
          console.log(`Not authenticated, redirecting to login. Will redirect back to: ${path}`);
          return <Redirect to="/login" />;
        } else {
          console.log("Recently logged in, not redirecting to prevent loop");
          // Continue showing loading state briefly to break the redirect loop
          return (
            <div className="flex items-center justify-center min-h-screen">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
                <p className="text-muted-foreground">Loading dashboard...</p>
              </div>
            </div>
          );
        }
      }
    }

    // Check for role-based access if roles are specified
    if (roles && roles.length > 0 && user) {
      const hasRequiredRole = roles.includes(user.role);
      
      if (!hasRequiredRole) {
        return (
          <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <div className="max-w-md text-center">
              <h1 className="text-2xl font-bold text-destructive mb-2">Access Denied</h1>
              <p className="text-muted-foreground mb-4">
                You don't have the required permissions to access this page.
              </p>
              <Redirect to="/" />
            </div>
          </div>
        );
      }
    }

    // If authenticated and has required role (or no role specified), render the component
    return <Component {...props} />;
  };

  // Use the wrapped component with Route
  return <Route path={path} component={WrappedComponent} />;
}