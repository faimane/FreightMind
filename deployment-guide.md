# FreightMind AWS Deployment Guide

## Your Infrastructure
- **EC2 Instance**: i-0a34f135db054e052
- **CloudFront Distribution**: E236BKD426PNKF  
- **Domain**: freightmind.co
- **AWS Account**: 522814733876

## ✅ Completed Steps
1. ✅ Application text updated (removed "tracking" from hero description)
2. ✅ Application is running successfully on port 5000
3. ✅ AWS SES domain verification started for freightmind.co
4. ✅ Dependencies installed and build tools ready

## 📧 AWS SES Email Setup

### DNS Records Required
Add these DNS records in your Route 53 hosted zone for `freightmind.co`:

**Domain Verification (TXT Record):**
```
Type: TXT
Name: _amazonses.freightmind.co
Value: 9nrUIBhf2FYZ/FO1gXEhcpRYgpA7pl1uvaU2NR7BWpU=
```

**DKIM Records (will be provided after verification):**
- These will be CNAME records for email authentication
- AWS will generate these once domain verification is complete

## 🔧 Next Steps for Deployment

### 1. Build Application
```bash
npm run build
```

### 2. Manual EC2 Deployment
Since you have existing infrastructure, here's the manual approach:

1. **Connect to your EC2 instance:**
   ```bash
   ssh -i your-key.pem ec2-user@your-ec2-ip
   ```

2. **Install Node.js on EC2:**
   ```bash
   curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
   sudo yum install -y nodejs
   sudo npm install -g pm2
   ```

3. **Upload your application:**
   ```bash
   # Create directory
   sudo mkdir -p /opt/freightmind
   sudo chown ec2-user:ec2-user /opt/freightmind
   
   # Upload files (from your local machine)
   scp -r dist/ ec2-user@your-ec2-ip:/opt/freightmind/
   scp package*.json ec2-user@your-ec2-ip:/opt/freightmind/
   ```

4. **Start the application:**
   ```bash
   cd /opt/freightmind
   npm install --production
   
   # Create environment file
   nano .env
   # Add your environment variables:
   # DATABASE_URL=your_database_url
   # SESSION_SECRET=your_session_secret
   # GOOGLE_MAPS_API_KEY=your_google_maps_key
   # AWS_SES_REGION=us-east-1
   # SES_FROM_EMAIL=noreply@freightmind.co
   
   # Start with PM2
   pm2 start dist/index.js --name freightmind
   pm2 save
   pm2 startup
   ```

### 3. CloudFront Configuration
Update your CloudFront distribution to:
- Point origin to your EC2 instance
- Add API path `/api/*` to proxy to backend
- Enable caching for static assets
- Disable caching for API routes

### 4. Route 53 Setup
Add these DNS records:
- A record: `api.freightmind.co` → Your EC2 IP
- CNAME: `www.freightmind.co` → `freightmind.co`

## 🏗️ Alternative: Simplified Deployment
If the above seems complex, you can:

1. **Use Replit Deployment** (recommended):
   - Click "Deploy" in Replit
   - Use custom domain freightmind.co
   - Much simpler than AWS setup

2. **Manual CloudFront only**:
   - Build application: `npm run build`
   - Upload `dist/public/` to S3 bucket
   - Invalidate CloudFront cache

## 📊 Cost Estimate
With your existing infrastructure:
- EC2 t3.micro: ~$8-10/month
- CloudFront: ~$1-3/month
- Route 53: ~$0.50/month  
- SES: FREE for first 62,000 emails
- **Total: ~$10-15/month**

## 🔑 Required Environment Variables
```
NODE_ENV=production
DATABASE_URL=your_postgresql_url
SESSION_SECRET=your_random_secret_key
GOOGLE_MAPS_API_KEY=your_google_maps_key
AWS_SES_REGION=us-east-1
SES_FROM_EMAIL=noreply@freightmind.co
CORS_ORIGIN=https://freightmind.co
```

## 🚨 IAM Permissions Needed
Your AWS user needs these additional permissions:
- `cloudfront:GetDistribution`
- `cloudfront:UpdateDistribution`
- `cloudfront:CreateInvalidation`
- `ec2:DescribeInstances`
- `route53:ChangeResourceRecordSets`
- `route53:ListHostedZones`

Would you like me to proceed with the simplified Replit deployment instead, or do you want to continue with the AWS manual setup?