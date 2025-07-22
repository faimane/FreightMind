# FreightMind GitHub Repository Setup Guide

This guide will walk you through setting up your GitHub repository with complete AWS deployment automation for FreightMind.

## Step-by-Step Setup

### Option A: Automated Setup (Recommended)

Use the automated setup script:

```bash
# Make the script executable
chmod +x scripts/setup-github-repository.sh

# Run the setup (replace with your details)
./scripts/setup-github-repository.sh freightmind yourusername yourdomain.com
```

This script will:
- Initialize Git repository (if needed)
- Create GitHub repository (if GitHub CLI is installed)
- Set up deployment files and structure
- Create initial commit with all configurations
- Push to GitHub automatically

### Option B: Manual Setup

If you prefer manual setup:

#### 1. Create GitHub Repository

1. Go to [GitHub](https://github.com/new)
2. Repository name: `freightmind`
3. Description: "FreightMind - Comprehensive logistics management platform with AI-powered route optimization"
4. Set as Public
5. Don't initialize with README (we have one)
6. Click "Create repository"

#### 2. Connect Local Repository

```bash
# Initialize git (if not already done)
git init

# Add GitHub as remote
git remote add origin https://github.com/yourusername/freightmind.git

# Set main branch
git branch -M main

# Add all files
git add .

# Create initial commit
git commit -m "Initial FreightMind platform with AWS deployment"

# Push to GitHub
git push -u origin main
```

## Repository Structure Verification

Your repository should have these key files:

### Deployment Files
- ✅ `.github/workflows/deploy-ec2.yml` - GitHub Actions workflow
- ✅ `scripts/setup-ec2-infrastructure.sh` - AWS infrastructure setup
- ✅ `scripts/setup-github-secrets.sh` - GitHub secrets helper
- ✅ `scripts/setup-secrets.sh` - Application secrets configuration

### Documentation
- ✅ `EC2-DEPLOYMENT-GUIDE.md` - Detailed deployment guide
- ✅ `GITHUB-DEPLOYMENT-SETUP.md` - Repository setup guide
- ✅ `README.md` - Project overview with quick start
- ✅ `.env.example` - Environment variables template

### Configuration
- ✅ `.gitignore` - Git ignore patterns
- ✅ `package.json` - Node.js dependencies and scripts
- ✅ All FreightMind application files

## GitHub Repository Settings

### Branch Protection (Optional but Recommended)

1. Go to Settings → Branches
2. Add branch protection rule for `main`:
   - Require status checks to pass before merging
   - Require branches to be up to date before merging
   - Include administrators

### GitHub Pages (Optional)

If you want to host documentation:

1. Go to Settings → Pages
2. Source: Deploy from a branch
3. Branch: `main` / `docs` folder
4. Your docs will be available at `https://yourusername.github.io/freightmind`

### Repository Topics

Add these topics to help others discover your project:

- `logistics`
- `freight-management`
- `ai-optimization`
- `aws-deployment`
- `react`
- `nodejs`
- `postgresql`

Go to your repository main page → Click the gear icon next to "About" → Add topics

## GitHub Secrets Configuration

After repository setup, you'll need to configure secrets for deployment.

### Required Secrets

Navigate to: Repository → Settings → Secrets and variables → Actions

Add these repository secrets:

```
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
EC2_HOST=your-ec2-public-ip
EC2_USERNAME=ec2-user
EC2_PRIVATE_KEY=your-ssh-private-key-content
EC2_PORT=22
CLOUDFRONT_DISTRIBUTION_ID=your-cloudfront-distribution-id
```

### Getting Secret Values

Use the helper script for guidance:

```bash
./scripts/setup-github-secrets.sh yourusername/freightmind
```

This will show you exactly how to get each required value.

## Testing Your Setup

### 1. Verify Repository Structure

```bash
# Check all required files are present
ls -la .github/workflows/
ls -la scripts/
ls -la *.md
```

### 2. Test GitHub Actions Workflow

The workflow will automatically run when you push to main:

```bash
# Make any small change
echo "# Deployment ready" >> README.md

# Commit and push
git add README.md
git commit -m "Test deployment workflow"
git push origin main
```

Monitor the workflow at: `https://github.com/yourusername/freightmind/actions`

### 3. Verify Deployment Files

```bash
# Check scripts are executable
ls -la scripts/*.sh

# Test script syntax (don't run yet)
bash -n scripts/setup-ec2-infrastructure.sh
bash -n scripts/setup-github-secrets.sh
```

## Common Issues and Solutions

### Issue: Push to GitHub fails

**Solution:**
```bash
# Check if you're authenticated
gh auth status

# If not authenticated:
gh auth login

# Or use personal access token
git remote set-url origin https://username:token@github.com/username/freightmind.git
```

### Issue: GitHub CLI not available

**Solution:**
1. Install GitHub CLI: https://cli.github.com/
2. Or create repository manually at https://github.com/new
3. Use HTTPS authentication with personal access token

### Issue: Permission denied during script execution

**Solution:**
```bash
# Make scripts executable
chmod +x scripts/*.sh

# Or run with bash
bash scripts/setup-github-repository.sh
```

### Issue: Git repository already exists

**Solution:**
```bash
# Check current remote
git remote -v

# Update remote if needed
git remote set-url origin https://github.com/yourusername/freightmind.git

# Force push if needed (be careful!)
git push --force-with-lease origin main
```

## GitHub Actions Workflow

Your `.github/workflows/deploy-ec2.yml` workflow will:

1. **Trigger**: On push to `main` branch
2. **Test**: Run unit tests with PostgreSQL
3. **Build**: Compile frontend and backend
4. **Deploy Frontend**: Sync to S3 and invalidate CloudFront
5. **Deploy Backend**: Upload to EC2 and restart service  
6. **Health Check**: Verify application is running

### Monitoring Deployments

- **GitHub Actions**: `https://github.com/yourusername/freightmind/actions`
- **Deployment Logs**: Click on any workflow run to see detailed logs
- **Health Check**: Automatic verification at the end of deployment

## Security Best Practices

### Repository Security

- Never commit sensitive data (API keys, passwords, private keys)
- Use environment variables and GitHub secrets for sensitive configuration
- Enable branch protection to prevent force pushes to main
- Regularly review and rotate access tokens

### Deployment Security

- SSH keys stored as GitHub secrets (never commit .pem files)
- AWS credentials with minimal required permissions
- Application secrets stored in AWS Parameter Store (encrypted)
- Regular security updates via automated deployments

## Next Steps After Repository Setup

1. **Infrastructure Setup**: Run `./scripts/setup-ec2-infrastructure.sh yourdomain.com`
2. **Configure Secrets**: Use `./scripts/setup-github-secrets.sh yourusername/freightmind`
3. **Application Secrets**: Run `./scripts/setup-secrets.sh`
4. **Deploy**: Push to main branch triggers deployment
5. **Monitor**: Check GitHub Actions for deployment status
6. **Access**: Your app will be live at `http://[EC2-IP]` and `https://[cloudfront-domain]`

## Support

If you encounter issues:

1. **GitHub Issues**: Create an issue in your repository
2. **Documentation**: Check `EC2-DEPLOYMENT-GUIDE.md` for detailed troubleshooting
3. **Logs**: Review GitHub Actions logs for specific errors
4. **Community**: Check existing issues and discussions

Your FreightMind repository is now ready for professional AWS deployment with complete automation and monitoring!