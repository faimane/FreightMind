# FreightMind Driver App - AWS Deployment Guide

## Prerequisites
- AWS CLI installed and configured
- Docker installed
- AWS account with appropriate permissions

## Option 1: AWS ECS with Fargate (Recommended)

### 1. Create ECR Repository
```bash
aws ecr create-repository --repository-name freightmind-backend
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
```

### 2. Build and Push Docker Image
```bash
cd server
docker build -t freightmind-backend .
docker tag freightmind-backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/freightmind-backend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/freightmind-backend:latest
```

### 3. Create ECS Task Definition
```json
{
  "family": "freightmind-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::<account-id>:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "freightmind-backend",
      "image": "<account-id>.dkr.ecr.us-east-1.amazonaws.com/freightmind-backend:latest",
      "portMappings": [
        {
          "containerPort": 80,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        },
        {
          "name": "PORT",
          "value": "80"
        }
      ],
      "secrets": [
        {
          "name": "DATABASE_URL",
          "valueFrom": "arn:aws:ssm:us-east-1:<account-id>:parameter/freightmind/database-url"
        },
        {
          "name": "SESSION_SECRET",
          "valueFrom": "arn:aws:ssm:us-east-1:<account-id>:parameter/freightmind/session-secret"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/freightmind-backend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

### 4. Create ECS Service with Application Load Balancer
- Create ALB with SSL certificate
- Target group pointing to port 80
- ECS service with desired count: 2

## Option 2: AWS Elastic Beanstalk (Simpler)

### 1. Create Application
```bash
eb init freightmind-backend --platform "Docker running on 64bit Amazon Linux 2" --region us-east-1
```

### 2. Create Environment
```bash
eb create freightmind-production --instance-type t3.micro
```

### 3. Set Environment Variables
```bash
eb setenv NODE_ENV=production PORT=80 DATABASE_URL="your-database-url" SESSION_SECRET="your-session-secret"
```

### 4. Deploy
```bash
eb deploy
```

## Option 3: AWS Lambda with API Gateway (Serverless)

### 1. Install Serverless Framework
```bash
npm install -g serverless
npm install serverless-http
```

### 2. Create serverless.yml
```yaml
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
    events:
      - http:
          path: /{proxy+}
          method: ANY
          cors: true
      - http:
          path: /
          method: ANY
          cors: true
```

### 3. Create Lambda Handler
```javascript
// lambda.js
const serverless = require('serverless-http');
const app = require('./index');

module.exports.handler = serverless(app);
```

## Database Setup (All Options)

### Using Amazon RDS PostgreSQL
1. Create RDS PostgreSQL instance
2. Configure security groups for ECS/EB access
3. Update DATABASE_URL environment variable

### Using Neon (External)
1. Create Neon database
2. Copy connection string to DATABASE_URL

## SSL Certificate
- Use AWS Certificate Manager
- Attach to Application Load Balancer
- Configure domain in Route 53

## Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Random secret for sessions
- `NODE_ENV`: production
- `PORT`: 80 (for containerized deployment)

## Estimated Costs (Monthly)
- **ECS Fargate**: $15-30 (2 tasks, t3.micro equivalent)
- **Elastic Beanstalk**: $8-20 (t3.micro instance)
- **Lambda**: $5-15 (based on usage)
- **RDS**: $15-25 (db.t3.micro)
- **ALB**: $20 (if using ECS)

## Next Steps After Deployment
1. Note your AWS backend URL (e.g., https://api.freightmind.yourdomain.com)
2. Update mobile app configuration
3. Test all API endpoints
4. Set up monitoring and alerts