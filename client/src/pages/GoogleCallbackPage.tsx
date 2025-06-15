import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';

export default function GoogleCallbackPage() {
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState('Processing authentication...');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const state = urlParams.get('state');
        const error = urlParams.get('error');

        if (error) {
          throw new Error(`Authentication failed: ${error}`);
        }

        if (!code || !state) {
          throw new Error('Missing authorization code or state');
        }

        // Verify state
        const storedState = sessionStorage.getItem('google_oauth_state');
        if (state !== storedState) {
          throw new Error('Invalid state parameter');
        }

        setStatus('Exchanging authorization code...');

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
        
        setStatus('Authentication successful! Redirecting...');
        
        // Clean up
        sessionStorage.removeItem('google_oauth_state');
        
        // Redirect to home page
        setTimeout(() => {
          setLocation('/');
        }, 1000);

      } catch (error: any) {
        console.error('Google callback error:', error);
        setStatus(`Authentication failed: ${error.message}`);
        
        // Redirect back to login after error
        setTimeout(() => {
          setLocation('/');
        }, 3000);
      }
    };

    handleCallback();
  }, [setLocation]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-lg font-medium text-gray-800">{status}</p>
      </div>
    </div>
  );
}