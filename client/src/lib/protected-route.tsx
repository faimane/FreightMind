import React from "react";
import { useAuth } from "@/lib/auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route, RouteComponentProps } from "wouter";
import { Button } from "@/components/ui/button";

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
      // Track authentication attempts to prevent redirect loops
      const redirectAttempts = parseInt(localStorage.getItem("authRedirectAttempts") || "0", 10);
      const lastRedirectTime = parseInt(localStorage.getItem("lastAuthRedirectTime") || "0", 10);
      const currentTime = Date.now();
      
      // If we've had too many redirects in a short time window, show an error instead of redirecting again
      if (redirectAttempts > 5 && currentTime - lastRedirectTime < 10000) {
        console.error("Too many redirect attempts detected, breaking the loop");
        return (
          <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <div className="max-w-md text-center">
              <h1 className="text-2xl font-bold text-destructive mb-2">Authentication Error</h1>
              <p className="text-muted-foreground mb-4">
                There seems to be an issue with the authentication system. Please try:
              </p>
              <ul className="text-left mb-4 space-y-2">
                <li>• Clearing your browser cookies</li>
                <li>• Refreshing the page</li>
                <li>• Trying a different browser</li>
              </ul>
              <Button 
                onClick={() => {
                  localStorage.removeItem("authRedirectAttempts");
                  localStorage.removeItem("lastAuthRedirectTime");
                  window.location.href = "/login";
                }}
                variant="outline"
              >
                Try Again
              </Button>
            </div>
          </div>
        );
      }
      
      // To avoid redirect loops, add a timestamp to know if we've just logged in
      const lastLoginTime = parseInt(localStorage.getItem("lastLoginTime") || "0", 10);
      
      // If we just logged in (within the last 5 seconds), don't redirect again
      if (currentTime - lastLoginTime > 5000) {
        // Update redirect attempt counter
        localStorage.setItem("authRedirectAttempts", (redirectAttempts + 1).toString());
        localStorage.setItem("lastAuthRedirectTime", currentTime.toString());
        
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