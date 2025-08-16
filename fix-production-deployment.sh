#!/bin/bash

# FreightMind Production Deployment Fix
# This script creates a working deployment package with proper environment handling

set -e

echo "🔧 FreightMind Production Deployment Fix"
echo "========================================"
echo ""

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
rm -rf production-deploy
mkdir -p production-deploy

# Copy built files - maintain directory structure
cp dist/index.js production-deploy/
cp -r dist/public production-deploy/
cp package.json package-lock.json production-deploy/

# Copy required directories
cp -r shared production-deploy/ 2>/dev/null || true
cp -r db production-deploy/ 2>/dev/null || true
mkdir -p production-deploy/uploads
mkdir -p production-deploy/generated-documents

# Install production dependencies
echo "📦 Installing production dependencies..."
cd production-deploy
npm ci --production
cd ..

# Create startup script that properly loads environment variables
cat > production-deploy/start.sh <<'EOF'
#!/bin/bash

# Load environment variables from .env file
if [ -f /opt/freightmind/.env ]; then
  echo "Loading environment variables from .env file..."
  set -o allexport
  source /opt/freightmind/.env
  set +o allexport
fi

# Ensure NODE_ENV is set
export NODE_ENV=production

# Log environment status (without exposing secrets)
echo "Environment check:"
echo "  NODE_ENV: $NODE_ENV"
echo "  DATABASE_URL: ${DATABASE_URL:+[SET]}"
echo "  SESSION_SECRET: ${SESSION_SECRET:+[SET]}"
echo "  STRIPE_SECRET_KEY: ${STRIPE_SECRET_KEY:+[SET]}"
echo "  POSTMARK_API_TOKEN: ${POSTMARK_API_TOKEN:+[SET]}"
echo "  ANTHROPIC_API_KEY: ${ANTHROPIC_API_KEY:+[SET]}"

# Start the application
exec node /opt/freightmind/index.js
EOF

chmod +x production-deploy/start.sh

# Create systemd service
cat > production-deploy/freightmind.service <<'EOF'
[Unit]
Description=FreightMind Logistics Platform
After=network.target

[Service]
Type=simple
User=ec2-user
WorkingDirectory=/opt/freightmind
EnvironmentFile=-/opt/freightmind/.env
ExecStart=/opt/freightmind/start.sh
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=freightmind

[Install]
WantedBy=multi-user.target
EOF

# Create environment template
cat > production-deploy/.env.template <<'EOF'
# FreightMind Production Environment Variables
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
cat > production-deploy/deploy.sh <<'EOF'
#!/bin/bash
set -e

echo "🚀 Deploying FreightMind to Production..."

# Check if .env file exists
if [ ! -f /opt/freightmind/.env ]; then
  echo "❌ ERROR: /opt/freightmind/.env file not found!"
  echo "   Please create the .env file with required environment variables."
  echo "   You can use .env.template as a reference."
  exit 1
fi

# Stop existing service
echo "Stopping existing service..."
sudo systemctl stop freightmind || true

# Install systemd service
echo "Installing systemd service..."
sudo cp /opt/freightmind/freightmind.service /etc/systemd/system/
sudo systemctl daemon-reload

# Set proper permissions
echo "Setting permissions..."
sudo chown -R ec2-user:ec2-user /opt/freightmind
sudo chmod 600 /opt/freightmind/.env
sudo chmod +x /opt/freightmind/start.sh

# Start service
echo "Starting FreightMind service..."
sudo systemctl enable freightmind
sudo systemctl start freightmind

# Wait and check status
echo "Waiting for service to start..."
sleep 10

if sudo systemctl is-active --quiet freightmind; then
  echo "✅ FreightMind is running successfully!"
  echo ""
  echo "Service status:"
  sudo systemctl status freightmind --no-pager | head -20
  echo ""
  echo "Recent logs:"
  sudo journalctl -u freightmind --no-pager -n 20
else
  echo "❌ FreightMind failed to start!"
  echo ""
  echo "Error logs:"
  sudo journalctl -u freightmind --no-pager -n 50
  exit 1
fi
EOF

chmod +x production-deploy/deploy.sh

# Create verification script
cat > production-deploy/verify.sh <<'EOF'
#!/bin/bash

echo "🔍 Verifying FreightMind Deployment..."
echo ""

# Check service status
echo "1. Service Status:"
if sudo systemctl is-active --quiet freightmind; then
  echo "   ✅ Service is active"
else
  echo "   ❌ Service is not running"
  exit 1
fi

# Check if process is running
echo "2. Process Check:"
if pgrep -f "node.*index.js" > /dev/null; then
  echo "   ✅ Node process is running"
else
  echo "   ❌ Node process not found"
  exit 1
fi

# Check API health
echo "3. API Health Check:"
if curl -f -s -o /dev/null -w "%{http_code}" http://localhost:5000/api/health | grep -q "200"; then
  echo "   ✅ API is responding"
else
  echo "   ❌ API is not responding"
  exit 1
fi

# Check environment variables
echo "4. Environment Variables:"
if [ -f /opt/freightmind/.env ]; then
  echo "   ✅ .env file exists"
  # Check for required vars without exposing values
  source /opt/freightmind/.env
  [ -n "$DATABASE_URL" ] && echo "   ✅ DATABASE_URL is set" || echo "   ❌ DATABASE_URL is missing"
  [ -n "$SESSION_SECRET" ] && echo "   ✅ SESSION_SECRET is set" || echo "   ❌ SESSION_SECRET is missing"
  [ -n "$STRIPE_SECRET_KEY" ] && echo "   ✅ STRIPE_SECRET_KEY is set" || echo "   ❌ STRIPE_SECRET_KEY is missing"
else
  echo "   ❌ .env file not found"
  exit 1
fi

echo ""
echo "✅ All checks passed!"
EOF

chmod +x production-deploy/verify.sh

# Create tarball
echo "📦 Creating deployment package..."
tar -czf freightmind-production-fixed.tar.gz -C production-deploy .

echo ""
echo "✅ Deployment package ready: freightmind-production-fixed.tar.gz"
echo ""
echo "📋 Deployment Instructions:"
echo "================================"
echo ""
echo "1. Copy to EC2:"
echo "   scp -i ~/.ssh/freightmind-key.pem freightmind-production-fixed.tar.gz ec2-user@<EC2_IP>:/tmp/"
echo ""
echo "2. SSH to EC2:"
echo "   ssh -i ~/.ssh/freightmind-key.pem ec2-user@<EC2_IP>"
echo ""
echo "3. Extract package:"
echo "   sudo mkdir -p /opt/freightmind"
echo "   sudo chown ec2-user:ec2-user /opt/freightmind"
echo "   cd /opt/freightmind"
echo "   tar -xzf /tmp/freightmind-production-fixed.tar.gz"
echo ""
echo "4. Create .env file (CRITICAL):"
echo "   cp .env.template .env"
echo "   nano .env  # Add your actual values"
echo ""
echo "5. Deploy:"
echo "   bash deploy.sh"
echo ""
echo "6. Verify:"
echo "   bash verify.sh"
echo ""
echo "⚠️  IMPORTANT: The .env file MUST contain all required environment variables!"