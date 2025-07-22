# FreightMind GitHub Repository Setup for AWS Deployment

This document provides the complete setup guide for configuring your GitHub repository to deploy FreightMind to AWS using EC2, S3, and Route 53.

## Repository Structure

Your FreightMind repository now includes complete deployment automation with these key files:

```
freightmind/
├── .github/workflows/
│   ├── deploy.yml                    # ECS Fargate deployment
│   └── deploy-ec2.yml               # EC2/S3/Route53 deployment ⭐
├── .aws/                            # ECS infrastructure configs
├── scripts/
│   ├── deploy.sh                    # ECS deployment script  
│   ├── setup-ec2-infrastructure.sh  # EC2 infrastructure setup ⭐
│   ├── setup-github-secrets.sh      # GitHub secrets helper ⭐
│   └── setup-secrets.sh            # AWS Parameter Store secrets
├── Dockerfile.production           # Docker configuration
├── .env.example                    # Environment variables template
├── EC2-DEPLOYMENT-GUIDE.md         # Detailed EC2 deployment guide ⭐
├── README.md                       # Project documentation
└── CONTRIBUTING.md                 # Contribution guidelines
```

⭐ = New files for EC2/S3/Route53 deployment

## Quick Start Guide

### 1. Create GitHub Repository

```bash
# Initialize repository (if not already done)
git init
git add .
git commit -m "Initial FreightMind logistics platform"

# Create GitHub repository and push
gh repo create freightmind --public --push
# OR manually create repo on GitHub and:
git remote add origin https://github.com/yourusername/freightmind.git
git branch -M main
git push -u origin main
```

### 2. Set Up AWS Infrastructure

```bash
# Make scripts executable
chmod +x scripts/*.sh

# Run automated infrastructure setup
./scripts/setup-ec2-infrastructure.sh yourdomain.com

# This creates:
# - EC2 instance (t3.medium with Node.js, nginx, PostgreSQL client)  
# - RDS PostgreSQL database (db.t3.micro)
# - S3 bucket for frontend assets with CloudFront CDN
# - Security groups and networking
# - Route 53 hosted zone (if domain provided)
# - Estimated cost: ~$35-45/month
```

### 3. Configure GitHub Repository Secrets

Use the helper script to get guidance on setting up secrets:

```bash
./scripts/setup-github-secrets.sh yourusername/freightmind
```

Add these secrets in GitHub (Settings → Secrets and variables → Actions):

#### Required Secrets:
- `AWS_ACCESS_KEY_ID` - Your AWS access key ID
- `AWS_SECRET_ACCESS_KEY` - Your AWS secret access key  
- `EC2_HOST` - Public IP of your EC2 instance
- `EC2_USERNAME` - `ec2-user` (for Amazon Linux)
- `EC2_PRIVATE_KEY` - Contents of your SSH private key (.pem file)
- `EC2_PORT` - `22`
- `CLOUDFRONT_DISTRIBUTION_ID` - Your CloudFront distribution ID

#### How to Get Values:
```bash
# Get EC2 public IP
aws ec2 describe-instances --filters "Name=tag:Name,Values=freightmind-server" --query 'Reservations[*].Instances[*].PublicIpAddress' --output text

# Get CloudFront Distribution ID  
aws cloudfront list-distributions --query 'DistributionList.Items[?Comment==`FreightMind Frontend Distribution`].Id' --output text

# Display SSH private key contents
cat freightmind-keypair.pem
```

### 4. Configure Application Secrets

Set up encrypted application secrets:

```bash
./scripts/setup-secrets.sh
```

This stores secrets securely in AWS Systems Manager Parameter Store:
- Google Maps API key (required)
- Session secret key (required)  
- Database URL (auto-configured)
- Anthropic API key (optional - AI features)
- Stripe API keys (optional - payments)
- PayPal credentials (optional - payments)

### 5. Deploy Application

Push to main branch to trigger automatic deployment:

```bash
git add .
git commit -m "Configure EC2/S3/Route53 deployment"
git push origin main
```

## Deployment Process

The GitHub Actions workflow (`.github/workflows/deploy-ec2.yml`) will:

1. **Test** - Run unit tests with PostgreSQL database
2. **Build** - Compile frontend and backend applications  
3. **Deploy Frontend** - Sync built assets to S3 and invalidate CloudFront cache
4. **Deploy Backend** - Upload application to EC2 and restart service
5. **Health Check** - Verify application is running correctly

### Monitoring Deployment

- **GitHub Actions**: Monitor progress at `https://github.com/yourusername/freightmind/actions`
- **Logs**: Check deployment logs in GitHub Actions workflow
- **Health Check**: Automatic verification of `/api/health` endpoint

## Access Your Application

After successful deployment (5-10 minutes):

