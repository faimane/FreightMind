import admin from "firebase-admin";
import logger from "./services/logger";

// Initialize Firebase Admin with environment variables if available
let firebaseInitialized = false;

try {
  if (
    process.env.VITE_FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_SERVICE_ACCOUNT
  ) {
    // Initialize with the service account JSON
    const serviceAccount = JSON.parse(
      process.env.FIREBASE_SERVICE_ACCOUNT
    );
    
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    
    firebaseInitialized = true;
    logger.info("Firebase Admin SDK initialized successfully with service account");
  } else if (process.env.VITE_FIREBASE_PROJECT_ID) {
    // Initialize without service account (works on environments like Firebase itself)
    admin.initializeApp({
      projectId: process.env.VITE_FIREBASE_PROJECT_ID,
    });
    
    firebaseInitialized = true;
    logger.info("Firebase Admin SDK initialized successfully with project ID");
  } else {
    logger.warn("Firebase Admin SDK initialization skipped - missing configuration");
    console.warn("Firebase Admin SDK initialization skipped - missing configuration. Set VITE_FIREBASE_PROJECT_ID and FIREBASE_SERVICE_ACCOUNT in environment variables.");
  }
} catch (error) {
  logger.error("Firebase Admin SDK initialization failed", { error });
  console.error("Firebase Admin SDK initialization failed:", error);
}

export { admin, firebaseInitialized };

/**
 * Verify a Firebase ID token and return the decoded token
 * 
 * @param idToken The Firebase ID token to verify
 * @returns The decoded token if valid, null otherwise
 */
export async function verifyFirebaseToken(idToken: string) {
  if (!firebaseInitialized) {
    logger.warn("Firebase verification failed - Firebase Admin SDK not initialized");
    return null;
  }
  
  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    return decodedToken;
  } catch (error) {
    logger.error("Firebase token verification failed", { error });
    return null;
  }
}