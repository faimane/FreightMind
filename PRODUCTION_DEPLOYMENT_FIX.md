# Production Environment Variable Fix for freightmind.co

## Issue Identified
Your production environment at freightmind.co is missing critical PayPal environment variables, specifically `VITE_PAYPAL_CLIENT_ID`.

## Root Cause
Frontend environment variables (prefixed with `VITE_`) are build-time variables that must be available during the build process. They get embedded into the compiled JavaScript bundle.

## Required Production Environment Variables

### CRITICAL: Add these to your production environment (EC2/deployment)

```bash
# PayPal Frontend Configuration (Public - safe to expose)
VITE_PAYPAL_CLIENT_ID=AWzWLh-gxUOKgNYBNKano-jJyVkC-9VEriC0Rns7FFXGBXR5y_gJWXIIzCqT9PAckC-D1lvp8_wqhLa_
VITE_PAYPAL_PLAN_ID=P-3YF99426EX882390PNCRQUMY
VITE_PAYPAL_CURRENCY=USD

# Stripe Frontend Configuration (Public - safe to expose)
VITE_STRIPE_PUBLIC_KEY=pk_live_51QQF0BBBj51CzP1BegFF2aU6iaSRafRtXdJw5TFtzaTDrLHqXwQHYaY2G8lUJdF3Q0sAvj0XRrmBFLLjKgoUHpKH00Pt2kkB71

# Other Frontend Variables
VITE_GOOGLE_MAPS_API_KEY=AIzaSyDsiIStG8qBtc33-FBTk66N8R-urIFc8GI
VITE_FIREBASE_API_KEY=AIzaSyBqDZRrIR-BfEzuYWTbXonHpivw8yHmY8I
VITE_FIREBASE_AUTH_DOMAIN=freightmind-5de16.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=freightmind-5de16
VITE_FIREBASE_STORAGE_BUCKET=freightmind-5de16.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=446917081451
VITE_FIREBASE_APP_ID=1:446917081451:web:226f0d15afd44bbc4ff42e
```

## Deployment Instructions

### Option 1: If using EC2 deployment
1. SSH into your EC2 instance
2. Edit the environment file: `sudo nano /opt/freightmind/.env`
3. Add the VITE_ variables listed above
4. Rebuild the frontend: `npm run build`
5. Restart the application: `sudo systemctl restart freightmind`

### Option 2: If using GitHub Actions deployment
1. Add the VITE_ variables to your GitHub repository secrets
2. Update your deployment workflow to include these variables during build
3. Redeploy your application

### Option 3: If using AWS Parameter Store
1. Add the VITE_ variables to AWS Systems Manager Parameter Store
2. Update your deployment script to fetch these during build
3. Redeploy

## Verification Steps

After adding the environment variables and rebuilding:

1. Visit freightmind.co/billing
2. Open browser developer tools (F12)
3. Check the Console tab - the PayPal warning should be gone
4. Verify PayPal payment buttons appear correctly

## Security Note ⚠️

**IMPORTANT:** Remove `VITE_PAYPAL_CLIENT_SECRET` if it exists in your production environment. Client secrets should NEVER be exposed to the frontend.

Only these PayPal variables should be in frontend (VITE_):
- ✅ VITE_PAYPAL_CLIENT_ID (public)
- ✅ VITE_PAYPAL_PLAN_ID (public)  
- ✅ VITE_PAYPAL_CURRENCY (public)
- ❌ VITE_PAYPAL_CLIENT_SECRET (NEVER expose this!)

## Backend Environment Variables

Ensure your production backend also has:
```bash
PAYPAL_CLIENT_ID=AWzWLh-gxUOKgNYBNKano-jJyVkC-9VEriC0Rns7FFXGBXR5y_gJWXIIzCqT9PAckC-D1lvp8_wqhLa_
PAYPAL_CLIENT_SECRET=[Your actual secret key - keep private]
STRIPE_SECRET_KEY=[Your Stripe secret key - keep private]
```

## Expected Result

After this fix:
- ✅ PayPal payments will be fully functional
- ✅ Both credit/debit cards and PayPal wallet payments supported
- ✅ No console warnings about missing PayPal configuration
- ✅ Subscription page will show both Stripe and PayPal options