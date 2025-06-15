import { useState } from 'react';

interface GoogleUser {
  email: string;
  name: string;
  picture: string;
  id: string;
}

export function useGoogleAuth() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initiateGoogleLogin = async (): Promise<GoogleUser | null> => {
    setIsLoading(true);
    setError(null);

    try {
      // Use backend-driven OAuth flow
      window.location.href = '/api/auth/google';
      return null; // Won't reach here due to redirect
    } catch (err: any) {
      console.error('Google OAuth error:', err);
      setError(err.message);
      setIsLoading(false);
      return null;
    }
  };

  const handleGoogleCallback = async (code: string, state: string): Promise<GoogleUser | null> => {
    setIsLoading(true);
    setError(null);

    try {
      // Verify state
      const storedState = sessionStorage.getItem('google_oauth_state');
      if (state !== storedState) {
        throw new Error('Invalid state parameter');
      }

      // Exchange code for user info via backend
      const response = await fetch('/api/auth/google/callback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code, state }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Authentication failed');
      }

      const userData = await response.json();
      console.log('Google authentication successful:', userData.user);
      
      return userData.user;
    } catch (err: any) {
      console.error('Google callback error:', err);
      setError(err.message);
      return null;
    } finally {
      setIsLoading(false);
      sessionStorage.removeItem('google_oauth_state');
    }
  };

  return {
    initiateGoogleLogin,
    handleGoogleCallback,
    isLoading,
    error,
    setError
  };
}