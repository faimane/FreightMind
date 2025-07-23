#!/bin/bash

# FreightMind GitHub Secrets Setup Script
# This script helps you configure GitHub repository secrets for deployment

set -e

PROJECT_NAME="freightmind"
GITHUB_REPO=${1:-""}

echo "🔐 FreightMind GitHub Secrets Configuration Guide"
echo "================================================"

if [ -z "$GITHUB_REPO" ]; then
    echo "Usage: $0 <github-username/repo-name>"
    echo "Example: $0 yourusername/freightmind"
    exit 1
fi

echo ""
echo "📋 Required GitHub Secrets for EC2/S3/Route53 Deployment:"
echo "-------------------------------------------------------"

echo ""
echo "🔑 AWS Credentials:"
echo "1. AWS_ACCESS_KEY_ID"
echo "   Description: AWS Access Key ID for deployment"
echo "   How to get: AWS Console → IAM → Users → Security credentials"
echo ""
echo "2. AWS_SECRET_ACCESS_KEY"
echo "   Description: AWS Secret Access Key for deployment"
echo "   How to get: AWS Console → IAM → Users → Security credentials"
echo ""

echo "🖥️ EC2 Connection Details:"
echo "3. EC2_HOST"
echo "   Description: Public IP address of your EC2 instance"
echo "   Example: 1.2.3.4"
echo ""
echo "4. EC2_USERNAME"
echo "   Description: SSH username for EC2 instance"
echo "   Value: ec2-user (for Amazon Linux)"
echo ""
echo "5. EC2_PRIVATE_KEY"
echo "   Description: Contents of your SSH private key file"
echo "   How to get: Copy entire contents of your .pem file"
echo "   ⚠️  Include '-----BEGIN RSA PRIVATE KEY-----' and '-----END RSA PRIVATE KEY-----'"
echo ""
echo "6. EC2_PORT"
echo "   Description: SSH port for EC2 connection"
echo "   Value: 22"
echo ""

echo "☁️ CloudFront Configuration:"
echo "7. CLOUDFRONT_DISTRIBUTION_ID"
echo "   Description: CloudFront distribution ID for cache invalidation"
echo "   How to get: AWS Console → CloudFront → Distributions"
echo "   Example: E1234567890ABC"
echo ""

echo "🎯 Application Configuration (Optional):"
echo "8. S3_BUCKET_NAME"
echo "   Description: S3 bucket name for frontend assets"
echo "   Example: freightmind-frontend-assets-123456789"
echo ""

echo "🔧 Troubleshooting CloudFront Issues:"
echo "If you encounter CloudFront sync problems:"
echo "   Run: ./scripts/fix-cloudfront-sync.sh"
echo "   This will diagnose and fix common CloudFront configuration issues"
echo ""

echo ""
echo "📱 How to Add Secrets to GitHub:"
echo "-------------------------------"
echo "1. Go to your GitHub repository: https://github.com/$GITHUB_REPO"
echo "2. Click Settings → Secrets and variables → Actions"
echo "3. Click 'New repository secret'"
echo "4. Add each secret with the name and value listed above"
echo ""

echo "🚀 Quick Setup Commands:"
echo "------------------------"

cat << 'EOF'
# After setting up infrastructure, get values with these commands:

# Get EC2 public IP:
aws ec2 describe-instances --filters "Name=tag:Name,Values=freightmind-server" --query 'Reservations[*].Instances[*].PublicIpAddress' --output text

# Get CloudFront Distribution ID:
aws cloudfront list-distributions --query 'DistributionList.Items[?Comment==`FreightMind Frontend Distribution`].Id' --output text

# Get S3 bucket name:
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
echo "freightmind-frontend-assets-$ACCOUNT_ID"

# Fix CloudFront sync issues (if any):
./scripts/fix-cloudfront-sync.sh

# Display SSH private key:
cat freightmind-keypair.pem

EOF

echo ""
echo "✅ Environment Variable Checklist:"
echo "----------------------------------"
echo "Required for deployment:"
echo "□ AWS_ACCESS_KEY_ID"
echo "□ AWS_SECRET_ACCESS_KEY"  
echo "□ EC2_HOST"
echo "□ EC2_USERNAME"
echo "□ EC2_PRIVATE_KEY"
echo "□ EC2_PORT"
echo "□ CLOUDFRONT_DISTRIBUTION_ID"
echo ""
echo "Optional for enhanced features:"
echo "□ S3_BUCKET_NAME"
echo ""

echo "🔧 Test Your Configuration:"
echo "----------------------------"
echo "After adding secrets, test with a simple push:"
echo ""
echo "git add ."
echo "git commit -m 'Test deployment configuration'"
echo "git push origin main"
echo ""
echo "Monitor the deployment in: https://github.com/$GITHUB_REPO/actions"
echo ""

echo "🌐 Access Your Application:"
echo "--------------------------"
echo "After successful deployment:"
echo "• Check GitHub Actions for deployment status"
echo "• Access via EC2 IP: http://[EC2_HOST]"
echo "• Access via CloudFront: https://[cloudfront-domain]"
echo "• Custom domain (if configured): https://[your-domain.com]"
echo ""

echo "📞 Troubleshooting:"
echo "------------------"
echo "If deployment fails:"
echo "1. Check GitHub Actions logs"
echo "2. Verify EC2 instance is running"
echo "3. Test SSH connection: ssh -i freightmind-keypair.pem ec2-user@[EC2_HOST]"
echo "4. Check security group allows ports 22, 80, 443, 5000"
echo "5. Verify database connectivity from EC2 instance"
echo ""

echo "Need help? Check the deployment documentation in the repository."
echo ""
echo "Happy deploying! 🚀"