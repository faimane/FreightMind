#!/bin/bash

# FreightMind Production Build Script
# Optimized build for AWS deployment

set -e

echo "🏗️  FreightMind Production Build Starting..."

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf dist/
rm -rf aws-build/

# Install dependencies
echo "📦 Installing dependencies..."
npm ci --production=false

# Build frontend
echo "🌐 Building optimized frontend..."
export NODE_ENV=production
export VITE_API_BASE_URL="https://your-api-domain.com"
npx vite build --mode production

# Build backend
echo "⚙️  Building optimized backend..."
npx esbuild server/index.production.ts \
  --platform=node \
  --packages=external \
  --bundle \
  --format=esm \
  --outdir=dist \
  --outfile=dist/index.js \
  --minify \
  --sourcemap

# Copy necessary files
echo "📁 Copying production files..."
cp package*.json dist/
cp -r shared dist/ 2>/dev/null || true

# Copy production dependencies from main package.json
echo "📝 Creating production package.json..."
cp package.json dist/
cp package-lock.json dist/ 2>/dev/null || true

echo "✅ Production build complete!"
echo "📊 Build size:"
du -sh dist/
du -sh dist/public/ 2>/dev/null || true

echo ""
echo "🚀 Ready for deployment:"
echo "   Frontend: dist/public/"
echo "   Backend: dist/"
echo "   Docker: use Dockerfile.production"