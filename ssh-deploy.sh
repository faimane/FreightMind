#!/bin/bash
# FreightMind SSH Deployment Script
# This script deploys FreightMind to EC2 via SSH

set -e

# Configuration
SSH_KEY="${SSH_KEY:-~/.ssh/id_rsa}"
REMOTE_USER="${REMOTE_USER:-ec2-user}"
REMOTE_HOST="${REMOTE_HOST}"
TARBALL="freightmind-backend.tar.gz"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if remote host is set
if [ -z "$REMOTE_HOST" ]; then
  echo -e "${RED}Error: REMOTE_HOST not set${NC}"
  echo "Usage: REMOTE_HOST=your-server.com ./ssh-deploy.sh"
  exit 1
fi

echo -e "${GREEN}🚀 Deploying FreightMind to $REMOTE_HOST${NC}"

# Step 1: Prepare deployment package
if [ ! -f "$TARBALL" ]; then
  echo -e "${YELLOW}📦 Preparing deployment package...${NC}"
  ./prepare-deployment.sh
fi

# Step 2: Transfer package to server
echo -e "${YELLOW}📤 Transferring package to server...${NC}"
scp -i "$SSH_KEY" "$TARBALL" "$REMOTE_USER@$REMOTE_HOST:/tmp/"

# Step 3: Deploy on server
echo -e "${YELLOW}🔧 Deploying on server...${NC}"
ssh -i "$SSH_KEY" "$REMOTE_USER@$REMOTE_HOST" "
  set -e
  
  echo '📁 Creating backup...'
  sudo mkdir -p /opt/freightmind-backup
  sudo rsync -a --delete /opt/freightmind/ /opt/freightmind-backup/ 2>/dev/null || true
  
  echo '📂 Preparing deployment directory...'
  sudo mkdir -p /opt/freightmind
  sudo chown $REMOTE_USER:$REMOTE_USER /opt/freightmind
  
  echo '📦 Extracting deployment package...'
  tar -xzf /tmp/$TARBALL -C /opt/
  
  echo '🔧 Running deployment script...'
  cd /opt/freightmind
  
  # Ensure .env exists
  if [ ! -f .env ]; then
    echo '📝 Creating .env from template...'
    cp .env.template .env
  fi
  
  # Run deployment
  sudo bash ./deploy.sh
  
  # Cleanup
  rm -f /tmp/$TARBALL
  
  echo '✅ Deployment complete on server!'
"

# Step 4: Verify deployment
echo -e "${YELLOW}🏥 Verifying deployment...${NC}"
sleep 5

# Check health endpoint
if ssh -i "$SSH_KEY" "$REMOTE_USER@$REMOTE_HOST" "curl -f -s http://localhost:8000/api/monitoring/health > /dev/null"; then
  echo -e "${GREEN}✅ Health check passed!${NC}"
else
  echo -e "${YELLOW}⚠️ Health check failed, checking logs...${NC}"
  ssh -i "$SSH_KEY" "$REMOTE_USER@$REMOTE_HOST" "sudo journalctl -u freightmind -n 20 --no-pager"
fi

echo -e "${GREEN}🎉 Deployment complete!${NC}"
echo ""
echo "📊 Check status:"
echo "  ssh -i $SSH_KEY $REMOTE_USER@$REMOTE_HOST 'sudo systemctl status freightmind'"
echo ""
echo "📝 View logs:"
echo "  ssh -i $SSH_KEY $REMOTE_USER@$REMOTE_HOST 'sudo journalctl -u freightmind -f'"
echo ""
echo "🌐 Application URL: https://$REMOTE_HOST"