#!/bin/bash

# Manual Production Sync Script
# Use this if GitHub Actions deployment is not working

echo "🚀 Manual Production Sync Script"
echo "================================"
echo ""
echo "This script provides manual steps to sync production with development"
echo ""

# Build the application
echo "Step 1: Building application..."
npm run build

# Create deployment package
echo "Step 2: Creating deployment package..."
mkdir -p deploy-manual
cp -r dist/* deploy-manual/
cp -r node_modules deploy-manual/
cp package.json package-lock.json deploy-manual/
cp -r shared db uploads generated-documents deploy-manual/ 2>/dev/null || true

# Create environment file template
cat > deploy-manual/.env.production <<'EOF'
NODE_ENV=production
PORT=8080
APP_URL=https://freightmind.co
DATABASE_URL=YOUR_PRODUCTION_DATABASE_URL
SESSION_SECRET=YOUR_SESSION_SECRET

# Critical API Keys - MUST BE SET
GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY
POSTMARK_SERVER_TOKEN=YOUR_POSTMARK_TOKEN
STRIPE_SECRET_KEY=YOUR_STRIPE_SECRET_KEY
ANTHROPIC_API_KEY=YOUR_ANTHROPIC_API_KEY
OPENWEATHER_API_KEY=YOUR_OPENWEATHER_API_KEY

# Frontend keys (already in built files)
VITE_GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY
VITE_STRIPE_PUBLIC_KEY=YOUR_STRIPE_PUBLIC_KEY

# AWS (optional)
AWS_ACCESS_KEY_ID=YOUR_AWS_ACCESS_KEY
AWS_SECRET_ACCESS_KEY=YOUR_AWS_SECRET_KEY
AWS_REGION=us-east-1
EOF

echo ""
echo "✅ Build complete. Deployment package ready in deploy-manual/"
echo ""
echo "📋 MANUAL DEPLOYMENT STEPS:"
echo "============================"
echo ""
echo "1. SSH into your EC2 instance:"
echo "   ssh ec2-user@YOUR_EC2_HOST"
echo ""
echo "2. Stop the current service:"
echo "   sudo systemctl stop freightmind"
echo ""
echo "3. Upload the deployment package:"
echo "   scp -r deploy-manual/* ec2-user@YOUR_EC2_HOST:/opt/freightmind/"
echo ""
echo "4. Update environment variables:"
echo "   sudo nano /opt/freightmind/.env"
echo "   (Add the missing GOOGLE_MAPS_API_KEY and POSTMARK_SERVER_TOKEN)"
echo ""
echo "5. Set correct permissions:"
echo "   sudo chown -R ec2-user:ec2-user /opt/freightmind"
echo "   sudo chmod 600 /opt/freightmind/.env"
echo ""
echo "6. Restart the service:"
echo "   sudo systemctl start freightmind"
echo "   sudo systemctl status freightmind"
echo ""
echo "7. Verify deployment:"
echo "   curl https://freightmind.co/api/monitoring/health"
echo "   curl 'https://freightmind.co/api/elevation/analyze?origin=NYC&destination=LA'"
echo ""
echo "⚠️  CRITICAL: Make sure to set GOOGLE_MAPS_API_KEY in production .env file!"