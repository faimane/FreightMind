#!/usr/bin/env node

/**
 * Environment Variable Validation Script
 * Checks for required and optional environment variables without exposing secrets
 */

const requiredVars = [
  'DATABASE_URL',
  'SESSION_SECRET', 
  'GOOGLE_MAPS_API_KEY'
];

const criticalVars = [
  'ALLOWED_ORIGINS',
  'NODE_ENV'
];

const optionalVars = [
  'STRIPE_SECRET_KEY',
  'ANTHROPIC_API_KEY', 
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'POSTMARK_API_TOKEN',
  'FIREBASE_SERVICE_ACCOUNT',
  'PAYPAL_CLIENT_ID',
  'PAYPAL_CLIENT_SECRET'
];

function checkEnvVar(varName) {
  const value = process.env[varName];
  if (!value) {
    return { status: '❌ MISSING', hasValue: false };
  }
  
  // Show only presence/length, not actual value for security
  const length = value.length;
  const preview = value.startsWith('http') || value.startsWith('postgresql') ? 
    `${value.split('://')[0]}://***` : '***';
    
  return { 
    status: '✅ SET', 
    hasValue: true, 
    info: `(${length} chars, ${preview})` 
  };
}

console.log('🔍 FreightMind Environment Variable Check\n');
console.log(`Environment: ${process.env.NODE_ENV || 'undefined'}\n`);

console.log('📋 REQUIRED VARIABLES (will cause failures):');
let missingRequired = 0;
requiredVars.forEach(varName => {
  const result = checkEnvVar(varName);
  console.log(`  ${result.status} ${varName} ${result.info || ''}`);
  if (!result.hasValue) missingRequired++;
});

console.log('\n⚠️  CRITICAL VARIABLES (production issues):');
let missingCritical = 0;
criticalVars.forEach(varName => {
  const result = checkEnvVar(varName);
  console.log(`  ${result.status} ${varName} ${result.info || ''}`);
  if (!result.hasValue) missingCritical++;
});

console.log('\n🔧 OPTIONAL VARIABLES (feature-dependent):');
let optionalSet = 0;
optionalVars.forEach(varName => {
  const result = checkEnvVar(varName);
  console.log(`  ${result.status} ${varName} ${result.info || ''}`);
  if (result.hasValue) optionalSet++;
});

console.log('\n📊 SUMMARY:');
console.log(`  Required: ${requiredVars.length - missingRequired}/${requiredVars.length} set`);
console.log(`  Critical: ${criticalVars.length - missingCritical}/${criticalVars.length} set`);
console.log(`  Optional: ${optionalSet}/${optionalVars.length} set`);

if (missingRequired > 0) {
  console.log('\n❌ ERRORS: Missing required environment variables will cause application failures!');
  process.exit(1);
} else if (missingCritical > 0) {
  console.log('\n⚠️  WARNINGS: Missing critical variables may cause issues in production');
  process.exit(0);
} else {
  console.log('\n✅ SUCCESS: All required environment variables are configured');
  process.exit(0);
}