# FreightMind AWS Production Deployment Guide

## 🚀 Complete Production Setup

This guide walks you through deploying FreightMind to AWS with production-ready infrastructure including ECS, RDS, CloudFront, and comprehensive monitoring.

## Prerequisites

1. **AWS Account** with administrative access
2. **AWS CLI** installed and configured
3. **Docker** installed for container builds
4. **Domain name** (optional but recommended)

### Install AWS CLI
```bash
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
aws configure
```

## 🏗️ Infrastructure Deployment

### Option 1: Complete Automated Deployment (Recommended)

Deploy the entire stack with one command:

```bash
./deploy-production.sh production us-east-1 yourdomain.com YOUR_DATABASE_PASSWORD
```

This script will:
- Deploy complete AWS infrastructure (VPC, ECS, RDS, S3, CloudFront)
- Set up security groups and load balancers
- Deploy backend to ECS Fargate
- Deploy frontend to S3 + CloudFront
- Configure monitoring and health checks
- Set up environment variables in Parameter Store

### Option 2: Manual Step-by-Step Deployment

#### Step 1: Deploy Infrastructure

```bash
aws cloudformation deploy \
    --template-file infrastructure/cloudformation-template.yml \
    --stack-name freightmind-production \
    --parameter-overrides \
        Environment=production \
        DomainName=yourdomain.com \
        DatabasePassword=YOUR_SECURE_PASSWORD \
    --capabilities CAPABILITY_IAM \
    --region us-east-1
```

#### Step 2: Deploy Backend

```bash
./aws-backend-deploy.sh ecs us-east-1 production
```

#### Step 3: Deploy Frontend

```bash
./aws-deploy.sh your-s3-bucket-name your-cloudfront-id us-east-1 production
```

## 🔐 Environment Variables Setup

The deployment automatically configures these variables in AWS Parameter Store:

### Required Variables
- `/freightmind/database-url` - PostgreSQL connection string
- `/freightmind/session-secret` - Session encryption key
- `/freightmind/google-maps-key` - Google Maps API key

### Optional Variables (add as needed)
```bash
# Stripe for payments
aws ssm put-parameter --name "/freightmind/stripe-secret-key" --value "sk_live_..." --type "SecureString"

# PayPal for payments
aws ssm put-parameter --name "/freightmind/paypal-client-id" --value "YOUR_PAYPAL_ID" --type "SecureString"

# Anthropic for AI features
aws ssm put-parameter --name "/freightmind/anthropic-api-key" --value "sk-ant-..." --type "SecureString"

# Firebase for OAuth
aws ssm put-parameter --name "/freightmind/firebase-service-account" --value '{"type":"service_account"...}' --type "SecureString"
```

## 🌐 Domain Configuration

### Set up Custom Domain

1. **Purchase/configure domain** in Route 53 or external provider
2. **Request SSL certificate** in AWS Certificate Manager:
```bash
aws acm request-certificate \
    --domain-name yourdomain.com \
    --subject-alternative-names *.yourdomain.com \
    --validation-method DNS \
    --region us-east-1
```

3. **Update CloudFront distribution** with custom domain
4. **Configure Route 53** records:
   - `app.yourdomain.com` → CloudFront distribution
   - `api.yourdomain.com` → Application Load Balancer

## 📊 Monitoring & Logging

### CloudWatch Dashboards
Access monitoring at: AWS Console → CloudWatch → Dashboards → FreightMind-production

### Key Metrics
- **ECS Service**: CPU, Memory, Task Count
- **Load Balancer**: Request count, Response time, Error rate
- **Database**: CPU, Memory, Connections
- **CloudFront**: Cache hit ratio, Origin requests

### Log Groups
- `/ecs/production-freightmind` - Application logs
- `/aws/rds/instance/production-freightmind-db/postgresql` - Database logs

### Alarms
- High CPU usage (>80%)
- High memory usage (>80%)
- Database connection failures
- Load balancer 5xx errors

## 🔧 Post-Deployment Configuration

### 1. Database Setup
```bash
# Connect to your production database
export DATABASE_URL="postgresql://postgres:PASSWORD@your-rds-endpoint:5432/freightmind"

# Run migrations
npm run db:push

# Seed initial data
npm run db:seed
```

