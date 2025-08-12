#!/bin/bash

# =====================================================
# FreightMind Universal Deployment Script
# =====================================================
# Supports: AWS (S3, EC2, ELB, CloudFront), Local, Docker
# Version: 2.0.0
# =====================================================

set -euo pipefail

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="freightmind"
ENVIRONMENT="${ENVIRONMENT:-production}"
DEPLOYMENT_TYPE="${1:-help}"
AWS_REGION="${AWS_REGION:-us-east-1}"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)

# Helper functions
log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
log_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }
log_header() { 
    echo ""
    echo -e "${CYAN}========================================${NC}"
    echo -e "${CYAN}$1${NC}"
    echo -e "${CYAN}========================================${NC}"
}

# Check prerequisites
check_prerequisites() {
    log_header "Checking Prerequisites"
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed"
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        log_error "npm is not installed"
    fi
    
    log_success "Basic prerequisites met"
}

# Build application
build_application() {
    log_header "Building FreightMind Application"
    
    # Install dependencies
    log_info "Installing dependencies..."
    npm install --production=false
    
    # Build frontend
    log_info "Building frontend..."
    npm run build
    
    # Run database migrations
    if [ -f "drizzle.config.ts" ]; then
        log_info "Running database migrations..."
        npm run db:push || log_warning "Database migration skipped"
    fi
    
    log_success "Application built successfully"
}

# Local deployment
deploy_local() {
    log_header "Local Development Deployment"
    
    check_prerequisites
    build_application
    
    log_info "Starting local development server..."
    npm run dev
}

# Docker deployment
deploy_docker() {
    log_header "Docker Deployment"
    
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed"
    fi
    
    log_info "Building Docker image..."
    docker build -t ${APP_NAME}:${TIMESTAMP} .
    
    log_info "Running Docker container..."
    docker run -d \
        --name ${APP_NAME}-${ENVIRONMENT} \
        -p 5000:5000 \
        --env-file .env \
        --restart unless-stopped \
        ${APP_NAME}:${TIMESTAMP}
    
    log_success "Docker deployment complete"
    echo "Access at: http://localhost:5000"
}

# AWS Complete Deployment
deploy_aws() {
    log_header "AWS Production Deployment"
    
    # Check AWS CLI
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI is not installed. Please install: https://aws.amazon.com/cli/"
    fi
    
    # Check AWS credentials
    if ! aws sts get-caller-identity &> /dev/null; then
        log_error "AWS credentials not configured. Run: aws configure"
    fi
    
    check_prerequisites
    build_application
    
    # Deploy components
    case "${2:-all}" in
        s3)
            deploy_s3
            ;;
        ec2)
            deploy_ec2
            ;;
        cloudfront)
            deploy_cloudfront
            ;;
        all)
            deploy_s3
            deploy_ec2
            setup_load_balancer
            deploy_cloudfront
            ;;
        *)
            log_error "Unknown AWS deployment type: ${2}"
            ;;
    esac
    
    log_header "Deployment Summary"
    echo -e "${GREEN}Deployment completed successfully!${NC}"
    echo ""
    echo "Resources created:"
    echo "- S3 Bucket: ${APP_NAME}-${ENVIRONMENT}-static"
    echo "- EC2 Instances: Running with Elastic IP"
    echo "- Load Balancer: ${APP_NAME}-${ENVIRONMENT}-alb"
    echo "- CloudFront: Distribution active"
    echo ""
    echo "Access your application:"
    echo "- CloudFront: https://your-distribution.cloudfront.net"
    echo "- Load Balancer: http://your-alb.elb.amazonaws.com"
}

# Deploy to S3
deploy_s3() {
    log_info "Deploying static assets to S3..."
    
    local BUCKET_NAME="${APP_NAME}-${ENVIRONMENT}-static"
    
    # Create bucket if doesn't exist
    if ! aws s3api head-bucket --bucket "$BUCKET_NAME" 2>/dev/null; then
        log_info "Creating S3 bucket: $BUCKET_NAME"
        
        if [ "$AWS_REGION" = "us-east-1" ]; then
            aws s3api create-bucket --bucket "$BUCKET_NAME" --region "$AWS_REGION"
        else
            aws s3api create-bucket \
                --bucket "$BUCKET_NAME" \
                --region "$AWS_REGION" \
                --create-bucket-configuration LocationConstraint="$AWS_REGION"
        fi
        
        # Enable static website hosting
        aws s3 website "s3://$BUCKET_NAME" \
            --index-document index.html \
            --error-document error.html
        
        # Set bucket policy
        cat > /tmp/bucket-policy.json <<EOF
{
    "Version": "2012-10-17",
    "Statement": [{
        "Sid": "PublicReadGetObject",
        "Effect": "Allow",
        "Principal": "*",
        "Action": "s3:GetObject",
        "Resource": "arn:aws:s3:::${BUCKET_NAME}/*"
    }]
}
EOF
        aws s3api put-bucket-policy --bucket "$BUCKET_NAME" --policy file:///tmp/bucket-policy.json
    fi
    
    # Upload files with proper caching
    if [ -d "dist/public" ]; then
        # HTML files - no cache
        aws s3 sync dist/public "s3://$BUCKET_NAME/" \
            --exclude "*" --include "*.html" \
            --cache-control "no-cache, no-store, must-revalidate" \
            --delete
        
        # Static assets - long cache
        aws s3 sync dist/public "s3://$BUCKET_NAME/" \
            --exclude "*.html" --exclude "*.json" \
            --cache-control "max-age=31536000, immutable" \
            --delete
        
        # JSON files - short cache
        aws s3 sync dist/public "s3://$BUCKET_NAME/" \
            --exclude "*" --include "*.json" \
            --cache-control "max-age=300" \
            --delete
    else
        log_warning "dist/public not found, skipping S3 upload"
    fi
    
    log_success "S3 deployment complete"
    echo "S3 URL: http://$BUCKET_NAME.s3-website-$AWS_REGION.amazonaws.com"
}

