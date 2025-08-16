#!/bin/bash

# FreightMind Emergency Hotfix Script
# This script quickly fixes the current deployment issues on EC2

set -e

echo "🚨 FreightMind Emergency Deployment Hotfix"
echo "=========================================="
echo ""
echo "This script will:"
echo "1. Build with the production entry point (no vite)"
echo "2. Create a deployment package with all dependencies"
echo "3. Include all required environment variables"
echo ""

# Build production backend
echo "⚙️ Building production backend..."
npx esbuild server/index.production.ts \
  --platform=node \
  --packages=external \
  --bundle \
  --format=esm \
  --outfile=dist/index.js \
  --minify

# Ensure frontend is built
if [ ! -d "dist/public" ]; then
  echo "🌐 Building frontend..."
  npx vite build
fi

# Create deployment package
echo "📦 Creating deployment package..."
rm -rf deploy-hotfix
mkdir -p deploy-hotfix

# Copy built files
cp -r dist/* deploy-hotfix/
cp package.json package-lock.json deploy-hotfix/

# Copy required directories
cp -r shared deploy-hotfix/ 2>/dev/null || true
cp -r db deploy-hotfix/ 2>/dev/null || true
mkdir -p deploy-hotfix/uploads
mkdir -p deploy-hotfix/generated-documents

# Install production dependencies
echo "📦 Installing production dependencies..."
cd deploy-hotfix
npm ci --production
cd ..

# Create systemd service with ALL environment variables
cat > deploy-hotfix/freightmind.service <<'EOF'
[Unit]
Description=FreightMind Logistics Platform
After=network.target

[Service]
Type=simple
User=ec2-user
WorkingDirectory=/opt/freightmind
Environment=NODE_ENV=production
Environment=DATABASE_URL=${DATABASE_URL}
Environment=SESSION_SECRET=${SESSION_SECRET}
Environment=ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
Environment=VITE_GOOGLE_MAPS_API_KEY=${VITE_GOOGLE_MAPS_API_KEY}
Environment=STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
Environment=STRIPE_PUBLISHABLE_KEY=${STRIPE_PUBLISHABLE_KEY}
Environment=POSTMARK_API_TOKEN=${POSTMARK_API_TOKEN}
Environment=FREIGHTMIND_FROM_EMAIL=${FREIGHTMIND_FROM_EMAIL}
Environment=AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
Environment=AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
Environment=AWS_REGION=us-east-1
Environment=APP_URL=${APP_URL}
ExecStart=/usr/bin/node /opt/freightmind/index.js
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=freightmind

[Install]
WantedBy=multi-user.target
EOF

# Create deployment script
cat > deploy-hotfix/deploy.sh <<'EOF'
#!/bin/bash
set -e
echo "🚀 Deploying FreightMind hotfix..."
sudo systemctl stop freightmind || true
sudo cp freightmind.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable freightmind
sudo systemctl start freightmind
sleep 10
if sudo systemctl is-active --quiet freightmind; then
  echo "✅ FreightMind is running"
  sudo systemctl status freightmind --no-pager
else
  echo "❌ FreightMind failed to start"
  sudo journalctl -u freightmind --no-pager -n 100
  exit 1
fi
EOF

chmod +x deploy-hotfix/deploy.sh

# Create tarball
echo "📦 Creating hotfix package..."
tar -czf freightmind-hotfix.tar.gz -C deploy-hotfix .

echo ""
echo "✅ Hotfix package ready: freightmind-hotfix.tar.gz"
echo ""
echo "🚀 To deploy to EC2:"
echo ""
echo "1. Set required environment variables:"
echo "   export EC2_HOST=your-ec2-ip"
echo "   export EC2_USER=ec2-user"
echo "   export DATABASE_URL='your-database-url'"
echo "   export SESSION_SECRET='your-session-secret'"
echo "   export STRIPE_SECRET_KEY='your-stripe-key'"
echo "   export STRIPE_PUBLISHABLE_KEY='your-stripe-pub-key'"
echo "   export POSTMARK_API_TOKEN='your-postmark-token'"
echo "   export FREIGHTMIND_FROM_EMAIL='noreply@freightmind.co'"
echo "   export ANTHROPIC_API_KEY='your-anthropic-key'"
echo "   export VITE_GOOGLE_MAPS_API_KEY='your-google-maps-key'"
echo ""
echo "2. Deploy to EC2:"
echo "   scp -i ~/.ssh/freightmind-key.pem freightmind-hotfix.tar.gz \$EC2_USER@\$EC2_HOST:/tmp/"
echo "   ssh -i ~/.ssh/freightmind-key.pem \$EC2_USER@\$EC2_HOST 'cd /opt/freightmind && sudo tar -xzf /tmp/freightmind-hotfix.tar.gz && bash deploy.sh'"