import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Route, useLocation } from "wouter";
import { useEffect } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useLanguage } from "@/lib/language-context";

interface RoleProtectedRouteProps {
  path: string;
  component: React.ComponentType;
  allowedRoles: string[];
}

export function RoleProtectedRoute({ path, component: Component, allowedRoles }: RoleProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/auth");
    }
  }, [user, isLoading, setLocation]);

  const userHasRequiredRole = user && user.role && allowedRoles.includes(user.role);

  return (
    <Route path={path}>
      {isLoading ? (
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : user ? (
        userHasRequiredRole ? (
          <Component />
        ) : (
          <div className="container max-w-4xl mx-auto py-10">
            <Alert variant="destructive">
              <AlertTitle>{t("auth.access_denied", "Access Denied")}</AlertTitle>
              <AlertDescription>
                {t(
                  "auth.insufficient_permissions",
                  "You don't have permission to access this page. Please contact your administrator if you believe this is an error."
                )}
              </AlertDescription>
            </Alert>
          </div>
        )
      ) : null}
    </Route>
  );
}