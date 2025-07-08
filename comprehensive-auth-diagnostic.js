/**
 * Comprehensive Google Auth Diagnostic Tool
 * Full-stack analysis to identify exact authentication issues
 */

console.log('🔍 COMPREHENSIVE GOOGLE AUTH DIAGNOSTIC');
console.log('='.repeat(50));

// 1. Environment Variables Analysis
console.log('\n📋 1. ENVIRONMENT VARIABLES:');
const envVars = {
  'VITE_FIREBASE_API_KEY': import.meta.env.VITE_FIREBASE_API_KEY,
  'VITE_FIREBASE_AUTH_DOMAIN': import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  'VITE_FIREBASE_PROJECT_ID': import.meta.env.VITE_FIREBASE_PROJECT_ID,
  'VITE_FIREBASE_STORAGE_BUCKET': import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  'VITE_FIREBASE_MESSAGING_SENDER_ID': import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  'VITE_FIREBASE_APP_ID': import.meta.env.VITE_FIREBASE_APP_ID,
};

Object.entries(envVars).forEach(([key, value]) => {
  if (value) {
    console.log(`✅ ${key}: ${key.includes('KEY') || key.includes('ID') ? value.substring(0, 10) + '...' : value}`);
  } else {
    console.error(`❌ ${key}: MISSING`);
  }
});

// 2. Firebase Configuration Test
console.log('\n🔥 2. FIREBASE CONFIGURATION:');
try {
  // Import Firebase
  const { initializeApp, getApps } = await import('firebase/app');
  const { getAuth, GoogleAuthProvider } = await import('firebase/auth');
  
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
  
  // Test Firebase initialization
  const existingApps = getApps();
  console.log(`✅ Existing Firebase apps: ${existingApps.length}`);
  
  const app = existingApps.length > 0 ? existingApps[0] : initializeApp(firebaseConfig);
  console.log(`✅ Firebase app name: ${app.name}`);
  console.log(`✅ Firebase project ID: ${app.options.projectId}`);
  
  const auth = getAuth(app);
  console.log(`✅ Auth domain: ${auth.config.authDomain}`);
  console.log(`✅ Auth API key (first 10): ${auth.config.apiKey?.substring(0, 10)}`);
  
  const provider = new GoogleAuthProvider();
  console.log(`✅ Google provider created: ${!!provider}`);
  
} catch (error) {
  console.error('❌ Firebase initialization failed:', error);
}

// 3. Network Connectivity Test
console.log('\n🌐 3. NETWORK CONNECTIVITY:');

// Test Firebase Auth API endpoint
const testEndpoints = [
  'https://identitytoolkit.googleapis.com/v1/accounts:signUp',
  'https://www.googleapis.com/identitytoolkit/v3/relyingparty/verifyPassword',
  'https://accounts.google.com/.well-known/openid_configuration'
];

for (const endpoint of testEndpoints) {
  try {
    const response = await fetch(endpoint, { method: 'OPTIONS' });
    console.log(`✅ ${endpoint}: ${response.status} ${response.statusText}`);
  } catch (error) {
    console.error(`❌ ${endpoint}: ${error.message}`);
  }
}

// 4. Domain and URL Analysis
console.log('\n🔗 4. DOMAIN ANALYSIS:');
console.log(`Current URL: ${window.location.href}`);
console.log(`Origin: ${window.location.origin}`);
console.log(`Hostname: ${window.location.hostname}`);
console.log(`Protocol: ${window.location.protocol}`);

// Expected redirect domains
console.log('\nExpected OAuth URLs:');
console.log('✅ JavaScript Origin:', window.location.origin);
console.log('✅ Redirect URI:', `https://${import.meta.env.VITE_FIREBASE_AUTH_DOMAIN}/__/auth/handler`);

// 5. Browser Compatibility
console.log('\n🌐 5. BROWSER COMPATIBILITY:');
console.log(`User Agent: ${navigator.userAgent}`);
console.log(`Cookies enabled: ${navigator.cookieEnabled}`);
console.log(`Local storage available: ${!!window.localStorage}`);
console.log(`Session storage available: ${!!window.sessionStorage}`);

// Check for popup blockers
console.log('Testing popup capability...');
try {
  const testPopup = window.open('', '_blank', 'width=1,height=1');
  if (testPopup) {
    testPopup.close();
    console.log('✅ Popups allowed');
  } else {
    console.error('❌ Popups blocked');
  }
} catch (error) {
  console.error('❌ Popup test failed:', error.message);
}

// 6. Firebase Auth State
console.log('\n🔐 6. FIREBASE AUTH STATE:');
try {
  const { getAuth } = await import('firebase/auth');
  const auth = getAuth();
  
  console.log(`Current user: ${auth.currentUser ? auth.currentUser.email : 'None'}`);
  console.log(`Auth state ready: ${!!auth}`);
  console.log(`Auth config valid: ${!!auth.config}`);
  
  // Test auth methods availability
  const { signInWithPopup, GoogleAuthProvider } = await import('firebase/auth');
  console.log(`signInWithPopup available: ${!!signInWithPopup}`);
  console.log(`GoogleAuthProvider available: ${!!GoogleAuthProvider}`);
  
} catch (error) {
  console.error('❌ Auth state check failed:', error);
}

// 7. Console Errors Check
console.log('\n🚨 7. CONSOLE ERROR ANALYSIS:');
console.log('Check browser console for additional errors...');
console.log('Common issues to look for:');
console.log('• CORS errors');
console.log('• Network timeouts');
console.log('• CSP violations');
console.log('• Missing permissions');

console.log('\n='.repeat(50));
console.log('📊 DIAGNOSTIC COMPLETE');
console.log('Review the results above to identify configuration issues.');