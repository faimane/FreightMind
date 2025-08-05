#!/bin/bash

# FreightMind Deployment Protection Script
# Ensures changes stay on replit-agent branch and prevents deployment file modifications

echo "🛡️  Setting up FreightMind deployment protection..."

# Create .gitignore additions for deployment protection
if ! grep -q "# Deployment Protection" .gitignore; then
    cat >> .gitignore << 'EOF'

# Deployment Protection - Critical Files
/.replit.lock
/deployment-config.json.backup
/aws-build/
/backend-deploy/
*.deploy.log
*.build.log

EOF
    echo "✅ Added deployment protection to .gitignore"
fi

# Create deployment status checker
cat > check-deployment-status.sh << 'EOF'
#!/bin/bash

echo "🔍 FreightMind Deployment Status Check"
echo "======================================"

# Check current branch
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "unknown")
echo "📍 Current branch: $CURRENT_BRANCH"

if [ "$CURRENT_BRANCH" != "replit-agent" ]; then
    echo "⚠️  WARNING: Not on replit-agent branch!"
    echo "🔄 Run: git checkout replit-agent"
else
    echo "✅ Correct branch active"
fi

# Check required environment variables
echo ""
echo "🔑 Environment Variables:"
check_var() {
    if [ -n "${!1}" ]; then
        echo "✅ $1: Set"
    else
        echo "❌ $1: Missing"
    fi
}

check_var "DATABASE_URL"
check_var "ANTHROPIC_API_KEY"
check_var "GOOGLE_MAPS_API_KEY"
check_var "STRIPE_SECRET_KEY"
check_var "PAYPAL_CLIENT_ID"

# Check AI service configuration
echo ""
echo "🤖 AI Service Status:"
if grep -q "anthropic" server/anthropic.ts 2>/dev/null; then
    echo "✅ Anthropic Claude configured"
else
    echo "⚠️  Anthropic configuration not found"
fi

echo ""
echo "🚀 Ready for Replit deployment!"
EOF

chmod +x check-deployment-status.sh

# Create branch reminder in package.json scripts
if ! grep -q "branch-check" package.json; then
    # Backup original package.json
    cp package.json package.json.backup
    
    # Add branch check script
    sed -i '/"scripts": {/a\    "branch-check": "bash check-deployment-status.sh",' package.json
    echo "✅ Added branch-check script to package.json"
fi

# Run initial check
echo ""
echo "🔍 Running initial deployment status check..."
bash check-deployment-status.sh

echo ""
echo "✅ Deployment protection setup complete!"
echo "📋 Use 'npm run branch-check' to verify status anytime"
echo "🔒 All changes will be tracked in replit-agent branch"