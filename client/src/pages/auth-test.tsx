import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Helmet } from "react-helmet";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

export default function AuthTestPage() {
  const { loginMutation, user, isLoading } = useAuth();
  const [loginResult, setLoginResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const handleApiTest = async () => {
    try {
      setIsChecking(true);
      setError(null);
      setLoginResult(null);
      
      console.log("Testing GET /api/user");
      const response = await fetch("/api/user", {
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      console.log("Response status:", response.status);
      if (response.ok) {
        const data = await response.json();
        console.log("User data:", data);
        setLoginResult(JSON.stringify(data, null, 2));
      } else {
        const errorText = await response.text();
        console.error("Error:", errorText);
        setError(`Failed to fetch user: ${response.status} ${errorText}`);
      }
    } catch (err) {
      console.error("Request error:", err);
      setError(`Request error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsChecking(false);
    }
  };

  const handleLogin = async () => {
    try {
      setIsChecking(true);
      setError(null);
      setLoginResult(null);
      
      console.log("Testing login with admin/admin123");
      const response = await fetch("/api/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: "admin",
          password: "admin123",
        }),
      });

      console.log("Response status:", response.status);
      if (response.ok) {
        const data = await response.json();
        console.log("User data after login:", data);
        setLoginResult(JSON.stringify(data, null, 2));
      } else {
        const errorText = await response.text();
        console.error("Login error:", errorText);
        setError(`Login failed: ${response.status} ${errorText}`);
      }
    } catch (err) {
      console.error("Login request error:", err);
      setError(`Login request error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsChecking(false);
    }
  };

  const handleDirectLogin = () => {
    console.log("Testing login with useAuth hook");
    loginMutation.mutate({ username: "admin", password: "admin123" });
  };

  return (
    <div className="container mx-auto py-8">
      <Helmet>
        <title>Auth Test | FreightMind</title>
      </Helmet>
      
      <h1 className="text-3xl font-bold mb-6">Authentication Test</h1>
      
      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Current Auth Status</CardTitle>
            <CardDescription>Information about current authentication state</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium">Loading State:</h3>
                <p>{isLoading ? "Loading..." : "Not loading"}</p>
              </div>
              
              <div>
                <h3 className="font-medium">User Data:</h3>
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : user ? (
                  <pre className="bg-black/5 p-3 rounded-md text-sm overflow-auto max-h-40">{JSON.stringify(user, null, 2)}</pre>
                ) : (
                  <p>Not logged in</p>
                )}
              </div>
            </div>
          </CardContent>
          <CardFooter className="border-t pt-6 flex justify-between">
            <Button onClick={handleApiTest} disabled={isChecking}>
              {isChecking ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Check Auth Status (Direct API)
            </Button>
            <Button onClick={() => window.location.href = "/auth"} variant="outline">
              Go to Login Page
            </Button>
          </CardFooter>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Login Test</CardTitle>
            <CardDescription>Test login functionality directly</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loginResult && (
                <div>
                  <h3 className="font-medium">Success Result:</h3>
                  <pre className="bg-black/5 p-3 rounded-md text-sm overflow-auto max-h-40">{loginResult}</pre>
                </div>
              )}
              
              {error && (
                <div>
                  <h3 className="font-medium text-red-500">Error:</h3>
                  <pre className="bg-red-50 text-red-700 p-3 rounded-md text-sm overflow-auto max-h-40">{error}</pre>
                </div>
              )}
              
              {loginMutation.error && (
                <div>
                  <h3 className="font-medium text-red-500">Hook Error:</h3>
                  <pre className="bg-red-50 text-red-700 p-3 rounded-md text-sm overflow-auto max-h-40">
                    {loginMutation.error instanceof Error 
                      ? loginMutation.error.message 
                      : String(loginMutation.error)}
                  </pre>
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter className="border-t pt-6 flex flex-col space-y-3">
            <div className="flex gap-4 w-full">
              <Button onClick={handleLogin} className="flex-1" disabled={isChecking}>
                {isChecking ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Login Directly with API
              </Button>
              <Button onClick={handleDirectLogin} className="flex-1" disabled={loginMutation.isPending}>
                {loginMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Login with Hook
              </Button>
            </div>
            <Button onClick={() => window.location.reload()} variant="outline">
              Reload Page
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}