# 🚀 Deploy FreightMind to AWS via GitHub

## Overview
Since your domain `freightmind.co` is hosted in AWS, you need to deploy via GitHub Actions to your AWS infrastructure.

## Step 1: Push to GitHub

### Create GitHub Repository
1. Go to https://github.com/new
2. Repository name: `freightmind`
3. Create repository

### Push Your Code
```bash
# Initialize git repository
git init

# Add all files
git add .

# Commit changes
git commit -m "FreightMind platform with AWS deployment infrastructure"

# Add GitHub remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/freightmind.git

# Push to GitHub
git push -u origin main
```

## Step 2: Configure GitHub Secrets

Go to your GitHub repository → Settings → Secrets and variables → Actions

Add these secrets:

### AWS Credentials
| Secret Name | Value |
|-------------|-------|
| `AWS_ACCESS_KEY_ID` | Your AWS access key |
| `AWS_SECRET_ACCESS_KEY` | Your AWS secret key |
| `AWS_REGION` | `us-east-1` |

### Application Secrets (Optional)
| Secret Name | Description |
|-------------|-------------|
| `GOOGLE_MAPS_API_KEY` | For route optimization |
| `STRIPE_SECRET_KEY` | Payment processing |
| `PAYPAL_CLIENT_ID` | PayPal integration |
| `PAYPAL_CLIENT_SECRET` | PayPal secret |
| `ANTHROPIC_API_KEY` | AI features |

## Step 3: Deploy AWS Infrastructure First

### Option A: Deploy from Local (If Permissions Available)
```bash
# Deploy AWS infrastructure first
export AWS_REGION=us-east-1
./scripts/deploy-aws-infrastructure.sh
```

### Option B: Manual AWS Setup (If Permissions Limited)
You'll need AWS admin to create these resources:
- VPC with subnets
- EC2 instance (t3.medium)
- RDS PostgreSQL database
- S3 bucket for frontend
- CloudFront distribution
- IAM roles and security groups

## Step 4: Configure GitHub Actions Deployment

### Update AWS User Permissions
Your `SESfreightmind` user needs these additional policies:
- `AmazonEC2FullAccess`
- `AmazonS3FullAccess`
- `AmazonRDS FullAccess`
- `CloudFormationFullAccess`
- `AmazonRoute53FullAccess`
- `CloudFrontFullAccess`

## Step 5: Trigger Deployment

```bash
# After infrastructure is ready, push to trigger deployment
git add .
git commit -m "Configure AWS deployment"
git push origin main
```

## What GitHub Actions Will Do

1. **Run Tests** - PostgreSQL test suite
2. **Build Application** - React frontend + Express backend
3. **Deploy Frontend** - Upload to S3 with CloudFront
4. **Deploy Backend** - Deploy to EC2 with systemd
5. **Health Check** - Verify deployment success

## Access Your Application

After successful deployment:
- **Frontend**: `https://[cloudfront-domain].cloudfront.net`
- **Backend API**: `http://[ec2-ip]`
- **Custom Domain**: `https://freightmind.co` (after Route 53 setup)

## Cost Estimate
- EC2 t3.medium: ~$25/month
- RDS PostgreSQL: ~$15/month
- S3 + CloudFront: ~$5/month
- **Total**: ~$35-45/month

## Current Blocker
Your AWS user needs expanded permissions for full deployment. Contact AWS admin to add the required policies to `SESfreightmind` user.

## Alternative: Immediate Replit Deployment
While waiting for AWS permissions:
1. Click "Deploy" button in Replit
2. Get immediate live URL at `.replit.app`
3. Use for AWS domain verification
4. Migrate to AWS once permissions are ready