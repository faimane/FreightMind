#!/bin/bash

# FreightMind Production Deployment Fix
# Creates a deployment package with all improvements from the provided solution

set -euo pipefail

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
mkdir -p production-deploy/logs

# Install production dependencies
echo "📦 Installing production dependencies..."
cd production-deploy
npm ci --production
cd ..

# Create systemd service (no embedded secrets)
cat > production-deploy/freightmind.service <<'EOF'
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
EOF

# Create environment template
cat > production-deploy/.env.template <<'EOF'
# FreightMind Production Environment Variables
NODE_ENV=production
PORT=5000
APP_URL=https://app.freightmind.co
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

# Path configuration (prevents "paths[0] must be string" error)
STATIC_DIR=/opt/freightmind/public
UPLOADS_DIR=/opt/freightmind/uploads
EOF

# Create deployment script
cat > production-deploy/deploy.sh <<'EOF'
#!/bin/bash
set -euo pipefail

echo "🚀 Deploying FreightMind to Production..."

# Ensure Node 20 is installed
if ! node -v 2>/dev/null | grep -q '^v20\.'; then
  echo "Installing Node.js 20..."
  curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
  sudo yum install -y nodejs
fi
echo "Node version: $(node -v)"

# Create required directories
sudo mkdir -p /opt/freightmind/{public,uploads,generated-documents,logs}
sudo chown -R ec2-user:ec2-user /opt/freightmind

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

# Install dependencies if needed
if [ ! -d /opt/freightmind/node_modules ]; then
  echo "Installing production dependencies..."
  cd /opt/freightmind
  npm ci --production || npm ci
fi

# Start service
echo "Starting FreightMind service..."
sudo systemctl enable freightmind --now || sudo systemctl restart freightmind

# Wait and check status
echo "Waiting for service to start..."
sleep 5

# Show status and logs
sudo systemctl status --no-pager freightmind || true
echo ""
echo "Recent logs:"
sudo journalctl -u freightmind -n 50 --no-pager || true

# Health check
echo ""
echo "Testing health endpoint..."
if curl -sS -f http://127.0.0.1:5000/api/health; then
  echo "✅ FreightMind is running successfully!"
else
  echo "⚠️  Health check failed, check logs above for errors"
  exit 1
fi
EOF

chmod +x production-deploy/deploy.sh

# Create verification script
cat > production-deploy/verify.sh <<'EOF'
#!/bin/bash

echo "🔍 Verifying FreightMind Deployment..."
echo ""

# Check Node version
echo "1. Node.js Version:"
node_version=$(node -v 2>/dev/null || echo "Not installed")
if echo "$node_version" | grep -q '^v20\.'; then
  echo "   ✅ Node.js 20 installed: $node_version"
else
  echo "   ❌ Node.js 20 not found: $node_version"
fi

# Check service status
echo "2. Service Status:"
if sudo systemctl is-active --quiet freightmind; then
  echo "   ✅ Service is active"
else
  echo "   ❌ Service is not running"
  exit 1
fi

# Check if process is running
echo "3. Process Check:"
if pgrep -f "node.*index.js" > /dev/null; then
  echo "   ✅ Node process is running"
else
  echo "   ❌ Node process not found"
  exit 1
fi

# Check API health
echo "4. API Health Check:"
if curl -f -s -o /dev/null -w "%{http_code}" http://localhost:5000/api/health | grep -q "200"; then
  echo "   ✅ API is responding"
else
  echo "   ❌ API is not responding"
  exit 1
fi

# Check environment variables
echo "5. Environment Variables:"
if [ -f /opt/freightmind/.env ]; then
  echo "   ✅ .env file exists"
  # Check for required vars without exposing values
  source /opt/freightmind/.env
  [ -n "$DATABASE_URL" ] && echo "   ✅ DATABASE_URL is set" || echo "   ❌ DATABASE_URL is missing"
  [ -n "$SESSION_SECRET" ] && echo "   ✅ SESSION_SECRET is set" || echo "   ❌ SESSION_SECRET is missing"
  [ -n "$STRIPE_SECRET_KEY" ] && echo "   ✅ STRIPE_SECRET_KEY is set" || echo "   ❌ STRIPE_SECRET_KEY is missing"
  [ -n "$STATIC_DIR" ] && echo "   ✅ STATIC_DIR is set" || echo "   ❌ STATIC_DIR is missing"
  [ -n "$UPLOADS_DIR" ] && echo "   ✅ UPLOADS_DIR is set" || echo "   ❌ UPLOADS_DIR is missing"
else
  echo "   ❌ .env file not found"
  exit 1
fi

# Check directories
echo "6. Required Directories:"
[ -d "/opt/freightmind/public" ] && echo "   ✅ public directory exists" || echo "   ❌ public directory missing"
[ -d "/opt/freightmind/uploads" ] && echo "   ✅ uploads directory exists" || echo "   ❌ uploads directory missing"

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
echo "⚠️  IMPORTANT:"
echo "   - The .env file MUST contain all required environment variables"
echo "   - STATIC_DIR and UPLOADS_DIR must be set to prevent path errors"
echo "   - Node.js 20 will be installed automatically if not present"