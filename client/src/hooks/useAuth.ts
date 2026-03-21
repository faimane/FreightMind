import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
  isTrial?: boolean;
  trialEndsAt?: string;
  isSubscribed?: boolean;
  subscriptionStatus?: string;
  subscriptionPlanId?: number;
  subscriptionPlan?: string;
}

interface AuthResponse {
  user: User;
  message?: string;
}

interface LoginCredentials {
  username: string;
  password: string;
}

export function useAuth() {
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  // Only check auth once on app load and avoid constant retries
  const { data: user, isLoading: isCheckingAuth, error } = useQuery<User>({
    queryKey: ['/api/user'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/user', {
          credentials: 'include',
        });
        if (!response.ok) {
          return null; // Return null for unauthenticated users
        }
        return response.json();
      } catch (error) {
        return null; // Return null on network errors too
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes cache so trial expiry is detected quickly
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes to catch trial expiry mid-session
    enabled: true,
  });

  const login = async (credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
        credentials: 'include',
      });

      if (response.ok) {
        const data: AuthResponse = await response.json();
        // Invalidate and refetch user data
        queryClient.invalidateQueries({ queryKey: ['/api/user'] });
        return { success: true };
      } else {
        const errorData = await response.json();
        return { success: false, error: errorData.message || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Network error occurred' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      setIsLoading(true);
      
      // Call logout endpoint
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      // Clear all cached data regardless of response
      queryClient.clear();
      
      // Force immediate redirect to landing page
      window.location.replace('/');
      
    } catch (error) {
      console.error('Logout error:', error);
      
      // Clear cache and redirect even if request fails
      queryClient.clear();
      window.location.replace('/');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    user: user || null,
    isLoading: isLoading || isCheckingAuth,
    isAuthenticated: !!user,
    login,
    logout,
    error
  };
}