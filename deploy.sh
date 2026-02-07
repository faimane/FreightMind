#!/bin/bash
set -e

echo "🚀 Starting deployment..."

echo "📥 Pulling latest code from GitHub..."
git fetch origin
git reset --hard origin/main

echo "📦 Installing dependencies..."
npm install

export VITE_STRIPE_PUBLIC_KEY=pk_live_51QQF0BBBj51CzP1BegFF2aU6iaSRafRtXdJw5TFtzaTDrLHqXwQHYaY2G8lUJdF3Q0sAvj0XRrmBFLLjKgoUHpKH00Pt2kkB71
export VITE_PAYPAL_CLIENT_ID=AWzWLh-gxUOKgNYBNKano-jJyVkC-9VEriC0Rns7FFXGBXR5y_gJWXIIzCqT9PAckC-D1lvp8_wqhLa_
export VITE_GOOGLE_MAPS_API_KEY=AIzaSyDsiIStG8qBtc33-FBTk66N8R-urIFc8GI

echo "🔨 Building application..."
npm run build

echo "♻️ Restarting application..."
pm2 restart freightmind || pm2 start ecosystem.config.cjs

echo "✅ Deployment complete!"
echo "🌐 Visit: https://freightmind.co"
