#!/bin/bash

# FreightMind Production Build Script
# This script builds the application for production deployment

set -e

echo "🏗️ FreightMind Production Build"
echo "================================"

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf dist/

# Build frontend with Vite
echo "🌐 Building frontend..."
npx vite build

# Build backend with production entry point (no vite dependency)
echo "⚙️ Building backend for production..."
npx esbuild server/index.production.ts \
  --platform=node \
  --packages=external \
  --bundle \
  --format=esm \
  --outfile=dist/index.js \
  --minify

# Copy necessary files
echo "📁 Copying production files..."
cp package*.json dist/
cp -r shared dist/ 2>/dev/null || true
cp -r db dist/ 2>/dev/null || true

echo "✅ Production build complete!"
echo ""
echo "📊 Build output:"
echo "   Frontend: dist/public/"
echo "   Backend: dist/index.js"
echo ""
echo "🚀 Next steps:"
echo "   1. Set required environment variables:"
echo "      - DATABASE_URL"
echo "      - SESSION_SECRET"
echo "      - STRIPE_SECRET_KEY"
echo "      - STRIPE_PUBLISHABLE_KEY"
echo "      - POSTMARK_API_TOKEN"
echo "      - FREIGHTMIND_FROM_EMAIL"
echo "      - ANTHROPIC_API_KEY"
echo "      - VITE_GOOGLE_MAPS_API_KEY"
echo "   2. Run: NODE_ENV=production node dist/index.js"