# Deploy to EC2
deploy_ec2() {
    log_info "Deploying to EC2..."
    
    local INSTANCE_TYPE="${INSTANCE_TYPE:-t3.medium}"
    local KEY_NAME="${KEY_NAME:-$APP_NAME-key}"
    local AMI_ID="${AMI_ID:-ami-0c02fb55731490381}"
    
    # Create security group
    local SG_NAME="${APP_NAME}-${ENVIRONMENT}-sg"
    local SG_ID=$(aws ec2 describe-security-groups \
        --filters "Name=group-name,Values=$SG_NAME" \
        --query "SecurityGroups[0].GroupId" \
        --output text 2>/dev/null || echo "")
    
    if [ -z "$SG_ID" ] || [ "$SG_ID" == "None" ]; then
        log_info "Creating security group..."
        SG_ID=$(aws ec2 create-security-group \
            --group-name "$SG_NAME" \
            --description "FreightMind $ENVIRONMENT security group" \
            --output text)
        
        # Add rules
        aws ec2 authorize-security-group-ingress --group-id "$SG_ID" \
            --protocol tcp --port 22 --cidr 0.0.0.0/0
        aws ec2 authorize-security-group-ingress --group-id "$SG_ID" \
            --protocol tcp --port 80 --cidr 0.0.0.0/0
        aws ec2 authorize-security-group-ingress --group-id "$SG_ID" \
            --protocol tcp --port 443 --cidr 0.0.0.0/0
        aws ec2 authorize-security-group-ingress --group-id "$SG_ID" \
            --protocol tcp --port 5000 --cidr 0.0.0.0/0
    fi
    
    # Create user data script
    cat > /tmp/user-data.sh <<'USERDATA'
#!/bin/bash
yum update -y
yum install -y git nodejs npm postgresql15

# Install PM2
npm install -g pm2

# Setup application
cd /opt
git clone https://github.com/yourusername/freightmind.git || true
cd freightmind
npm install --production

# Start with PM2
pm2 start npm --name freightmind -- start
pm2 save
pm2 startup systemd
USERDATA
    
    # Launch instance
    log_info "Launching EC2 instance..."
    local INSTANCE_ID=$(aws ec2 run-instances \
        --image-id "$AMI_ID" \
        --instance-type "$INSTANCE_TYPE" \
        --key-name "$KEY_NAME" \
        --security-group-ids "$SG_ID" \
        --user-data file:///tmp/user-data.sh \
        --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=${APP_NAME}-${ENVIRONMENT}}]" \
        --query "Instances[0].InstanceId" \
        --output text)
    
    log_info "Instance ID: $INSTANCE_ID"
    
    # Wait for instance
    aws ec2 wait instance-running --instance-ids "$INSTANCE_ID"
    
    # Allocate Elastic IP
    log_info "Allocating Elastic IP..."
    local EIP_ALLOC=$(aws ec2 allocate-address --domain vpc --query "AllocationId" --output text)
    aws ec2 associate-address --instance-id "$INSTANCE_ID" --allocation-id "$EIP_ALLOC"
    
    local PUBLIC_IP=$(aws ec2 describe-addresses \
        --allocation-ids "$EIP_ALLOC" \
        --query "Addresses[0].PublicIp" \
        --output text)
    
    log_success "EC2 deployment complete"
    echo "EC2 Elastic IP: $PUBLIC_IP"
}

