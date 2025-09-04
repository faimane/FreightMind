# FreightMind AWS Deployment Guide

This guide will help you deploy FreightMind to AWS using GitHub Actions CI/CD pipeline.

## Prerequisites

1. **AWS Account** with appropriate permissions
2. **GitHub Account** with your FreightMind repository
3. **Domain name** (optional, for custom domain)

## Step 1: Prepare Your GitHub Repository

1. Push all your code to GitHub:
```bash
git add .
git commit -m "Add AWS deployment configuration"
git push origin main
```

2. Make sure these files are in your repository:
   - `.github/workflows/deploy.yml`
   - `Dockerfile.production`
   - `.aws/cloudformation-infrastructure.yml`
   - `.aws/task-definition.json`
   - `scripts/deploy.sh`
   - `scripts/setup-secrets.sh`

## Step 2: Set Up AWS Infrastructure

### Option A: Using CloudFormation (Recommended)

1. **Install AWS CLI** on your local machine
2. **Configure AWS credentials:**
```bash
aws configure
```

3. **Deploy infrastructure:**
```bash
chmod +x scripts/deploy.sh
./scripts/deploy.sh production
```

### Option B: Manual Setup via AWS Console

If you prefer manual setup, create these AWS resources:

1. **VPC and Networking**
   - VPC with public/private subnets
   - Internet Gateway and Route Tables
   - Security Groups for ALB, ECS, and RDS

2. **RDS PostgreSQL Database**
   - Instance: db.t3.micro (or larger)
   - Version: PostgreSQL 16
   - Multi-AZ: No (for cost optimization)

3. **ECS Cluster with Fargate**
   - Cluster name: `freightmind-cluster`
   - Service name: `freightmind-service`

4. **Application Load Balancer**
   - Target Group pointing to ECS service
   - Health check on `/api/health`

5. **ECR Repository**
   - Repository name: `freightmind-app`

## Step 3: Configure GitHub Secrets

Add these secrets to your GitHub repository (Settings → Secrets and variables → Actions):

### Required Secrets:
```
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
SUBNET_IDS=subnet-12345,subnet-67890
SECURITY_GROUP_ID=sg-12345678
```

### Optional Secrets (add if you use these services):
```
GOOGLE_MAPS_API_KEY=your-google-maps-key
ANTHROPIC_API_KEY=your-anthropic-key
STRIPE_SECRET_KEY=your-stripe-key
PAYPAL_CLIENT_ID=your-paypal-client-id
PAYPAL_CLIENT_SECRET=your-paypal-secret
```

## Step 4: Set Up AWS Parameter Store

Run the setup script to store your secrets securely:

```bash
chmod +x scripts/setup-secrets.sh
./scripts/setup-secrets.sh
```

This will create encrypted parameters in AWS Systems Manager for:
- Database connection string
- Session secrets
- API keys
- Third-party service credentials

## Step 5: Update Task Definition

1. Edit `.aws/task-definition.json`
2. Replace `ACCOUNT_ID` with your AWS account ID
3. Update the image URI to match your ECR repository

## Step 6: Deploy via GitHub Actions

1. **Push to main branch:**
```bash
git push origin main
```

2. **Monitor deployment:**
   - Go to GitHub → Actions tab
   - Watch the deployment progress
   - Check for any failures in the logs

3. **Access your application:**
   - Find your Load Balancer DNS in AWS Console
   - Open `http://your-alb-dns-name.amazonaws.com`

## Step 7: Set Up Custom Domain (Optional)

### Using Route 53:
1. Create hosted zone for your domain
2. Create A record pointing to your ALB
3. Set up SSL certificate with ACM

### Using CloudFront:
1. Create CloudFront distribution
2. Point it to your ALB
3. Configure custom domain and SSL

## Monitoring and Maintenance

### View Logs:
```bash
aws logs tail /ecs/freightmind-task --follow
```

### Check ECS Service Status:
- AWS Console → ECS → Clusters → freightmind-cluster
- Monitor service health and task status

### Update Application:
- Simply push to main branch
- GitHub Actions will automatically deploy changes

## Cost Optimization

### Production Setup (~$50-70/month):
- ECS Fargate: ~$25/month
- RDS t3.micro: ~$15/month
- ALB: ~$20/month
- Data transfer: ~$5-10/month

### Development Setup (~$20-30/month):
- Use single AZ
- Smaller ECS tasks (0.5 CPU, 1GB memory)
- Schedule tasks to stop during off-hours

## Troubleshooting

### Common Issues:

1. **ECS Tasks Failing:**
   - Check CloudWatch logs: `/ecs/freightmind-task`
   - Verify environment variables and secrets
   - Check database connectivity

2. **Database Connection Issues:**
   - Verify RDS security groups
   - Check DATABASE_URL parameter
   - Ensure ECS tasks are in correct subnets

3. **Load Balancer Health Checks Failing:**
   - Verify `/api/health` endpoint works
   - Check ECS security group allows port 5000
   - Confirm target group configuration

4. **GitHub Actions Failing:**
   - Check AWS credentials in GitHub secrets
   - Verify ECR repository exists
   - Check CloudFormation stack status

### Debug Commands:
```bash
# Check ECS service status
aws ecs describe-services --cluster freightmind-cluster --services freightmind-service

# View CloudWatch logs
aws logs describe-log-groups --log-group-name-prefix "/ecs/freightmind"

# Check task definition
aws ecs describe-task-definition --task-definition freightmind-task
```

## Security Best Practices

1. **Use Parameter Store** for all secrets
2. **Enable VPC Flow Logs** for network monitoring
3. **Set up CloudTrail** for API logging
4. **Use IAM roles** with minimal permissions
5. **Enable ECS Exec** only when needed for debugging

## Scaling

### Auto Scaling:
```bash
# Set up auto scaling
aws application-autoscaling register-scalable-target \
  --service-namespace ecs \
  --scalable-dimension ecs:service:DesiredCount \
  --resource-id service/freightmind-cluster/freightmind-service \
  --min-capacity 1 \
  --max-capacity 10
```

### Database Scaling:
- Monitor RDS performance metrics
- Scale up instance class if needed
- Consider read replicas for read-heavy workloads

## Support

If you encounter issues:
1. Check AWS CloudWatch logs
2. Review GitHub Actions workflow logs
3. Verify all secrets and configurations
4. Test database connectivity
5. Check ECS service and task status

Your FreightMind application will be fully operational on AWS with automatic deployments, monitoring, and scaling capabilities!