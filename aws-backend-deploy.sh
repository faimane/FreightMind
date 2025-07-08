#!/bin/bash

# FreightMind Production Backend Deployment Script for AWS
# Supports ECS, Elastic Beanstalk, and Lambda deployment options

set -e

# Configuration
DEPLOYMENT_METHOD=${1:-"ecs"}
AWS_REGION=${2:-"us-east-1"}
APP_NAME="freightmind-backend"
ENV=${3:-"production"}

echo "🚀 FreightMind Backend AWS Deployment Starting..."
echo "   Method: $DEPLOYMENT_METHOD"
echo "   Region: $AWS_REGION"
echo "   Environment: $ENV"

# Check dependencies
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI not found. Install with: curl 'https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip' -o 'awscliv2.zip' && unzip awscliv2.zip && sudo ./aws/install"
    exit 1
fi

if ! command -v docker &> /dev/null && [[ "$DEPLOYMENT_METHOD" == "ecs" ]]; then
    echo "❌ Docker not found. Install Docker for ECS deployment."
    exit 1
fi

# Create production environment file
echo "📝 Creating production environment configuration..."
cat > .env.production << 'EOF'
NODE_ENV=production
PORT=5000
DATABASE_URL=${DATABASE_URL}
SESSION_SECRET=${SESSION_SECRET}
GOOGLE_MAPS_API_KEY=${GOOGLE_MAPS_API_KEY}
FIREBASE_SERVICE_ACCOUNT=${FIREBASE_SERVICE_ACCOUNT}
STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
PAYPAL_CLIENT_ID=${PAYPAL_CLIENT_ID}
ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
AWS_REGION=${AWS_REGION}
CORS_ORIGIN=https://your-frontend-domain.com
LOG_LEVEL=info
EOF

# Create Dockerfile for production
echo "🐳 Creating optimized production Dockerfile..."
cat > Dockerfile.production << 'EOF'
# Multi-stage build for optimized production deployment
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY server/ ./server/
COPY shared/ ./shared/
COPY db/ ./db/
COPY drizzle.config.ts ./

# Build the application
RUN npm run build

# Production stage
FROM node:20-alpine AS production

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create app user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S freightmind -u 1001

WORKDIR /app

# Copy built application
COPY --from=builder --chown=freightmind:nodejs /app/dist ./dist
COPY --from=builder --chown=freightmind:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=freightmind:nodejs /app/package.json ./

# Create logs directory
RUN mkdir -p logs && chown freightmind:nodejs logs

USER freightmind

EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/index.js"]
EOF

# Deploy based on method
case $DEPLOYMENT_METHOD in
  "ecs")
    echo "📦 Deploying to Amazon ECS with Fargate..."
    
    # Build and tag image
    docker build -f Dockerfile.production -t $APP_NAME:latest .
    
    # Get AWS account ID
    ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
    ECR_URI="$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$APP_NAME"
    
    # Create ECR repository if it doesn't exist
    aws ecr describe-repositories --repository-names $APP_NAME --region $AWS_REGION 2>/dev/null || \
    aws ecr create-repository --repository-name $APP_NAME --region $AWS_REGION
    
    # Login to ECR
    aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_URI
    
    # Tag and push image
    docker tag $APP_NAME:latest $ECR_URI:latest
    docker push $ECR_URI:latest
    
    # Create task definition
    cat > task-definition.json << EOF
{
  "family": "$APP_NAME",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "1024",
  "memory": "2048",
  "executionRoleArn": "arn:aws:iam::$ACCOUNT_ID:role/ecsTaskExecutionRole",
  "taskRoleArn": "arn:aws:iam::$ACCOUNT_ID:role/ecsTaskRole",
  "containerDefinitions": [
    {
      "name": "$APP_NAME",
      "image": "$ECR_URI:latest",
      "essential": true,
      "portMappings": [
        {
          "containerPort": 5000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {"name": "NODE_ENV", "value": "production"},
        {"name": "PORT", "value": "5000"}
      ],
      "secrets": [
        {"name": "DATABASE_URL", "valueFrom": "/freightmind/database-url"},
        {"name": "SESSION_SECRET", "valueFrom": "/freightmind/session-secret"},
        {"name": "GOOGLE_MAPS_API_KEY", "valueFrom": "/freightmind/google-maps-key"}
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/$APP_NAME",
          "awslogs-region": "$AWS_REGION",
          "awslogs-stream-prefix": "ecs"
        }
      },
      "healthCheck": {
        "command": ["CMD-SHELL", "curl -f http://localhost:5000/health || exit 1"],
        "interval": 30,
        "timeout": 5,
        "retries": 3,
        "startPeriod": 60
      }
    }
  ]
}
EOF
    
    # Register task definition
    aws ecs register-task-definition --cli-input-json file://task-definition.json --region $AWS_REGION
    
    echo "✅ ECS deployment complete!"
    echo "📋 Next steps:"
    echo "1. Create ECS cluster: aws ecs create-cluster --cluster-name freightmind-cluster"
    echo "2. Create service: aws ecs create-service --cluster freightmind-cluster --service-name freightmind-service --task-definition $APP_NAME:1 --desired-count 1 --launch-type FARGATE"
    echo "3. Configure Application Load Balancer"
    echo "4. Set up auto-scaling policies"
    ;;
    
  "beanstalk")
    echo "📦 Deploying to Elastic Beanstalk..."
    
    # Create .elasticbeanstalk config
    mkdir -p .elasticbeanstalk
    cat > .elasticbeanstalk/config.yml << EOF
