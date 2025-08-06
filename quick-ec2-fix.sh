#!/bin/bash

# Quick EC2 Fix Script for FreightMind
# Run this script to quickly export environment variables on your EC2 instance

echo "🚀 FreightMind EC2 Quick Environment Setup"
echo "=========================================="

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   echo "❌ Don't run this as root. Run as your regular user (ec2-user, ubuntu, etc.)"
   exit 1
fi

# Create temporary environment file for current session
cat << 'EOF' > /tmp/freightmind_env.sh
# FreightMind Production Environment Variables
# REPLACE ALL PLACEHOLDER VALUES WITH YOUR ACTUAL SECRETS

# Critical Payment Variables (REQUIRED)
export STRIPE_SECRET_KEY="sk_live_YOUR_STRIPE_SECRET_KEY_HERE"
export STRIPE_PUBLISHABLE_KEY="pk_live_YOUR_STRIPE_PUBLISHABLE_KEY_HERE"
export PAYPAL_CLIENT_ID="YOUR_PAYPAL_CLIENT_ID_HERE"
export PAYPAL_CLIENT_SECRET="YOUR_PAYPAL_CLIENT_SECRET_HERE"

# Google Maps API (REQUIRED - same key for both)
export GOOGLE_MAPS_API_KEY="YOUR_GOOGLE_MAPS_API_KEY_HERE"
export VITE_GOOGLE_MAPS_API_KEY="YOUR_GOOGLE_MAPS_API_KEY_HERE"

# AI Service (REQUIRED)
export ANTHROPIC_API_KEY="YOUR_ANTHROPIC_API_KEY_HERE"

# Database (REQUIRED)
export DATABASE_URL="postgresql://username:password@host:port/database_name"

# Session Security (REQUIRED - generate random 32+ character string)
export SESSION_SECRET="your_super_secure_random_session_secret_minimum_32_chars"

# Application Configuration
export NODE_ENV="production"
export PORT="3000"
export FRONTEND_URL="https://freightmind.co"
export BACKEND_URL="https://freightmind.co"
export CORS_ORIGIN="https://freightmind.co"
export DOMAIN="freightmind.co"

# AWS Services (Optional)
export AWS_ACCESS_KEY_ID="YOUR_AWS_ACCESS_KEY"
export AWS_SECRET_ACCESS_KEY="YOUR_AWS_SECRET_KEY"
export AWS_REGION="us-east-1"

# Email SMTP (Optional)
export SMTP_HOST="smtp.gmail.com"
export SMTP_PORT="587"
export SMTP_USER="your_email@gmail.com"
export SMTP_PASS="your_email_password"

EOF

echo "✅ Environment template created at /tmp/freightmind_env.sh"
echo ""
echo "📝 IMPORTANT STEPS:"
echo "1. Edit the file with your actual secrets:"
echo "   nano /tmp/freightmind_env.sh"
echo ""
echo "2. Source the environment variables:"
echo "   source /tmp/freightmind_env.sh"
echo ""
echo "3. Make them persistent (add to ~/.bashrc):"
echo "   cat /tmp/freightmind_env.sh >> ~/.bashrc"
echo ""
echo "4. Start your application:"
echo "   npm run start"
echo ""

# Create a quick verification script
cat << 'EOF' > /tmp/verify_env.sh
#!/bin/bash
echo "🔍 Verifying FreightMind Environment Variables..."
echo ""

check_var() {
    if [ -z "${!1}" ]; then
        echo "❌ $1: NOT SET"
    else
        echo "✅ $1: SET (${!1:0:10}...)"
    fi
}

echo "Payment Services:"
check_var "STRIPE_SECRET_KEY"
check_var "STRIPE_PUBLISHABLE_KEY"  
check_var "PAYPAL_CLIENT_ID"
check_var "PAYPAL_CLIENT_SECRET"

echo ""
echo "Google Services:"
check_var "GOOGLE_MAPS_API_KEY"
check_var "VITE_GOOGLE_MAPS_API_KEY"

echo ""
echo "AI Services:"
check_var "ANTHROPIC_API_KEY"

echo ""
echo "Database:"
check_var "DATABASE_URL"

echo ""
echo "Security:"
check_var "SESSION_SECRET"

echo ""
if [ -z "$STRIPE_SECRET_KEY" ] || [ -z "$GOOGLE_MAPS_API_KEY" ] || [ -z "$ANTHROPIC_API_KEY" ]; then
    echo "⚠️  CRITICAL: Some required variables are missing!"
    echo "   Your application may not work properly."
else
    echo "✅ All critical environment variables are set!"
fi
EOF

chmod +x /tmp/verify_env.sh

echo "5. Verify your environment setup:"
echo "   bash /tmp/verify_env.sh"
echo ""
echo "6. Clean up temporary files when done:"
echo "   rm /tmp/freightmind_env.sh /tmp/verify_env.sh"
echo ""
echo "🔒 SECURITY NOTE:"
echo "   Never commit your .env file or secrets to version control!"
echo "   Use secure methods to transfer your API keys to the server."
echo ""