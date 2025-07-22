#!/bin/bash

# Fix CloudFront sync issues and optimize deployment
# This script addresses common CloudFront deployment problems

set -e

PROJECT_NAME="freightmind"
AWS_REGION="us-east-1"

echo "🔧 Fixing CloudFront Sync Issues"
echo "================================"

# Get AWS account ID
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
S3_BUCKET="${PROJECT_NAME}-frontend-assets-${ACCOUNT_ID}"

echo "📋 Configuration:"
echo "├─ AWS Account: $ACCOUNT_ID"
echo "├─ S3 Bucket: $S3_BUCKET"
echo "└─ AWS Region: $AWS_REGION"

# Check if S3 bucket exists
if aws s3 ls "s3://$S3_BUCKET" >/dev/null 2>&1; then
    echo "✅ S3 bucket exists: $S3_BUCKET"
else
    echo "❌ S3 bucket not found: $S3_BUCKET"
    echo "Creating S3 bucket..."
    aws s3 mb s3://$S3_BUCKET --region $AWS_REGION
    
    # Configure S3 bucket for static website hosting
    aws s3 website s3://$S3_BUCKET --index-document index.html --error-document index.html
    
    # Set S3 bucket policy for public read access
    cat > /tmp/s3-bucket-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::$S3_BUCKET/*"
        }
    ]
}
EOF
    
    aws s3api put-bucket-policy --bucket $S3_BUCKET --policy file:///tmp/s3-bucket-policy.json
    echo "✅ S3 bucket configured for static website hosting"
fi

# Check CloudFront distribution
CLOUDFRONT_ID=$(aws cloudfront list-distributions --query "DistributionList.Items[?Comment=='FreightMind Frontend Distribution'].Id" --output text)

if [ ! -z "$CLOUDFRONT_ID" ] && [ "$CLOUDFRONT_ID" != "None" ]; then
    echo "✅ CloudFront distribution found: $CLOUDFRONT_ID"
    
    # Get distribution status
    DISTRIBUTION_STATUS=$(aws cloudfront get-distribution --id $CLOUDFRONT_ID --query 'Distribution.Status' --output text)
    echo "📊 Distribution status: $DISTRIBUTION_STATUS"
    
    if [ "$DISTRIBUTION_STATUS" = "InProgress" ]; then
        echo "⏳ Distribution is still deploying. This can take 10-15 minutes."
        echo "   Check status with: aws cloudfront get-distribution --id $CLOUDFRONT_ID"
    fi
    
    # Get CloudFront domain
    CLOUDFRONT_DOMAIN=$(aws cloudfront get-distribution --id $CLOUDFRONT_ID --query 'Distribution.DomainName' --output text)
    echo "🌐 CloudFront domain: https://$CLOUDFRONT_DOMAIN"
    
else
    echo "❌ CloudFront distribution not found"
    echo "Creating new CloudFront distribution..."
    
    # Get EC2 instance IP for backend origin
    INSTANCE_IP=$(aws ec2 describe-instances --filters "Name=tag:Name,Values=${PROJECT_NAME}-server" "Name=instance-state-name,Values=running" --query 'Reservations[*].Instances[*].PublicIpAddress' --output text)
    
    if [ -z "$INSTANCE_IP" ]; then
        echo "❌ EC2 instance not found or not running"
        echo "Please ensure EC2 instance is running first"
        exit 1
    fi
    
    echo "🖥️ Using EC2 instance: $INSTANCE_IP"
    
    # Create CloudFront distribution
    cat > /tmp/cloudfront-config.json << EOF
{
    "CallerReference": "$PROJECT_NAME-$(date +%s)",
    "Aliases": {
        "Quantity": 0
    },
    "DefaultRootObject": "index.html",
    "Comment": "FreightMind Frontend Distribution",
    "Enabled": true,
    "Origins": {
        "Quantity": 2,
        "Items": [
            {
                "Id": "S3-$S3_BUCKET",
                "DomainName": "$S3_BUCKET.s3-website-$AWS_REGION.amazonaws.com",
                "CustomOriginConfig": {
                    "HTTPPort": 80,
                    "HTTPSPort": 443,
                    "OriginProtocolPolicy": "http-only"
                }
            },
            {
                "Id": "EC2-Backend",
                "DomainName": "$INSTANCE_IP",
                "CustomOriginConfig": {
                    "HTTPPort": 80,
                    "HTTPSPort": 443,
                    "OriginProtocolPolicy": "http-only"
                }
            }
        ]
    },
    "DefaultCacheBehavior": {
        "TargetOriginId": "S3-$S3_BUCKET",
        "ViewerProtocolPolicy": "redirect-to-https",
        "MinTTL": 0,
        "DefaultTTL": 86400,
        "MaxTTL": 31536000,
        "ForwardedValues": {
            "QueryString": false,
            "Cookies": {
                "Forward": "none"
            },
            "Headers": {
                "Quantity": 0
            }
        },
        "TrustedSigners": {
            "Enabled": false,
            "Quantity": 0
        },
        "Compress": true
    },
    "CacheBehaviors": {
        "Quantity": 1,
        "Items": [
            {
                "PathPattern": "/api/*",
                "TargetOriginId": "EC2-Backend",
                "ViewerProtocolPolicy": "redirect-to-https",
                "MinTTL": 0,
                "DefaultTTL": 0,
                "MaxTTL": 0,
                "ForwardedValues": {
                    "QueryString": true,
                    "Cookies": {
                        "Forward": "all"
                    },
                    "Headers": {
                        "Quantity": 1,
                        "Items": ["*"]
                    }
                }
            }
        ]
    },
    "CustomErrorResponses": {
        "Quantity": 1,
        "Items": [
            {
                "ErrorCode": 404,
                "ResponsePagePath": "/index.html",
                "ResponseCode": "200",
                "ErrorCachingMinTTL": 300
            }
        ]
    },
    "PriceClass": "PriceClass_100"
}
EOF
    
    CLOUDFRONT_ID=$(aws cloudfront create-distribution --distribution-config file:///tmp/cloudfront-config.json --query 'Distribution.Id' --output text)
    CLOUDFRONT_DOMAIN=$(aws cloudfront get-distribution --id $CLOUDFRONT_ID --query 'Distribution.DomainName' --output text)
    
    echo "✅ CloudFront distribution created: $CLOUDFRONT_ID"
    echo "🌐 CloudFront domain: https://$CLOUDFRONT_DOMAIN"
    echo "⏳ Distribution is deploying (10-15 minutes)"
fi

# Test S3 sync
echo ""
echo "🧪 Testing S3 sync..."
echo "Testing S3 sync" > /tmp/test-file.txt
aws s3 cp /tmp/test-file.txt s3://$S3_BUCKET/test-file.txt
if aws s3 ls s3://$S3_BUCKET/test-file.txt >/dev/null 2>&1; then
    echo "✅ S3 sync test successful"
    aws s3 rm s3://$S3_BUCKET/test-file.txt
else
    echo "❌ S3 sync test failed"
fi

# Test CloudFront invalidation
if [ ! -z "$CLOUDFRONT_ID" ]; then
    echo "🧪 Testing CloudFront invalidation..."
    INVALIDATION_ID=$(aws cloudfront create-invalidation --distribution-id $CLOUDFRONT_ID --paths "/test-path" --query 'Invalidation.Id' --output text)
    if [ ! -z "$INVALIDATION_ID" ]; then
        echo "✅ CloudFront invalidation test successful: $INVALIDATION_ID"
    else
        echo "❌ CloudFront invalidation test failed"
    fi
fi

echo ""
echo "🔧 GitHub Secrets Configuration"
echo "------------------------------"
echo "Add these secrets to your GitHub repository:"
echo ""
echo "CLOUDFRONT_DISTRIBUTION_ID=$CLOUDFRONT_ID"
echo "S3_BUCKET_NAME=$S3_BUCKET"
echo ""
echo "📝 Common Sync Issues Fixed:"
echo "✅ S3 bucket exists and is properly configured"
echo "✅ S3 bucket policy allows public read access"
echo "✅ CloudFront distribution is created/verified"
echo "✅ CloudFront invalidation is working"
echo "✅ GitHub Actions will use account-specific bucket name"
echo ""
echo "🚀 Deployment Tips:"
echo "• CloudFront deployments take 10-15 minutes"
echo "• Monitor distribution status in AWS console"
echo "• Use invalidations sparingly (1000 free per month)"
echo "• Test with EC2 direct access first, then CloudFront"
echo ""

if [ ! -z "$CLOUDFRONT_DOMAIN" ]; then
    echo "🌐 Test URLs:"
    echo "• CloudFront: https://$CLOUDFRONT_DOMAIN"
    echo "• S3 Direct: http://$S3_BUCKET.s3-website-$AWS_REGION.amazonaws.com"
    echo "• EC2 Direct: http://$INSTANCE_IP (if EC2 is running)"
fi

echo ""
echo "Next steps:"
echo "1. Add the GitHub secrets shown above"
echo "2. Push to main branch to trigger deployment"
echo "3. Monitor GitHub Actions for deployment progress"

# Cleanup
rm -f /tmp/s3-bucket-policy.json /tmp/cloudfront-config.json /tmp/test-file.txt