### 2. Health Checks
Verify services are running:
```bash
# Frontend health
curl https://your-cloudfront-domain.com

# Backend health
curl https://your-alb-domain.com/health

# API readiness
curl https://your-alb-domain.com/ready
```

### 3. Configure Auto-Scaling

Set up ECS service auto-scaling:
```bash
aws application-autoscaling register-scalable-target \
    --service-namespace ecs \
    --scalable-dimension ecs:service:DesiredCount \
    --resource-id service/freightmind-cluster/freightmind-service \
    --min-capacity 2 \
    --max-capacity 10
```

## 🚦 Deployment Architecture

```
┌─────────────────┐    ┌──────────────────┐
│   CloudFront    │────│   S3 Bucket      │
│  (Global CDN)   │    │  (Frontend)      │
└─────────────────┘    └──────────────────┘
         │
┌─────────────────┐    ┌──────────────────┐
│       ALB       │────│   ECS Fargate    │
│ (Load Balancer) │    │   (Backend)      │
└─────────────────┘    └──────────────────┘
         │                       │
┌─────────────────┐    ┌──────────────────┐
│       RDS       │────│  Parameter Store │
│  (PostgreSQL)   │    │  (Environment)   │
└─────────────────┘    └──────────────────┘
```

## 💰 Cost Optimization

### Free Tier Eligible Resources
- **t3.micro RDS** (750 hours/month)
- **ECS Fargate** (limited free tier)
- **CloudFront** (1TB transfer/month)
- **S3** (5GB storage/month)

### Production Costs (estimated monthly)
- **ECS Fargate**: $30-50 (2 tasks, 1 vCPU, 2GB RAM)
- **RDS t3.micro**: $15-20
- **Load Balancer**: $20
- **CloudFront**: $1-5 (depending on traffic)
- **S3**: $1-3
- **Total**: ~$67-98/month

### Cost Optimization Tips
1. Use **FARGATE_SPOT** for non-critical workloads
2. Enable **RDS automated backup** with 7-day retention
3. Configure **CloudFront caching** for static assets
4. Use **S3 Intelligent Tiering** for file storage

## 🔒 Security Best Practices

### Network Security
- VPC with public/private subnets
- Security groups with minimal required access
- RDS in private subnets only

### Application Security
- ECS tasks run as non-root user
- Secrets stored in Parameter Store (encrypted)
- HTTPS enforced via CloudFront and ALB
- Helmet.js security headers

### Monitoring Security
- CloudTrail for API audit logging
- VPC Flow Logs for network monitoring
- AWS Config for compliance monitoring

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy to AWS
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to AWS
        run: ./deploy-production.sh production
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
```

## 🆘 Troubleshooting

### Common Issues

1. **ECS Task Health Check Failing**
   ```bash
   aws ecs describe-services --cluster freightmind-cluster --services freightmind-service
   ```

2. **Database Connection Issues**
   ```bash
   # Check security groups
   aws ec2 describe-security-groups --group-names freightmind-db-sg
   ```

3. **Frontend Not Loading**
   ```bash
   # Check S3 bucket policy
   aws s3api get-bucket-policy --bucket your-frontend-bucket
   ```

### Log Analysis
```bash
# View ECS logs
aws logs filter-log-events --log-group-name /ecs/production-freightmind

# View database logs
aws rds describe-db-log-files --db-instance-identifier production-freightmind-db
```

## 📞 Support

For deployment issues:
1. Check CloudWatch logs for error details
2. Verify security group configurations
3. Ensure Parameter Store values are correct
4. Review load balancer target group health

## 🔄 Updates & Maintenance

### Update Application
```bash
# Build and deploy new version
./aws-backend-deploy.sh ecs us-east-1 production
./aws-deploy.sh your-bucket your-cloudfront-id us-east-1 production
```

### Database Maintenance
- Automated backups enabled (7-day retention)
- Maintenance window: Sunday 3-4 AM UTC
- Multi-AZ deployment recommended for production

### Monitoring Maintenance
- CloudWatch logs retained for 30 days
- Metrics retention: 15 months
- Set up SNS notifications for critical alarms

---

**Your FreightMind application is now production-ready on AWS with enterprise-grade infrastructure, monitoring, and security!** 🎉