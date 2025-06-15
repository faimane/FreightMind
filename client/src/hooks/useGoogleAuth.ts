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
      // Create OAuth URL for Google
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
      if (!clientId) {
        throw new Error('Google OAuth not configured');
      }

      const redirectUri = `${window.location.origin}/auth/google/callback`;
      const scope = 'openid email profile';
      const responseType = 'code';
      const state = Math.random().toString(36).substring(7);

      // Store state for verification
      sessionStorage.setItem('google_oauth_state', state);

      const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
      googleAuthUrl.searchParams.set('client_id', clientId);
      googleAuthUrl.searchParams.set('redirect_uri', redirectUri);
      googleAuthUrl.searchParams.set('scope', scope);
      googleAuthUrl.searchParams.set('response_type', responseType);
      googleAuthUrl.searchParams.set('state', state);
      googleAuthUrl.searchParams.set('prompt', 'select_account');

      console.log('Redirecting to Google OAuth:', googleAuthUrl.toString());
      
      // Redirect to Google OAuth
      window.location.href = googleAuthUrl.toString();
      
      return null; // Will redirect, so return null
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