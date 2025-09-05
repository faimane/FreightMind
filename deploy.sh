#!/bin/bash
set -euo pipefail

echo "🚀 Deploying FreightMind..."

# Stop service first so the port is free
sudo systemctl stop freightmind || true

# Ensure .env has PORT set
if ! grep -q '^PORT=' /opt/freightmind/.env; then
  echo "PORT=8000" | sudo tee -a /opt/freightmind/.env >/dev/null
fi

# Install production dependencies
if [ -f package.json ]; then
  echo "📦 Installing production dependencies..."
  npm ci --production
fi

# Ensure the production server file exists
if [ ! -f server/index.production.js ]; then
  echo "⚠️ Production server file not found, compiling..."
  npx esbuild server/index.production.ts \
    --platform=node \
    --packages=external \
    --bundle \
    --format=esm \
    --outfile=server/index.production.js \
    --target=node18
fi

# Set proper permissions
sudo chown -R ec2-user:ec2-user /opt/freightmind

# Create required directories
mkdir -p logs uploads temp

# Copy and reload systemd service
sudo cp /opt/freightmind/freightmind.service /etc/systemd/system/freightmind.service
sudo systemctl daemon-reload

# Start the service
sudo systemctl start freightmind

# Wait and verify
sleep 3
if sudo systemctl is-active --quiet freightmind; then
  echo "✅ FreightMind started successfully"
  
  # Perform health check
  sleep 2
  if curl -f -s http://localhost:8000/api/monitoring/health > /dev/null; then
    echo "✅ Health check passed"
  else
    echo "⚠️ Health check failed, but service is running"
  fi
else
  echo "❌ FreightMind failed to start"
  sudo journalctl -u freightmind -n 120 --no-pager
  exit 1
fi

echo "🎉 Deployment complete!"