# Setup Load Balancer
setup_load_balancer() {
    log_info "Setting up Application Load Balancer..."
    
    local ALB_NAME="${APP_NAME}-${ENVIRONMENT}-alb"
    local TG_NAME="${APP_NAME}-${ENVIRONMENT}-tg"
    
    # Get VPC
    local VPC_ID=$(aws ec2 describe-vpcs \
        --filters "Name=isDefault,Values=true" \
        --query "Vpcs[0].VpcId" \
        --output text)
    
    # Get subnets
    local SUBNET_IDS=$(aws ec2 describe-subnets \
        --filters "Name=vpc-id,Values=$VPC_ID" \
        --query "Subnets[*].SubnetId" \
        --output text | tr '\t' ' ')
    
    # Create target group
    local TG_ARN=$(aws elbv2 create-target-group \
        --name "$TG_NAME" \
        --protocol HTTP \
        --port 5000 \
        --vpc-id "$VPC_ID" \
        --health-check-path "/api/health" \
        --query "TargetGroups[0].TargetGroupArn" \
        --output text 2>/dev/null || \
        aws elbv2 describe-target-groups \
            --names "$TG_NAME" \
            --query "TargetGroups[0].TargetGroupArn" \
            --output text)
    
    # Create load balancer
    local ALB_ARN=$(aws elbv2 create-load-balancer \
        --name "$ALB_NAME" \
        --subnets $SUBNET_IDS \
        --query "LoadBalancers[0].LoadBalancerArn" \
        --output text 2>/dev/null || \
        aws elbv2 describe-load-balancers \
            --names "$ALB_NAME" \
            --query "LoadBalancers[0].LoadBalancerArn" \
            --output text)
    
    # Create listener
    aws elbv2 create-listener \
        --load-balancer-arn "$ALB_ARN" \
        --protocol HTTP \
        --port 80 \
        --default-actions Type=forward,TargetGroupArn="$TG_ARN" \
        2>/dev/null || true
    
    local ALB_DNS=$(aws elbv2 describe-load-balancers \
        --load-balancer-arns "$ALB_ARN" \
        --query "LoadBalancers[0].DNSName" \
        --output text)
    
    log_success "Load Balancer ready"
    echo "ALB DNS: $ALB_DNS"
}

# Deploy CloudFront
deploy_cloudfront() {
    log_info "Setting up CloudFront distribution..."
    
    # Use existing cloudfront-config.json if available
    if [ -f "cloudfront-config.json" ]; then
        local DIST_ID=$(aws cloudfront create-distribution \
            --distribution-config file://cloudfront-config.json \
            --query "Distribution.Id" \
            --output text 2>/dev/null || echo "existing")
        
        if [ "$DIST_ID" != "existing" ]; then
            log_success "CloudFront distribution created: $DIST_ID"
        else
            log_info "Using existing CloudFront distribution"
        fi
    else
        log_warning "cloudfront-config.json not found, skipping CloudFront"
    fi
}

# Quick deployment (Simplified)
deploy_quick() {
    log_header "Quick Deployment"
    
    check_prerequisites
    build_application
    
    log_info "Starting production server..."
    NODE_ENV=production npm start
}

# Show help
show_help() {
    cat << EOF
${CYAN}FreightMind Deployment Script${NC}

Usage: ./deploy.sh [command] [options]

Commands:
  ${GREEN}local${NC}          Start local development server
  ${GREEN}docker${NC}         Deploy using Docker
  ${GREEN}aws [type]${NC}     Deploy to AWS (type: all|s3|ec2|cloudfront)
  ${GREEN}quick${NC}          Quick production deployment
  ${GREEN}help${NC}           Show this help message

AWS Deployment Types:
  ${YELLOW}all${NC}            Complete AWS deployment (S3, EC2, ELB, CloudFront)
  ${YELLOW}s3${NC}             Deploy static assets to S3 only
  ${YELLOW}ec2${NC}            Deploy to EC2 instances only
  ${YELLOW}cloudfront${NC}     Setup CloudFront distribution only

Environment Variables:
  ${BLUE}ENVIRONMENT${NC}    Deployment environment (default: production)
  ${BLUE}AWS_REGION${NC}     AWS region (default: us-east-1)
  ${BLUE}INSTANCE_TYPE${NC}  EC2 instance type (default: t3.medium)
  ${BLUE}KEY_NAME${NC}       EC2 key pair name (default: freightmind-key)

Examples:
  ./deploy.sh local                    # Start local development
  ./deploy.sh docker                   # Deploy with Docker
  ./deploy.sh aws all                  # Complete AWS deployment
  ./deploy.sh aws s3                   # Deploy only to S3
  ENVIRONMENT=staging ./deploy.sh aws  # Deploy to staging

Required Secrets (Configure in .env or AWS Systems Manager):
  - DATABASE_URL          PostgreSQL connection string
  - SESSION_SECRET        Session encryption key
  - POSTMARK_API_TOKEN    Email service token
  - FREIGHTMIND_FROM_EMAIL Sender email address
  - STRIPE_SECRET_KEY     Payment processing
  - GOOGLE_MAPS_API_KEY   Maps integration
  - ANTHROPIC_API_KEY     AI services

For more information, see README.md
EOF
}

# Main execution
case "$DEPLOYMENT_TYPE" in
    local)
        deploy_local
        ;;
    docker)
        deploy_docker
        ;;
    aws)
        deploy_aws "$@"
        ;;
    quick)
        deploy_quick
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        show_help
        exit 1
        ;;
esac