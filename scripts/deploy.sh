#!/bin/bash

# FreightMind AWS Deployment Script
# Usage: ./scripts/deploy.sh [environment]

set -e

ENVIRONMENT=${1:-production}
PROJECT_NAME="freightmind"
AWS_REGION="us-east-1"

echo "🚀 Starting FreightMind deployment to AWS ($ENVIRONMENT)..."

# Check required tools
command -v aws >/dev/null 2>&1 || { echo ❌ "AWS CLI not found. Please install it first." >&2; exit 1; }
command -v docker >/dev/null 2>&1 || { echo ❌ "Docker not found. Please install it first." >&2; exit 1; }

# Set AWS region
aws configure set region $AWS_REGION

# Get AWS account ID
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
echo "📋 AWS Account ID: $ACCOUNT_ID"

# Check if infrastructure exists
if ! aws cloudformation describe-stacks --stack-name "$PROJECT_NAME-infrastructure" >/dev/null 2>&1; then
    echo "🏗️  Creating infrastructure stack..."
    read -s -p "Enter RDS password: " DB_PASSWORD
    echo
    
    aws cloudformation create-stack \
        --stack-name "$PROJECT_NAME-infrastructure" \
        --template-body file://.aws/cloudformation-infrastructure.yml \
        --parameters ParameterKey=ProjectName,ParameterValue=$PROJECT_NAME \
                     ParameterKey=Environment,ParameterValue=$ENVIRONMENT \
                     ParameterKey=DBPassword,ParameterValue=$DB_PASSWORD \
        --capabilities CAPABILITY_IAM
    
    echo "⏳ Waiting for infrastructure stack creation..."
    aws cloudformation wait stack-create-complete --stack-name "$PROJECT_NAME-infrastructure"
    echo "✅ Infrastructure stack created successfully!"
else
    echo "✅ Infrastructure stack already exists"
fi

# Get ECR repository URI
ECR_URI=$(aws ecr describe-repositories --repository-names "$PROJECT_NAME-app" --query 'repositories[0].repositoryUri' --output text)
echo "📦 ECR Repository: $ECR_URI"

# Login to ECR
echo "🔐 Logging into ECR..."
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_URI

# Build and push Docker image
echo "🐳 Building Docker image..."
IMAGE_TAG=$(git rev-parse HEAD 2>/dev/null || date +%s)
docker build -t $ECR_URI:$IMAGE_TAG -t $ECR_URI:latest -f Dockerfile.production .

echo "📤 Pushing Docker image..."
docker push $ECR_URI:$IMAGE_TAG
docker push $ECR_URI:latest

# Update task definition with new image
echo "📝 Updating task definition..."
sed "s|ACCOUNT_ID|$ACCOUNT_ID|g" .aws/task-definition.json > /tmp/task-definition-updated.json

# Register new task definition
aws ecs register-task-definition --cli-input-json file:///tmp/task-definition-updated.json

# Update ECS service
echo "🔄 Updating ECS service..."
aws ecs update-service \
    --cluster "$PROJECT_NAME-cluster" \
    --service "$PROJECT_NAME-service" \
    --task-definition "$PROJECT_NAME-task" \
    --force-new-deployment

echo "⏳ Waiting for service update to complete..."
aws ecs wait services-stable \
    --cluster "$PROJECT_NAME-cluster" \
    --services "$PROJECT_NAME-service"

# Get load balancer DNS
ALB_DNS=$(aws cloudformation describe-stacks \
    --stack-name "$PROJECT_NAME-infrastructure" \
    --query 'Stacks[0].Outputs[?OutputKey==`LoadBalancerDNS`].OutputValue' \
    --output text)

echo "✅ Deployment completed successfully!"
echo "🌐 Application URL: http://$ALB_DNS"
echo "📊 You can check the deployment status at: https://console.aws.amazon.com/ecs"

# Cleanup
rm -f /tmp/task-definition-updated.json

echo "🎉 FreightMind is now running on AWS!"