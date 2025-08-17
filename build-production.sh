#!/bin/bash
# FreightMind Production Build Script
# This script builds the application for production deployment

set -euo pipefail

echo "🔨 Building FreightMind for Production"
echo "======================================"

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Ensure we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the project root."
    exit 1
fi

# Check Node.js is installed
if ! command_exists node; then
    echo "❌ Error: Node.js is not installed"
    exit 1
fi

# Check npm is installed
if ! command_exists npm; then
    echo "❌ Error: npm is not installed"
    exit 1
fi

echo "📦 Installing all dependencies for build..."
npm ci

echo "🏗️ Building frontend assets..."
npm run build

echo "📝 Compiling TypeScript for production..."
# Compile the production server file
npx esbuild server/index.production.ts \
    --platform=node \
    --packages=external \
    --bundle \
    --format=esm \
    --outfile=server/index.production.js \
    --target=node18

echo "✨ Creating production directories..."
mkdir -p logs
mkdir -p uploads
mkdir -p temp

echo "🔍 Verifying build output..."
if [ ! -f "server/index.production.js" ]; then
    echo "❌ Error: Production server build failed"
    exit 1
fi

if [ ! -d "client/dist" ]; then
    echo "❌ Error: Frontend build failed"
    exit 1
fi

# Get build size
FRONTEND_SIZE=$(du -sh client/dist | cut -f1)
SERVER_SIZE=$(du -sh server/index.production.js | cut -f1)

echo ""
echo "✅ Build Complete!"
echo "=================="
echo "📊 Build Statistics:"
echo "  Frontend: ${FRONTEND_SIZE}"
echo "  Server: ${SERVER_SIZE}"
echo ""
echo "📁 Build Artifacts:"
echo "  - Frontend: client/dist/"
echo "  - Server: server/index.production.js"
echo ""
echo "🚀 Ready for deployment!"