#!/bin/bash

# FreightMind Production Start Script
echo "🚀 Starting FreightMind in Production Mode"
echo "=========================================="

# Set production environment
export NODE_ENV=production

# Display environment info
echo "Environment: $NODE_ENV"
echo "Node Version: $(node --version)"
echo "Current Directory: $(pwd)"

# Check if dist/index.js exists
if [ ! -f "dist/index.js" ]; then
    echo "❌ dist/index.js not found. Building application..."
    # Manual build using direct commands
    npx vite build
    npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist
fi

# Check if .env file exists
if [ -f ".env" ]; then
    echo "✅ .env file found"
else
    echo "⚠️  .env file not found (will use system environment variables)"
fi

# Start the application
echo "🌐 Starting FreightMind server..."
node dist/index.js