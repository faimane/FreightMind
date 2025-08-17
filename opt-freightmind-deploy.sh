#!/bin/bash
set -euo pipefail

echo "🚀 Deploying FreightMind..."

# Stop service first so the port is free
sudo systemctl stop freightmind || true

# Put new build in place (assumes you already extracted under /opt/freightmind)
# Install prod deps if package.json changed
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

# Permissions
sudo chown -R ec2-user:ec2-user /opt/freightmind

# Ensure unit is the good one and reload
sudo cp /opt/freightmind/freightmind.service /etc/systemd/system/freightmind.service
sudo systemctl daemon-reload

# Sanity: ensure PORT is set
if ! grep -q '^PORT=' /opt/freightmind/.env; then
  echo "PORT=8000" | sudo tee -a /opt/freightmind/.env >/dev/null
fi

# Start
sudo systemctl start freightmind

sleep 3
if sudo systemctl is-active --quiet freightmind; then
  echo "✅ FreightMind started"
else
  echo "❌ FreightMind failed to start"
  sudo journalctl -u freightmind -n 120 --no-pager
  exit 1
fi