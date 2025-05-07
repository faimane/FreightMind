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
      const response = await fetch("/api/auth/session", {
        credentials: "include",
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      console.log(`Auth check response status: ${response.status}`);

      if (response.ok) {
        const userData = await response.json();
        console.log("User authenticated:", userData);
        setUser(userData);
      } else {
        // Handle different status codes
        if (response.status === 401) {
          // Expected "not authenticated" case
          console.log("User not authenticated (401)");
          setUser(null);
        } else {
          // Unexpected server errors
          console.error(`Auth check failed with status: ${response.status}`);
          const errorText = await response.text();
          let errorData = { message: "Unknown error" };
          
          try {
            errorData = JSON.parse(errorText);
          } catch (e) {
            console.log("Non-JSON error response:", errorText);
          }
          
          console.error("Error details:", errorData);
          setUser(null);
        }
      }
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
    // Redirect to auth page if not authenticated and not already on auth or login page
    if (!isLoading && !user && 
        !window.location.pathname.startsWith("/auth") && 
        !window.location.pathname.startsWith("/login")) {
      navigate("/auth");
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
      
      console.log("Sending login request...");
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
        credentials: "include",
      });
      
      console.log(`Login response status: ${response.status}`);
      
      if (!response.ok) {
        // Handle specific error codes
        if (response.status === 401) {
          console.error("Login failed: Invalid credentials");
          throw new Error("Invalid username or password");
        } else {
          const errorText = await response.text();
          console.error(`Login error response: ${errorText}`);
          
          let errorData;
          try {
            errorData = JSON.parse(errorText);
          } catch (e) {
            errorData = { message: "Login failed" };
          }
          
          throw new Error(errorData.message || "Login failed");
        }
      }
      
      const userData = await response.json();
      console.log("Login successful, user data:", userData);
      setUser(userData);
      
      // Immediately check auth state to confirm login
      setTimeout(() => {
        checkAuth();
      }, 500);
      
      toast({
        title: "Login successful",
        description: `Welcome back, ${userData.fullName || userData.username}!`,
      });
      
      navigate("/");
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
      const response = await apiRequest("POST", "/api/auth/logout", {});
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "Logout failed" }));
        throw new Error(errorData.message || "Logout failed");
      }
      
      // Clear user state
      setUser(null);
      
      // Clear all query cache on logout
      queryClient.clear();
      
      toast({
        title: "Logged out",
        description: "You have been successfully logged out",
      });
      
      // Redirect to auth page
      navigate("/auth");
    } catch (error) {
      console.error("Logout failed:", error);
      toast({
        title: "Logout failed",
        description: error instanceof Error ? error.message : "There was an error logging out. Please try again.",
        variant: "destructive",
      });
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
