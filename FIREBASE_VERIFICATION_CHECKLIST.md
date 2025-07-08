# Firebase Configuration Verification Checklist

## 🚨 Still Getting auth/internal-error

The persistent error indicates one of these steps is missing:

## 📋 Complete Verification Checklist

### ✅ Step 1: Firebase Console - Authentication
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select project: `freightmind-5de16`
3. Click **"Authentication"** in left sidebar
4. Click **"Sign-in method"** tab
5. **CRITICAL**: Click on **"Google"** row (entire row, not just toggle)
6. **Toggle "Enable" to ON** (should show blue/green)
7. **Click "Save"** button
8. **Verify**: Google should show "Enabled" status

### ✅ Step 2: Firebase Console - Authorized Domains
1. Still in **"Sign-in method"** tab
2. Scroll down to **"Authorized domains"** section
3. **Verify this domain is listed**: `871e7b19-8652-4527-abdc-4a3bf501d7ba-00-1x4n62gihqkv0.kirk.replit.dev`
4. If not listed, click **"Add domain"** and add it

### ✅ Step 3: Google Cloud Console - OAuth Consent Screen
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. **Ensure same project**: `freightmind-5de16`
3. Go to **"APIs & Services"** → **"OAuth consent screen"**
4. **Complete these fields**:
   - User Type: External
   - App name: FreightMind
   - User support email: (your email)
   - Developer contact information: (your email)
5. Click **"Save and Continue"**
6. **Publishing status should be**: "Testing" or "Published"

### ✅ Step 4: Google Cloud Console - Credentials
1. Go to **"APIs & Services"** → **"Credentials"**
2. **Find OAuth 2.0 Client IDs** (should exist, created by Firebase)
3. **Click on the client ID** to edit
4. **Add these URLs**:
   - **Authorized JavaScript origins**: `https://871e7b19-8652-4527-abdc-4a3bf501d7ba-00-1x4n62gihqkv0.kirk.replit.dev`
   - **Authorized redirect URIs**: `https://freightmind-5de16.firebaseapp.com/__/auth/handler`
5. Click **"Save"**

## 🔍 Verification Questions

Please check and confirm:

1. **Is Google provider showing "Enabled" in Firebase Console?**
2. **Is your Replit domain in Firebase authorized domains?**
3. **Is OAuth consent screen configured and published?**
4. **Are JavaScript origins and redirect URIs added to OAuth client?**
5. **Are you using the same Google account for both Firebase and Google Cloud Console?**

## 🎯 Most Common Issues

- **Forgetting to click "Save"** after enabling Google provider
- **Wrong project selected** in Google Cloud Console
- **OAuth consent screen not published**
- **Using different Google accounts** for Firebase vs Google Cloud Console

## 📞 What to Check Next

If all above steps are completed correctly, the issue might be:
- **Project mismatch** between Firebase and Google Cloud Console
- **API keys from wrong project**
- **OAuth client not properly linked to Firebase**

Please verify each step above and let me know which ones are completed vs missing.