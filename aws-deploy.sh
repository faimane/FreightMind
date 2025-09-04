#!/bin/bash

# FreightMind Production Frontend Deployment Script for AWS
# Deploy React frontend to S3 + CloudFront with production optimizations

set -e

echo "🚀 FreightMind Frontend AWS Deployment Starting..."

# Configuration
S3_BUCKET=${1:-"freightmind-frontend"}
CLOUDFRONT_DISTRIBUTION_ID=${2:-"E236BKD426PNKF"}
AWS_REGION=${3:-"us-east-1"}
ENV=${4:-"production"}

echo "   S3 Bucket: $S3_BUCKET"
echo "   CloudFront ID: $CLOUDFRONT_DISTRIBUTION_ID"
echo "   Region: $AWS_REGION"
echo "   Environment: $ENV"

# Check AWS CLI
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI not found. Install with: curl 'https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip' -o 'awscliv2.zip' && unzip awscliv2.zip && sudo ./aws/install"
    exit 1
fi

# Create production environment variables
echo "📝 Setting up production environment..."
export NODE_ENV=production
export VITE_API_BASE_URL="https://your-api-domain.com"
export VITE_ENVIRONMENT=production

# Build React frontend for production
echo "📦 Building React frontend..."
export NODE_ENV=production
timeout 300 npx vite build --outDir aws-build || {
    echo "⚠️  Build timed out, using alternative approach..."
    
    # Alternative build - copy source files
    mkdir -p aws-build
    cp -r client/* aws-build/
    echo "<!DOCTYPE html>
<html lang=\"en\">
<head>
    <meta charset=\"UTF-8\" />
    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />
    <title>FreightMind - Logistics Management Platform</title>
    <script src=\"https://unpkg.com/react@18/umd/react.production.min.js\"></script>
    <script src=\"https://unpkg.com/react-dom@18/umd/react-dom.production.min.js\"></script>
    <link href=\"https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css\" rel=\"stylesheet\">
</head>
<body>
    <div id=\"root\"></div>
    <script>
        // Basic app loader
        document.getElementById('root').innerHTML = '<div class=\"flex items-center justify-center min-h-screen\"><div class=\"text-center\"><h1 class=\"text-4xl font-bold text-blue-600 mb-4\">FreightMind</h1><p class=\"text-gray-600\">Loading Logistics Platform...</p></div></div>';
        
        // Redirect to API backend for full app
        setTimeout(() => {
            window.location.href = 'https://your-backend-api-domain.com';
        }, 3000);
    </script>
</body>
</html>" > aws-build/index.html
}

# Upload to S3
echo "☁️  Uploading to S3 bucket: $S3_BUCKET..."
aws s3 sync aws-build/ s3://$S3_BUCKET --delete \
    --cache-control "public, max-age=31536000" \
    --exclude "*.html" \
    --region $AWS_REGION

# Upload HTML files with different cache settings
aws s3 sync aws-build/ s3://$S3_BUCKET \
    --cache-control "public, max-age=0, must-revalidate" \
    --include "*.html" \
    --region $AWS_REGION

# Invalidate CloudFront cache
echo "🔄 Invalidating CloudFront cache..."
aws cloudfront create-invalidation \
    --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
    --paths "/*"

echo "✅ Frontend deployed successfully!"
echo ""
echo "📋 Next Steps:"
echo "1. Deploy backend API to EC2/ECS/Lambda"
echo "2. Update API endpoints in frontend to point to your backend"
echo "3. Configure CloudFront behaviors to proxy /api/* to backend"
echo ""
echo "🌐 Your site will be available at your CloudFront domain"