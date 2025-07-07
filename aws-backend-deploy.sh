#!/bin/bash

# FreightMind Backend Deployment Script for AWS EC2/ECS
# This deploys your Express.js API server

set -e

echo "🚀 FreightMind Backend Deployment for AWS..."

# Create backend deployment package
echo "📦 Preparing backend files..."
mkdir -p backend-deploy
cp -r server backend-deploy/
cp -r db backend-deploy/
cp -r shared backend-deploy/
cp package.json backend-deploy/
cp .env backend-deploy/ || echo "⚠️  .env not found - remember to set environment variables on server"

# Create production package.json for backend
cat > backend-deploy/package.json << EOF
{
  "name": "freightmind-backend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node server/index.js",
    "build": "echo 'Backend ready'",
    "install-production": "npm ci --only=production"
  },
  "dependencies": {
    "express": "^4.19.2",
    "drizzle-orm": "^0.33.0",
    "pg": "^8.12.0",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "express-session": "^1.18.0",
    "connect-pg-simple": "^9.0.1",
    "bcryptjs": "^2.4.3",
    "zod": "^3.23.8"
  }
}
EOF

# Create Dockerfile for containerized deployment
cat > backend-deploy/Dockerfile << EOF
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./
RUN npm ci --only=production

# Copy application code
COPY . .

# Expose port
EXPOSE 5000

# Set environment
ENV NODE_ENV=production
ENV PORT=5000

# Start application
CMD ["npm", "start"]
EOF

# Create docker-compose for local testing
cat > backend-deploy/docker-compose.yml << EOF
version: '3.8'
services:
  freightmind-api:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=\${DATABASE_URL}
      - SESSION_SECRET=\${SESSION_SECRET}
      - GOOGLE_MAPS_API_KEY=\${GOOGLE_MAPS_API_KEY}
    depends_on:
      - postgres
      
  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=freightmind
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
EOF

echo "✅ Backend deployment package created in backend-deploy/"
echo ""
echo "📋 Backend Deployment Options:"
echo ""
echo "1️⃣  AWS EC2:"
echo "   - Upload backend-deploy/ to your EC2 instance"
echo "   - Run: npm install && npm start"
echo ""
echo "2️⃣  AWS ECS (Docker):"
echo "   - Build: docker build -t freightmind-backend ."
echo "   - Push to ECR and deploy via ECS"
echo ""
echo "3️⃣  AWS Lambda (Serverless):"
echo "   - Use serverless framework or AWS SAM"
echo "   - Convert Express app to Lambda handlers"
echo ""
echo "🔧 Required Environment Variables:"
echo "   - DATABASE_URL (RDS PostgreSQL)"
echo "   - SESSION_SECRET"
echo "   - GOOGLE_MAPS_API_KEY"
echo "   - ANTHROPIC_API_KEY (optional)"