#!/usr/bin/env node

/**
 * Production Build Verification Script
 * Ensures all environment variables are properly embedded in the production build
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 Verifying Production Build...\n');

// Check if build directory exists
const buildDir = path.join(__dirname, 'dist', 'public');
if (!fs.existsSync(buildDir)) {
  console.error('❌ Build directory not found. Run `npm run build` first.');
  process.exit(1);
}

// Find the main JS bundle
const assetsDir = path.join(buildDir, 'assets');
const jsFiles = fs.readdirSync(assetsDir).filter(file => file.startsWith('index-') && file.endsWith('.js'));

if (jsFiles.length === 0) {
  console.error('❌ No JavaScript bundle found in assets directory.');
  process.exit(1);
}

const mainBundle = path.join(assetsDir, jsFiles[0]);
const bundleContent = fs.readFileSync(mainBundle, 'utf8');

console.log(`📦 Analyzing bundle: ${jsFiles[0]}\n`);

// Environment variables to check
const envChecks = [
  {
    name: 'PayPal Client ID',
    pattern: /AWzWLh-gxUOKgNYBNKano-jJyVkC-9VEriC0Rns7FFXGBXR5y_gJWXIIzCqT9PAckC-D1lvp8_wqhLa_/g,
    critical: true
  },
  {
    name: 'PayPal Plan ID',
    pattern: /P-3YF99426EX882390PNCRQUMY/g,
    critical: true
  },
  {
    name: 'PayPal Currency',
    pattern: /USD/g,
    critical: false
  },
  {
    name: 'Google Maps API Key',
    pattern: /AIzaSy[a-zA-Z0-9_-]{35}/g,
    critical: true
  },
  {
    name: 'Stripe Public Key',
    pattern: /pk_live_[a-zA-Z0-9]+|pk_test_[a-zA-Z0-9]+/g,
    critical: true
  }
];

let allCriticalFound = true;
const results = [];

envChecks.forEach(check => {
  const matches = bundleContent.match(check.pattern) || [];
  const found = matches.length > 0;
  
  results.push({
    name: check.name,
    found,
    count: matches.length,
    critical: check.critical,
    value: found ? matches[0].substring(0, 20) + '...' : 'Not found'
  });
  
  if (check.critical && !found) {
    allCriticalFound = false;
  }
});

// Display results
console.log('🔍 Environment Variables Check:\n');
results.forEach(result => {
  const status = result.found ? '✅' : (result.critical ? '❌' : '⚠️');
  const criticalTag = result.critical ? '[CRITICAL]' : '[OPTIONAL]';
  
  console.log(`${status} ${result.name} ${criticalTag}`);
  console.log(`   Found: ${result.found ? 'Yes' : 'No'} (${result.count} instances)`);
  if (result.found) {
    console.log(`   Value: ${result.value}`);
  }
  console.log('');
});

// API endpoints check
console.log('🔍 API Endpoints Check:\n');
const apiPatterns = [
  { name: 'PayPal Setup', pattern: /\/api\/paypal\/setup/g },
  { name: 'PayPal Order', pattern: /\/api\/paypal\/order/g },
  { name: 'PayPal Capture', pattern: /\/api\/paypal\/order\/.*\/capture/g },
  { name: 'Stripe Payment', pattern: /\/api\/payments\/create-subscription/g }
];

apiPatterns.forEach(api => {
  const matches = bundleContent.match(api.pattern) || [];
  const status = matches.length > 0 ? '✅' : '❌';
  console.log(`${status} ${api.name}: ${matches.length} references`);
});

console.log('\n📊 Bundle Analysis:');
console.log(`   Bundle size: ${(fs.statSync(mainBundle).size / 1024 / 1024).toFixed(2)} MB`);
console.log(`   Environment checks: ${results.filter(r => r.found).length}/${results.length} passed`);
console.log(`   Critical checks: ${results.filter(r => r.critical && r.found).length}/${results.filter(r => r.critical).length} passed`);

if (allCriticalFound) {
  console.log('\n🎉 SUCCESS: All critical environment variables are embedded in the production build!');
  console.log('✅ Your production deployment should work correctly.');
  process.exit(0);
} else {
  console.log('\n❌ FAILURE: Some critical environment variables are missing from the production build.');
  console.log('🚨 Your production deployment may have issues with payments or maps.');
  console.log('\n💡 To fix this:');
  console.log('1. Ensure all VITE_ prefixed environment variables are set');
  console.log('2. Run `npm run build` again');
  console.log('3. Re-run this verification script');
  process.exit(1);
}