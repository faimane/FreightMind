# FreightMind Deployment Guide

## Quick Start

Deploy FreightMind with a single command:

```bash
# Make script executable
chmod +x deploy.sh

# Deploy to AWS (Complete infrastructure)
./deploy.sh aws all

# Other deployment options
./deploy.sh local        # Local development
./deploy.sh docker       # Docker container
./deploy.sh quick        # Quick production start
```

## Deployment Options

### 1. AWS Full Deployment (Recommended for Production)

Complete AWS infrastructure with S3, EC2, Elastic IP, Load Balancer, and CloudFront:

```bash
# Set your AWS credentials
export AWS_REGION=us-east-1
export INSTANCE_TYPE=t3.medium

# Deploy everything
./deploy.sh aws all
```

This creates:
- **S3 Bucket** for static assets with CDN caching
- **EC2 Instances** with Elastic IPs for reliability
- **Application Load Balancer** for high availability
- **CloudFront Distribution** for global content delivery

### 2. Component-Specific AWS Deployment

Deploy individual AWS components:

```bash
./deploy.sh aws s3          # Static assets only
./deploy.sh aws ec2         # EC2 instances only
./deploy.sh aws cloudfront  # CloudFront CDN only
```

### 3. Local Development

```bash
./deploy.sh local
# Access at: http://localhost:5000
```

### 4. Docker Deployment

```bash
./deploy.sh docker
# Access at: http://localhost:5000
```

## Required Environment Variables

Create a `.env` file with these required variables:

```env
# Core
NODE_ENV=production
PORT=5000
SESSION_SECRET=your-secure-session-secret

# Database
DATABASE_URL=postgresql://user:pass@host:5432/freightmind

# Email Service (Postmark)
POSTMARK_API_TOKEN=your-postmark-token
FREIGHTMIND_FROM_EMAIL=noreply@yourdomain.com

# AWS (for S3 and backup email)
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
AWS_REGION=us-east-1

# Payment Processing
STRIPE_SECRET_KEY=your-stripe-secret
STRIPE_PUBLISHABLE_KEY=your-stripe-public

# External Services
GOOGLE_MAPS_API_KEY=your-google-maps-key
ANTHROPIC_API_KEY=your-anthropic-key
```

## Email Service Configuration

FreightMind uses **Postmark** as the primary email service:

1. **Get Postmark API Token**:
   - Sign up at [Postmark](https://postmarkapp.com)
   - Verify your sender domain
   - Copy the Server API Token

2. **Test Email Service**:
   ```bash
   curl -X POST http://your-domain/api/email/test/verification \
     -H "Content-Type: application/json" \
     -d '{"email": "test@example.com", "recipientName": "Test User"}'
   ```

## AWS Infrastructure Details

### Architecture Overview

```
CloudFront (CDN)
    ├── S3 (Static Assets)
    └── ALB (Application Load Balancer)
         ├── EC2 Instance 1 (Elastic IP)
         └── EC2 Instance 2 (Elastic IP)
              └── RDS PostgreSQL (Database)
```

### Resource Naming Convention

All resources follow the pattern: `freightmind-{environment}-{resource}`

Examples:
- S3 Bucket: `freightmind-production-static`
- EC2 Instances: `freightmind-production`
- Load Balancer: `freightmind-production-alb`
- Security Group: `freightmind-production-sg`

### CloudFront Configuration

The included `cloudfront-config.json` provides:
- HTTPS enforcement
- Optimized caching for static assets
- API request routing to Load Balancer
- Compression for better performance
- Custom error pages for SPA routing

## Monitoring & Health Checks

### Application Health Endpoints

- **General Health**: `GET /api/health`
- **Database Health**: `GET /api/health/db`
- **Email Service Test**: `POST /api/email/test/*`

### AWS Monitoring

View logs and metrics:
```bash
# EC2 logs (via SSH)
ssh -i your-key.pem ec2-user@your-elastic-ip
pm2 logs freightmind

# CloudWatch logs
aws logs tail /aws/elasticloadbalancing/app/freightmind
```

## Security Best Practices

1. **Secrets Management**:
   - Use AWS Systems Manager Parameter Store
   - Never commit `.env` files to git
   - Rotate API keys regularly

2. **Network Security**:
   - Configure Security Groups restrictively
   - Use HTTPS/TLS for all connections
   - Enable AWS WAF on CloudFront

3. **Database Security**:
   - Use RDS encryption at rest
   - Enable automated backups
   - Use strong passwords and IAM authentication

## Troubleshooting

### Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| 502 Bad Gateway | Check EC2 health: `pm2 status` |
| Email not sending | Verify Postmark token and sender domain |
| Database connection failed | Check RDS security group and DATABASE_URL |
| Static assets not loading | Verify S3 bucket policy and CloudFront distribution |
| High latency | Check CloudFront cache hit ratio |

### Debug Commands

```bash
# Check deployment status
./deploy.sh help

# View EC2 instance status
aws ec2 describe-instances --filters "Name=tag:Name,Values=freightmind-*"

# Test load balancer
curl -I http://your-alb-dns.elb.amazonaws.com/api/health

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

## Cost Optimization

1. **Use Reserved Instances** for predictable workloads (save up to 72%)
2. **Enable S3 Intelligent-Tiering** for automatic cost optimization
3. **Set CloudFront cache headers** properly to reduce origin requests
4. **Use Auto Scaling** to match capacity with demand
5. **Monitor with AWS Cost Explorer** and set billing alerts

## Backup & Recovery

### Automated Backups

```bash
# Database backup
aws rds create-db-snapshot \
  --db-instance-identifier freightmind-prod \
  --db-snapshot-identifier freightmind-backup-$(date +%Y%m%d)

# Application backup
aws s3 sync /opt/freightmind s3://freightmind-backups/$(date +%Y%m%d)/
```

### Disaster Recovery

1. **RDS Multi-AZ** deployment for automatic failover
2. **S3 Cross-Region Replication** for data redundancy
3. **Regular snapshots** of EC2 instances
4. **Infrastructure as Code** using CloudFormation

## Support

- **Documentation**: This file and `./deploy.sh help`
- **Health Check**: `https://your-domain/api/health`
- **Email Test**: `https://your-domain/api/email/test`
- **Support Contact**: support@freightmind.com

## Next Steps After Deployment

1. **Configure Custom Domain**:
   - Add CNAME record pointing to CloudFront distribution
   - Request SSL certificate in AWS Certificate Manager

2. **Setup Monitoring**:
   - Create CloudWatch dashboards
   - Configure alerting for critical metrics
   - Setup uptime monitoring

3. **Implement CI/CD**:
   - Connect GitHub repository
   - Setup GitHub Actions for automated deployment
   - Configure staging environment

4. **Performance Optimization**:
   - Enable CloudFront compression
   - Optimize database queries
   - Implement Redis caching

---

**Version**: 2.0.0  
**Last Updated**: August 2025  
**License**: MIT