# Quick AWS Deployment Guide for FreightMind

## Prerequisites
- AWS Account with administrative access
- GitHub repository for your FreightMind code
- Domain name (optional)

## 1. Automated AWS Setup (Recommended)

### Step 1: Clone and Setup
```bash
git clone https://github.com/yourusername/freightmind.git
cd freightmind
chmod +x scripts/*.sh
```

### Step 2: AWS Infrastructure Deployment
```bash
# Deploy complete AWS infrastructure
./scripts/deploy.sh production
```
This creates:
- VPC with public/private subnets
- ECS Fargate cluster
- RDS PostgreSQL database
- Application Load Balancer
- ECR repository
- Security groups and IAM roles

### Step 3: Configure Secrets
```bash
# Set up encrypted parameter store
./scripts/setup-secrets.sh
```
Required secrets:
- Google Maps API key
- Session secret
- Database credentials (auto-generated)

Optional secrets:
- Anthropic API key (AI features)
- Stripe keys (payments)
- PayPal credentials (payments)
- AWS SES configuration

## 2. GitHub Actions Setup

### Step 1: Add GitHub Secrets
Go to GitHub → Settings → Secrets and variables → Actions

Add these secrets:
```
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
SUBNET_IDS=subnet-123,subnet-456
SECURITY_GROUP_ID=sg-123456
```

### Step 2: Push and Deploy
```bash
git add .
git commit -m "Add AWS deployment configuration"
git push origin main
```

GitHub Actions will automatically:
- Build Docker image
- Push to ECR
- Deploy to ECS
- Update service

## 3. Access Your Application

After deployment completes (~5-10 minutes):

1. **Find your URL:**
   - AWS Console → EC2 → Load Balancers
   - Copy DNS name: `your-alb-dns-name.amazonaws.com`

2. **Access FreightMind:**
   - Open: `http://your-alb-dns-name.amazonaws.com`
   - Login with existing credentials

## 4. Custom Domain (Optional)

### Using Route 53:
```bash
# Create hosted zone
aws route53 create-hosted-zone --name yourdomain.com --caller-reference $(date +%s)

# Create A record pointing to ALB
aws route53 change-resource-record-sets --hosted-zone-id Z123456 --change-batch file://dns-record.json
```

### SSL Certificate:
```bash
# Request certificate
aws acm request-certificate --domain-name yourdomain.com --validation-method DNS
```

## Cost Breakdown
- **ECS Fargate**: ~$25/month (0.5 vCPU, 1GB RAM)
- **RDS PostgreSQL**: ~$15/month (db.t3.micro)
- **Application Load Balancer**: ~$20/month
- **Data Transfer**: ~$5-10/month
- **Total**: ~$65/month

## Monitoring

### Health Checks:
- Load balancer: `/api/health`
- ECS service status
- RDS connectivity

### Logs:
```bash
# View application logs
aws logs tail /ecs/freightmind-task --follow

# Check service status
aws ecs describe-services --cluster freightmind-cluster --services freightmind-service
```

## Scaling

### Auto-scaling:
```bash
aws application-autoscaling register-scalable-target \
  --service-namespace ecs \
  --scalable-dimension ecs:service:DesiredCount \
  --resource-id service/freightmind-cluster/freightmind-service \
  --min-capacity 1 \
  --max-capacity 10
```

## Troubleshooting

### Common Issues:

1. **ECS Tasks Failing:**
   - Check CloudWatch logs: `/ecs/freightmind-task`
   - Verify secrets in Parameter Store
   - Check security group rules

2. **Database Connection:**
   - Verify RDS security group allows ECS traffic
   - Check DATABASE_URL in Parameter Store
   - Ensure ECS tasks are in correct subnets

3. **Load Balancer Health Checks:**
   - Test `/api/health` endpoint directly
   - Check target group configuration
   - Verify ECS service is running

### Debug Commands:
```bash
# Check infrastructure
aws cloudformation describe-stacks --stack-name freightmind-infrastructure

# View ECS service events
aws ecs describe-services --cluster freightmind-cluster --services freightmind-service --query 'services[0].events'

# Test database connectivity
aws rds describe-db-instances --db-instance-identifier freightmind-db
```

## Security

All secrets stored in AWS Parameter Store with encryption:
- Database passwords
- API keys
- Session secrets
- Third-party credentials

VPC configuration:
- Private subnets for database
- Security groups with minimal access
- NAT gateway for outbound traffic

## Updates

To deploy updates:
```bash
git push origin main
```

GitHub Actions will automatically:
1. Build new Docker image
2. Push to ECR
3. Update ECS service
4. Perform rolling deployment

Your FreightMind application will be live on AWS in about 15 minutes with this quick deployment process!