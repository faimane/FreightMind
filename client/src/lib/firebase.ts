import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

// Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Debug Firebase configuration
console.log('Firebase Config Debug:', {
  apiKey: firebaseConfig.apiKey ? 'Set' : 'Missing',
  authDomain: firebaseConfig.authDomain ? firebaseConfig.authDomain : 'Missing',
  projectId: firebaseConfig.projectId ? firebaseConfig.projectId : 'Missing',
  storageBucket: firebaseConfig.storageBucket ? firebaseConfig.storageBucket : 'Missing',
  messagingSenderId: firebaseConfig.messagingSenderId ? 'Set' : 'Missing',
  appId: firebaseConfig.appId ? 'Set' : 'Missing',
});

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export const signInWithGoogle = async () => {
  try {
    console.log('=== GOOGLE SIGN-IN ATTEMPT ===');
    console.log('Auth domain:', firebaseConfig.authDomain);
    console.log('Project ID:', firebaseConfig.projectId);
    console.log('Current URL:', window.location.href);
    console.log('API Key (first 10 chars):', firebaseConfig.apiKey?.substring(0, 10));
    
    // Test if Firebase Auth is properly initialized
    console.log('Auth instance ready:', !!auth);
    console.log('Auth app:', auth.app.name);
    
    // Check network connectivity to Firebase
    console.log('Testing Firebase connectivity...');
    
    const result = await signInWithPopup(auth, googleProvider);
    console.log('✅ Google sign-in successful!');
    console.log('User:', result.user.email, result.user.displayName);
    return result.user;
  } catch (error: any) {
    console.error('❌ Google sign-in failed');
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    console.error('Full error:', error);
    
    // Enhanced error analysis
    if (error.code === 'auth/internal-error') {
      console.error('🔍 INTERNAL ERROR ANALYSIS:');
      console.error('This usually means:');
      console.error('• Google provider not enabled in Firebase Console');
      console.error('• OAuth client not properly configured');
      console.error('• Project mismatch between Firebase and Google Cloud');
      console.error('• Missing redirect URI: https://freightmind-5de16.firebaseapp.com/__/auth/handler');
    }
    
    if (error.code === 'auth/popup-blocked') {
      console.error('Popup was blocked by browser');
    }
    
    if (error.code === 'auth/popup-closed-by-user') {
      console.error('User closed the popup');
      return; // Don't show error for user cancellation
    }
    
    throw error;
  }
};

export const logOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
};

export default app;