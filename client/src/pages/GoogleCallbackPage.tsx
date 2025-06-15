import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';

export default function GoogleCallbackPage() {
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState('Processing authentication...');

  useEffect(() => {
    const handleCallback = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const success = urlParams.get('auth');
      const error = urlParams.get('error');
      
      if (success === 'success') {
        setStatus('Authentication successful! Redirecting...');
        
        // Trigger a page reload to refresh user state
        setTimeout(() => {
          window.location.href = '/';
        }, 1000);
      } else if (error) {
        setStatus(`Authentication failed: ${error}`);
        
        // Redirect back to login after error
        setTimeout(() => {
          setLocation('/');
        }, 3000);
      } else {
        // No clear success or error, redirect to home
        setTimeout(() => {
          setLocation('/');
        }, 2000);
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