#!/bin/bash
# FreightMind Production Build Script
# This script ensures Stripe keys are available during build time

set -euo pipefail

echo "🔨 Building FreightMind for production..."

# Export Stripe public key for Vite build
export VITE_STRIPE_PUBLIC_KEY="${VITE_STRIPE_PUBLIC_KEY:-${STRIPE_PUBLISHABLE_KEY:-pk_live_51QQF0BBBj51CzP1BegFF2aU6iaSRafRtXdJw5TFtzaTDrLHqXwQHYaY2G8lUJdF3Q0sAvj0XRrmBFLLjKgoUHpKH00Pt2kkB71}}"

echo "📝 Using Stripe public key: ${VITE_STRIPE_PUBLIC_KEY:0:20}..."

# Build frontend with Vite
echo "📦 Building frontend..."
vite build

# Build backend
echo "📦 Building backend..."
esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist

# Build production server
echo "📦 Building production server..."
if [ -f server/index.production.ts ]; then
  esbuild server/index.production.ts \
    --platform=node \
    --packages=external \
    --bundle \
    --format=esm \
    --outfile=server/index.production.js \
    --target=node18
fi

echo "✅ Build complete!"