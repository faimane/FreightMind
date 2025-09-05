#!/usr/bin/env node

/**
 * Local Production Test Script
 * Tests the production build locally to verify all features work
 */

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;

// Serve static files from dist/public
const publicPath = path.join(__dirname, 'dist', 'public');

if (!fs.existsSync(publicPath)) {
  console.error('❌ Production build not found. Run `npm run build` first.');
  process.exit(1);
}

app.use(express.static(publicPath));

// Handle client-side routing
app.get('*', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Production build test server running at http://localhost:${PORT}`);
  console.log('');
  console.log('🧪 Test these features:');
  console.log(`   • Homepage: http://localhost:${PORT}`);
  console.log(`   • Subscription: http://localhost:${PORT}/subscription`);
  console.log(`   • Shipments: http://localhost:${PORT}/shipments`);
  console.log('');
  console.log('✅ Things to verify:');
  console.log('   • PayPal buttons load correctly');
  console.log('   • Google Maps autocomplete works');
  console.log('   • No console errors about missing environment variables');
  console.log('   • All pages load without 404 errors');
  console.log('');
  console.log('Press Ctrl+C to stop the test server');
});