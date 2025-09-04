#!/bin/bash

# FreightMind Complete Production Deployment Script
# Deploys full stack application to AWS with infrastructure setup

set -e

# Configuration
ENVIRONMENT=${1:-"production"}
AWS_REGION=${2:-"us-east-1"}
DOMAIN_NAME=${3:-"freightmind.com"}
DB_PASSWORD=${4}

if [ -z "$DB_PASSWORD" ]; then
    echo "❌ Database password required. Usage: ./deploy-production.sh production us-east-1 freightmind.com YOUR_DB_PASSWORD"
    exit 1
fi

echo "🚀 FreightMind Complete Production Deployment Starting..."
echo "   Environment: $ENVIRONMENT"
echo "   Region: $AWS_REGION"
echo "   Domain: $DOMAIN_NAME"

# Check dependencies
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI not found. Please install AWS CLI first."
    exit 1
fi

if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Please install Docker first."
    exit 1
fi

# Step 1: Deploy Infrastructure
echo "🏗️  Step 1: Deploying AWS Infrastructure..."
aws cloudformation deploy \
    --template-file infrastructure/cloudformation-template.yml \
    --stack-name freightmind-${ENVIRONMENT} \
    --parameter-overrides \
        Environment=${ENVIRONMENT} \
        DomainName=${DOMAIN_NAME} \
        DatabasePassword=${DB_PASSWORD} \
    --capabilities CAPABILITY_IAM \
    --region ${AWS_REGION}

# Get infrastructure outputs
echo "📋 Getting infrastructure details..."
VPC_ID=$(aws cloudformation describe-stacks \
    --stack-name freightmind-${ENVIRONMENT} \
    --query 'Stacks[0].Outputs[?OutputKey==`VPCId`].OutputValue' \
    --output text --region ${AWS_REGION})

DB_ENDPOINT=$(aws cloudformation describe-stacks \
    --stack-name freightmind-${ENVIRONMENT} \
    --query 'Stacks[0].Outputs[?OutputKey==`DatabaseEndpoint`].OutputValue' \
    --output text --region ${AWS_REGION})

ALB_DNS=$(aws cloudformation describe-stacks \
    --stack-name freightmind-${ENVIRONMENT} \
    --query 'Stacks[0].Outputs[?OutputKey==`LoadBalancerDNS`].OutputValue' \
    --output text --region ${AWS_REGION})

ECS_CLUSTER=$(aws cloudformation describe-stacks \
    --stack-name freightmind-${ENVIRONMENT} \
    --query 'Stacks[0].Outputs[?OutputKey==`ECSClusterName`].OutputValue' \
    --output text --region ${AWS_REGION})

S3_BUCKET=$(aws cloudformation describe-stacks \
    --stack-name freightmind-${ENVIRONMENT} \
    --query 'Stacks[0].Outputs[?OutputKey==`S3BucketName`].OutputValue' \
    --output text --region ${AWS_REGION})

