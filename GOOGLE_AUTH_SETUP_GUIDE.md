# Google Authentication Setup Guide

## ✅ Current Status
- Firebase configuration is correct
- Domain added to authorized domains
- API key working: `AIzaSyBqDZRrIR-BfEzuYWTbXonHpivw8yHmY8I`
- Project ID confirmed: `freightmind-5de16`

## 🚨 Issue: Google Authentication Not Enabled

The `auth/internal-error` means Google Authentication is not enabled in your Firebase Console.

## 🔧 Required Steps

### Step 1: Enable Google Authentication
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `freightmind-5de16`
3. Click **Authentication** in the left sidebar
4. Click **Sign-in method** tab
5. Look for **Google** in the provider list
6. **Click on Google** (not just the toggle)
7. **Toggle Enable to ON**
8. **Click Save**

### Step 2: Configure OAuth Consent Screen
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select the same project: `freightmind-5de16`
3. Go to **APIs & Services** → **OAuth consent screen**
4. Configure the consent screen:
   - User Type: External
   - App name: FreightMind
   - User support email: your email
   - Developer contact: your email
5. **Save and continue**

### Step 3: Verify OAuth Client
1. In Google Cloud Console, go to **APIs & Services** → **Credentials**
2. You should see an OAuth 2.0 Client ID created by Firebase
3. If not, Firebase will create it automatically when you enable Google auth

### Step 4: Double-check Domain Authorization
1. Back in Firebase Console → Authentication → Sign-in method
2. Scroll to **Authorized domains**
3. Confirm this domain is listed: `871e7b19-8652-4527-abdc-4a3bf501d7ba-00-1x4n62gihqkv0.kirk.replit.dev`

## 📋 Checklist
- [ ] Google provider enabled in Firebase Console
- [ ] OAuth consent screen configured in Google Cloud Console
- [ ] Domain authorized in Firebase Console
- [ ] Save all changes

## 🔍 Common Issues
- **Forgetting to click Save** after enabling Google provider
- **OAuth consent screen not configured** in Google Cloud Console
- **Wrong Google account** - must use same account for Firebase and Google Cloud Console

After completing these steps, test the Google sign-in again.