#!/bin/bash

# FreightMind EC2 Emergency Fix
# Run this directly on the EC2 instance to fix the deployment

set -euo pipefail

echo "🚨 FreightMind EC2 Emergency Fix"
echo "================================="
echo ""

# Check if running on EC2
if [ ! -d "/opt/freightmind" ]; then
  echo "❌ ERROR: This script must be run on the EC2 instance"
  echo "   Directory /opt/freightmind not found"
  exit 1
fi

# Ensure Node 20 is installed
echo "🔧 Checking Node.js version..."
if ! node -v 2>/dev/null | grep -q '^v20\.'; then
  echo "Installing Node.js 20..."
  curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
  sudo yum install -y nodejs
fi
echo "Node version: $(node -v)"

# Navigate to freightmind directory
cd /opt/freightmind

# Create required directories
echo "📁 Creating required directories..."
sudo mkdir -p /opt/freightmind/{public,uploads,generated-documents,logs}
sudo chown -R ec2-user:ec2-user /opt/freightmind

# Check if .env file exists
if [ ! -f /opt/freightmind/.env ]; then
  echo ""
  echo "⚠️  WARNING: No .env file found!"
  echo ""
  echo "Create /opt/freightmind/.env with the following variables:"
  echo ""
  cat <<'TEMPLATE'
NODE_ENV=production
PORT=5000
APP_URL=https://app.freightmind.co
DATABASE_URL=postgresql://user:pass@host:5432/dbname
SESSION_SECRET=your-secure-session-secret-here

STRIPE_SECRET_KEY=sk_live_your-stripe-secret-key
STRIPE_PUBLISHABLE_KEY=pk_live_your-stripe-publishable-key
POSTMARK_API_TOKEN=your-postmark-api-token
FREIGHTMIND_FROM_EMAIL=noreply@freightmind.co

ANTHROPIC_API_KEY=your-anthropic-api-key
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-api-key

AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1

# Path configuration (prevents "paths[0] must be string" error)
STATIC_DIR=/opt/freightmind/public
UPLOADS_DIR=/opt/freightmind/uploads
TEMPLATE
  echo ""
  echo "Then run this script again."
  exit 1
fi

# Set permissions on .env file
echo "🔒 Setting permissions..."
sudo chown ec2-user:ec2-user /opt/freightmind/.env
sudo chmod 600 /opt/freightmind/.env

# Install dependencies if needed
if [ -f package.json ] && [ ! -d node_modules ]; then
  echo "📦 Installing production dependencies..."
  npm ci --production || npm ci
else
  echo "✅ Dependencies already installed"
fi

# Create/update systemd service
echo "📝 Installing systemd service..."
sudo tee /etc/systemd/system/freightmind.service >/dev/null <<'UNIT'
[Unit]
Description=FreightMind Logistics Platform
After=network.target

[Service]
Type=simple
User=ec2-user
WorkingDirectory=/opt/freightmind
EnvironmentFile=/opt/freightmind/.env
ExecStart=/usr/bin/node /opt/freightmind/index.js
Restart=on-failure
RestartSec=5
Environment=PATH=/usr/local/bin:/usr/bin:/bin

[Install]
WantedBy=multi-user.target
UNIT

# Reload systemd
echo "🔄 Reloading systemd..."
sudo systemctl daemon-reload

# Stop existing service
echo "⏹️  Stopping existing service..."
sudo systemctl stop freightmind || true

# Start service
echo "▶️  Starting FreightMind service..."
sudo systemctl enable freightmind --now || sudo systemctl restart freightmind

# Wait for service to start
echo "⏳ Waiting for service to start..."
sleep 5

# Check status
echo "📊 Checking service status..."
sudo systemctl status --no-pager freightmind || true

# Show logs
echo ""
echo "📋 Recent logs:"
sudo journalctl -u freightmind -n 50 --no-pager || true

# Health check
echo ""
echo "🔍 Testing health endpoint..."
if curl -sS -f http://127.0.0.1:5000/api/health; then
  echo ""
  echo "✅ SUCCESS! FreightMind is running and healthy!"
  echo ""
  echo "API endpoints:"
  echo "  Internal: http://127.0.0.1:5000"
  echo "  External: http://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null || echo 'your-ec2-ip'):5000"
else
  echo ""
  echo "⚠️  WARNING: Health check failed, but service may still be starting..."
  echo ""
  echo "Check the logs above for any errors."
  echo "Common issues:"
  echo "  - Missing environment variables in .env"
  echo "  - Database connection string incorrect"
  echo "  - Port already in use"
fi

echo ""
echo "🎉 Emergency fix complete!"
echo ""
echo "To check service status: sudo systemctl status freightmind"
echo "To view logs: sudo journalctl -u freightmind -f"
echo "To restart: sudo systemctl restart freightmind"