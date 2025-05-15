import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { useQuery, useMutation, UseMutationResult } from "@tanstack/react-query";
import { User as FirebaseUser } from "firebase/auth";
import { 
  auth, 
  onAuthStateChanged, 
  signInWithGoogle, 
  signInWithApple,
  signOut as firebaseSignOut 
} from "@/lib/firebase";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useRoute } from "wouter";

// Define the user type
interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// Define the login credentials type
type LoginData = {
  username: string;
  password: string;
};

// Define the registration data type
type RegisterData = {
  username: string;
  password: string;
  email: string;
  fullName: string;
  invitationToken?: string;
};

type AuthContextType = {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: Error | null;
  loginMutation: UseMutationResult<User, Error, LoginData>;
  registerMutation: UseMutationResult<User, Error, RegisterData>;
  googleLoginMutation: UseMutationResult<User, Error, FirebaseUser>;
  logoutMutation: UseMutationResult<void, Error, void>;
};

// Create the auth context
const AuthContext = createContext<AuthContextType | null>(null);

// Create the auth provider
export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isOnLogin] = useRoute("/auth");
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [recentlyLoggedIn, setRecentlyLoggedIn] = useState(false);
  const [savedPathForRedirect, setSavedPathForRedirect] = useState<string | null>(null);

  // Get traditional user data with enhanced error handling and retry logic
  const {
    data: user = null,
    error,
    isLoading,
    refetch
  } = useQuery<User | null, Error>({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: 1, // Try once more with our enhanced fetch logic
    retryDelay: 1000, // Wait 1 second between retries
    refetchOnWindowFocus: false, // Disable automatic refetching when window regains focus
    staleTime: 30000, // Consider data fresh for 30 seconds
  });

  // Traditional login mutation with enhanced reliability
  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginData) => {
      console.log("Attempting login with username/password...");
      
      // Ensure the login endpoint uses the latest authentication improvements
      const endpoint = "/api/login";
      
      // Add timestamp and cache-busting parameters
      const timestamp = new Date().getTime();
      const nonce = Math.random().toString(36).substring(2, 10);
      
      // Log the credentials being used (without password)
      console.log("Login attempt with username:", credentials.username);
      
      // Make the login request with enhanced options
      const requestOptions = {
        method: "POST",
        credentials: "include" as RequestCredentials,
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Cache-Control": "no-cache, no-store",
          "Pragma": "no-cache"
        },
        body: JSON.stringify(credentials)
      };
      
      const res = await fetch(`${endpoint}?_=${timestamp}&nonce=${nonce}`, requestOptions);
      console.log("Login response status:", res.status);
      
      // Handle login failures
      if (!res.ok) {
        let errorMessage = "Login failed";
        
        try {
          const errorData = await res.json();
          errorMessage = errorData.message || "Invalid username or password";
        } catch (parseError) {
          console.error("Error parsing login error response", parseError);
          // Use status code to provide more specific error messages
          if (res.status === 401) {
            errorMessage = "Invalid username or password";
          } else if (res.status === 429) {
            errorMessage = "Too many login attempts. Please try again later.";
          } else if (res.status >= 500) {
            errorMessage = "Server error. Please try again later.";
          }
        }
        
        console.error("Login failed:", errorMessage);
        throw new Error(errorMessage);
      }
      
      // Parse user data
      let userData;
      try {
        userData = await res.json();
        console.log("Login successful, user data received");
      } catch (parseError) {
        console.error("Error parsing user data from login response", parseError);
        throw new Error("Unable to process login response. Please try again.");
      }
      
      // Check if the user account is deleted
      if (userData.isDeleted) {
        console.error("Login attempt with deleted account:", userData.username);
        throw new Error("Your account has been deactivated. Please contact support.");
      }
      
      // Verify session is active with multiple retries and exponential backoff
      let sessionVerified = false;
      let sessionData = null;
      let retries = 0;
      const maxRetries = 3;
      
      while (!sessionVerified && retries < maxRetries) {
        try {
          // Add exponential backoff delay between retries
          const backoffTime = retries > 0 ? Math.pow(2, retries) * 500 : 0;
          if (backoffTime > 0) {
            console.log(`Waiting ${backoffTime}ms before session verification attempt ${retries + 1}`);
            await new Promise(resolve => setTimeout(resolve, backoffTime));
          }
          
          // Add timestamp to prevent caching
          const verifyTimestamp = new Date().getTime();
          const verifyNonce = Math.random().toString(36).substring(2, 10);
          
          // Use direct fetch to ensure we bypass any existing headers/settings
          const sessionCheckOptions = {
            credentials: "include" as RequestCredentials,
            headers: {
              "Accept": "application/json",
              "Cache-Control": "no-cache, no-store",
              "Pragma": "no-cache"
            }
          };
          
          const sessionCheckUrl = `/api/user?_=${verifyTimestamp}&nonce=${verifyNonce}`;
          console.log(`Session verification attempt ${retries + 1}, URL:`, sessionCheckUrl);
          
          const sessionCheck = await fetch(sessionCheckUrl, sessionCheckOptions);
          console.log(`Session verification attempt ${retries + 1}, status:`, sessionCheck.status);
          
          if (sessionCheck.ok) {
            try {
              sessionData = await sessionCheck.json();
              console.log("Session verification data received");
              
              if (sessionData?.id === userData.id) {
                console.log("Session verification successful - user IDs match");
                sessionVerified = true;
                break;
              } else {
                console.error("Session user ID mismatch:", {
                  loginUserId: userData.id,
                  sessionUserId: sessionData?.id || 'not found'
                });
              }
            } catch (parseError) {
              console.error(`Error parsing session data on attempt ${retries + 1}:`, parseError);
            }
          } else {
            console.error(`Session verification failed with status: ${sessionCheck.status}`);
            // Try to parse any error message
            try {
              const errorData = await sessionCheck.json();
              console.error("Session verification error details:", errorData);
            } catch (e) {
              console.error("No parseable error details for session verification");
            }
          }
        } catch (error) {
          console.error(`Session verification attempt ${retries + 1} network error:`, error);
        }
        
        retries++;
      }
      
      // If verification succeeded, return the user data
      if (sessionVerified) {
        console.log("Session verification complete - session is active");
        return userData;
      }
      
      // Session verification failed, attempt one more fallback approach
      console.warn("Standard session verification failed, attempting alternative approach");
      
      try {
        // Try a direct session check against the auth session endpoint
        const fallbackCheck = await fetch('/api/auth/session', {
          credentials: "include",
          headers: { "Accept": "application/json" }
        });
        
        if (fallbackCheck.ok) {
          const fallbackData = await fallbackCheck.json();
          console.log("Fallback session check succeeded:", fallbackData);
          
          if (fallbackData?.id === userData.id) {
            console.log("Fallback session verification successful");
            return userData;
          }
        }
        
        console.error("Fallback session verification also failed");
        
      } catch (fallbackError) {
        console.error("Error in fallback session verification:", fallbackError);
      }
      
      // All verification attempts failed
      throw new Error("Could not verify login session. Please try again or clear browser cookies.");
    },
    onSuccess: (userData: User) => {
      queryClient.setQueryData(["/api/user"], userData);
      setRecentlyLoggedIn(true);
      toast({
        title: "Login successful",
        description: `Welcome back, ${userData.fullName || userData.username}!`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Google login mutation
  const googleLoginMutation = useMutation({
    mutationFn: async (firebaseUser: FirebaseUser) => {
      try {
        console.log("Attempting to authenticate Firebase user with backend...");
        // Get Firebase ID token
        const idToken = await firebaseUser.getIdToken();
        console.log("Got ID token, length:", idToken.length);
        
        // Send to backend to verify and create session
        console.log("Sending token to backend at /api/auth/firebase");
        const res = await apiRequest("POST", "/api/auth/firebase", { idToken });
        console.log("Backend response status:", res.status);
        
        if (!res.ok) {
          console.error("Backend authentication failed with status:", res.status);
          
          // Check for specific response status codes
          if (res.status === 403) {
            // This is typically used for deleted/inactive accounts
            const errorData = await res.json().catch(() => ({}));
            if (errorData.message && errorData.message.includes("deactivated")) {
              // User has been deleted, sign them out of Firebase too
              await firebaseSignOut();
              throw new Error("Your account has been deactivated. Please contact support.");
            }
          }
          
          // Handle rate limiting specifically
          if (res.status === 429) {
            throw new Error("Login throttled. Please wait a moment before trying again.");
          }
          
          // Generic error handling
          const errorData = await res.json().catch(() => ({ message: "Failed to authenticate with Google" }));
          throw new Error(errorData.message || "Failed to authenticate with Google");
        }
        
        const userData = await res.json();
        console.log("Successfully authenticated with backend, user data:", userData);
        
        // Extra validation for deleted users
        if (userData.isDeleted) {
          console.error("Authentication attempted with deleted account");
          await firebaseSignOut();
          throw new Error("Your account has been deactivated. Please contact support.");
        }
        
        return userData;
      } catch (error) {
        console.error("Google authentication error:", error);
        throw error instanceof Error 
          ? error 
          : new Error("Failed to authenticate with Google");
      }
    },
    onSuccess: (userData: User) => {
      console.log("Google login mutation successful, setting user data");
      queryClient.setQueryData(["/api/user"], userData);
      setRecentlyLoggedIn(true);
      
      // Clear any stale loading states
      googleLoginMutation.reset();
      
      // Force immediate cache update
      queryClient.invalidateQueries({queryKey: ["/api/user"]});
      
      toast({
        title: "Google login successful",
        description: `Welcome, ${userData.fullName || userData.username}!`,
      });
      
      // Redirect to dashboard after successful login
      setTimeout(() => {
        console.log("Redirecting to dashboard after successful Google login");
        if (savedPathForRedirect && savedPathForRedirect !== "/auth") {
          setLocation(savedPathForRedirect);
          setSavedPathForRedirect(null);
        } else {
          setLocation("/");
        }
      }, 500);
    },
    onError: (error: Error) => {
      toast({
        title: "Google login failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Registration mutation
  const registerMutation = useMutation({
    mutationFn: async (registrationData: RegisterData) => {
      console.log("Attempting registration...");
      const res = await apiRequest("POST", "/api/auth/register", registrationData);
      console.log("Registration response status:", res.status);
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ message: "Registration failed" }));
        throw new Error(errorData.message || "Registration failed");
      }
      
      const userData = await res.json();
      console.log("Registration successful, user data:", userData);
      return userData;
    },
    onSuccess: (userData: User) => {
      queryClient.setQueryData(["/api/user"], userData);
      setRecentlyLoggedIn(true);
      toast({
        title: "Registration successful",
        description: `Welcome, ${userData.fullName || userData.username}!`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Logout mutation with enhanced reliability
  const logoutMutation = useMutation({
    mutationFn: async () => {
      console.log("Starting logout process...");
      
      // Track all errors to provide a comprehensive error message if needed
      const errors: Error[] = [];
      
      // Firebase sign out (if applicable)
      if (firebaseUser) {
        try {
          console.log("Signing out from Firebase...");
          await firebaseSignOut();
          console.log("Firebase sign out successful");
        } catch (error) {
          console.error("Firebase sign out error:", error);
          if (error instanceof Error) {
            errors.push(error);
          } else {
            errors.push(new Error("Firebase logout failed"));
          }
          // Continue with backend logout even if Firebase logout fails
        }
      }
      
      // Add timestamp and cache-busting parameters
      const timestamp = new Date().getTime();
      const nonce = Math.random().toString(36).substring(2, 10);
      
      // Backend session logout with enhanced options
      try {
        console.log("Logging out from backend session...");
        const requestOptions = {
          method: "POST",
          credentials: "include" as RequestCredentials,
          headers: {
            "Accept": "application/json",
            "Cache-Control": "no-cache, no-store",
            "Pragma": "no-cache"
          }
        };
        
        const res = await fetch(`/api/logout?_=${timestamp}&nonce=${nonce}`, requestOptions);
        console.log("Backend logout response status:", res.status);
        
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({ message: "Server logout failed" }));
          throw new Error(errorData.message || "Server logout failed");
        }
        
        // Success response should be received here
        const data = await res.json().catch(() => ({ message: "Logged out successfully" }));
        console.log("Backend logout successful:", data);
      } catch (error) {
        console.error("Backend logout error:", error);
        if (error instanceof Error) {
          errors.push(error);
        } else {
          errors.push(new Error("Server logout failed"));
        }
      }
      
      // If we had multiple errors, provide a comprehensive message
      if (errors.length > 0) {
        const errorMessages = errors.map(e => e.message).join("; ");
        throw new Error(`Logout errors: ${errorMessages}`);
      }
      
      // Perform additional cleanup to ensure session is truly gone
      try {
        // Clear any session cookies manually by setting expiration to the past
        document.cookie = "freightmind.sid=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        
        // Clear any local storage items related to authentication
        localStorage.removeItem("freightmind.lastAuth");
        localStorage.removeItem("freightmind.redirectAfterLogin");
        
        console.log("Additional authentication cleanup completed");
      } catch (cleanupError) {
        console.error("Error during logout cleanup:", cleanupError);
        // Don't throw error for cleanup issues
      }
    },
    onSuccess: () => {
      // Clear user data from cache
      queryClient.setQueryData(["/api/user"], null);
      
      // Invalidate all queries to force refetching if needed
      queryClient.invalidateQueries();
      
      // Clear our internal state
      setFirebaseUser(null);
      
      // Notify user
      toast({
        title: "Logged out",
        description: "You have been successfully logged out.",
      });
      
      // Navigate to login page
      setLocation("/auth");
    },
    onError: (error: Error) => {
      console.error("Logout mutation error handler:", error.message);
      
      // Even with errors, clear user data from cache to force re-login
      queryClient.setQueryData(["/api/user"], null);
      
      toast({
        title: "Logout issues",
        description: `Logout completed with some issues: ${error.message}`,
        variant: "destructive",
      });
      
      // Still redirect to login page
      setLocation("/auth");
    },
  });

  // Effect to watch for Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      console.log("Firebase auth state changed:", fbUser ? "User authenticated" : "No user");
      setFirebaseUser(fbUser);
      
      // If Firebase user exists but we don't have a session, try to login with Firebase
      if (fbUser && !isLoading && !user) {
        console.log("Firebase user exists but no session, attempting to create session");
        // Add a small delay to avoid race conditions with other auth state checks
        setTimeout(() => {
          googleLoginMutation.mutate(fbUser);
        }, 500);
      }
    });

    return () => unsubscribe();
  }, [isLoading, user, googleLoginMutation]);

  // Handle route changes for authentication
  useEffect(() => {
    // Skip redirects during initial load
    if (isLoading) return;

    // Handle redirect after login
    if (user && recentlyLoggedIn) {
      console.log("Recently logged in, redirecting to dashboard");
      // First, clear the recently logged in flag to prevent future redirects
      setRecentlyLoggedIn(false);
      
      if (savedPathForRedirect && savedPathForRedirect !== "/auth") {
        console.log("Redirecting to saved path:", savedPathForRedirect);
        const path = savedPathForRedirect;
        setSavedPathForRedirect(null);
        setLocation(path);
      } else {
        // Default to dashboard if no saved path
        setLocation("/");
      }
      return;
    }

    // Not authenticated and not on login page - redirect to login
    if (!user && !isOnLogin) {
      console.log("Not authenticated, redirecting to login. Will redirect back to:", window.location.pathname);
      
      // Don't set redirect path if we're already headed to login
      if (window.location.pathname !== "/auth") {
        setSavedPathForRedirect(window.location.pathname);
      }
      
      setLocation("/auth");
    }
  }, [user, isLoading, isOnLogin, savedPathForRedirect, setLocation, recentlyLoggedIn]);

  // Trigger Google login
  const handleGoogleLogin = async () => {
    try {
      const user = await signInWithGoogle();
      if (user) {
        googleLoginMutation.mutate(user);
      }
    } catch (error: any) {
      console.error("Google sign in error:", error);
      
      // Show a more helpful error message for unauthorized domain
      if (error.originalError && error.originalError.code === 'auth/unauthorized-domain') {
        const currentDomain = window.location.hostname;
        toast({
          title: "Domain Not Authorized",
          description: `The domain "${currentDomain}" needs to be added to Firebase authorized domains. Please check the Firebase console.`,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Google login failed",
          description: error.message || "Could not sign in with Google",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isLoading,
        isAuthenticated: !!user,
        error,
        loginMutation,
        registerMutation,
        googleLoginMutation,
        logoutMutation,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook to use the auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// Hook to trigger Google login
export function useGoogleLogin() {
  const handleGoogleLogin = async () => {
    try {
      return await signInWithGoogle();
    } catch (error: any) {
      console.error("Google login error:", error);
      throw error;
    }
  };

  return { handleGoogleLogin };
}