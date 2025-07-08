# 🚨 CRITICAL: Configure OAuth Credentials in Google Provider

## Issue Identified
- ✅ Google provider is enabled (toggle ON)
- ❌ OAuth client credentials NOT configured inside Google provider settings

## 📋 EXACT STEPS TO FIX

### Step 1: Configure OAuth Credentials in Firebase Console
1. Go to [Firebase Console Authentication](https://console.firebase.google.com/project/freightmind-5de16/authentication/providers)
2. **Click on the "Google" row** (the entire row, not just the toggle)
3. A **"Configure Google" dialog** will open
4. **Fill in these EXACT values**:
   - **Web client ID**: `646163903170-142i3uh73t127qpeb7ojorv3l3tkq59l.apps.googleusercontent.com`
   - **Web client secret**: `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`
5. **Click "Save"**

### Step 2: Verify the Configuration
After saving, the Google provider should show:
- Status: ✅ Enabled
- Configuration: OAuth credentials configured

## 🎯 Why This Fixes the Issue

Firebase Auth needs the OAuth client credentials to communicate with Google's OAuth service. Just enabling the toggle isn't enough - you must configure the actual credentials inside the provider settings.

## 🔍 What Happens After Fix

Once you configure the OAuth credentials:
1. Firebase Auth can properly initiate Google OAuth flow
2. The `auth/internal-error` will disappear
3. Google sign-in will work immediately

## ⚠️ Common Mistake

Many users only toggle the Google provider ON but forget to click on the provider row to configure the OAuth credentials. Both steps are required.