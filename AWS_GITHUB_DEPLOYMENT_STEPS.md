# 🚀 Deploy FreightMind to AWS via GitHub Actions

## Your Current Setup
- **GitHub Repository**: `https://github.com/faimane/FreightMindBeta`
- **Domain**: `freightmind.co` (hosted in AWS)
- **AWS Account**: 522814733876
- **AWS User**: SESfreightmind

## Step 1: Configure GitHub Secrets

Go to your GitHub repository: `https://github.com/faimane/FreightMindBeta`

1. Click **Settings** → **Secrets and variables** → **Actions**
2. Click **New repository secret**
3. Add these secrets:

### Required AWS Secrets
```
AWS_ACCESS_KEY_ID = AKIA...4AG5
AWS_SECRET_ACCESS_KEY = [Your AWS secret key]
AWS_REGION = us-east-1
```

### Optional Application Secrets
```
GOOGLE_MAPS_API_KEY = [Your Google Maps API key]
STRIPE_SECRET_KEY = [Your Stripe secret key]
PAYPAL_CLIENT_ID = [Your PayPal client ID]
PAYPAL_CLIENT_SECRET = [Your PayPal client secret]
ANTHROPIC_API_KEY = [Your Anthropic API key]
```

## Step 2: Request AWS Permissions

Your current AWS user `SESfreightmind` needs these additional IAM policies:
- `AmazonEC2FullAccess`
- `AmazonS3FullAccess`
- `AmazonRDSFullAccess`
- `CloudFormationFullAccess`
- `AmazonRoute53FullAccess`
- `CloudFrontFullAccess`
- `AmazonSSMFullAccess`

Contact your AWS administrator to add these policies.

## Step 3: Push to GitHub

```bash
# Add all files to git
git add .

# Commit changes
git commit -m "Add complete AWS deployment infrastructure with GitHub Actions"

# Push to GitHub (this will trigger deployment)
git push origin main
```

## Step 4: Monitor Deployment

1. Go to your GitHub repository
2. Click **Actions** tab
3. Watch the "Deploy FreightMind to AWS" workflow
4. Monitor progress and check for errors

## What GitHub Actions Will Deploy

### AWS Infrastructure (via CloudFormation)
- **VPC**: 10.0.0.0/16 with public/private subnets
- **EC2**: t3.medium instance with nginx
- **RDS**: PostgreSQL 16 database
- **S3**: Frontend hosting bucket
- **CloudFront**: Global CDN distribution
- **Route 53**: DNS for freightmind.co
- **IAM**: Security roles and policies

### Application Deployment
- **Frontend**: React app → S3 → CloudFront
- **Backend**: Express API → EC2 with systemd
- **Database**: PostgreSQL with migrations
- **SSL**: Automatic HTTPS via CloudFront

## Expected Results

After successful deployment:
- **Global URL**: `https://[cloudfront-id].cloudfront.net`
- **Custom Domain**: `https://freightmind.co` (after Route 53 setup)
- **API Health**: `http://[ec2-ip]/api/health`
- **Admin Access**: username: `admin`, password: `admin123`

## Cost Breakdown
- **EC2 t3.medium**: ~$25/month
- **RDS PostgreSQL**: ~$15/month
- **S3 + CloudFront**: ~$5/month
- **Total**: ~$35-45/month

## Troubleshooting

### If Deployment Fails
1. Check GitHub Actions logs in the Actions tab
2. Verify all secrets are configured correctly
3. Ensure AWS permissions are properly set

### If Permission Errors
The deployment will fail until AWS admin adds the required policies to your `SESfreightmind` user.

### Current Status
- ✅ GitHub repository ready
- ✅ Complete AWS infrastructure template prepared
- ✅ GitHub Actions workflow configured
- ✅ All FreightMind features preserved
- ❌ AWS user permissions need expansion

## Next Steps

1. **Configure GitHub secrets** (Step 1 above)
2. **Request AWS permissions** from administrator
3. **Push to GitHub** to trigger deployment
4. **Monitor deployment** in GitHub Actions
5. **Access live application** on AWS infrastructure

Your FreightMind platform will be deployed to professional AWS infrastructure with your `freightmind.co` domain!