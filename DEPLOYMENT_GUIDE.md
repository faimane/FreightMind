# FreightMind AWS Deployment Guide

Complete guide for deploying FreightMind logistics platform to AWS using EC2, S3, CloudFront, and Route 53.

## 🎯 Overview

This deployment creates a production-ready infrastructure with:
- **EC2 t3.medium**: Backend API server with nginx reverse proxy
- **S3**: Frontend static assets with website hosting
- **CloudFront**: Global CDN for frontend and API routing
- **RDS PostgreSQL**: Managed database with automated backups
- **Route 53**: Custom domain routing (optional)
- **GitHub Actions**: Automated CI/CD pipeline

**Estimated Cost**: ~$35-45/month

## 📋 Prerequisites

### Required Tools
```bash
# AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# GitHub CLI (optional, for automated secrets)
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
sudo apt update
sudo apt install gh
```

### AWS Setup
```bash
# Configure AWS credentials
aws configure
# Enter your AWS Access Key ID, Secret Access Key, Region (us-east-1), Output format (json)

# Verify credentials
aws sts get-caller-identity
```

## 🚀 Quick Start

### Step 1: Deploy AWS Infrastructure

```bash
# Make script executable
chmod +x scripts/deploy-aws-infrastructure.sh

# Deploy infrastructure
./scripts/deploy-aws-infrastructure.sh
```

This script will:
- Create CloudFormation stack with all AWS resources
- Generate EC2 key pair for SSH access
- Set up database with secure password
- Configure S3 bucket for static hosting
- Create CloudFront distribution
- Set up RDS PostgreSQL database
- Store secrets in AWS Parameter Store

**Duration**: 10-15 minutes

### Step 2: Setup GitHub Repository

```bash
# Setup GitHub repository with secrets
./scripts/setup-github-repository.sh username/repo-name
```

This configures:
- GitHub Actions secrets for deployment
- Repository files (.gitignore, README.md)
- CI/CD workflow for automatic deployment

### Step 3: Deploy Application

```bash
# Commit and push code
git add .
git commit -m "Setup AWS deployment infrastructure"
git push origin main
```

GitHub Actions will automatically:
- Run tests
- Build application
- Deploy frontend to S3
- Deploy backend to EC2
- Create CloudFront invalidation
- Perform health checks

## 🏗️ Infrastructure Details

### CloudFormation Resources

```yaml
Resources:
  - VPC with public/private subnets
  - Internet Gateway and route tables
  - Security groups for EC2 and RDS
  - EC2 instance with IAM role
  - RDS PostgreSQL database
  - S3 bucket with public read policy
  - CloudFront distribution
  - Route 53 hosted zone (optional)
```

### Network Architecture

```
Internet → CloudFront → S3 (Frontend)
              ↓
           EC2 (API) → RDS (Database)
```

### Security Configuration

- **EC2 Security Group**: SSH (22), HTTP (80), HTTPS (443), App (5000)
- **RDS Security Group**: PostgreSQL (5432) from EC2 only
- **IAM Role**: EC2 instance access to SSM, S3, CloudWatch
- **S3 Bucket Policy**: Public read access for static assets

## 🔧 Configuration

### Environment Variables

Stored in AWS Systems Manager Parameter Store:
- `/freightmind-production/DATABASE_URL`
- `/freightmind-production/SESSION_SECRET`
- `/freightmind-production/NODE_ENV`

### EC2 Instance Setup

