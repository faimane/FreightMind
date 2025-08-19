#!/bin/bash
# EC2 Environment Fix Script
# This script creates the correct /etc/freightmind.env file with proper backend secrets

set -e

echo "🔧 Fixing FreightMind EC2 Environment Configuration"
echo "=================================================="

# Create the correct environment file for EC2 production
sudo tee /etc/freightmind.env > /dev/null << 'EOF'
NODE_ENV=production
PORT=8000

# Database
DATABASE_URL=postgresql://neondb_owner:npg_eQWNn6rXVm3v@ep-red-sound-a6iy956g.us-west-2.aws.neon.tech/neondb?sslmode=require

# Session Security
SESSION_SECRET=your-secure-session-secret-at-least-32-chars-long

# PayPal Backend Secrets (server-only)
PAYPAL_CLIENT_ID=AWzWLh-gxUOKgNYBNKano-jJyVkC-9VEriC0Rns7FFXGBXR5y_gJWXIIzCqT9PAckC-D1lvp8_wqhLa_
PAYPAL_CLIENT_SECRET=EEHRMyWvCR69QRjVZpb-MDI5vgM9v1cf-cHn9FNQGUSYbn0l8uIg6oKw2HWdhcMt40D-YAaujzteqzJ_

# Stripe Backend Secrets (server-only)
STRIPE_SECRET_KEY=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
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret_here

# Google Maps API
GOOGLE_MAPS_API_KEY=AIzaSyDsiIStG8qBtc33-FBTk66N8R-urIFc8GI

# Application Settings
STATIC_DIR=/opt/freightmind/dist/public
UPLOADS_DIR=/opt/freightmind/uploads
LOG_LEVEL=info
EOF

# Set proper permissions
sudo chown root:root /etc/freightmind.env
sudo chmod 600 /etc/freightmind.env

echo "✅ Environment file created: /etc/freightmind.env"
echo ""
echo "Validating environment configuration..."

# Environment validation script
sudo /bin/bash -lc '
  set -a; source /etc/freightmind.env; set +a
  node -e "
    function req(n,p,m){const v=(process.env[n]||\"\").trim();
      if(!v){console.error(\"❌ Missing \"+n);process.exit(1)}
      if(!p(v)){console.error(\"❌ Bad \"+n+\": \"+m+\" (got: \"+v.slice(0,6)+\"…)\");process.exit(1)}
      console.log(\"✅ \"+n+\": OK (\"+v.slice(0,10)+\"...)\");
    }
    req(\"PAYPAL_CLIENT_SECRET\", v=>v.length>=10, \">=10 chars\");
    req(\"STRIPE_SECRET_KEY\", v=>/^sk_|^rk_/.test(v), \"must start with sk_ or rk_\");
    console.log(\"🎉 All server environment variables validated!\");
  "
'

echo ""
echo "Restarting FreightMind service..."
sudo systemctl daemon-reload
sudo systemctl restart freightmind

echo ""
echo "✅ Service restarted. Checking status..."
sleep 3
sudo systemctl status freightmind --no-pager -l

echo ""
echo "📋 Service logs (last 20 lines):"
sudo journalctl -u freightmind -n 20 --no-pager