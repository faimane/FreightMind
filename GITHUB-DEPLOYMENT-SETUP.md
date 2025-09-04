# 🚀 GitHub + AWS Deployment Setup Guide

## Step 1: Create GitHub Repository

### 1.1 Create Repository on GitHub
1. Go to https://github.com/new
2. Repository name: `freightmind` (or your preferred name)
3. Description: `Intelligent Logistics Management Platform with AI Route Optimization`
4. Make it **Public** or **Private** (your choice)
5. Click "Create repository"

### 1.2 Get Repository URL
Copy the repository URL (you'll need this):
```
https://github.com/YOUR_USERNAME/freightmind.git
```

## Step 2: Push Code to GitHub

### 2.1 Initialize Git and Push
```bash
# Initialize git repository (if not already done)
git init

# Add all files
git add .

# Commit changes
git commit -m "Initial FreightMind platform with AWS deployment infrastructure"

# Add GitHub remote
git remote add origin https://github.com/YOUR_USERNAME/freightmind.git

# Push to GitHub
git push -u origin main
```

## Step 3: Configure GitHub Secrets for AWS

### 3.1 Add AWS Credentials to GitHub
1. Go to your GitHub repository
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add these secrets one by one:

| Secret Name | Value | Description |
|-------------|-------|-------------|
| `AWS_ACCESS_KEY_ID` | Your AWS access key | From AWS IAM user |
| `AWS_SECRET_ACCESS_KEY` | Your AWS secret key | From AWS IAM user |
| `AWS_REGION` | `us-east-1` | AWS deployment region |

### 3.2 Add Application Secrets (Optional)
Add these for full functionality:

| Secret Name | Example Value | Description |
|-------------|---------------|-------------|
| `GOOGLE_MAPS_API_KEY` | `AIza...` | For route optimization |
| `STRIPE_SECRET_KEY` | `sk_live_...` | Payment processing |
| `PAYPAL_CLIENT_ID` | `AYd8Q...` | PayPal integration |
| `PAYPAL_CLIENT_SECRET` | `ELs5...` | PayPal secret |
| `ANTHROPIC_API_KEY` | `sk-ant-...` | AI-powered features |

## Step 4: Run GitHub Repository Setup Script

```bash
# Configure GitHub repository for AWS deployment
./scripts/setup-github-repository.sh YOUR_USERNAME/freightmind
```

This script will:
- Verify GitHub repository exists
- Check GitHub secrets configuration
- Create deployment workflow files
- Test GitHub Actions integration

## Step 5: Deploy Infrastructure to AWS

### 5.1 Deploy AWS Infrastructure First
```bash
# Deploy AWS resources (EC2, RDS, S3, CloudFront)
./scripts/deploy-aws-infrastructure.sh
```

### 5.2 Trigger Automatic Deployment
```bash
# Push changes to trigger GitHub Actions deployment
git add .
git commit -m "Configure AWS deployment"
git push origin main
```

## Step 6: Monitor Deployment

### 6.1 Watch GitHub Actions
1. Go to your GitHub repository
2. Click **Actions** tab
3. Watch the deployment workflow run
4. Check for any errors in the logs

### 6.2 Verify AWS Resources
```bash
# Verify deployment completed successfully
./scripts/verify-deployment.sh
```

## What Gets Automated

### GitHub Actions Workflow
- **Triggers**: On every push to `main` branch
- **Tests**: Runs test suite with PostgreSQL
- **Build**: Compiles React frontend and Express backend
- **Deploy Frontend**: Uploads to S3 with CloudFront invalidation
- **Deploy Backend**: Deploys to EC2 with systemd service
- **Health Check**: Verifies application is running

### AWS Infrastructure
- **EC2 Instance**: t3.medium with nginx reverse proxy
- **RDS Database**: PostgreSQL with automated backups
- **S3 Bucket**: Frontend hosting with CloudFront CDN
- **Security**: VPC isolation and minimal permissions
- **Monitoring**: CloudWatch logs and metrics

## Access Your Deployed Application

After successful deployment:

### Frontend URLs
- **Global CDN**: `https://[cloudfront-domain].cloudfront.net`
- **Direct S3**: `https://[bucket-name].s3-website-us-east-1.amazonaws.com`

### Backend URLs
- **API Server**: `http://[ec2-public-ip]`
- **Health Check**: `http://[ec2-public-ip]/api/health`

### Admin Access
- **Username**: `admin`
- **Password**: `admin123`

## Troubleshooting

### GitHub Actions Failing
1. Check **Actions** tab for error logs
2. Verify all GitHub secrets are configured correctly
3. Ensure AWS permissions are properly set

### AWS Deployment Issues
```bash
# Check AWS infrastructure status
aws cloudformation describe-stacks --stack-name freightmind-production

# Verify GitHub secrets
./scripts/verify-deployment.sh
```

### Permission Errors
Ensure your AWS user has these policies:
- `AmazonEC2FullAccess`
- `AmazonS3FullAccess`
- `AmazonRDSFullAccess`
- `CloudFormationFullAccess`
- `AmazonRoute53FullAccess`
- `CloudFrontFullAccess`

## Cost Monitoring

**Expected Monthly Cost: ~$35-45**
- EC2 t3.medium: ~$25/month
- RDS PostgreSQL: ~$15/month
- S3 + CloudFront: ~$5/month

Set up AWS billing alerts to monitor costs.

## Next Steps

1. **Deploy Infrastructure**: Run AWS deployment script
2. **Configure Secrets**: Add GitHub repository secrets
3. **Push Code**: Trigger automatic deployment
4. **Monitor**: Watch GitHub Actions and verify deployment
5. **Access**: Use CloudFront URL for global access

Your FreightMind platform will be live with enterprise-grade AWS infrastructure and automatic deployment pipeline!