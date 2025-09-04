# 🚀 How to Run AWS Deployment for FreightMind

## Step 1: Fix AWS Permissions (Required)

Your current user `SESfreightmind` only has SES permissions. You need to add these permissions in AWS IAM:

### Go to AWS Console:
1. Open https://console.aws.amazon.com/iam/
2. Click "Users" → Find "SESfreightmind" 
3. Click "Add permissions" → "Attach policies directly"
4. Select these managed policies:
   - ✅ `AmazonEC2FullAccess`
   - ✅ `AmazonS3FullAccess` 
   - ✅ `AmazonRDSFullAccess`
   - ✅ `CloudFormationFullAccess`
   - ✅ `AmazonRoute53FullAccess`
   - ✅ `CloudFrontFullAccess`
   - ✅ `AmazonSSMFullAccess`

### Add Custom IAM Policy:
Create and attach this custom policy for role creation:
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "iam:CreateRole",
                "iam:DeleteRole", 
                "iam:AttachRolePolicy",
                "iam:DetachRolePolicy",
                "iam:CreateInstanceProfile",
                "iam:DeleteInstanceProfile",
                "iam:AddRoleToInstanceProfile",
                "iam:RemoveRoleFromInstanceProfile",
                "iam:PassRole",
                "iam:GetRole",
                "iam:GetInstanceProfile"
            ],
            "Resource": "*"
        }
    ]
}
```

## Step 2: Run AWS Deployment Commands

Once permissions are added:

```bash
# 1. Set correct AWS region
export AWS_REGION=us-east-1
export AWS_DEFAULT_REGION=us-east-1

# 2. Deploy AWS infrastructure (10-15 minutes)
./scripts/deploy-aws-infrastructure.sh

# 3. Setup GitHub repository for CI/CD
./scripts/setup-github-repository.sh your-username/your-repo-name

# 4. Configure application secrets
./scripts/setup-secrets.sh

# 5. Deploy application
git add .
git commit -m "AWS deployment setup"
git push origin main
```

## Step 3: Verify Deployment

```bash
# Check deployment status
./scripts/verify-deployment.sh

# Access your application
# - Direct EC2: http://[EC2-IP]
# - Global CDN: https://[CloudFront-Domain]
```

## What Gets Created:

- **EC2 Instance**: t3.medium server (~$25/month)
- **RDS Database**: PostgreSQL (~$15/month)  
- **S3 Bucket**: Frontend hosting (~$2/month)
- **CloudFront**: Global CDN (~$3/month)
- **Total Cost**: ~$35-45/month

## Alternative: Use Replit (No AWS Setup Needed)

If AWS permissions are complex to setup:

1. Click "Deploy" button in Replit interface
2. Your app goes live immediately at `.replit.app`
3. No AWS configuration required

## Current Status:

✅ All deployment scripts ready and executable
✅ Complete AWS infrastructure template created  
✅ GitHub Actions CI/CD pipeline configured
✅ Documentation and troubleshooting guides complete
❌ AWS user permissions need to be updated

**Next Step**: Add the AWS permissions above, then run the deployment commands.