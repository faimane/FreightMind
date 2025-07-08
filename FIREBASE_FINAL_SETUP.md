# 🚨 CRITICAL: Firebase Console Setup Required

## Problem Identified
- ✅ Correct API keys provided
- ✅ Correct OAuth credentials provided  
- ❌ Google provider NOT enabled in Firebase Console

## 🔧 FINAL SETUP STEPS

### Step 1: Enable Google Provider in Firebase Console
1. Go to **[Firebase Console](https://console.firebase.google.com/project/freightmind-5de16/authentication/providers)**
2. Click **"Authentication"** in left sidebar
3. Click **"Sign-in method"** tab
4. **Find "Google" in the list**
5. **Click on the entire Google row** (not just toggle)
6. **Toggle "Enable" to ON**
7. **CRITICAL**: Add your OAuth credentials:
   - Web client ID: `646163903170-142i3uh73t127qpeb7ojorv3l3tkq59l.apps.googleusercontent.com`
   - Web client secret: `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`
8. **Click "Save"**

### Step 2: Verify Authorized Domains
1. Still in **"Sign-in method"** tab
2. Scroll to **"Authorized domains"**
3. **Ensure this domain is listed**: `871e7b19-8652-4527-abdc-4a3bf501d7ba-00-1x4n62gihqkv0.kirk.replit.dev`
4. If missing, click **"Add domain"** and add it

### Step 3: Verify OAuth Client (Google Cloud Console)
1. Go to **[Google Cloud Console](https://console.cloud.google.com/apis/credentials?project=freightmind-5de16)**
2. Find your OAuth client: `646163903170-142i3uh73t127qpeb7ojorv3l3tkq59l`
3. **Verify these URLs are added**:
   - **JavaScript origins**: `https://871e7b19-8652-4527-abdc-4a3bf501d7ba-00-1x4n62gihqkv0.kirk.replit.dev`
   - **Redirect URIs**: `https://freightmind-5de16.firebaseapp.com/__/auth/handler`

## 🎯 Root Cause
The `auth/internal-error` occurs because Firebase Auth can't find an enabled Google provider with the correct OAuth credentials in your Firebase Console configuration.

## ✅ After Setup
Once you complete Step 1 (enabling Google provider with credentials), the authentication will work immediately.

## 🆘 If Still Failing
Clear browser cache and try again. The error should disappear once Google provider is properly enabled with your OAuth credentials.