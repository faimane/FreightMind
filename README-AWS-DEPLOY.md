# 🚀 FreightMind AWS Production Deployment

## Quick Deploy Commands

### Complete Automated Deployment
```bash
chmod +x deploy-production.sh
./deploy-production.sh production us-east-1 yourdomain.com YOUR_DB_PASSWORD
```

### Individual Component Deployment

#### Frontend Only
```bash
chmod +x aws-deploy.sh
./aws-deploy.sh your-s3-bucket your-cloudfront-id us-east-1 production
```

#### Backend Only  
```bash
chmod +x aws-backend-deploy.sh
./aws-backend-deploy.sh ecs us-east-1 production
```

#### Infrastructure Only
```bash
aws cloudformation deploy \
    --template-file infrastructure/cloudformation-template.yml \
    --stack-name freightmind-production \
    --parameter-overrides Environment=production DomainName=yourdomain.com DatabasePassword=YOUR_PASSWORD \
    --capabilities CAPABILITY_IAM \
    --region us-east-1
```

## 📋 Deployment Options

### 1. ECS Fargate (Recommended for Production)
- **Cost**: ~$30-50/month
- **Scalability**: Auto-scaling, managed containers  
- **Use case**: Production workloads with consistent traffic

### 2. Elastic Beanstalk (Easiest Setup)
- **Cost**: ~$20-30/month
- **Scalability**: Built-in auto-scaling
- **Use case**: Quick deployment, managed platform

### 3. AWS Lambda (Serverless)
- **Cost**: Pay per request (potentially cheapest)
- **Scalability**: Automatic, infinite scale
- **Use case**: Variable traffic, cost optimization

## 💰 Cost Estimation

### Free Tier Usage (First 12 months)
- RDS t3.micro: **FREE** (750 hours)
- ECS Fargate: **FREE** (limited)
- CloudFront: **FREE** (1TB transfer)
- S3: **FREE** (5GB storage)
- **Total Free Tier**: ~$0-15/month

### Production Costs
- **ECS + RDS + ALB + CloudFront**: $67-98/month
- **Beanstalk + RDS**: $35-55/month  
- **Lambda + RDS**: $25-45/month

## 🔐 Required Environment Variables

Set these in AWS Parameter Store during deployment:

### Essential
```bash
DATABASE_URL="postgresql://user:pass@host:5432/freightmind"
SESSION_SECRET="your-32-character-secret"
GOOGLE_MAPS_API_KEY="your-google-maps-key"
```

### Optional (for full features)
```bash
STRIPE_SECRET_KEY="sk_live_..."
PAYPAL_CLIENT_ID="your-paypal-id"
ANTHROPIC_API_KEY="sk-ant-..."
FIREBASE_SERVICE_ACCOUNT="{json-config}"
```

## 🏗️ Architecture Overview

```
Internet → CloudFront → S3 (Frontend)
              ↓
         Load Balancer → ECS Fargate (Backend)
              ↓
         RDS PostgreSQL (Database)
```

## ✅ Post-Deployment Checklist

1. **Verify Health Checks**
   ```bash
   curl https://your-domain.com/health
   curl https://your-api-domain.com/ready
   ```

2. **Set Up Custom Domain**
   - Configure Route 53 DNS
   - Request SSL certificate
   - Update CloudFront settings

3. **Configure Monitoring**
   - CloudWatch dashboards
   - Alarms for CPU/Memory
   - Log aggregation

4. **Security Setup**
   - Review security groups
   - Enable CloudTrail
   - Configure VPC Flow Logs

5. **Performance Optimization**
   - CloudFront caching rules
   - Database connection pooling
   - ECS auto-scaling policies

## 📊 Monitoring URLs

- **CloudWatch Dashboard**: AWS Console → CloudWatch → FreightMind-production
- **ECS Service**: AWS Console → ECS → freightmind-cluster
- **Load Balancer**: AWS Console → EC2 → Load Balancers
- **Database**: AWS Console → RDS → production-freightmind-db

## 🆘 Quick Troubleshooting

### Service Not Starting
```bash
aws ecs describe-services --cluster freightmind-cluster --services freightmind-service
aws logs filter-log-events --log-group-name /ecs/production-freightmind --start-time $(date -d '10 minutes ago' +%s)000
```

### Database Connection Issues
```bash
aws rds describe-db-instances --db-instance-identifier production-freightmind-db
```

### Frontend Not Loading
```bash
aws s3 ls s3://your-frontend-bucket
aws cloudfront get-distribution --id your-distribution-id
```

---

**Your FreightMind application will be production-ready on AWS with enterprise infrastructure!**