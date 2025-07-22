#!/bin/bash

# FreightMind GitHub Repository Setup Script
# This script helps you set up your GitHub repository for AWS deployment

set -e

REPO_NAME=${1:-"freightmind"}
GITHUB_USERNAME=${2:-""}
DOMAIN_NAME=${3:-""}

echo "🚀 FreightMind GitHub Repository Setup"
echo "======================================"

if [ -z "$GITHUB_USERNAME" ]; then
    echo "Usage: $0 <repo-name> <github-username> [domain-name]"
    echo "Example: $0 freightmind yourusername yourdomain.com"
    exit 1
fi

REPO_URL="https://github.com/${GITHUB_USERNAME}/${REPO_NAME}"

echo "📋 Repository Details:"
echo "├─ Repository: $REPO_NAME"
echo "├─ GitHub User: $GITHUB_USERNAME"
echo "├─ Repository URL: $REPO_URL"
if [ ! -z "$DOMAIN_NAME" ]; then
    echo "└─ Domain: $DOMAIN_NAME"
fi
echo ""

# Check if we're in a git repository
if [ ! -d ".git" ]; then
    echo "🔧 Initializing Git repository..."
    git init
    echo "✅ Git repository initialized"
fi

# Check if GitHub CLI is available
if command -v gh >/dev/null 2>&1; then
    echo "🔍 GitHub CLI detected"
    
    # Check if user is authenticated
    if gh auth status >/dev/null 2>&1; then
        echo "✅ GitHub CLI authenticated"
        
        # Create repository if it doesn't exist
        if ! gh repo view $GITHUB_USERNAME/$REPO_NAME >/dev/null 2>&1; then
            echo "📦 Creating GitHub repository..."
            gh repo create $REPO_NAME --public --description "FreightMind - Comprehensive logistics management platform with AI-powered route optimization" --homepage "https://${DOMAIN_NAME:-${REPO_NAME}.yourdomain.com}"
            echo "✅ GitHub repository created"
        else
            echo "✅ GitHub repository already exists"
        fi
        
        # Set up remote if not exists
        if ! git remote get-url origin >/dev/null 2>&1; then
            git remote add origin $REPO_URL
            echo "✅ Git remote origin added"
        fi
        
    else
        echo "⚠️  GitHub CLI not authenticated. Run: gh auth login"
    fi
else
    echo "⚠️  GitHub CLI not found. Please install it or set up manually:"
    echo "   1. Go to https://github.com/new"
    echo "   2. Create repository: $REPO_NAME"
    echo "   3. Run: git remote add origin $REPO_URL"
fi

echo ""
echo "📁 Setting up deployment files..."

