#!/bin/bash

# Setup GitHub repository for FreightMind AWS deployment
set -e

echo "📁 GitHub Repository Setup for AWS Deployment"
echo "=============================================="

# Function to get repository information
get_repo_info() {
    if [ $# -eq 1 ]; then
        REPO_FULL_NAME="$1"
        REPO_OWNER=$(echo $REPO_FULL_NAME | cut -d'/' -f1)
        REPO_NAME=$(echo $REPO_FULL_NAME | cut -d'/' -f2)
    else
        read -p "Enter GitHub repository (username/repo-name): " REPO_FULL_NAME
        REPO_OWNER=$(echo $REPO_FULL_NAME | cut -d'/' -f1)
        REPO_NAME=$(echo $REPO_FULL_NAME | cut -d'/' -f2)
    fi
    
    echo "📋 Repository: $REPO_FULL_NAME"
    echo "├─ Owner: $REPO_OWNER"
    echo "└─ Name: $REPO_NAME"
}

# Function to check GitHub CLI
check_github_cli() {
    if ! command -v gh &> /dev/null; then
        echo "❌ GitHub CLI not found"
        echo "   Install: https://cli.github.com/"
        echo "   Or manually configure secrets in GitHub web interface"
        return 1
    fi
    
    if ! gh auth status &> /dev/null; then
        echo "❌ GitHub CLI not authenticated"
        echo "   Run: gh auth login"
        return 1
    fi
    
    echo "✅ GitHub CLI authenticated"
    return 0
}

# Function to get AWS infrastructure details
get_aws_infrastructure() {
    echo ""
    echo "🔍 Getting AWS infrastructure details..."
    
    STACK_NAME="freightmind-production"
    AWS_REGION="us-east-1"
    
    if ! aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION &> /dev/null; then
        echo "❌ AWS infrastructure not found"
        echo "   Run: ./scripts/deploy-aws-infrastructure.sh"
        exit 1
    fi
    
    # Get stack outputs
    EC2_IP=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`EC2PublicIP`].OutputValue' --output text)
    S3_BUCKET=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`S3BucketName`].OutputValue' --output text)
    CLOUDFRONT_ID=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDistributionId`].OutputValue' --output text)
    RDS_ENDPOINT=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`RDSEndpoint`].OutputValue' --output text)
    
    echo "✅ AWS infrastructure found"
    echo "├─ EC2 IP: $EC2_IP"
    echo "├─ S3 Bucket: $S3_BUCKET"
    echo "├─ CloudFront ID: $CLOUDFRONT_ID"
    echo "└─ RDS Endpoint: $RDS_ENDPOINT"
}

# Function to setup GitHub secrets
setup_github_secrets() {
    echo ""
    echo "🔐 Setting up GitHub secrets..."
    
    if check_github_cli; then
        echo "Using GitHub CLI to set secrets..."
        
        # Get AWS credentials
        AWS_ACCESS_KEY_ID=$(aws configure get aws_access_key_id)
        AWS_SECRET_ACCESS_KEY=$(aws configure get aws_secret_access_key)
        
        # Get EC2 private key
        if [ -f "freightmind-keypair.pem" ]; then
            EC2_PRIVATE_KEY=$(cat freightmind-keypair.pem)
        else
            echo "⚠️ freightmind-keypair.pem not found in current directory"
            echo "   Please ensure the key file is available"
            exit 1
        fi
        
        # Set secrets using GitHub CLI
        echo "$AWS_ACCESS_KEY_ID" | gh secret set AWS_ACCESS_KEY_ID --repo "$REPO_FULL_NAME"
        echo "$AWS_SECRET_ACCESS_KEY" | gh secret set AWS_SECRET_ACCESS_KEY --repo "$REPO_FULL_NAME"
        echo "$EC2_IP" | gh secret set EC2_HOST --repo "$REPO_FULL_NAME"
        echo "ec2-user" | gh secret set EC2_USERNAME --repo "$REPO_FULL_NAME"
        echo "$EC2_PRIVATE_KEY" | gh secret set EC2_PRIVATE_KEY --repo "$REPO_FULL_NAME"
        echo "22" | gh secret set EC2_PORT --repo "$REPO_FULL_NAME"
        echo "$CLOUDFRONT_ID" | gh secret set CLOUDFRONT_DISTRIBUTION_ID --repo "$REPO_FULL_NAME"
        echo "$S3_BUCKET" | gh secret set S3_BUCKET_NAME --repo "$REPO_FULL_NAME"
        echo "$RDS_ENDPOINT" | gh secret set RDS_ENDPOINT --repo "$REPO_FULL_NAME"
        
        echo "✅ GitHub secrets configured automatically"
    else
        show_manual_secrets_setup
    fi
}

# Function to show manual secrets setup
show_manual_secrets_setup() {
    echo ""
    echo "🔧 Manual GitHub Secrets Setup"
    echo "=============================="
    echo ""
    echo "Go to: https://github.com/$REPO_FULL_NAME/settings/secrets/actions"
    echo ""
    echo "Add these repository secrets:"
    echo ""
    echo "AWS_ACCESS_KEY_ID"
    echo "Value: $(aws configure get aws_access_key_id 2>/dev/null || echo '[your-aws-access-key-id]')"
    echo ""
    echo "AWS_SECRET_ACCESS_KEY"
    echo "Value: $(aws configure get aws_secret_access_key 2>/dev/null || echo '[your-aws-secret-access-key]')"
    echo ""
    echo "EC2_HOST"
    echo "Value: $EC2_IP"
    echo ""
    echo "EC2_USERNAME"
    echo "Value: ec2-user"
    echo ""
    echo "EC2_PRIVATE_KEY"
    echo "Value: [Contents of freightmind-keypair.pem file]"
    echo ""
    echo "EC2_PORT"
    echo "Value: 22"
    echo ""
    echo "CLOUDFRONT_DISTRIBUTION_ID"
    echo "Value: $CLOUDFRONT_ID"
    echo ""
    echo "S3_BUCKET_NAME"
    echo "Value: $S3_BUCKET"
    echo ""
    echo "RDS_ENDPOINT"
    echo "Value: $RDS_ENDPOINT"
    echo ""
    echo "💡 To copy private key:"
    echo "   cat freightmind-keypair.pem | pbcopy (macOS)"
    echo "   cat freightmind-keypair.pem | xclip -selection clipboard (Linux)"
}

# Function to create GitHub workflow
setup_github_workflow() {
    echo ""
    echo "⚙️ GitHub workflow already configured in .github/workflows/deploy-aws.yml"
    echo "✅ Ready for automatic deployment on push to main branch"
}

# Function to create additional repository files
create_repository_files() {
    echo ""
    echo "📄 Creating additional repository files..."
    
    # Create .gitignore if it doesn't exist
    if [ ! -f ".gitignore" ]; then
        cat > .gitignore << 'EOF'
# Dependencies
node_modules/
*.log

# Build outputs
dist/
build/

# Environment files
.env
.env.local
.env.production

# AWS
*.pem
aws-exports.js

# Database
*.db
*.sqlite

# OS
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo

# Logs
logs/
*.log

# Runtime
*.pid
*.seed
*.pid.lock

# Coverage
coverage/

# Uploads
uploads/*
!uploads/.gitkeep

# Generated documents
generated-documents/*
!generated-documents/.gitkeep
EOF
        echo "✅ Created .gitignore"
    fi
    
    # Create README.md
    cat > README.md << EOF
# FreightMind - Logistics Management Platform

A comprehensive logistics management platform with AI-powered route optimization, fleet tracking, and multilingual support.

## 🚀 Features

- **AI Route Optimization**: Claude-powered intelligent routing
- **Fleet Management**: Real-time GPS tracking and driver mobile app
- **Multilingual Support**: 8 languages with complete localization
- **Document Management**: Automated PDF generation and mobile compatibility
- **Payment Integration**: Stripe and PayPal support
- **Warehouse Management**: Inventory tracking with barcode/QR support

## 🌐 Live Demo

Visit: [https://your-cloudfront-domain.cloudfront.net](https://your-cloudfront-domain.cloudfront.net)

**Admin Access:**
- Username: \`admin\`
- Password: \`admin123\`

## 🏗️ Architecture

- **Frontend**: React with TypeScript and Vite
- **Backend**: Express.js with PostgreSQL
- **Deployment**: AWS (EC2, S3, CloudFront, RDS, Route 53)
- **CI/CD**: GitHub Actions with automated deployment

## 📋 Prerequisites

- AWS Account with appropriate permissions
- Node.js 20+
- GitHub repository
- Domain name (optional)

## 🚀 Quick Deployment

1. **Deploy AWS Infrastructure:**
   \`\`\`bash
   ./scripts/deploy-aws-infrastructure.sh
   \`\`\`

2. **Setup GitHub Repository:**
   \`\`\`bash
   ./scripts/setup-github-repository.sh username/repo-name
   \`\`\`

3. **Deploy Application:**
   \`\`\`bash
   git push origin main
   \`\`\`

## 🔧 Development

\`\`\`bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test
\`\`\`

## 📊 Monitoring

- **Health Check**: \`http://your-ec2-ip/api/health\`
- **Application Logs**: \`sudo journalctl -u freightmind -f\`
- **AWS CloudWatch**: Infrastructure metrics and logs

## 💰 Cost

Estimated monthly cost: ~\$35-45
- EC2 t3.medium: ~\$25/month
- RDS db.t3.micro: ~\$15/month
- S3 + CloudFront: ~\$5/month

## 🆘 Support

- **Verify Deployment**: \`./scripts/verify-deployment.sh\`
- **Troubleshooting**: See deployment logs in GitHub Actions
- **Infrastructure**: Check AWS CloudFormation console

## 📄 License

All rights reserved.
EOF
    echo "✅ Created README.md"
    
    # Create deployment status badge
    echo ""
    echo "🏷️ Add this deployment status badge to your README:"
    echo "[![Deploy to AWS](https://github.com/$REPO_FULL_NAME/actions/workflows/deploy-aws.yml/badge.svg)](https://github.com/$REPO_FULL_NAME/actions/workflows/deploy-aws.yml)"
}

# Function to show next steps
show_next_steps() {
    echo ""
    echo "🎯 Next Steps:"
    echo "=============="
    echo ""
    echo "1. **Commit and push your code:**"
    echo "   git add ."
    echo "   git commit -m \"Setup AWS deployment infrastructure\""
    echo "   git push origin main"
    echo ""
    echo "2. **Monitor deployment:**"
    echo "   https://github.com/$REPO_FULL_NAME/actions"
    echo ""
    echo "3. **Verify deployment:**"
    echo "   ./scripts/verify-deployment.sh"
    echo ""
    echo "4. **Access your application:**
    if [ ! -z "$EC2_IP" ]; then
        echo "   http://$EC2_IP (direct EC2)"
    fi
    echo "   https://[cloudfront-domain].cloudfront.net (global CDN)"
    echo ""
    echo "🔑 **Admin credentials:**"
    echo "   Username: admin"
    echo "   Password: admin123"
    echo ""
    echo "📋 **Troubleshooting:**"
    echo "   - Check GitHub Actions logs for deployment issues"
    echo "   - Run ./scripts/verify-deployment.sh for infrastructure status"
    echo "   - SSH to EC2: ssh -i freightmind-keypair.pem ec2-user@$EC2_IP"
}

# Main execution
main() {
    get_repo_info "$@"
    get_aws_infrastructure
    setup_github_secrets
    setup_github_workflow
    create_repository_files
    show_next_steps
    
    echo ""
    echo "✅ GitHub repository setup completed!"
    echo "Your FreightMind platform is ready for AWS deployment."
}

# Run if script is executed directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi