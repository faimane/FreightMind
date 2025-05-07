import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";

export default function LoginPage() {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [isLoading, setIsLoading] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, user } = useAuth();
  
  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log("Already authenticated as", user.username, "- redirecting to dashboard");
      navigate("/");
    }
  }, [isAuthenticated, user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Direct API login approach since it's more reliable
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-cache", 
          "Pragma": "no-cache"
        },
        body: JSON.stringify({ username, password }),
        credentials: "include",
        cache: "no-store"
      });

      console.log(`Login response status: ${response.status}`);

      if (response.ok) {
        const userData = await response.json();
        console.log("Login successful, user data:", userData);
        
        // Now verify the session was established correctly
        await new Promise(resolve => setTimeout(resolve, 100)); // Give cookies time to set
        const sessionResponse = await fetch("/api/auth/session", {
          credentials: "include",
          headers: {
            "Cache-Control": "no-cache",
            "Pragma": "no-cache"
          },
          cache: "no-store"
        });
        
        console.log(`Session verification status: ${sessionResponse.status}`);
        
        if (sessionResponse.ok) {
          // Session is valid - navigate to dashboard
          const sessionData = await sessionResponse.json();
          console.log("Session data:", sessionData);
          
          toast({
            title: "Login successful",
            description: `Welcome back, ${sessionData.fullName || sessionData.username}!`,
          });
          
          // Set login timestamp to prevent redirect loops
          localStorage.setItem("lastLoginTime", Date.now().toString());
          
          // Check if there's a saved redirect path
          const redirectPath = localStorage.getItem("redirectAfterLogin");
          if (redirectPath) {
            console.log(`Redirecting to saved path: ${redirectPath}`);
            localStorage.removeItem("redirectAfterLogin"); // Clear the saved path
            navigate(redirectPath);
          } else {
            // Default redirect to dashboard
            navigate("/");
          }
        } else {
          console.error("Session verification failed after login");
          toast({
            title: "Login issue",
            description: "Session verification failed. Please try again.",
            variant: "destructive",
          });
        }
      } else {
        // Handle error response
        const errorText = await response.text();
        let errorMessage = "Invalid username or password";
        
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          console.error("Non-JSON error response:", errorText);
        }
        
        toast({
          title: "Login failed",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Login error:", error);
      toast({
        title: "Login error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">LogiTrack Login</CardTitle>
          <CardDescription>Simple direct login page</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium">
                Username
              </label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Logging in...
                </>
              ) : (
                "Login"
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-sm text-muted-foreground">
            Default credentials: admin / admin123
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}