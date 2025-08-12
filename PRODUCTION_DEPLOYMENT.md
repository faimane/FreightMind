# FreightMind Production Deployment Guide

## AWS Infrastructure Setup with S3, EC2, Elastic IP, Load Balancer, and CloudFront

This guide provides step-by-step instructions for deploying FreightMind to AWS production environment.

## Prerequisites

1. **AWS Account** with appropriate permissions
2. **AWS CLI** installed and configured
3. **Domain Name** (optional but recommended)
4. **SSL Certificate** in AWS Certificate Manager

## Required Environment Variables

You'll need to configure these secrets in your deployment environment:

### Core Application
- `NODE_ENV=production`
- `PORT=5000`
- `APP_URL=https://your-domain.com`
- `SESSION_SECRET` - Generate a secure random string

### Database (RDS PostgreSQL)
- `DATABASE_URL` - Your RDS PostgreSQL connection string

### Email Service (Production Ready)
- `POSTMARK_API_TOKEN` - Your Postmark API token (PRIMARY)
- `FREIGHTMIND_FROM_EMAIL` - Verified sender email
- `AWS_ACCESS_KEY_ID` - AWS credentials (BACKUP)
- `AWS_SECRET_ACCESS_KEY` - AWS credentials (BACKUP)

### Payment Processing
- `STRIPE_SECRET_KEY` - Stripe secret key
- `STRIPE_PUBLISHABLE_KEY` - Stripe publishable key
- `PAYPAL_CLIENT_ID` - PayPal client ID
- `PAYPAL_CLIENT_SECRET` - PayPal client secret

### External Services
- `GOOGLE_MAPS_API_KEY` - Google Maps API key
- `ANTHROPIC_API_KEY` - Anthropic Claude API key

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         CloudFront                           │
│                    (Global CDN Distribution)                 │
└──────────────┬─────────────────────┬───────────────────────┘
               │                     │
               ▼                     ▼
    ┌──────────────────┐   ┌─────────────────────┐
    │    S3 Bucket     │   │  Application Load   │
    │  (Static Assets) │   │     Balancer        │
    └──────────────────┘   └──────────┬──────────┘
                                      │
                          ┌───────────┴───────────┐
                          │                       │
                    ┌─────▼──────┐         ┌─────▼──────┐
                    │   EC2 #1   │         │   EC2 #2   │
                    │ Elastic IP │         │ Elastic IP │
                    └─────┬──────┘         └─────┬──────┘
                          │                       │
                          └───────────┬───────────┘
                                      │
                              ┌───────▼────────┐
                              │  RDS PostgreSQL │
                              │   (Multi-AZ)    │
                              └────────────────┘
```

## Step-by-Step Deployment

### 1. Prepare Your Application

```bash
# Build the application
npm install
npm run build

# Run database migrations
npm run db:push
```

### 2. Deploy Infrastructure

```bash
# Make deployment script executable
chmod +x deploy-aws-production.sh

# Set required environment variables
export AWS_REGION=us-east-1
export INSTANCE_TYPE=t3.medium
export KEY_NAME=freightmind-key

# Run deployment
./deploy-aws-production.sh
```

### 3. Configure S3 for Static Assets

```bash
# Create S3 bucket
aws s3 mb s3://freightmind-production-static

# Enable static website hosting
aws s3 website s3://freightmind-production-static \
  --index-document index.html \
  --error-document error.html

# Upload static files with proper caching
aws s3 sync dist/public s3://freightmind-production-static \
  --cache-control "max-age=31536000" \
  --exclude "*.html" \
  --delete

aws s3 sync dist/public s3://freightmind-production-static \
  --cache-control "no-cache" \
  --exclude "*" \
  --include "*.html" \
  --delete
```

### 4. Setup EC2 Instances

```bash
# SSH into your EC2 instance
ssh -i freightmind-key.pem ec2-user@your-elastic-ip

# Install Node.js and PM2
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo yum install -y nodejs
sudo npm install -g pm2

# Clone and setup application
cd /opt
sudo git clone https://github.com/yourusername/freightmind.git
cd freightmind
sudo npm install --production

