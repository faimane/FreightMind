#!/bin/bash

# FreightMind Emergency Fix - Run this NOW to fix the deployment
# This script creates a working deployment immediately

set -e

echo "🚨 FreightMind Emergency Fix - Running NOW"
echo "=========================================="

# Build the fixed production backend
echo "⚙️ Building fixed production backend..."
npx esbuild server/index.production.ts \
  --platform=node \
  --packages=external \
  --bundle \
  --format=esm \
  --outfile=dist/index.js \
  --minify

# Create emergency deployment package
echo "📦 Creating emergency deployment package..."
rm -rf emergency-deploy
mkdir -p emergency-deploy

# Copy essential files
cp dist/index.js emergency-deploy/
cp -r dist/public emergency-deploy/ 2>/dev/null || true
cp package.json package-lock.json emergency-deploy/

# Copy required directories
cp -r shared emergency-deploy/ 2>/dev/null || true
cp -r db emergency-deploy/ 2>/dev/null || true
mkdir -p emergency-deploy/uploads
mkdir -p emergency-deploy/generated-documents

# Install production dependencies
echo "📦 Installing production dependencies..."
cd emergency-deploy
npm ci --production
cd ..

# Create startup script
cat > emergency-deploy/start.sh <<'EOF'
#!/bin/bash

# Set all required environment variables
export NODE_ENV=production

# Source environment file if it exists
if [ -f /opt/freightmind/.env ]; then
  set -a
  source /opt/freightmind/.env
  set +a
fi

# Start the application
exec node /opt/freightmind/index.js
EOF
chmod +x emergency-deploy/start.sh

# Create systemd service
cat > emergency-deploy/freightmind.service <<'EOF'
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

# Create deployment script
cat > emergency-deploy/deploy-now.sh <<'EOF'
#!/bin/bash
set -e

echo "🚀 Applying emergency fix..."

# Stop the broken service
sudo systemctl stop freightmind || true

# Copy service file
sudo cp freightmind.service /etc/systemd/system/
sudo systemctl daemon-reload

# Make sure start script is executable
chmod +x /opt/freightmind/start.sh

# Start service
sudo systemctl enable freightmind
sudo systemctl start freightmind

# Check status
sleep 5
if sudo systemctl is-active --quiet freightmind; then
  echo "✅ FreightMind is now running!"
  sudo systemctl status freightmind --no-pager | head -20
else
  echo "❌ Still having issues. Checking logs..."
  sudo journalctl -u freightmind --no-pager -n 50
fi
EOF
chmod +x emergency-deploy/deploy-now.sh

# Create the package
tar -czf emergency-fix.tar.gz -C emergency-deploy .

echo ""
echo "✅ Emergency fix package ready: emergency-fix.tar.gz"
echo ""
echo "🚨 RUN THESE COMMANDS NOW TO FIX THE DEPLOYMENT:"
echo ""
echo "# 1. Copy to EC2 (replace EC2_HOST with your actual EC2 IP):"
echo "scp -i ~/.ssh/freightmind-key.pem emergency-fix.tar.gz ec2-user@EC2_HOST:/tmp/"
echo ""
echo "# 2. SSH to EC2 and apply fix:"
echo "ssh -i ~/.ssh/freightmind-key.pem ec2-user@EC2_HOST"
echo ""
echo "# 3. On EC2, run these commands:"
echo "cd /opt/freightmind"
echo "sudo tar -xzf /tmp/emergency-fix.tar.gz"
echo "sudo chown -R ec2-user:ec2-user /opt/freightmind"
echo ""
echo "# 4. Create .env file with your secrets:"
echo "cat > /opt/freightmind/.env << 'EOF'"
echo "NODE_ENV=production"
echo "DATABASE_URL=your-database-url-here"
echo "SESSION_SECRET=your-session-secret-here"
echo "STRIPE_SECRET_KEY=your-stripe-secret-key"
echo "STRIPE_PUBLISHABLE_KEY=your-stripe-publishable-key"
echo "POSTMARK_API_TOKEN=your-postmark-token"
echo "FREIGHTMIND_FROM_EMAIL=noreply@freightmind.co"
echo "ANTHROPIC_API_KEY=your-anthropic-key"
echo "VITE_GOOGLE_MAPS_API_KEY=your-google-maps-key"
echo "AWS_ACCESS_KEY_ID=your-aws-key"
echo "AWS_SECRET_ACCESS_KEY=your-aws-secret"
echo "AWS_REGION=us-east-1"
echo "APP_URL=https://app.freightmind.co"
echo "EOF"
echo ""
echo "# 5. Apply the fix:"
echo "chmod 600 /opt/freightmind/.env"
echo "bash /opt/freightmind/deploy-now.sh"
echo ""
echo "This will fix the deployment immediately!"