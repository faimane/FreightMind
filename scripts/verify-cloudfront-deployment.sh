#!/bin/bash

# Verify CloudFront deployment and troubleshoot common issues
set -e

PROJECT_NAME="freightmind"
AWS_REGION="us-east-1"

echo "🔍 CloudFront Deployment Verification"
echo "===================================="

# Get AWS account ID for unique naming
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
S3_BUCKET="${PROJECT_NAME}-frontend-assets-${ACCOUNT_ID}"

echo "📋 Configuration:"
echo "├─ AWS Account: $ACCOUNT_ID"
echo "├─ AWS Region: $AWS_REGION"
echo "└─ S3 Bucket: $S3_BUCKET"
echo ""

# Check S3 bucket status
echo "🪣 S3 Bucket Verification:"
if aws s3 ls "s3://$S3_BUCKET" >/dev/null 2>&1; then
    echo "✅ S3 bucket exists and is accessible"
    
    # Check bucket website configuration
    if aws s3api get-bucket-website --bucket $S3_BUCKET >/dev/null 2>&1; then
        echo "✅ S3 bucket configured for static website hosting"
    else
        echo "❌ S3 bucket not configured for website hosting"
        echo "   Run: aws s3 website s3://$S3_BUCKET --index-document index.html"
    fi
    
    # Check bucket policy
    if aws s3api get-bucket-policy --bucket $S3_BUCKET >/dev/null 2>&1; then
        echo "✅ S3 bucket policy configured"
    else
        echo "❌ S3 bucket policy not configured"
        echo "   Public read access may not be enabled"
    fi
    
    # Check bucket contents
    OBJECT_COUNT=$(aws s3 ls s3://$S3_BUCKET --recursive | wc -l)
    echo "📊 S3 bucket contains $OBJECT_COUNT objects"
    
else
    echo "❌ S3 bucket not found: $S3_BUCKET"
    echo "   Run: ./scripts/fix-cloudfront-sync.sh to create and configure"
fi

echo ""

# Check CloudFront distribution
echo "☁️ CloudFront Distribution Verification:"
CLOUDFRONT_ID=$(aws cloudfront list-distributions --query "DistributionList.Items[?Comment=='FreightMind Frontend Distribution'].Id" --output text)

if [ ! -z "$CLOUDFRONT_ID" ] && [ "$CLOUDFRONT_ID" != "None" ]; then
    echo "✅ CloudFront distribution found: $CLOUDFRONT_ID"
    
    # Get distribution details
    DISTRIBUTION_STATUS=$(aws cloudfront get-distribution --id $CLOUDFRONT_ID --query 'Distribution.Status' --output text)
    CLOUDFRONT_DOMAIN=$(aws cloudfront get-distribution --id $CLOUDFRONT_ID --query 'Distribution.DomainName' --output text)
    ENABLED=$(aws cloudfront get-distribution --id $CLOUDFRONT_ID --query 'Distribution.DistributionConfig.Enabled' --output text)
    
    echo "📊 Distribution Status: $DISTRIBUTION_STATUS"
    echo "🌐 Distribution Domain: https://$CLOUDFRONT_DOMAIN"
    echo "🔛 Distribution Enabled: $ENABLED"
    
    if [ "$DISTRIBUTION_STATUS" = "Deployed" ]; then
        echo "✅ Distribution is fully deployed and ready"
    elif [ "$DISTRIBUTION_STATUS" = "InProgress" ]; then
        echo "⏳ Distribution is still deploying (typically takes 10-15 minutes)"
    else
        echo "⚠️ Distribution status: $DISTRIBUTION_STATUS"
    fi
    
    # Check origins
    echo ""
    echo "🎯 Origins Configuration:"
    ORIGINS=$(aws cloudfront get-distribution --id $CLOUDFRONT_ID --query 'Distribution.DistributionConfig.Origins.Items[*].{Id:Id,Domain:DomainName}' --output table)
    echo "$ORIGINS"
    
    # Check cache behaviors
    echo ""
    echo "🗂️ Cache Behaviors:"
    echo "Default behavior: Static content from S3"
    CACHE_BEHAVIORS=$(aws cloudfront get-distribution --id $CLOUDFRONT_ID --query 'Distribution.DistributionConfig.CacheBehaviors.Items[*].{Path:PathPattern,Origin:TargetOriginId}' --output table)
    if [ ! -z "$CACHE_BEHAVIORS" ]; then
        echo "$CACHE_BEHAVIORS"
    else
        echo "No additional cache behaviors configured"
    fi
    
else
    echo "❌ CloudFront distribution not found"
    echo "   Run: ./scripts/setup-ec2-infrastructure.sh to create"
fi

echo ""

# Check EC2 instance for backend
echo "🖥️ EC2 Backend Verification:"
INSTANCE_INFO=$(aws ec2 describe-instances --filters "Name=tag:Name,Values=${PROJECT_NAME}-server" "Name=instance-state-name,Values=running" --query 'Reservations[*].Instances[*].{InstanceId:InstanceId,PublicIp:PublicIpAddress,State:State.Name}' --output table)

if echo "$INSTANCE_INFO" | grep -q "running"; then
    INSTANCE_IP=$(aws ec2 describe-instances --filters "Name=tag:Name,Values=${PROJECT_NAME}-server" "Name=instance-state-name,Values=running" --query 'Reservations[*].Instances[*].PublicIpAddress' --output text)
    echo "✅ EC2 instance running at: $INSTANCE_IP"
    
    # Test backend health
    echo "🏥 Testing backend health..."
    if curl -f -m 10 "http://$INSTANCE_IP/api/health" >/dev/null 2>&1; then
        echo "✅ Backend health check passed"
    else
        echo "❌ Backend health check failed"
        echo "   Backend may not be running or accessible"
    fi
    
else
    echo "❌ No running EC2 instance found"
    echo "   Run: ./scripts/setup-ec2-infrastructure.sh to create"
fi

echo ""

# Test complete deployment
if [ ! -z "$CLOUDFRONT_DOMAIN" ] && [ "$DISTRIBUTION_STATUS" = "Deployed" ]; then
    echo "🧪 End-to-End Testing:"
    
    # Test frontend via CloudFront
    echo "Testing frontend via CloudFront..."
    if curl -f -s "https://$CLOUDFRONT_DOMAIN" | grep -q "FreightMind" >/dev/null 2>&1; then
        echo "✅ Frontend accessible via CloudFront"
    else
        echo "❌ Frontend not accessible via CloudFront"
        echo "   May need cache invalidation or S3 content"
    fi
    
    # Test API via CloudFront
    if [ ! -z "$INSTANCE_IP" ]; then
        echo "Testing API via CloudFront..."
        if curl -f -m 10 "https://$CLOUDFRONT_DOMAIN/api/health" >/dev/null 2>&1; then
            echo "✅ API accessible via CloudFront"
        else
            echo "❌ API not accessible via CloudFront"
            echo "   Check cache behavior for /api/* paths"
        fi
    fi
fi

echo ""
echo "📝 GitHub Actions Integration:"

# Check if GitHub secrets are properly configured
echo "Required GitHub Secrets for deployment:"
echo "├─ AWS_ACCESS_KEY_ID (required)"
echo "├─ AWS_SECRET_ACCESS_KEY (required)"  
echo "├─ EC2_HOST: ${INSTANCE_IP:-'[EC2 IP needed]'}"
echo "├─ EC2_USERNAME: ec2-user"
echo "├─ EC2_PRIVATE_KEY: [SSH private key content]"
echo "├─ EC2_PORT: 22"
echo "└─ CLOUDFRONT_DISTRIBUTION_ID: ${CLOUDFRONT_ID:-'[Distribution ID needed]'}"

echo ""
echo "🔗 Access URLs:"
if [ ! -z "$CLOUDFRONT_DOMAIN" ]; then
    echo "├─ CloudFront: https://$CLOUDFRONT_DOMAIN"
fi
if [ ! -z "$INSTANCE_IP" ]; then
    echo "├─ EC2 Direct: http://$INSTANCE_IP"
    echo "└─ API Health: http://$INSTANCE_IP/api/health"
fi

echo ""
echo "🛠️ Common Issues and Solutions:"
echo ""
echo "Issue: CloudFront returns 403 errors"
echo "Solution: Check S3 bucket policy and public access"
echo "Command: ./scripts/fix-cloudfront-sync.sh"
echo ""
echo "Issue: API calls fail through CloudFront"
echo "Solution: Verify cache behavior for /api/* paths"
echo "Command: Check origins in CloudFront console"
echo ""
echo "Issue: GitHub Actions deployment fails"
echo "Solution: Verify all secrets are configured"
echo "Command: ./scripts/setup-github-secrets.sh yourusername/repo"
echo ""
echo "Issue: Frontend shows old content"
echo "Solution: Create CloudFront invalidation"
echo "Command: aws cloudfront create-invalidation --distribution-id $CLOUDFRONT_ID --paths '/*'"

echo ""
if [ ! -z "$CLOUDFRONT_ID" ] && [ "$DISTRIBUTION_STATUS" = "Deployed" ]; then
    echo "🎉 CloudFront deployment verification complete!"
    echo "Your FreightMind application is ready for production access."
else
    echo "⚠️ CloudFront deployment needs attention."
    echo "Run the suggested commands above to resolve issues."
fi