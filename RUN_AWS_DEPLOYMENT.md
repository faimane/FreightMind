# 🚀 How to Run AWS Deployment - Step by Step

## Current Status
Your FreightMind platform is ready for AWS deployment with complete infrastructure scripts prepared.

## Prerequisites Check

### 1. AWS Account Setup
- Account: 522814733876
- User: SESfreightmind 
- Current permissions: SES only (needs expansion)

### 2. Required AWS Permissions
Your user needs these additional IAM policies:
- AmazonEC2FullAccess
- AmazonS3FullAccess  
- AmazonRDSFullAccess
- CloudFormationFullAccess
- AmazonRoute53FullAccess
- CloudFrontFullAccess
- AmazonSSMFullAccess

## Deployment Commands

### Step 1: Fix AWS Region and Test Connection
```bash
export AWS_REGION=us-east-1
export AWS_DEFAULT_REGION=us-east-1
aws sts get-caller-identity
```

### Step 2: Run Full AWS Deployment
```bash
# Deploy complete infrastructure (takes 10-15 minutes)
./scripts/deploy-aws-infrastructure.sh
```

### Step 3: Setup GitHub Repository (Optional - for CI/CD)
```bash
# Configure GitHub Actions for automatic deployments
./scripts/setup-github-repository.sh your-username/freightmind-repo
```

### Step 4: Configure Application Secrets
```bash
# Setup environment variables in AWS Parameter Store
./scripts/setup-secrets.sh
```

### Step 5: Verify Deployment
```bash
# Check if everything is working
./scripts/verify-deployment.sh
```

## What Happens During Deployment

1. **Creates EC2 Key Pair** for SSH access
2. **Deploys CloudFormation Stack** with:
   - VPC with public/private subnets
   - EC2 instance (t3.medium)
   - RDS PostgreSQL database
   - S3 bucket for frontend
   - CloudFront CDN
   - Security groups and IAM roles
3. **Generates secure database password**
4. **Configures environment variables**
5. **Deploys your application**

## Expected Output
```
🚀 Deploying FreightMind to AWS
===============================
✅ AWS CLI configured and authenticated
🔑 Creating EC2 key pair...
✅ Key pair created: freightmind-keypair.pem
🔐 Generating database password...
✅ Database password generated and stored
☁️ Deploying CloudFormation stack...
✅ Stack deployment completed
🚀 Application deployed successfully!

Frontend URL: https://[cloudfront-domain]
Backend URL: http://[ec2-ip]:5000
SSH Access: ssh -i freightmind-keypair.pem ec2-user@[ec2-ip]
```

## Cost Estimate
- EC2 t3.medium: ~$25/month
- RDS PostgreSQL: ~$15/month  
- S3 + CloudFront: ~$5/month
- **Total**: ~$35-45/month

## Troubleshooting

### If deployment fails with permission errors:
1. Go to AWS IAM Console
2. Find user "SESfreightmind"
3. Add the required policies listed above
4. Run deployment again

### If you get region errors:
```bash
aws configure set region us-east-1
```

## Quick Alternative: Replit Deployment

If AWS setup is complex:
1. Click "Deploy" button in Replit
2. App goes live at .replit.app domain
3. No AWS configuration needed

## Ready to Deploy?

Run this command to start:
```bash
./scripts/deploy-aws-infrastructure.sh
```

The script will guide you through each step and show progress.