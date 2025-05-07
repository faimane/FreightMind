import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useLocation } from "wouter";
import { queryClient } from "./queryClient";
import { apiRequest } from "./queryClient";
import { useToast } from "@/hooks/use-toast";

export type User = {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const checkAuth = async (): Promise<void> => {
    try {
      console.log("Checking authentication status...");
      setIsLoading(true);
      
      // Add retry logic for auth checks
      let retries = 2;
      let success = false;
      let userData = null;
      
      while (retries > 0 && !success) {
        try {
          const response = await fetch("/api/auth/session", {
            credentials: "include",
            headers: {
              "Cache-Control": "no-cache",
              "Pragma": "no-cache"
            },
            // Add cache-busting query param
            cache: "no-store"
          });
  
          console.log(`Auth check response status: ${response.status}`);
  
          if (response.ok) {
            userData = await response.json();
            console.log("User authenticated:", userData);
            success = true;
          } else {
            // Handle different status codes
            if (response.status === 401) {
              // Expected "not authenticated" case
              console.log("User not authenticated (401)");
              break; // No need to retry on 401
            } else if (response.status >= 500) {
              // Server errors might be temporary, retry
              console.error(`Auth check failed with status: ${response.status}, retrying...`);
              retries--;
              if (retries > 0) {
                // Wait a bit before retrying
                await new Promise(resolve => setTimeout(resolve, 1000));
                continue;
              }
            } else {
              // Other client errors, don't retry
              console.error(`Auth check failed with status: ${response.status}`);
              break;
            }
            
            const errorText = await response.text();
            let errorData = { message: "Unknown error" };
            
            try {
              errorData = JSON.parse(errorText);
            } catch (e) {
              console.log("Non-JSON error response:", errorText);
            }
            
            console.error("Error details:", errorData);
          }
        } catch (fetchError) {
          console.error("Fetch error during auth check:", fetchError);
          retries--;
          if (retries > 0) {
            // Wait a bit before retrying
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      }
      
      // Update user state based on results
      setUser(userData);
    } catch (error) {
      // Network errors or other unexpected issues
      console.error("Auth check failed:", error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    // Redirect to login page if not authenticated and not already on auth or login page
    if (!isLoading && !user && 
        !window.location.pathname.startsWith("/auth") && 
        !window.location.pathname.startsWith("/login")) {
      // Save the current path for redirection after login
      localStorage.setItem("redirectAfterLogin", window.location.pathname);
      console.log(`Not authenticated, redirecting to login. Will redirect back to: ${window.location.pathname}`);
      navigate("/login");
    }
  }, [user, isLoading, navigate]);

  const login = async (username: string, password: string): Promise<void> => {
    try {
      console.log("Login attempt for username:", username);
      
      // Handle empty fields before making the request
      if (!username.trim() || !password.trim()) {
        toast({
          title: "Login failed",
          description: "Username and password are required",
          variant: "destructive",
        });
        throw new Error("Username and password are required");
      }
      
      // Add retry logic for login attempts in case of network errors
      let retries = 2;
      let success = false;
      let userData = null;
      let lastError = null;
      
      while (retries > 0 && !success) {
        try {
          console.log(`Sending login request... (attempts remaining: ${retries})`);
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
            userData = await response.json();
            console.log("Login successful, user data:", userData);
            success = true;
          } else {
            // Handle specific error codes
            if (response.status === 401) {
              console.error("Login failed: Invalid credentials");
              lastError = new Error("Invalid username or password");
              break; // No need to retry for invalid credentials
            } else if (response.status >= 500) {
              // Server errors might be temporary, retry
              console.error(`Login failed with server error: ${response.status}, retrying...`);
              retries--;
              
              const errorText = await response.text();
              console.error(`Login error response: ${errorText}`);
              
              let errorData;
              try {
                errorData = JSON.parse(errorText);
                lastError = new Error(errorData.message || "Server error");
              } catch (e) {
                lastError = new Error("Server error occurred");
              }
              
              if (retries > 0) {
                // Wait a bit before retrying
                await new Promise(resolve => setTimeout(resolve, 1000));
                continue;
              }
            } else {
              // Other client errors, don't retry
              const errorText = await response.text();
              console.error(`Login error response: ${errorText}`);
              
              let errorData;
              try {
                errorData = JSON.parse(errorText);
                lastError = new Error(errorData.message || "Login failed");
              } catch (e) {
                lastError = new Error("Login failed");
              }
              
              break;
            }
          }
        } catch (fetchError) {
          console.error("Network error during login:", fetchError);
          lastError = fetchError instanceof Error 
            ? fetchError 
            : new Error("Network connection error");
          
          retries--;
          if (retries > 0) {
            // Wait a bit before retrying
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      }
      
      if (!success) {
        throw lastError || new Error("Login failed after multiple attempts");
      }
      
      // Update user state based on results
      setUser(userData);
      
      // Immediately verify the session is established
      setTimeout(() => {
        checkAuth();
      }, 500);
      
      toast({
        title: "Login successful",
        description: `Welcome back, ${userData.fullName || userData.username}!`,
      });
      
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
    } catch (error) {
      console.error("Login error:", error);
      toast({
        title: "Login failed",
        description: error instanceof Error ? error.message : "Please check your credentials and try again",
        variant: "destructive",
      });
      throw error;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      let retries = 2;
      let success = false;
      let lastError = null;
      
      while (retries > 0 && !success) {
        try {
          console.log(`Sending logout request... (attempts remaining: ${retries})`);
          const response = await fetch("/api/auth/logout", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "no-cache",
              "Pragma": "no-cache"
            },
            credentials: "include",
            cache: "no-store"
          });
          
          console.log(`Logout response status: ${response.status}`);
          
          if (response.ok) {
            success = true;
            console.log("Logout successful");
          } else {
            // Handle specific error codes
            if (response.status >= 500) {
              // Server errors might be temporary, retry
              console.error(`Logout failed with server error: ${response.status}, retrying...`);
              retries--;
              
              const errorText = await response.text();
              console.error(`Logout error response: ${errorText}`);
              
              let errorData;
              try {
                errorData = JSON.parse(errorText);
                lastError = new Error(errorData.message || "Server error during logout");
              } catch (e) {
                lastError = new Error("Server error occurred during logout");
              }
              
              if (retries > 0) {
                // Wait a bit before retrying
                await new Promise(resolve => setTimeout(resolve, 1000));
                continue;
              }
            } else {
              // Other client errors, don't retry
              const errorText = await response.text();
              console.error(`Logout error response: ${errorText}`);
              
              let errorData;
              try {
                errorData = JSON.parse(errorText);
                lastError = new Error(errorData.message || "Logout failed");
              } catch (e) {
                lastError = new Error("Logout failed");
              }
              
              break;
            }
          }
        } catch (fetchError) {
          console.error("Network error during logout:", fetchError);
          lastError = fetchError instanceof Error 
            ? fetchError 
            : new Error("Network connection error during logout");
          
          retries--;
          if (retries > 0) {
            // Wait a bit before retrying
            await new Promise(resolve => setTimeout(resolve, 1000));
          }
        }
      }
      
      // Even if the server-side logout failed, we still clear client-side state
      // This ensures the user can at least navigate away from protected routes
      
      // Clear user state
      setUser(null);
      
      // Clear all query cache on logout
      queryClient.clear();
      
      // Show appropriate toast message
      if (success) {
        toast({
          title: "Logged out",
          description: "You have been successfully logged out",
        });
      } else if (lastError) {
        console.error("Logout failed:", lastError);
        toast({
          title: "Partial logout",
          description: "You've been logged out locally, but the server session may still be active.",
          variant: "default",
        });
      }
      
      // Redirect to auth page
      navigate("/auth");
    } catch (error) {
      console.error("Logout error:", error);
      
      // Force logout on client-side even if server logout fails
      setUser(null);
      queryClient.clear();
      
      toast({
        title: "Logout issues",
        description: "Logged out locally with errors. Please close your browser for complete logout.",
        variant: "destructive",
      });
      
      navigate("/auth");
    }
  };

  const authContextValue: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
