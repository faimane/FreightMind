import * as admin from "firebase-admin";

// Initialize the Firebase Admin SDK
const firebaseConfig = {
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
};

// Check if Firebase Admin SDK is already initialized
let adminApp: admin.app.App;
try {
  adminApp = admin.app();
} catch (error) {
  adminApp = admin.initializeApp(firebaseConfig);
}

export { admin, adminApp };