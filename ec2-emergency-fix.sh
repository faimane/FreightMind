#!/bin/bash

# FreightMind EC2 Emergency Fix
# Run this directly on the EC2 instance to fix the deployment

set -e

echo "🚨 FreightMind EC2 Emergency Fix"
echo "================================="
echo ""
echo "This script will fix the deployment issues on EC2"
echo ""

# Check if running on EC2
if [ ! -d "/opt/freightmind" ]; then
  echo "❌ ERROR: This script must be run on the EC2 instance"
  echo "   Directory /opt/freightmind not found"
  exit 1
fi

# Navigate to freightmind directory
cd /opt/freightmind

# Fix the startup script
echo "📝 Creating fixed startup script..."
cat > /opt/freightmind/start.sh <<'EOF'
#!/bin/bash

# Properly load environment variables
if [ -f /opt/freightmind/.env ]; then
  echo "Loading environment variables..."
  set -o allexport
  source /opt/freightmind/.env
  set +o allexport
  echo "Environment variables loaded"
else
  echo "WARNING: .env file not found at /opt/freightmind/.env"
fi

# Set NODE_ENV
export NODE_ENV=production

# Verify critical environment variables
if [ -z "$DATABASE_URL" ]; then
  echo "ERROR: DATABASE_URL is not set"
  exit 1
fi

if [ -z "$SESSION_SECRET" ]; then
  echo "ERROR: SESSION_SECRET is not set"
  exit 1
fi

# Log environment status (without exposing secrets)
echo "Starting FreightMind with:"
echo "  NODE_ENV: $NODE_ENV"
echo "  Working Directory: $(pwd)"
echo "  Database: ${DATABASE_URL:+Connected}"
echo "  Session: ${SESSION_SECRET:+Configured}"
echo "  Stripe: ${STRIPE_SECRET_KEY:+Configured}"
echo "  Email: ${POSTMARK_API_TOKEN:+Configured}"

# Start the application
exec node /opt/freightmind/index.js
EOF

chmod +x /opt/freightmind/start.sh

# Update systemd service
echo "📝 Updating systemd service..."
sudo tee /etc/systemd/system/freightmind.service > /dev/null <<'EOF'
[Unit]
Description=FreightMind Logistics Platform
After=network.target

[Service]
Type=simple
User=ec2-user
WorkingDirectory=/opt/freightmind
ExecStart=/opt/freightmind/start.sh
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=freightmind
EnvironmentFile=-/opt/freightmind/.env

[Install]
WantedBy=multi-user.target
EOF

# Check if .env file exists
if [ ! -f /opt/freightmind/.env ]; then
  echo ""
  echo "⚠️  WARNING: No .env file found!"
  echo ""
  echo "Create /opt/freightmind/.env with the following variables:"
  echo ""
  cat <<'TEMPLATE'
NODE_ENV=production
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
APP_URL=https://app.freightmind.co
TEMPLATE
  echo ""
  echo "Then run this script again."
  exit 1
fi

# Set permissions
echo "🔒 Setting permissions..."
sudo chown -R ec2-user:ec2-user /opt/freightmind
chmod 600 /opt/freightmind/.env

# Reload systemd
echo "🔄 Reloading systemd..."
sudo systemctl daemon-reload

# Stop existing service
echo "⏹️  Stopping existing service..."
sudo systemctl stop freightmind || true

# Start service
echo "▶️  Starting FreightMind service..."
sudo systemctl enable freightmind
sudo systemctl start freightmind

# Wait for service to start
echo "⏳ Waiting for service to start..."
sleep 10

# Check status
if sudo systemctl is-active --quiet freightmind; then
  echo ""
  echo "✅ SUCCESS! FreightMind is now running!"
  echo ""
  echo "Service Status:"
  sudo systemctl status freightmind --no-pager | head -20
  echo ""
  echo "Recent Logs:"
  sudo journalctl -u freightmind --no-pager -n 20
  echo ""
  echo "Test the API:"
  echo "  curl http://localhost:5000/api/health"
  echo ""
else
  echo ""
  echo "❌ FAILED! FreightMind did not start properly"
  echo ""
  echo "Error logs:"
  sudo journalctl -u freightmind --no-pager -n 50
  echo ""
  echo "Troubleshooting steps:"
  echo "1. Check your .env file has all required variables"
  echo "2. Verify database connection string is correct"
  echo "3. Check that all npm packages are installed"
  echo "4. Look for specific error messages in the logs above"
  exit 1
fi

echo ""
echo "🎉 Emergency fix complete!"