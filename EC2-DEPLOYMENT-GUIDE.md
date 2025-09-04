# FreightMind EC2/S3/Route53 Deployment Guide

This guide provides step-by-step instructions for deploying FreightMind to AWS using EC2, S3, and Route53 infrastructure.

## Architecture Overview

- **Frontend**: Deployed to S3 bucket with CloudFront CDN
- **Backend**: Running on EC2 instance with Node.js
- **Database**: RDS PostgreSQL instance
- **DNS**: Route 53 for custom domain (optional)
- **CI/CD**: GitHub Actions for automated deployment

## Prerequisites

1. **AWS Account** with administrative privileges
2. **GitHub Repository** for your FreightMind code
3. **Domain Name** (optional, for custom domain)
4. **AWS CLI** installed and configured locally

## Step 1: Set Up AWS Infrastructure

### Automated Setup (Recommended)

```bash
# Clone repository
git clone https://github.com/yourusername/freightmind.git
cd freightmind

# Make scripts executable
chmod +x scripts/*.sh

# Run infrastructure setup
./scripts/setup-ec2-infrastructure.sh yourdomain.com
```

This script creates:
- S3 bucket for frontend assets
- CloudFront distribution for global CDN
- EC2 instance (t3.medium) with Node.js and nginx
- RDS PostgreSQL database (db.t3.micro)
- Security groups and networking
- Route 53 hosted zone (if domain provided)

### Manual Setup (Alternative)

If you prefer manual setup:

1. **Create S3 Bucket**:
   ```bash
   aws s3 mb s3://freightmind-frontend-assets-[account-id]
   aws s3 website s3://freightmind-frontend-assets-[account-id] --index-document index.html
   ```

2. **Launch EC2 Instance**:
   - AMI: Amazon Linux 2023
   - Instance Type: t3.medium
   - Security Group: Allow ports 22, 80, 443, 5000
   - User Data: Install Node.js 20, nginx, PostgreSQL client

3. **Create RDS Database**:
   - Engine: PostgreSQL 16
   - Instance Class: db.t3.micro
   - Storage: 20GB gp2
   - Multi-AZ: No (for cost savings)

