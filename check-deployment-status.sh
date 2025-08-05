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