CLOUDFRONT_DOMAIN=$(aws cloudformation describe-stacks \
    --stack-name freightmind-${ENVIRONMENT} \
    --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDomainName`].OutputValue' \
    --output text --region ${AWS_REGION})

echo "✅ Infrastructure deployed successfully!"
echo "   VPC ID: $VPC_ID"
echo "   Database: $DB_ENDPOINT"
echo "   Load Balancer: $ALB_DNS"
echo "   ECS Cluster: $ECS_CLUSTER"
echo "   S3 Bucket: $S3_BUCKET"
echo "   CloudFront: $CLOUDFRONT_DOMAIN"

# Step 2: Store Environment Variables in Parameter Store
echo "🔐 Step 2: Setting up environment variables..."
DATABASE_URL="postgresql://postgres:${DB_PASSWORD}@${DB_ENDPOINT}:5432/freightmind"

aws ssm put-parameter \
    --name "/freightmind/database-url" \
    --value "$DATABASE_URL" \
    --type "SecureString" \
    --overwrite \
    --region ${AWS_REGION}

aws ssm put-parameter \
    --name "/freightmind/session-secret" \
    --value "$(openssl rand -base64 32)" \
    --type "SecureString" \
    --overwrite \
    --region ${AWS_REGION}

echo "✅ Environment variables configured in Parameter Store"

# Step 3: Run Database Migrations
echo "🗄️  Step 3: Setting up database..."
export DATABASE_URL="$DATABASE_URL"
npm run db:push
npm run db:seed

echo "✅ Database setup complete"

# Step 4: Deploy Backend
echo "🚀 Step 4: Deploying backend to ECS..."
chmod +x aws-backend-deploy.sh
./aws-backend-deploy.sh ecs ${AWS_REGION} ${ENVIRONMENT}

# Create ECS Service
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_URI="$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/freightmind-backend"

# Get subnet IDs
SUBNET_IDS=$(aws ec2 describe-subnets \
    --filters "Name=vpc-id,Values=$VPC_ID" "Name=tag:Name,Values=*public*" \
    --query 'Subnets[].SubnetId' \
    --output text --region ${AWS_REGION})

SECURITY_GROUP_ID=$(aws ec2 describe-security-groups \
    --filters "Name=vpc-id,Values=$VPC_ID" "Name=group-name,Values=*ECS*" \
    --query 'SecurityGroups[0].GroupId' \
    --output text --region ${AWS_REGION})

TARGET_GROUP_ARN=$(aws elbv2 describe-target-groups \
    --names "${ENVIRONMENT}-freightmind-tg" \
    --query 'TargetGroups[0].TargetGroupArn' \
    --output text --region ${AWS_REGION})

# Create ECS Service
aws ecs create-service \
    --cluster ${ECS_CLUSTER} \
    --service-name freightmind-service \
    --task-definition freightmind-backend:1 \
    --desired-count 2 \
    --launch-type FARGATE \
    --network-configuration "awsvpcConfiguration={subnets=[${SUBNET_IDS// /,}],securityGroups=[$SECURITY_GROUP_ID],assignPublicIp=ENABLED}" \
    --load-balancers "targetGroupArn=$TARGET_GROUP_ARN,containerName=freightmind-backend,containerPort=5000" \
    --region ${AWS_REGION}

echo "✅ Backend service deployed"

# Step 5: Deploy Frontend
echo "🌐 Step 5: Deploying frontend..."
export VITE_API_BASE_URL="https://${ALB_DNS}"
chmod +x aws-deploy.sh
./aws-deploy.sh ${S3_BUCKET} "" ${AWS_REGION} ${ENVIRONMENT}

echo "✅ Frontend deployed"

# Step 6: Setup Monitoring
echo "📊 Step 6: Setting up monitoring and alerts..."

# Create CloudWatch Dashboard
cat > dashboard.json << EOF
{
  "widgets": [
    {
      "type": "metric",
      "properties": {
        "metrics": [
          ["AWS/ECS", "CPUUtilization", "ServiceName", "freightmind-service", "ClusterName", "${ECS_CLUSTER}"],
          [".", "MemoryUtilization", ".", ".", ".", "."]
        ],
        "period": 300,
        "stat": "Average",
        "region": "${AWS_REGION}",
        "title": "ECS Service Metrics"
      }
    },
    {
      "type": "metric",
      "properties": {
        "metrics": [
          ["AWS/ApplicationELB", "RequestCount", "LoadBalancer", "${ALB_DNS}"],
          [".", "TargetResponseTime", ".", "."]
        ],
        "period": 300,
        "stat": "Sum",
        "region": "${AWS_REGION}",
        "title": "Load Balancer Metrics"
      }
    }
  ]
}
EOF

aws cloudwatch put-dashboard \
    --dashboard-name "FreightMind-${ENVIRONMENT}" \
    --dashboard-body file://dashboard.json \
    --region ${AWS_REGION}

# Create CloudWatch Alarms
aws cloudwatch put-metric-alarm \
    --alarm-name "FreightMind-HighCPU-${ENVIRONMENT}" \
    --alarm-description "FreightMind high CPU usage" \
    --metric-name CPUUtilization \
    --namespace AWS/ECS \
    --statistic Average \
    --period 300 \
    --threshold 80 \
    --comparison-operator GreaterThanThreshold \
    --evaluation-periods 2 \
    --region ${AWS_REGION}

echo "✅ Monitoring setup complete"

# Final Summary
echo ""
echo "🎉 FreightMind Production Deployment Complete!"
echo ""
echo "📋 Deployment Summary:"
echo "   Frontend URL: https://${CLOUDFRONT_DOMAIN}"
echo "   API URL: https://${ALB_DNS}"
echo "   Database: ${DB_ENDPOINT}"
echo "   ECS Cluster: ${ECS_CLUSTER}"
echo ""
echo "🔧 Next Steps:"
echo "1. Set up custom domain and SSL certificate"
echo "2. Configure Route 53 DNS records"
echo "3. Set up backup and disaster recovery"
echo "4. Configure auto-scaling policies"
echo "5. Set up CI/CD pipeline"
echo ""
echo "🔐 Environment Variables:"
echo "   All secrets are stored in AWS Parameter Store under /freightmind/"
echo "   Database URL: /freightmind/database-url"
echo "   Session Secret: /freightmind/session-secret"
echo ""
echo "📊 Monitoring:"
echo "   CloudWatch Dashboard: FreightMind-${ENVIRONMENT}"
echo "   Log Group: /ecs/${ENVIRONMENT}-freightmind"
echo ""

# Clean up temporary files
rm -f dashboard.json task-definition.json

echo "✅ All done! Your FreightMind application is now running in production on AWS!"