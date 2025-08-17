#!/bin/bash
# FreightMind Emergency Rollback Script
# This script rolls back to the previous deployment

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}⚠️  Rolling back FreightMind deployment...${NC}"

# Check if backup exists
if [ ! -d /opt/freightmind-backup ]; then
  echo -e "${RED}❌ No backup found at /opt/freightmind-backup${NC}"
  exit 1
fi

# Stop current service
echo "🛑 Stopping current service..."
sudo systemctl stop freightmind || true

# Backup current failed deployment (optional)
echo "📁 Backing up current deployment for analysis..."
sudo mkdir -p /opt/freightmind-failed
sudo rsync -a /opt/freightmind/ /opt/freightmind-failed/ 2>/dev/null || true

# Restore from backup
echo "♻️  Restoring from backup..."
sudo rsync -a --delete /opt/freightmind-backup/ /opt/freightmind/

# Ensure .env has correct PORT
if [ -f /opt/freightmind/.env ]; then
  if ! grep -q '^PORT=' /opt/freightmind/.env; then
    echo "PORT=8000" | sudo tee -a /opt/freightmind/.env >/dev/null
  fi
fi

# Set permissions
sudo chown -R ec2-user:ec2-user /opt/freightmind

# Reload and start service
echo "🔄 Restarting service..."
sudo systemctl daemon-reload
sudo systemctl start freightmind

# Wait and verify
sleep 3
if sudo systemctl is-active --quiet freightmind; then
  echo -e "${GREEN}✅ FreightMind rolled back and started successfully${NC}"
  
  # Health check
  sleep 2
  if curl -f -s http://localhost:8000/api/monitoring/health > /dev/null; then
    echo -e "${GREEN}✅ Health check passed${NC}"
  else
    echo -e "${YELLOW}⚠️ Health check failed, but service is running${NC}"
  fi
else
  echo -e "${RED}❌ FreightMind failed to start after rollback${NC}"
  sudo journalctl -u freightmind -n 50 --no-pager
  exit 1
fi

echo -e "${GREEN}🎉 Rollback complete!${NC}"
echo ""
echo "📝 You can analyze the failed deployment at: /opt/freightmind-failed"