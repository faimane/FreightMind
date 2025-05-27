import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  OAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signOut as firebaseSignOut
} from "firebase/auth";

// Firebase configuration with proper validation
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app`,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Validate Firebase configuration
const validateFirebaseConfig = () => {
  const requiredKeys = ['apiKey', 'projectId', 'appId'];
  const missingKeys = requiredKeys.filter(key => !firebaseConfig[key as keyof typeof firebaseConfig]);
  
  if (missingKeys.length > 0) {
    console.warn(`Firebase configuration missing: ${missingKeys.join(', ')}`);
    return false;
  }
  return true;
};

// Initialize Firebase only if config is valid
let app: any = null;
let auth: any = null;

if (validateFirebaseConfig()) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    console.log("Firebase initialized successfully");
  } catch (error) {
    console.error("Firebase initialization failed:", error);
  }
} else {
  console.warn("Firebase not initialized due to missing configuration");
}

// Configure Google Auth provider
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account' // Force account selection every time
});

// Configure Apple Auth provider
const appleProvider = new OAuthProvider('apple.com');

/**
 * Sign in with Google using popup
 */
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: any) {
    console.error("Error signing in with Google:", error);
    // Provide more helpful error message for unauthorized domain
    if (error.code === 'auth/unauthorized-domain') {
      console.error("Google login error:", error);
      console.error("Current domain not authorized in Firebase. Add this domain to Firebase Console -> Authentication -> Settings -> Authorized domains");
      // Get the current domain to help with troubleshooting
      console.info("Current domain:", window.location.hostname);
      
      const enhancedError = new Error(
        "This domain is not authorized for Google Sign-In. Please contact the administrator to add this domain to Firebase authorized domains list."
      ) as any;
      enhancedError.originalError = error;
      throw enhancedError;
    }
    throw error;
  }
};

/**
 * Sign in with Google using redirect (better for mobile)
 */
export const signInWithGoogleRedirect = () => {
  signInWithRedirect(auth, googleProvider);
};

/**
 * Get the result of the redirect sign-in
 */
export const getGoogleRedirectResult = async () => {
  try {
    const result = await getRedirectResult(auth);
    if (result) {
      return result.user;
    }
    return null;
  } catch (error) {
    console.error("Error getting redirect result:", error);
    throw error;
  }
};

/**
 * Sign in with Apple using popup
 */
export const signInWithApple = async () => {
  try {
    const result = await signInWithPopup(auth, appleProvider);
    return result.user;
  } catch (error: any) {
    console.error("Error signing in with Apple:", error);
    // Provide more helpful error message for unauthorized domain
    if (error.code === 'auth/unauthorized-domain') {
      console.error("Apple login error:", error);
      console.error("Current domain not authorized in Firebase. Add this domain to Firebase Console -> Authentication -> Settings -> Authorized domains");
      // Get the current domain to help with troubleshooting
      console.info("Current domain:", window.location.hostname);
      
      const enhancedError = new Error(
        "This domain is not authorized for Apple Sign-In. Please contact the administrator to add this domain to Firebase authorized domains list."
      ) as any;
      enhancedError.originalError = error;
      throw enhancedError;
    }
    throw error;
  }
};

/**
 * Sign in with Apple using redirect (better for mobile)
 */
export const signInWithAppleRedirect = () => {
  signInWithRedirect(auth, appleProvider);
};

export const signOut = async () => {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
    throw error;
  }
};

export { auth, onAuthStateChanged };