4. **Configure CloudFront**:
   - Origin: S3 bucket website endpoint
   - Behaviors: Route /api/* to EC2 instance
   - Error Pages: 404 → /index.html for SPA routing

## Step 2: Configure GitHub Repository

### GitHub Secrets

Add these secrets to your GitHub repository (Settings → Secrets and variables → Actions):

#### Required Secrets:
```
AWS_ACCESS_KEY_ID=your-aws-access-key-id
AWS_SECRET_ACCESS_KEY=your-aws-secret-access-key
EC2_HOST=1.2.3.4 (your EC2 public IP)
EC2_USERNAME=ec2-user
EC2_PRIVATE_KEY=-----BEGIN RSA PRIVATE KEY----- (contents of .pem file)
EC2_PORT=22
CLOUDFRONT_DISTRIBUTION_ID=E1234567890ABC
```

#### Optional Secrets:
```
S3_BUCKET_NAME=freightmind-frontend-assets-123456789
DOMAIN_NAME=yourdomain.com
```

### Repository Setup Helper

```bash
# Get help configuring GitHub secrets
./scripts/setup-github-secrets.sh yourusername/freightmind
```

## Step 3: Configure Application Secrets

Set up encrypted secrets in AWS Systems Manager Parameter Store:

```bash
./scripts/setup-secrets.sh
```

Required secrets:
- Google Maps API key
- Session secret key
- Database credentials (auto-configured)

Optional secrets:
- Anthropic API key (AI features)
- Stripe API keys (payments)
- PayPal credentials (payments)
- AWS SES configuration (email)

## Step 4: Deploy Application

### Automatic Deployment

Push to main branch to trigger deployment:

```bash
git add .
git commit -m "Add EC2/S3/Route53 deployment configuration"
git push origin main
```

### Deployment Process

GitHub Actions will automatically:

1. **Test**: Run unit tests with PostgreSQL
2. **Build**: Compile frontend and backend
3. **Deploy Frontend**: Sync to S3 and invalidate CloudFront
4. **Deploy Backend**: Upload to EC2 and restart service
5. **Health Check**: Verify application is running

### Manual Deployment

If needed, deploy manually:

```bash
# Build application
npm run build

# Deploy frontend to S3
aws s3 sync dist/client/ s3://your-s3-bucket --delete

# Deploy backend to EC2
scp -i keypair.pem -r dist/server ec2-user@[EC2-IP]:/opt/freightmind/
ssh -i keypair.pem ec2-user@[EC2-IP] "sudo systemctl restart freightmind"
```

## Step 5: Verify Deployment

### Access Your Application

After deployment (5-10 minutes):

1. **Direct EC2 Access**: `http://[EC2-IP]`
2. **CloudFront CDN**: `https://[cloudfront-domain].cloudfront.net`
3. **Custom Domain**: `https://yourdomain.com` (if configured)

### Health Checks

```bash
# Check application health
curl http://[EC2-IP]/api/health

# Check service status
ssh -i keypair.pem ec2-user@[EC2-IP] "sudo systemctl status freightmind"

# View application logs
ssh -i keypair.pem ec2-user@[EC2-IP] "sudo journalctl -u freightmind -f"
```

## Step 6: Custom Domain Setup (Optional)

### DNS Configuration

If using Route 53:

```bash
# Get nameservers
aws route53 get-hosted-zone --id [HOSTED-ZONE-ID]

# Update domain registrar to use Route 53 nameservers
# Wait 24-48 hours for DNS propagation
```

### SSL Certificate

```bash
# Request ACM certificate
aws acm request-certificate --domain-name yourdomain.com --validation-method DNS

# Add DNS validation records to Route 53
# Update CloudFront to use custom domain and certificate
```

## Monitoring and Maintenance

### Application Monitoring

- **CloudWatch**: EC2 and RDS metrics
- **Application Logs**: `/var/log/freightmind.log`
- **Nginx Logs**: `/var/log/nginx/access.log`
- **Database**: RDS Performance Insights

### Regular Maintenance

```bash
# Update application
git push origin main  # Triggers automatic deployment

# Scale EC2 instance (if needed)
aws ec2 modify-instance-attribute --instance-id [INSTANCE-ID] --instance-type t3.large

# Database backups
aws rds create-db-snapshot --db-instance-identifier freightmind-db --db-snapshot-identifier freightmind-backup-$(date +%Y%m%d)
```

## Cost Optimization

### Monthly Cost Breakdown (~$35-45)

- **EC2 t3.medium**: ~$25/month
- **RDS db.t3.micro**: ~$15/month
- **S3 + CloudFront**: ~$5/month
- **Route 53**: ~$0.50/month

### Cost-Saving Tips

1. **Use Reserved Instances**: Save 30-60% on EC2 costs
2. **Stop Development Instances**: Use scheduled scaling
3. **Right-size Resources**: Monitor usage and adjust
4. **Enable S3 Lifecycle**: Move old files to cheaper storage

## Scaling and Performance

### Horizontal Scaling

```bash
# Add Application Load Balancer
aws elbv2 create-load-balancer --name freightmind-alb --subnets [subnet-ids]

# Create launch template for Auto Scaling
aws ec2 create-launch-template --launch-template-name freightmind-template

# Set up Auto Scaling Group
aws autoscaling create-auto-scaling-group --auto-scaling-group-name freightmind-asg
```

### Database Scaling

- **Read Replicas**: For read-heavy workloads
- **Connection Pooling**: Use pgbouncer or similar
- **Monitoring**: Enable Performance Insights

## Troubleshooting

### CloudFront and S3 Issues

#### CloudFront Sync Problems
**Problem**: Frontend deployment fails or CloudFront shows errors
**Solution**: Run the CloudFront fix script:
```bash
./scripts/fix-cloudfront-sync.sh
```
This script will:
- Create S3 bucket if missing
- Configure proper bucket policies  
- Set up CloudFront distribution
- Test sync functionality

#### S3 Access Denied (403 Errors)
**Problem**: Frontend shows 403 errors
**Solution**: Fix bucket permissions and verify setup:
```bash
./scripts/verify-cloudfront-deployment.sh
```

#### API Calls Fail Through CloudFront
**Problem**: Frontend loads but API calls fail
**Diagnosis**:
```bash
# Test EC2 directly
curl http://[EC2-IP]/api/health

# Test through CloudFront  
curl https://[cloudfront-domain]/api/health
```
**Solution**: Verify CloudFront cache behaviors route `/api/*` to EC2 origin

### GitHub Actions Issues

#### Deployment Pipeline Fails
**Problem**: GitHub Actions deployment fails
**Solutions**:
1. Verify all secrets are configured:
```bash
./scripts/setup-github-secrets.sh yourusername/freightmind
```

2. Check CloudFront deployment status:
```bash
./scripts/verify-cloudfront-deployment.sh
```

#### Missing Environment Variables
**Problem**: Application fails to start due to missing config
**Solution**: Configure application secrets:
```bash
./scripts/setup-secrets.sh
```

### Common Issues

1. **Deployment Fails**:
   - Check GitHub Actions logs
   - Verify AWS credentials and permissions
   - Test SSH connection to EC2

2. **Application Won't Start**:
   - Check systemd logs: `sudo journalctl -u freightmind`
   - Verify database connectivity

3. **Old Content Displayed**:
   - Create CloudFront invalidation: `aws cloudfront create-invalidation --distribution-id [ID] --paths "/*"`
   - Check environment variables

3. **Frontend Not Loading**:
   - Verify S3 bucket policy allows public read
   - Check CloudFront distribution status
   - Test S3 website endpoint directly

4. **Database Connection Issues**:
   - Check security group rules
   - Verify RDS endpoint accessibility
   - Test connection from EC2 instance

### Debug Commands

```bash
# Test database connection
psql -h [RDS-ENDPOINT] -U freightmind -d freightmind

# Check nginx configuration
sudo nginx -t

# View real-time logs
sudo tail -f /var/log/freightmind.log

# Test API endpoints
curl -v http://localhost:5000/api/health
```

## Security Best Practices

### Infrastructure Security

- Use private subnets for database
- Enable VPC Flow Logs
- Configure WAF for CloudFront
- Enable CloudTrail logging

### Application Security

- Store secrets in Parameter Store
- Use IAM roles instead of keys where possible
- Enable SSL/TLS encryption
- Regular security updates

### Backup Strategy

- Automated RDS snapshots
- S3 versioning for static assets
- Regular database exports
- Infrastructure as Code backup

## Support and Resources

### Documentation
- [AWS EC2 User Guide](https://docs.aws.amazon.com/ec2/)
- [AWS S3 Developer Guide](https://docs.aws.amazon.com/s3/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

### Support Channels
- GitHub Issues for application bugs
- AWS Support for infrastructure issues
- Community forums for general questions

Your FreightMind application is now running on AWS with professional-grade infrastructure, automated deployments, and comprehensive monitoring!