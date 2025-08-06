#!/bin/bash

# FreightMind Production Readiness Validation Script
# This script checks if all components are ready for EC2 deployment

echo "🔍 FreightMind Production Readiness Check"
echo "========================================"

# Initialize counters
PASS=0
FAIL=0
WARNINGS=0

check_pass() {
    echo "✅ $1"
    ((PASS++))
}

check_fail() {
    echo "❌ $1"
    ((FAIL++))
}

check_warning() {
    echo "⚠️  $1"
    ((WARNINGS++))
}

# Check environment variables
echo ""
echo "🔑 Environment Variables Check"
echo "------------------------------"

if [ -n "$VITE_GOOGLE_MAPS_API_KEY" ]; then
    check_pass "Frontend Google Maps API key configured"
else
    check_fail "VITE_GOOGLE_MAPS_API_KEY missing"
fi

if [ -n "$GOOGLE_MAPS_API_KEY" ]; then
    check_pass "Backend Google Maps API key configured"
else
    check_fail "GOOGLE_MAPS_API_KEY missing"
fi

if [ -n "$ANTHROPIC_API_KEY" ]; then
    check_pass "Anthropic AI API key configured"
else
    check_fail "ANTHROPIC_API_KEY missing"
fi

if [ -n "$STRIPE_SECRET_KEY" ]; then
    check_pass "Stripe secret key configured"
else
    check_warning "STRIPE_SECRET_KEY missing (payment features won't work)"
fi

if [ -n "$PAYPAL_CLIENT_ID" ]; then
    check_pass "PayPal client ID configured"
else
    check_warning "PAYPAL_CLIENT_ID missing (PayPal payments won't work)"
fi

if [ -n "$DATABASE_URL" ]; then
    check_pass "Database URL configured"
else
    check_fail "DATABASE_URL missing"
fi

# Check critical files
echo ""
echo "📁 Critical Files Check"
echo "-----------------------"

if [ -f "client/src/components/ui/modern-places-autocomplete.tsx" ]; then
    check_pass "Modern Places Autocomplete component exists"
else
    check_fail "Modern Places Autocomplete component missing"
fi

if [ -f "client/src/components/ContextualAIInsights.tsx" ]; then
    check_pass "Contextual AI Insights component exists"
else
    check_fail "Contextual AI Insights component missing"
fi

if [ -f "package.json" ]; then
    check_pass "package.json exists"
else
    check_fail "package.json missing"
fi

if [ -f "server/routes/index.ts" ]; then
    check_pass "Server routes file exists"
else
    check_fail "Server routes file missing"
fi

# Check deployment scripts
echo ""
echo "🚀 Deployment Scripts Check"  
echo "---------------------------"

if [ -f "ec2-setup-script.sh" ]; then
    check_pass "EC2 setup script ready"
else
    check_fail "EC2 setup script missing"
fi

if [ -f "quick-ec2-fix.sh" ]; then
    check_pass "Quick EC2 fix script ready"
else
    check_fail "Quick EC2 fix script missing"
fi

if [ -f "EC2-ENVIRONMENT-VARIABLES.md" ]; then
    check_pass "EC2 environment variables documentation ready"
else
    check_fail "EC2 environment variables documentation missing"
fi

# Check server health
echo ""
echo "🏥 Server Health Check"
echo "---------------------"

if curl -s http://localhost:5000/api/health > /dev/null; then
    check_pass "Backend server responding"
else
    check_warning "Backend server not responding (may be normal if not started)"
fi

# Check for common issues
echo ""
echo "🔧 Common Issues Check"
echo "---------------------"

if grep -r "google.maps.places.Autocomplete" client/src/ > /dev/null; then
    check_warning "Deprecated Google Places Autocomplete still found in code"
else
    check_pass "No deprecated Google Places Autocomplete found"
fi

if grep -r "api/context.*location=" client/src/ | grep -v "encodeURIComponent" > /dev/null; then
    check_warning "Potential unencoded API parameters found"
else
    check_pass "API parameters properly encoded"
fi

# Check branch status
echo ""
echo "🌿 Branch Management Check"
echo "--------------------------"

CURRENT_BRANCH=$(git branch --show-current 2>/dev/null || echo "unknown")
if [ "$CURRENT_BRANCH" = "replit-agent" ]; then
    check_pass "Working on replit-agent branch (correct)"
elif [ "$CURRENT_BRANCH" = "main" ]; then
    check_warning "Working on main branch (should use replit-agent for development)"
else
    check_warning "Working on branch: $CURRENT_BRANCH"
fi

# Check for Google Maps fixes
echo ""
echo "🗺️  Google Maps Fixes Validation"
echo "--------------------------------"

if grep -q "ModernPlacesAutocomplete" client/src/components/ui/modern-places-autocomplete.tsx; then
    check_pass "Modern Places Autocomplete component implemented"
else
    check_fail "Modern Places Autocomplete component not properly implemented"
fi

if grep -q "selectedLocation.trim().length >= 3" client/src/components/ContextualAIInsights.tsx; then
    check_pass "API parameter validation implemented"
else
    check_fail "API parameter validation not found"
fi

# Summary
echo ""
echo "📊 Validation Summary"
echo "===================="
echo "✅ Passed: $PASS"
echo "❌ Failed: $FAIL"  
echo "⚠️  Warnings: $WARNINGS"
echo ""

if [ $FAIL -eq 0 ]; then
    if [ $WARNINGS -eq 0 ]; then
        echo "🎉 EXCELLENT! Your FreightMind application is production-ready!"
        echo "   All checks passed. Safe to deploy to EC2."
    else
        echo "🟨 GOOD! Your FreightMind application is mostly ready for production."
        echo "   Please review the warnings above."
    fi
    echo ""
    echo "🚀 Next Steps for EC2 Deployment:"
    echo "1. Transfer ec2-setup-script.sh to your EC2 instance"
    echo "2. Run: sudo bash ec2-setup-script.sh"
    echo "3. Configure your API keys in /var/www/freightmind/.env"
    echo "4. Deploy your application code"
    echo "5. Start services with PM2 and Nginx"
else
    echo "🔴 ISSUES FOUND! Please resolve the failed checks before deploying."
    echo "   Your application may not work correctly on EC2."
fi

echo ""
echo "📚 Documentation:"
echo "- EC2 Setup Guide: ./EC2-ENVIRONMENT-VARIABLES.md"
echo "- Google Maps Fixes: ./GOOGLE_MAPS_FIX_SUMMARY.md"
echo ""

exit $FAIL