### Application URLs:
- **Direct EC2**: `http://[EC2-PUBLIC-IP]`
- **CloudFront CDN**: `https://[cloudfront-domain].cloudfront.net`  
- **Custom Domain**: `https://yourdomain.com` (if Route 53 configured)

### Admin Access:
- Username: `admin`
- Password: `admin123` (change immediately after deployment)

## Architecture Benefits

### Frontend (S3 + CloudFront):
- **Global CDN**: Fast loading worldwide
- **Scalability**: Handles traffic spikes automatically
- **Cost-Effective**: Pay only for storage and bandwidth used
- **Cache Invalidation**: Automatic updates on new deployments

### Backend (EC2 + nginx):
- **Full Control**: Complete server environment
- **Cost-Effective**: Single instance for moderate traffic
- **Flexible**: Easy to customize and scale
- **Reverse Proxy**: nginx handles static files and load balancing

### Database (RDS PostgreSQL):
- **Managed**: Automated backups and maintenance
- **Reliable**: Multi-AZ available for high availability  
- **Scalable**: Easy to upgrade instance size
- **Secure**: VPC isolation and encryption

## Scaling and Optimization

### Traffic Growth:
1. **Scale EC2**: Upgrade to t3.large or t3.xlarge
2. **Add Load Balancer**: Distribute traffic across multiple instances
3. **Auto Scaling**: Automatically adjust capacity based on demand
4. **Database Read Replicas**: Handle increased database load

### Cost Optimization:
1. **Reserved Instances**: Save 30-60% on EC2 costs with 1-year commitments
2. **Scheduled Scaling**: Stop development instances when not needed
3. **S3 Lifecycle**: Move old files to cheaper storage tiers
4. **CloudWatch Alarms**: Monitor usage and optimize resource allocation

## Maintenance and Updates

### Automatic Updates:
- Push to `main` branch triggers complete deployment
- Zero-downtime deployments with health checks
- Automatic rollback on deployment failures

### Manual Operations:
```bash
# SSH to EC2 instance
ssh -i freightmind-keypair.pem ec2-user@[EC2-IP]

# Check service status
sudo systemctl status freightmind

# View logs
sudo journalctl -u freightmind -f

# Restart service
sudo systemctl restart freightmind
```

### Database Maintenance:
```bash
# Create manual backup
aws rds create-db-snapshot --db-instance-identifier freightmind-db --db-snapshot-identifier backup-$(date +%Y%m%d)

# Monitor performance  
aws rds describe-db-instances --db-instance-identifier freightmind-db
```

## Security Features

### Infrastructure Security:
- **VPC Isolation**: Database in private subnets
- **Security Groups**: Firewall rules limiting access
- **SSH Key Authentication**: No password-based access
- **HTTPS**: SSL/TLS encryption via CloudFront

### Application Security:
- **Parameter Store**: Encrypted secret storage
- **Session Security**: Secure cookie handling
- **Input Validation**: Comprehensive data sanitization
- **Database**: Parameterized queries preventing SQL injection

## Troubleshooting

### Common Issues:

1. **Deployment Fails**:
   - Check GitHub Actions logs for specific errors
   - Verify AWS credentials and permissions
   - Test SSH connection to EC2 instance

2. **Application Not Accessible**:
   - Check EC2 instance status and security groups
   - Verify nginx and application service status
   - Test health endpoint directly

3. **Database Connection Issues**:
   - Verify RDS instance status
   - Check security group rules allow EC2 → RDS traffic
   - Test database connectivity from EC2

### Debug Commands:
```bash
# Test API health
curl -v http://[EC2-IP]/api/health

# Check service logs
ssh -i keypair.pem ec2-user@[EC2-IP] "sudo journalctl -u freightmind --no-pager"

# Test database connection
ssh -i keypair.pem ec2-user@[EC2-IP] "psql -h [RDS-ENDPOINT] -U freightmind -d freightmind -c 'SELECT version();'"
```

## Cost Summary

### Monthly Costs (~$35-45):
- **EC2 t3.medium**: ~$25/month
- **RDS db.t3.micro**: ~$15/month  
- **S3 + CloudFront**: ~$5/month
- **Route 53**: ~$0.50/month

### Compared to Alternatives:
- **ECS Fargate**: ~$50-70/month (more scalable, enterprise-grade)
- **Heroku**: ~$50-100/month (simpler but less control)
- **Vercel + PlanetScale**: ~$40-80/month (serverless but vendor lock-in)

## Next Steps

1. **Deploy**: Follow the quick start guide above
2. **Custom Domain**: Configure Route 53 and SSL certificate  
3. **Monitoring**: Set up CloudWatch alarms and monitoring
4. **Backup Strategy**: Implement regular database and file backups
5. **Team Access**: Configure additional AWS IAM users for team members

Your FreightMind platform is now ready for professional AWS deployment with complete automation, monitoring, and scalability!