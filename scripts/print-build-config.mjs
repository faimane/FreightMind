#!/usr/bin/env node

/**
 * Build Configuration Display Script
 * Shows relevant build flags and environment settings
 */

console.log('⚙️  FreightMind Build Configuration\n');

// Environment info
console.log('🌍 ENVIRONMENT:');
console.log(`  NODE_ENV: ${process.env.NODE_ENV || 'undefined'}`);
console.log(`  REPL_ID: ${process.env.REPL_ID ? 'set' : 'undefined'}`);
console.log(`  PORT: ${process.env.PORT || '5000'}`);

// Vite environment variables (frontend)
console.log('\n🎯 FRONTEND (VITE_*):');
const viteVars = Object.keys(process.env)
  .filter(key => key.startsWith('VITE_'))
  .sort();

if (viteVars.length === 0) {
  console.log('  (no VITE_* variables found)');
} else {
  viteVars.forEach(varName => {
    const value = process.env[varName];
    const preview = value ? (value.startsWith('http') ? 
      `${value.split('://')[0]}://***` : `***${value.slice(-4)}`) : 'undefined';
    console.log(`  ${varName}: ${preview}`);
  });
}

// Build-related flags
console.log('\n🔨 BUILD FLAGS:');
console.log(`  Production build: ${process.env.NODE_ENV === 'production'}`);
console.log(`  Development mode: ${process.env.NODE_ENV !== 'production'}`);
console.log(`  Replit environment: ${!!process.env.REPL_ID}`);

// Security configuration
console.log('\n🔒 SECURITY SETTINGS:');
console.log(`  CSP enabled: ${process.env.NODE_ENV === 'production'}`);
console.log(`  HTTPS redirects: ${process.env.NODE_ENV === 'production'}`);
console.log(`  Secure cookies: ${process.env.NODE_ENV === 'production' || process.env.HTTPS === 'true'}`);
console.log(`  Trust proxy: ${process.env.NODE_ENV === 'production' ? 'true' : 'limited'}`);

// Database configuration  
console.log('\n🗄️  DATABASE:');
const dbUrl = process.env.DATABASE_URL;
if (dbUrl) {
  const dbInfo = new URL(dbUrl);
  console.log(`  Type: ${dbInfo.protocol.replace(':', '')}`);
  console.log(`  Host: ${dbInfo.hostname}:${dbInfo.port || 'default'}`);
  console.log(`  SSL mode: ${process.env.NODE_ENV === 'production' ? 'required' : 'disabled'}`);
} else {
  console.log('  ❌ DATABASE_URL not configured');
}

// Feature flags
console.log('\n🎛️  FEATURE FLAGS:');
const features = [
  'ENABLE_DOCUMENT_GENERATION',
  'ENABLE_GPS_TRACKING', 
  'ENABLE_POD_UPLOAD',
  'ENABLE_REAL_TIME_UPDATES'
];

features.forEach(feature => {
  const enabled = process.env[feature] === 'true';
  console.log(`  ${feature}: ${enabled ? '✅ enabled' : '❌ disabled'}`);
});

// External services
console.log('\n🌐 EXTERNAL SERVICES:');
const services = [
  { name: 'Google Maps', vars: ['GOOGLE_MAPS_API_KEY', 'VITE_GOOGLE_MAPS_API_KEY'] },
  { name: 'Stripe', vars: ['STRIPE_SECRET_KEY', 'VITE_STRIPE_PUBLIC_KEY'] },
  { name: 'PayPal', vars: ['PAYPAL_CLIENT_ID', 'VITE_PAYPAL_CLIENT_ID'] },
  { name: 'Anthropic AI', vars: ['ANTHROPIC_API_KEY'] },
  { name: 'AWS Services', vars: ['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY'] },
  { name: 'Email (Postmark)', vars: ['POSTMARK_API_TOKEN'] }
];

services.forEach(service => {
  const configured = service.vars.some(varName => process.env[varName]);
  console.log(`  ${service.name}: ${configured ? '✅ configured' : '❌ not configured'}`);
});

console.log('\n✅ Build configuration check complete');