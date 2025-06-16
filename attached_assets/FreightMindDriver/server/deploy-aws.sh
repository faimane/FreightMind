#!/bin/bash

# FreightMind Backend AWS Deployment Script
# Choose your deployment method: ecs, beanstalk, or lambda

DEPLOYMENT_METHOD=${1:-"beanstalk"}
AWS_REGION=${2:-"us-east-1"}
APP_NAME="freightmind-backend"

echo "🚀 Deploying FreightMind Backend to AWS using $DEPLOYMENT_METHOD..."

case $DEPLOYMENT_METHOD in
  "ecs")
    echo "📦 Building Docker image for ECS..."
    docker build -t $APP_NAME .
    
    echo "🏷️  Tagging image for ECR..."
    ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
    ECR_URI="$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$APP_NAME"
    
    echo "🔑 Logging into ECR..."
    aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_URI
    
    echo "📤 Pushing to ECR..."
    docker tag $APP_NAME:latest $ECR_URI:latest
    docker push $ECR_URI:latest
    
    echo "✅ ECS deployment complete. Update your task definition with: $ECR_URI:latest"
    ;;
    
  "beanstalk")
    echo "📦 Preparing Elastic Beanstalk deployment..."
    
    # Create .elasticbeanstalk config if it doesn't exist
    if [ ! -d ".elasticbeanstalk" ]; then
      eb init $APP_NAME --platform "Docker running on 64bit Amazon Linux 2" --region $AWS_REGION
    fi
    
    echo "🚀 Deploying to Elastic Beanstalk..."
    eb deploy
    
    echo "🔗 Getting application URL..."
    eb status | grep "CNAME"
    ;;
    
  "lambda")
    echo "⚡ Preparing Lambda deployment..."
    
    # Install serverless if not present
    if ! command -v serverless &> /dev/null; then
      npm install -g serverless
    fi
    
    # Install serverless-http for Express compatibility
    npm install serverless-http
    
    # Create lambda handler if it doesn't exist
    if [ ! -f "lambda.js" ]; then
      cat > lambda.js << 'EOF'
const serverless = require('serverless-http');
const app = require('./index');

module.exports.handler = serverless(app);
EOF
    fi
    
    # Create serverless.yml if it doesn't exist
    if [ ! -f "serverless.yml" ]; then
      cat > serverless.yml << 'EOF'
service: freightmind-backend

provider:
  name: aws
  runtime: nodejs20.x
  region: us-east-1
  environment:
    NODE_ENV: production
    DATABASE_URL: ${env:DATABASE_URL}
    SESSION_SECRET: ${env:SESSION_SECRET}

functions:
  app:
    handler: lambda.handler
    timeout: 30
    events:
      - http:
          path: /{proxy+}
          method: ANY
          cors: true
      - http:
          path: /
          method: ANY
          cors: true

plugins:
  - serverless-offline
EOF
    fi
    
    echo "🚀 Deploying to Lambda..."
    serverless deploy
    ;;
    
  *)
    echo "❌ Invalid deployment method. Use: ecs, beanstalk, or lambda"
    exit 1
    ;;
esac

echo "✅ Deployment complete!"
echo "📝 Next steps:"
echo "1. Update mobile app BASE_URL to your AWS endpoint"
echo "2. Set up your database connection"
echo "3. Configure environment variables"
echo "4. Test your API endpoints"