branch-defaults:
  main:
    environment: freightmind-env
global:
  application_name: $APP_NAME
  default_ec2_keyname: null
  default_platform: Docker running on 64bit Amazon Linux 2
  default_region: $AWS_REGION
  include_git_submodules: true
  instance_profile: null
  platform_name: null
  platform_version: null
  profile: default
  sc: git
  workspace_type: Application
EOF
    
    # Create Dockerrun.aws.json for Beanstalk
    cat > Dockerrun.aws.json << 'EOF'
{
  "AWSEBDockerrunVersion": "1",
  "Image": {
    "Name": "freightmind-backend",
    "Update": "true"
  },
  "Ports": [
    {
      "ContainerPort": "5000"
    }
  ],
  "Volumes": [],
  "Logging": "/var/log/nginx"
}
EOF
    
    # Deploy to Beanstalk
    if ! command -v eb &> /dev/null; then
        echo "Installing EB CLI..."
        pip install awsebcli
    fi
    
    eb init $APP_NAME --platform docker --region $AWS_REGION
    eb create freightmind-env --instance-type t3.medium --cname freightmind-api
    
    echo "✅ Elastic Beanstalk deployment complete!"
    ;;
    
  "lambda")
    echo "⚡ Deploying to AWS Lambda..."
    
    # Install serverless framework
    if ! command -v serverless &> /dev/null; then
        npm install -g serverless
    fi
    
    # Install dependencies
    npm install serverless-http serverless-offline
    
    # Create Lambda handler
    cat > lambda.js << 'EOF'
const serverless = require('serverless-http');
const app = require('./dist/index.js');

module.exports.handler = serverless(app);
EOF
    
    # Create serverless.yml
    cat > serverless.yml << EOF
service: freightmind-backend

provider:
  name: aws
  runtime: nodejs20.x
  region: $AWS_REGION
  memorySize: 1024
  timeout: 30
  environment:
    NODE_ENV: production
  httpApi:
    cors: true

functions:
  app:
    handler: lambda.handler
    events:
      - httpApi:
          path: /{proxy+}
          method: ANY
      - httpApi:
          path: /
          method: ANY

plugins:
  - serverless-offline

custom:
  serverless-offline:
    httpPort: 5000
EOF
    
    # Deploy to Lambda
    serverless deploy
    
    echo "✅ Lambda deployment complete!"
    ;;
    
  *)
    echo "❌ Invalid deployment method. Use: ecs, beanstalk, or lambda"
    exit 1
    ;;
esac

echo ""
echo "🎉 Backend deployment completed successfully!"
echo "📝 Important next steps:"
echo "1. Configure environment variables in AWS Parameter Store"
echo "2. Set up RDS database and update connection string"
echo "3. Configure CloudWatch logging and monitoring"
echo "4. Set up SSL certificate and custom domain"
echo "5. Configure auto-scaling and health checks"
echo "6. Update frontend API endpoints"
