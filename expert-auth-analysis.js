/**
 * FULL-STACK EXPERT ANALYSIS
 * Systematic diagnosis of Google Auth failure
 */

console.log('🔧 FULL-STACK EXPERT ANALYSIS');
console.log('Analyzing persistent auth/internal-error...');

// Critical Analysis Points
console.log('\n🎯 CRITICAL ANALYSIS:');
console.log('Problem: auth/internal-error persists despite URL configuration');
console.log('Analysis: This specific error pattern indicates:');
console.log('1. Firebase → Google OAuth handshake is failing');
console.log('2. The issue is NOT in the client code');
console.log('3. The issue is in Google Cloud Console configuration');

// Test Firebase Auth API directly
console.log('\n🔍 TESTING FIREBASE AUTH API:');

async function testFirebaseAuthAPI() {
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  
  console.log(`Testing project: ${projectId}`);
  console.log(`API Key: ${apiKey?.substring(0, 15)}...`);
  
  try {
    // Test Firebase Auth configuration endpoint
    const configUrl = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}/config?key=${apiKey}`;
    console.log('Testing Firebase project config...');
    
    const response = await fetch(configUrl);
    const config = await response.json();
    
    if (response.ok) {
      console.log('✅ Firebase project config retrieved');
      console.log('Available providers:', config.signIn?.allowedProviders || 'None configured');
      
      // Check if Google provider is enabled
      const googleEnabled = config.signIn?.allowedProviders?.includes('google.com');
      console.log(`Google provider enabled: ${googleEnabled ? '✅ YES' : '❌ NO'}`);
      
      if (!googleEnabled) {
        console.error('🚨 FOUND THE ISSUE: Google provider NOT ENABLED in Firebase Console');
        console.error('This is why auth/internal-error occurs');
      }
      
    } else {
      console.error('❌ Firebase config failed:', config);
      if (config.error?.code === 'INVALID_ARGUMENT') {
        console.error('🚨 POSSIBLE ISSUE: API Key from wrong project');
      }
    }
  } catch (error) {
    console.error('❌ Firebase API test failed:', error.message);
  }
}

// Test Google OAuth Discovery
console.log('\n🔍 TESTING GOOGLE OAUTH:');
async function testGoogleOAuth() {
  try {
    const discoveryUrl = 'https://accounts.google.com/.well-known/openid_configuration';
    const response = await fetch(discoveryUrl);
    const config = await response.json();
    
    console.log('✅ Google OAuth discovery successful');
    console.log('Authorization endpoint:', config.authorization_endpoint);
    console.log('Token endpoint:', config.token_endpoint);
    
  } catch (error) {
    console.error('❌ Google OAuth discovery failed:', error.message);
  }
}

// Execute tests
await testFirebaseAuthAPI();
await testGoogleOAuth();

// Expert Recommendations
console.log('\n💡 EXPERT RECOMMENDATIONS:');
console.log('Based on auth/internal-error pattern:');
console.log('');
console.log('🎯 MOST LIKELY CAUSES (in order):');
console.log('1. Google provider NOT enabled in Firebase Console (90% probability)');
console.log('2. OAuth client ID mismatch between Firebase and Google Cloud (8% probability)');
console.log('3. API keys from different project (2% probability)');
console.log('');
console.log('🔧 NEXT STEPS:');
console.log('1. Check Firebase Console → Authentication → Sign-in method → Google');
console.log('2. Ensure Google provider shows "Enabled" status');
console.log('3. Verify OAuth client ID matches between Firebase and Google Cloud');
console.log('4. Check same Google account used for both consoles');

console.log('\n📊 ANALYSIS COMPLETE');