The instance is configured with:
- Amazon Linux 2023
- Node.js 20
- PM2 process manager
- Nginx reverse proxy
- CloudWatch agent
- Automatic application startup

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name _;
    
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location / {
        return 301 https://[cloudfront-domain]$request_uri;
    }
}
```

### CloudFront Configuration

- **Default Behavior**: S3 origin for static assets
- **Cache Behavior**: `/api/*` routes to EC2 origin
- **Custom Error**: 404 → index.html (SPA routing)
- **Compression**: Enabled for all content
- **Price Class**: 100 (US, Canada, Europe)

## 📊 Monitoring

### Health Checks

```bash
# Application health
curl http://[ec2-ip]/api/health

# Frontend via CloudFront
curl https://[cloudfront-domain]

# API via CloudFront
curl https://[cloudfront-domain]/api/health
```

### Application Logs

```bash
# SSH to EC2
ssh -i freightmind-keypair.pem ec2-user@[ec2-ip]

# View application logs
sudo journalctl -u freightmind -f

# View nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Check service status
sudo systemctl status freightmind
sudo systemctl status nginx
```

### AWS CloudWatch

- EC2 instance metrics
- RDS performance insights
- Application logs via CloudWatch agent
- Custom metrics and alarms

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
Triggers: Push to main branch
Jobs:
  1. Test: Run test suite with PostgreSQL
  2. Build: npm run build
  3. Deploy Frontend: S3 sync + CloudFront invalidation
  4. Deploy Backend: SCP to EC2 + systemd restart
  5. Health Check: Verify application is running
```

### Deployment Process

1. **Frontend Deployment**:
   - Build React application
   - Sync to S3 with cache headers
   - Create CloudFront invalidation

2. **Backend Deployment**:
   - Create deployment package
   - Upload to EC2 via SCP
   - Install dependencies
   - Run database migrations
   - Restart systemd service
   - Health check verification

## 🆘 Troubleshooting

### Common Issues

#### Deployment Fails
```bash
# Check GitHub Actions logs
# Verify all secrets are configured correctly
./scripts/verify-deployment.sh
```

#### Application Not Responding
```bash
# SSH to EC2 and check logs
ssh -i freightmind-keypair.pem ec2-user@[ec2-ip]
sudo journalctl -u freightmind -n 50

# Restart application
sudo systemctl restart freightmind
```

#### Database Connection Issues
```bash
# Test database connectivity from EC2
psql -h [rds-endpoint] -U freightmind -d freightmind

# Check security groups
aws ec2 describe-security-groups --group-ids [rds-sg-id]
```

#### CloudFront Issues
```bash
# Check distribution status
aws cloudfront get-distribution --id [distribution-id]

# Create invalidation
aws cloudfront create-invalidation --distribution-id [id] --paths "/*"
```

### Debug Commands

```bash
# Verify deployment status
./scripts/verify-deployment.sh

# Check CloudFormation stack
aws cloudformation describe-stacks --stack-name freightmind-production

# Check EC2 instance
aws ec2 describe-instances --filters "Name=tag:Name,Values=freightmind-production-server"

# Check RDS status
aws rds describe-db-instances --db-instance-identifier freightmind-production-db
```

## 🔧 Maintenance

### Regular Tasks

```bash
# Update application
git push origin main  # Triggers automatic deployment

# Scale EC2 instance
aws ec2 modify-instance-attribute --instance-id [id] --instance-type t3.large

# Create database backup
aws rds create-db-snapshot --db-instance-identifier freightmind-production-db --db-snapshot-identifier backup-$(date +%Y%m%d)

# Update security groups
aws ec2 authorize-security-group-ingress --group-id [sg-id] --protocol tcp --port 443 --cidr 0.0.0.0/0
```

### Cost Optimization

1. **Reserved Instances**: Save 30-60% on EC2 costs
2. **Scheduled Scaling**: Stop dev instances during off-hours
3. **S3 Lifecycle**: Move old files to cheaper storage tiers
4. **Right-sizing**: Monitor usage and adjust instance types

## 🔐 Security Best Practices

### Infrastructure Security
- VPC with private subnets for database
- Security groups with minimal required access
- IAM roles with least privilege principle
- Encrypted RDS storage
- SSL/TLS termination at CloudFront

### Application Security
- Environment variables in Parameter Store
- Secure session management
- CORS configuration
- Rate limiting
- Input validation

## 📈 Scaling

### Horizontal Scaling
```bash
# Add Application Load Balancer
aws elbv2 create-load-balancer --name freightmind-alb

# Create Auto Scaling Group
aws autoscaling create-auto-scaling-group --auto-scaling-group-name freightmind-asg
```

### Database Scaling
- Read replicas for read-heavy workloads
- Connection pooling (pgbouncer)
- Performance Insights monitoring

## 🌐 Custom Domain Setup

### DNS Configuration
```bash
# Get Route 53 nameservers
aws route53 get-hosted-zone --id [hosted-zone-id]

# Update domain registrar with Route 53 nameservers
# Wait 24-48 hours for DNS propagation
```

### SSL Certificate
```bash
# Request ACM certificate
aws acm request-certificate --domain-name yourdomain.com --validation-method DNS

# Add DNS validation records to Route 53
# Update CloudFront distribution to use custom domain
```

## 📋 Checklist

### Pre-Deployment
- [ ] AWS credentials configured
- [ ] GitHub repository created
- [ ] Domain name ready (optional)
- [ ] Deployment scripts permissions set

### Post-Deployment
- [ ] Infrastructure deployed successfully
- [ ] GitHub secrets configured
- [ ] Application accessible via CloudFront
- [ ] Health checks passing
- [ ] SSL certificate configured (if using custom domain)
- [ ] Monitoring alerts set up

## 🎯 Support

- **Deployment Issues**: Check GitHub Actions logs
- **Infrastructure Problems**: Run `./scripts/verify-deployment.sh`
- **Application Errors**: SSH to EC2 and check systemd logs
- **Performance**: Monitor CloudWatch metrics
- **Security**: Review AWS Config rules and security groups

Your FreightMind logistics platform is now ready for production with enterprise-grade AWS infrastructure!