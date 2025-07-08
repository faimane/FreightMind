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
    console.log('Attempting Google sign-in...');
    console.log('Auth domain:', firebaseConfig.authDomain);
    console.log('Project ID:', firebaseConfig.projectId);
    console.log('Current URL:', window.location.href);
    
    // Check Auth state
    console.log('Auth instance:', auth);
    console.log('Auth config:', auth.config);
    
    const result = await signInWithPopup(auth, googleProvider);
    console.log('Google sign-in successful:', result.user);
    return result.user;
  } catch (error: any) {
    console.error('Error signing in with Google:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    console.error('Error details:', error.customData);
    
    // Check for specific Firebase Auth errors
    if (error.code === 'auth/internal-error') {
      console.error('Firebase Internal Error - possible causes:');
      console.error('1. Google Authentication not enabled in Firebase Console');
      console.error('2. Domain not authorized in Firebase Console');
      console.error('3. OAuth consent screen not configured');
      console.error('4. Missing OAuth client ID/secret');
      console.error('5. Invalid Firebase configuration');
    }
    
    if (error.code === 'auth/configuration-not-found') {
      console.error('OAuth configuration missing - check Firebase Console');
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