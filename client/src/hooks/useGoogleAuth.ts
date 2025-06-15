// This file is deprecated - Google authentication is now handled directly by the backend OAuth flow
// Remove this file and use the simplified googleLogin function in FreightMindApp.tsx

export function useGoogleAuth() {
  console.warn('useGoogleAuth is deprecated - use backend OAuth flow instead');
  
  return {
    initiateGoogleLogin: () => {
      window.location.href = '/api/auth/google';
    },
    handleGoogleCallback: () => null,
    isLoading: false,
    error: null,
    setError: () => {}
  };
}