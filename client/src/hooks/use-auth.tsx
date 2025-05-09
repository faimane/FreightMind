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

  // Get traditional user data
  const {
    data: user = null,
    error,
    isLoading,
    refetch
  } = useQuery<User | null, Error>({
    queryKey: ["/api/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
  });

  // Traditional login mutation
  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginData) => {
      console.log("Attempting login with username/password...");
      const res = await apiRequest("POST", "/api/login", credentials);
      console.log("Login response status:", res.status);
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Invalid username or password");
      }
      const userData = await res.json();
      console.log("Login successful, user data:", userData);
      
      // Check if the user account is deleted
      if (userData.isDeleted) {
        throw new Error("Your account has been deactivated. Please contact support.");
      }
      
      // Verify session is active
      const sessionCheck = await apiRequest("GET", "/api/user");
      console.log("Session verification status:", sessionCheck.status);
      if (!sessionCheck.ok) {
        throw new Error("Session verification failed. Please try again.");
      }
      
      const sessionData = await sessionCheck.json();
      console.log("Session data:", sessionData);
      
      // Additional check for deleted user on session data
      if (sessionData.isDeleted) {
        throw new Error("Your account has been deactivated. Please contact support.");
      }
      
      return userData;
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

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      // Firebase sign out
      if (firebaseUser) {
        await firebaseSignOut();
      }
      
      // Backend session logout
      await apiRequest("POST", "/api/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/user"], null);
      toast({
        title: "Logged out",
        description: "You have been successfully logged out.",
      });
      setLocation("/auth");
    },
    onError: (error: Error) => {
      toast({
        title: "Logout failed",
        description: error.message,
        variant: "destructive",
      });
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

// Hook to trigger Apple login
export function useAppleLogin() {
  const handleAppleLogin = async () => {
    try {
      return await signInWithApple();
    } catch (error: any) {
      console.error("Apple login error:", error);
      throw error;
    }
  };

  return { handleAppleLogin };
}