# Start with PM2
sudo pm2 start npm --name freightmind -- start
sudo pm2 save
sudo pm2 startup systemd
```

### 5. Configure Application Load Balancer

```bash
# Create target group
aws elbv2 create-target-group \
  --name freightmind-tg \
  --protocol HTTP \
  --port 5000 \
  --vpc-id vpc-xxxxx \
  --health-check-path /api/health

# Create load balancer
aws elbv2 create-load-balancer \
  --name freightmind-alb \
  --subnets subnet-xxxxx subnet-yyyyy \
  --security-groups sg-xxxxx

# Register EC2 instances
aws elbv2 register-targets \
  --target-group-arn arn:aws:elasticloadbalancing:... \
  --targets Id=i-xxxxx Id=i-yyyyy
```

### 6. Setup CloudFront Distribution

```bash
# Create CloudFront distribution
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json

# Invalidate cache after updates
aws cloudfront create-invalidation \
  --distribution-id EXXXXXXXXX \
  --paths "/*"
```

### 7. Configure Domain and SSL

1. Request SSL certificate in ACM:
```bash
aws acm request-certificate \
  --domain-name your-domain.com \
  --validation-method DNS
```

2. Update CloudFront to use your domain:
```bash
aws cloudfront update-distribution \
  --id EXXXXXXXXX \
  --distribution-config file://updated-config.json
```

3. Update DNS records in Route 53:
```bash
aws route53 change-resource-record-sets \
  --hosted-zone-id ZXXXXXXXXX \
  --change-batch file://dns-records.json
```

## Email Service Configuration

The application uses **Postmark** as the primary email service with AWS SES as backup.

### Postmark Setup (Primary)
1. Sign up at [Postmark](https://postmarkapp.com)
2. Verify your sender domain
3. Get your Server API Token
4. Add to environment: `POSTMARK_API_TOKEN=your-token`

### AWS SES Setup (Backup)
1. Verify sender email in AWS SES
2. Move out of sandbox for production
3. Configure IAM permissions for SES

## Monitoring and Maintenance

### Health Checks
- Application health: `https://your-domain.com/api/health`
- Database health: `https://your-domain.com/api/health/db`
- Email service test: `https://your-domain.com/api/email/test`

### Logging
```bash
# View PM2 logs
pm2 logs freightmind

# View CloudWatch logs
aws logs tail /aws/elasticloadbalancing/app/freightmind
```

### Scaling
```bash
# Auto-scaling configuration
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name freightmind-asg \
  --min-size 2 \
  --max-size 10 \
  --desired-capacity 2
```

## Security Best Practices

1. **Use AWS Systems Manager Parameter Store** for secrets
2. **Enable WAF** on CloudFront for DDoS protection
3. **Configure Security Groups** to restrict access
4. **Enable VPC Flow Logs** for network monitoring
5. **Use RDS encryption** for database
6. **Rotate credentials** regularly
7. **Enable MFA** for AWS account

## Backup and Recovery

### Database Backup
```bash
# Create manual snapshot
aws rds create-db-snapshot \
  --db-instance-identifier freightmind-prod \
  --db-snapshot-identifier freightmind-backup-$(date +%Y%m%d)
```

### Application Backup
```bash
# Backup to S3
aws s3 sync /opt/freightmind s3://freightmind-backups/$(date +%Y%m%d)/
```

## Troubleshooting

### Common Issues

1. **502 Bad Gateway**
   - Check EC2 instance health
   - Verify application is running: `pm2 status`
   - Check security group rules

2. **Email not sending**
   - Verify Postmark API token
   - Check sender domain verification
   - Review email service logs

3. **Database connection issues**
   - Verify RDS security group
   - Check DATABASE_URL format
   - Ensure RDS is in same VPC

## Cost Optimization

1. Use **Reserved Instances** for predictable workloads
2. Enable **S3 Intelligent-Tiering** for storage
3. Use **CloudFront caching** effectively
4. Monitor with **AWS Cost Explorer**
5. Set up **billing alerts**

## Support

For deployment issues:
- Check CloudWatch logs
- Review PM2 logs: `pm2 logs`
- Monitor application health endpoint
- Contact: support@freightmind.com

## Next Steps

1. Configure monitoring dashboards in CloudWatch
2. Set up automated backups
3. Implement CI/CD pipeline
4. Configure auto-scaling policies
5. Set up alerting for critical metrics