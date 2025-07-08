# Firebase Console Setup Guide

## ✅ Configuration Status
- Firebase config is now correct (no extra quotes)
- Project ID: `freightmind-5de16`
- Auth domain: `freightmind-5de16.firebaseapp.com`

## 🔧 Required Firebase Console Setup

### Step 1: Enable Google Authentication
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `freightmind-5de16`
3. Click **"Authentication"** in the left sidebar
4. Click **"Sign-in method"** tab
5. Find **"Google"** in the list
6. Click on **"Google"** to configure it
7. Toggle the **"Enable"** switch to ON
8. Click **"Save"**

### Step 2: Add Authorized Domain
1. Still in **Authentication → Sign-in method**
2. Scroll down to **"Authorized domains"**
3. Click **"Add domain"**
4. Add your Replit domain: `871e7b19-8652-4527-abdc-4a3bf501d7ba-00-1x4n62gihqkv0.kirk.replit.dev`
5. Click **"Add"**

### Step 3: Verify Project Settings
1. Go to **Project Settings** (gear icon)
2. Confirm project ID is `freightmind-5de16`
3. Confirm you have a web app configured

## 🚨 Common Issues
- **Google provider not enabled**: Must enable Google sign-in method
- **Domain not authorized**: Must add your Replit domain to authorized domains
- **Wrong project**: Make sure you're in the correct Firebase project

## 📋 Checklist
- [ ] Google Authentication enabled in Firebase Console
- [ ] Replit domain added to authorized domains
- [ ] Project ID matches: `freightmind-5de16`
- [ ] Web app configured in Firebase project

After completing these steps, try the Google sign-in again.