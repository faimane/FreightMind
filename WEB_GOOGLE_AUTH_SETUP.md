# Fix: Web Google Authentication Setup (Not Android)

## Issue
Firebase is asking for SHA-1 fingerprints because it thinks you're configuring Android apps. This is a WEB application.

## Solution: Configure Web App in Firebase

### Step 1: Add Web App to Firebase Project
1. Go to [Firebase Console Project Settings](https://console.firebase.google.com/project/freightmind-5de16/settings/general/)
2. Scroll down to "Your apps" section
3. If no web app exists, click "Add app" → Web (</> icon)
4. App nickname: "FreightMind Web"
5. Check "Also set up Firebase Hosting" (optional)
6. Click "Register app"
7. Copy the config (you already have this)
8. Click "Continue to console"

### Step 2: Configure Google Sign-In for WEB
1. Go to [Authentication Sign-in Methods](https://console.firebase.google.com/project/freightmind-5de16/authentication/providers)
2. Click on "Google" provider
3. Toggle "Enable" to ON
4. **Important**: Select "Web" configuration (not Android)
5. Add these credentials:
   - Web client ID: `646163903170-142i3uh73t127qpeb7ojorv3l3tkq59l.apps.googleusercontent.com`
   - Web client secret: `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`
6. Click "Save"

### Step 3: Verify Authorized Domains
1. In same "Sign-in method" page
2. Scroll to "Authorized domains"
3. Ensure these domains are listed:
   - `localhost` (for development)
   - `871e7b19-8652-4527-abdc-4a3bf501d7ba-00-1x4n62gihqkv0.kirk.replit.dev`
4. Add any missing domains

## Alternative: Skip SHA-1 Requirement
If still seeing SHA-1 error:
1. Make sure you're in the "Web" section, not "Android"
2. Only configure web credentials
3. Ignore Android fingerprint requirements (not needed for web apps)

The SHA-1 fingerprint is ONLY for Android apps. Web authentication doesn't need it.