# Ensure all deployment files are executable
chmod +x scripts/*.sh
echo "✅ Made deployment scripts executable"

# Create .gitignore if it doesn't exist or update it
if [ ! -f ".gitignore" ]; then
    cat > .gitignore << 'EOF'
# Dependencies
node_modules/
npm-debug.log*

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Build outputs
dist/
build/
*.log

# Database
*.sqlite
*.sqlite3

# AWS deployment
*.pem
aws-config.json

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Logs
logs/
*.log

# Runtime
*.pid
*.seed
*.pid.lock

# Coverage
coverage/
.nyc_output/

# Uploads
uploads/profile-images/

# Temporary files
tmp/
temp/
EOF
    echo "✅ Created .gitignore file"
else
    echo "✅ .gitignore file exists"
fi

# Update README with deployment information
if [ -f "README.md" ]; then
    # Add deployment section if not exists
    if ! grep -q "## Deployment" README.md; then
        cat >> README.md << EOF

## Quick Deployment to AWS

### Prerequisites
- AWS Account with administrative access
- GitHub repository (this repo)
- Domain name (optional)

### Cost-Optimized Deployment (~$35-45/month)
\`\`\`bash
# 1. Set up AWS infrastructure
./scripts/setup-ec2-infrastructure.sh yourdomain.com

# 2. Configure GitHub secrets (follow the prompts)
./scripts/setup-github-secrets.sh $GITHUB_USERNAME/$REPO_NAME

# 3. Configure application secrets
./scripts/setup-secrets.sh

# 4. Deploy
git push origin main
\`\`\`

Your application will be live in 5-10 minutes with:
- Frontend: Global CDN via CloudFront
- Backend: EC2 instance with auto-scaling
- Database: Managed PostgreSQL
- Monitoring: Health checks and logging

For detailed instructions, see [EC2-DEPLOYMENT-GUIDE.md](EC2-DEPLOYMENT-GUIDE.md)
EOF
        echo "✅ Updated README.md with deployment information"
    fi
fi

echo ""
echo "🔧 Repository structure verification..."

# Check required files exist
required_files=(
    ".github/workflows/deploy-ec2.yml"
    "scripts/setup-ec2-infrastructure.sh"
    "scripts/setup-github-secrets.sh"
    "scripts/setup-secrets.sh"
    "EC2-DEPLOYMENT-GUIDE.md"
    "GITHUB-DEPLOYMENT-SETUP.md"
    ".env.example"
    "package.json"
)

missing_files=()
for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file"
    else
        echo "❌ $file (missing)"
        missing_files+=("$file")
    fi
done

if [ ${#missing_files[@]} -gt 0 ]; then
    echo ""
    echo "⚠️  Missing required files. Please ensure all deployment files are present."
    exit 1
fi

echo ""
echo "📝 Preparing initial commit..."

# Add all files to git
git add .

# Create initial commit if no commits exist
if ! git rev-parse HEAD >/dev/null 2>&1; then
    git commit -m "Initial FreightMind logistics platform with AWS deployment configuration

Features:
- Complete logistics management system
- AI-powered route optimization  
- Real-time fleet tracking
- Multilingual support (8 languages)
- Mobile PDF generation
- Payment integration (Stripe & PayPal)
- AWS EC2/S3/Route53 deployment pipeline
- Cost-optimized infrastructure (~$35-45/month)"
    
    echo "✅ Created initial commit"
else
    # Check if there are changes to commit
    if git diff --cached --quiet; then
        echo "✅ No changes to commit"
    else
        git commit -m "Add AWS EC2/S3/Route53 deployment configuration

- GitHub Actions CI/CD pipeline
- Infrastructure automation scripts  
- Cost-optimized deployment (~$35-45/month)
- Comprehensive documentation and guides"
        echo "✅ Committed deployment configuration"
    fi
fi

echo ""
echo "🚀 Pushing to GitHub..."

# Set up main branch and push
git branch -M main

if git push -u origin main; then
    echo "✅ Successfully pushed to GitHub"
else
    echo "⚠️  Push failed. You may need to authenticate with GitHub or resolve conflicts."
    echo "   Try: gh auth login"
fi

echo ""
echo "🎉 GitHub Repository Setup Complete!"
echo "=================================="
echo ""
echo "📋 Next Steps:"
echo "1. 🏗️  Set up AWS infrastructure:"
echo "   ./scripts/setup-ec2-infrastructure.sh${DOMAIN_NAME:+ $DOMAIN_NAME}"
echo ""
echo "2. 🔐 Configure GitHub secrets:"
echo "   ./scripts/setup-github-secrets.sh $GITHUB_USERNAME/$REPO_NAME"
echo "   Then add the secrets in GitHub → Settings → Secrets and variables → Actions"
echo ""
echo "3. 🔑 Set up application secrets:"
echo "   ./scripts/setup-secrets.sh"
echo ""
echo "4. 🚀 Deploy your application:"
echo "   git push origin main"
echo ""
echo "🌐 Your repository: $REPO_URL"
echo "📚 Documentation: $REPO_URL/blob/main/EC2-DEPLOYMENT-GUIDE.md"
echo "🔄 Actions: $REPO_URL/actions"
echo ""
echo "💡 Pro Tips:"
echo "- Monitor deployments in GitHub Actions"
echo "- Check health at http://[EC2-IP]/api/health after deployment"
echo "- Use ./scripts/setup-github-secrets.sh for detailed setup guidance"
echo ""
echo "Ready to deploy your FreightMind platform to AWS! 🚀"