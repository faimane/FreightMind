#!/bin/bash

# FreightMind EC2 Production Deployment Script
# This script builds and deploys FreightMind to EC2 without vite dependencies

set -e

echo "🚀 Deploying FreightMind backend..."

# Clean previous builds
rm -rf dist/
rm -rf freightmind-backend.tar.gz

# Build the application using production entry point
echo "📦 Building application..."
npm ci --production=false

# Build frontend
echo "🌐 Building frontend..."
npm run build

# Build backend with production entry point
echo "⚙️ Building backend..."
npx esbuild server/index.production.ts \
  --platform=node \
  --packages=external \
  --bundle \
  --format=esm \
  --outfile=dist/index.js

# Copy necessary files
echo "📋 Preparing deployment package..."
cp package.json dist/
cp package-lock.json dist/
cp -r shared dist/ 2>/dev/null || true
cp -r db dist/ 2>/dev/null || true
cp freightmind.service dist/

# Create deployment tarball
echo "📦 Creating deployment package..."
tar -czf freightmind-backend.tar.gz \
  dist/ \
  package.json \
  package-lock.json \
  freightmind.service

echo "✅ Build complete. Package ready: freightmind-backend.tar.gz"

# If EC2_HOST is set, deploy to EC2
if [ ! -z "$EC2_HOST" ]; then
  echo "🚀 Deploying to EC2..."
  
  # Upload to EC2
  scp -i ~/.ssh/freightmind-key.pem freightmind-backend.tar.gz ubuntu@$EC2_HOST:/tmp/
  
  # Deploy on EC2
  ssh -i ~/.ssh/freightmind-key.pem ubuntu@$EC2_HOST << 'ENDSSH'
    # Stop service
    sudo systemctl stop freightmind || true
    
    # Backup current deployment
    sudo cp -r /opt/freightmind /opt/freightmind-backup-$(date +%Y%m%d-%H%M%S) 2>/dev/null || true
    
    # Extract new deployment
    sudo mkdir -p /opt/freightmind
    sudo tar -xzf /tmp/freightmind-backend.tar.gz -C /opt/freightmind
    
    # Install production dependencies
    cd /opt/freightmind
    sudo npm ci --production
    
    # Setup service
    sudo cp freightmind.service /etc/systemd/system/
    sudo systemctl daemon-reload
    sudo systemctl enable freightmind
    sudo systemctl start freightmind
    
    # Check status
    sleep 5
    if sudo systemctl is-active --quiet freightmind; then
      echo "✅ FreightMind started successfully"
      sudo systemctl status freightmind --no-pager
    else
      echo "❌ FreightMind failed to start"
      sudo journalctl -u freightmind -n 50 --no-pager
      exit 1
    fi
    
    # Cleanup
    rm -f /tmp/freightmind-backend.tar.gz
ENDSSH
  
  echo "✅ Deployment to EC2 complete!"
else
  echo "ℹ️ EC2_HOST not set. Skipping EC2 deployment."
  echo "To deploy to EC2, set EC2_HOST environment variable:"
  echo "export EC2_HOST=your-ec2-instance-ip"
fi