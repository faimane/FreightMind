# Firebase Setup Guide for Google Authentication

## Step 1: Access Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project or create a new one

## Step 2: Find Configuration Values
1. In your Firebase project, click on the **Settings gear icon** (⚙️) in the left sidebar
2. Select **"Project settings"**
3. Scroll down to the **"Your apps"** section
4. If you don't have a web app, click **"Add app"** and select the **Web icon** `</>`
5. If you already have a web app, click on it to view the configuration

## Step 3: Copy Configuration Values
You'll see a code snippet that looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456789012345"
};
```

## Step 4: Map to Environment Variables
Copy these values to your Replit secrets:

- `VITE_FIREBASE_API_KEY` = apiKey
- `VITE_FIREBASE_AUTH_DOMAIN` = authDomain  
- `VITE_FIREBASE_PROJECT_ID` = projectId
- `VITE_FIREBASE_STORAGE_BUCKET` = storageBucket
- `VITE_FIREBASE_MESSAGING_SENDER_ID` = messagingSenderId
- `VITE_FIREBASE_APP_ID` = appId

## Step 5: Enable Google Authentication
1. In your Firebase Console, go to **"Authentication"** in the left sidebar
2. Click on the **"Sign-in method"** tab
3. Find **"Google"** and click on it
4. Toggle the **"Enable"** switch
5. Add your authorized domains (like your Replit domain)
6. Click **"Save"**

## Current Status
✅ VITE_FIREBASE_API_KEY - Provided
✅ VITE_FIREBASE_AUTH_DOMAIN - Provided  
✅ VITE_FIREBASE_PROJECT_ID - Provided
✅ VITE_FIREBASE_APP_ID - Provided
❌ VITE_FIREBASE_STORAGE_BUCKET - Still needed
❌ VITE_FIREBASE_MESSAGING_SENDER_ID - Still needed

Please provide the missing two values from your Firebase configuration.