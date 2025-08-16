#!/bin/bash

# FreightMind Production Deployment Fix
# This script creates a proper deployment package with environment variables

set -e

echo "🔧 FreightMind Production Deployment Fix"
echo "======================================="

# Build production backend with fixed path resolution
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
rm -rf deploy-package
mkdir -p deploy-package

# Copy built files
cp dist/index.js deploy-package/
cp -r dist/public deploy-package/
cp package.json package-lock.json deploy-package/

# Copy required directories
cp -r shared deploy-package/ 2>/dev/null || true
cp -r db deploy-package/ 2>/dev/null || true
mkdir -p deploy-package/uploads
mkdir -p deploy-package/generated-documents

# Install production dependencies
echo "📦 Installing production dependencies..."
cd deploy-package
npm ci --production
cd ..

# Create a startup script that sets environment variables
cat > deploy-package/start-production.sh <<'EOF'
#!/bin/bash

# Load environment variables from /opt/freightmind/.env if it exists
if [ -f /opt/freightmind/.env ]; then
  export $(cat /opt/freightmind/.env | grep -v '^#' | xargs)
fi

# Set default NODE_ENV
export NODE_ENV=production

# Start the application
exec node /opt/freightmind/index.js
EOF

chmod +x deploy-package/start-production.sh

# Create systemd service that uses the startup script
cat > deploy-package/freightmind.service <<'EOF'
[Unit]
Description=FreightMind Logistics Platform
After=network.target

[Service]
Type=simple
User=ec2-user
WorkingDirectory=/opt/freightmind
EnvironmentFile=-/opt/freightmind/.env
ExecStart=/opt/freightmind/start-production.sh
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=freightmind

[Install]
WantedBy=multi-user.target
EOF

# Create .env template
cat > deploy-package/.env.template <<'EOF'
# FreightMind Environment Variables
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/dbname
SESSION_SECRET=your-session-secret-here
STRIPE_SECRET_KEY=sk_live_your-stripe-key
STRIPE_PUBLISHABLE_KEY=pk_live_your-stripe-pub-key
POSTMARK_API_TOKEN=your-postmark-token
FREIGHTMIND_FROM_EMAIL=noreply@freightmind.co
ANTHROPIC_API_KEY=your-anthropic-key
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-key
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
AWS_REGION=us-east-1
APP_URL=https://app.freightmind.co
EOF

# Create deployment script
cat > deploy-package/deploy.sh <<'EOF'
#!/bin/bash
set -e

echo "🚀 Deploying FreightMind..."

# Stop service
sudo systemctl stop freightmind || true

# Install systemd service
sudo cp freightmind.service /etc/systemd/system/
sudo systemctl daemon-reload

# Create .env file if it doesn't exist
if [ ! -f /opt/freightmind/.env ]; then
  echo "⚠️  No .env file found. Please create /opt/freightmind/.env with required variables."
  echo "   You can use .env.template as a starting point."
  exit 1
fi

# Set permissions
sudo chown -R ec2-user:ec2-user /opt/freightmind
sudo chmod 600 /opt/freightmind/.env
sudo chmod +x /opt/freightmind/start-production.sh

# Start service
sudo systemctl enable freightmind
sudo systemctl start freightmind

# Check status
sleep 5
if sudo systemctl is-active --quiet freightmind; then
  echo "✅ FreightMind is running"
  sudo systemctl status freightmind --no-pager
else
  echo "❌ FreightMind failed to start"
  sudo journalctl -u freightmind --no-pager -n 100
  exit 1
fi
EOF

chmod +x deploy-package/deploy.sh

# Create tarball
echo "📦 Creating deployment package..."
tar -czf freightmind-production.tar.gz -C deploy-package .

echo ""
echo "✅ Production package ready: freightmind-production.tar.gz"
echo ""
echo "🚀 Deployment Instructions:"
echo ""
echo "1. Copy package to EC2:"
echo "   scp -i ~/.ssh/freightmind-key.pem freightmind-production.tar.gz ec2-user@EC2_HOST:/tmp/"
echo ""
echo "2. SSH to EC2 and extract:"
echo "   ssh -i ~/.ssh/freightmind-key.pem ec2-user@EC2_HOST"
echo "   sudo mkdir -p /opt/freightmind"
echo "   sudo chown ec2-user:ec2-user /opt/freightmind"
echo "   cd /opt/freightmind"
echo "   tar -xzf /tmp/freightmind-production.tar.gz"
echo ""
echo "3. Create .env file:"
echo "   cp .env.template .env"
echo "   nano .env  # Edit with your actual values"
echo ""
echo "4. Deploy:"
echo "   bash deploy.sh"
echo ""
echo "⚠️  IMPORTANT: The .env file must contain all required environment variables!"