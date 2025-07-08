# 🚨 CRITICAL: OAuth Client Configuration Fix Required

## Current Status
✅ Firebase properly configured (API key, auth domain, project ID verified)
✅ JavaScript origins added to OAuth client
❌ **MISSING: Redirect URI in OAuth client**

## 📋 Exact Steps to Fix

### Step 1: Add Redirect URI to OAuth Client
1. **Go back to your OAuth client** (where you took the screenshot)
2. **In the "Authorized redirect URIs" section**, click **"Add URI"**
3. **Add this EXACT URI**: `https://freightmind-5de16.firebaseapp.com/__/auth/handler`
4. **Click "Save"**

### Step 2: Verify Firebase Console Settings
1. Go to [Firebase Console](https://console.firebase.google.com/project/freightmind-5de16)
2. **Authentication** → **Sign-in method** 
3. **Click on "Google" row** (not just toggle)
4. **Ensure it shows "Enabled"** (should be green/blue)
5. **If not enabled**: Toggle ON and click "Save"

### Step 3: Verify Project Match
Ensure you're using the **same project** in both:
- **Firebase Console**: `freightmind-5de16` ✓
- **Google Cloud Console**: `freightmind-5de16` ✓

## 🎯 Root Cause Analysis

The `auth/internal-error` occurs because:
1. **Firebase Auth** tries to redirect to the OAuth handler
2. **OAuth client** doesn't have the redirect URI authorized
3. **Google rejects the request** → `auth/internal-error`

## 🔧 The Missing Redirect URI

Your OAuth client screenshot shows:
- ✅ **Authorized JavaScript origins**: `https://871e7b19-8652-4527-abdc-4a3bf501d7ba-00-1x4n62gihqkv0.kirk.replit.dev`
- ❌ **Missing**: `https://freightmind-5de16.firebaseapp.com/__/auth/handler`

## 📝 After Adding Redirect URI

Once you add the redirect URI, test again. The authentication should work immediately.

## 🆘 If Still Failing

If `auth/internal-error` persists after adding the redirect URI:
1. **Check OAuth consent screen** is published
2. **Verify same Google account** used for both Firebase and Google Cloud
3. **Clear browser cache** and try again

The redirect URI is the most common cause of this specific error pattern.