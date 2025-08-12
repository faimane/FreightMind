#!/bin/bash

# FreightMind Production Deployment Script for AWS
# Deploys to: S3, EC2 with Elastic IP, Application Load Balancer, and CloudFront
# Author: FreightMind DevOps Team
# Version: 1.0.0

set -euo pipefail

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
AWS_REGION="${AWS_REGION:-us-east-1}"
APP_NAME="freightmind"
ENVIRONMENT="${ENVIRONMENT:-production}"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)

# Function to print colored messages
log_info() { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
log_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    # Check AWS CLI
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI is not installed. Please install it first."
    fi
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed. Please install it first."
    fi
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        log_warning "Docker is not installed. EC2 deployment may be limited."
    fi
    
    # Check AWS credentials
    if ! aws sts get-caller-identity &> /dev/null; then
        log_error "AWS credentials not configured. Please run 'aws configure'."
    fi
    
    log_success "All prerequisites met!"
}

# Build the application
build_application() {
    log_info "Building FreightMind application..."
    
    # Install dependencies
    npm install --production=false
    
    # Build frontend
    log_info "Building frontend..."
    npm run build
    
    # Prepare backend for deployment
    log_info "Preparing backend..."
    npm run build:server || true
    
    log_success "Application built successfully!"
}

# Deploy static assets to S3
deploy_to_s3() {
    local BUCKET_NAME="${APP_NAME}-${ENVIRONMENT}-static-${AWS_REGION}"
    
    log_info "Deploying static assets to S3..."
    
    # Create S3 bucket if it doesn't exist
    if ! aws s3api head-bucket --bucket "$BUCKET_NAME" 2>/dev/null; then
        log_info "Creating S3 bucket: $BUCKET_NAME"
        aws s3api create-bucket \
            --bucket "$BUCKET_NAME" \
            --region "$AWS_REGION" \
            $(if [ "$AWS_REGION" != "us-east-1" ]; then echo "--create-bucket-configuration LocationConstraint=$AWS_REGION"; fi)
        
        # Enable static website hosting
        aws s3 website "s3://$BUCKET_NAME" \
            --index-document index.html \
            --error-document error.html
        
        # Set bucket policy for public read
        cat > /tmp/bucket-policy.json <<EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::${BUCKET_NAME}/*"
        }
    ]
}
EOF
        aws s3api put-bucket-policy --bucket "$BUCKET_NAME" --policy file:///tmp/bucket-policy.json
    fi
    
    # Upload static files with proper cache headers
    log_info "Uploading static files to S3..."
    
    # HTML files - no cache
    aws s3 sync dist/public s3://$BUCKET_NAME/ \
        --exclude "*" \
        --include "*.html" \
        --cache-control "no-cache, no-store, must-revalidate" \
        --content-type "text/html" \
        --delete
    
    # CSS and JS files - long cache
    aws s3 sync dist/public s3://$BUCKET_NAME/ \
        --exclude "*.html" \
        --exclude "*.json" \
        --cache-control "max-age=31536000, immutable" \
        --delete
    
    # JSON files - short cache
    aws s3 sync dist/public s3://$BUCKET_NAME/ \
        --exclude "*" \
        --include "*.json" \
        --cache-control "max-age=300" \
        --delete
    
    log_success "Static assets deployed to S3!"
    echo "S3 Website URL: http://$BUCKET_NAME.s3-website-$AWS_REGION.amazonaws.com"
}

# Create or update EC2 instance
deploy_to_ec2() {
    local INSTANCE_TYPE="${INSTANCE_TYPE:-t3.medium}"
    local KEY_NAME="${KEY_NAME:-$APP_NAME-key}"
    local AMI_ID="${AMI_ID:-ami-0c02fb55731490381}" # Amazon Linux 2023
    
    log_info "Deploying to EC2..."
    
    # Create security group if it doesn't exist
    local SG_NAME="${APP_NAME}-${ENVIRONMENT}-sg"
    local SG_ID=$(aws ec2 describe-security-groups \
        --filters "Name=group-name,Values=$SG_NAME" \
        --query "SecurityGroups[0].GroupId" \
        --output text 2>/dev/null || echo "")
    
    if [ -z "$SG_ID" ] || [ "$SG_ID" == "None" ]; then
        log_info "Creating security group..."
        SG_ID=$(aws ec2 create-security-group \
            --group-name "$SG_NAME" \
            --description "Security group for FreightMind $ENVIRONMENT" \
            --output text)
        
        # Add security group rules
        aws ec2 authorize-security-group-ingress \
            --group-id "$SG_ID" \
            --protocol tcp --port 22 --cidr 0.0.0.0/0
        aws ec2 authorize-security-group-ingress \
            --group-id "$SG_ID" \
            --protocol tcp --port 80 --cidr 0.0.0.0/0
        aws ec2 authorize-security-group-ingress \
            --group-id "$SG_ID" \
            --protocol tcp --port 443 --cidr 0.0.0.0/0
        aws ec2 authorize-security-group-ingress \
            --group-id "$SG_ID" \
            --protocol tcp --port 5000 --cidr 0.0.0.0/0
    fi
    
    # Create user data script
    cat > /tmp/user-data.sh <<'EOF'
#!/bin/bash
yum update -y
yum install -y docker git nodejs npm postgresql15

# Start Docker
systemctl start docker
systemctl enable docker
usermod -a -G docker ec2-user

# Install PM2
npm install -g pm2

# Clone and setup application
cd /opt
git clone https://github.com/yourusername/freightmind.git || true
cd freightmind

# Install dependencies
npm install --production

# Setup environment variables
cat > .env <<EOL
NODE_ENV=production
DATABASE_URL=${DATABASE_URL}
SESSION_SECRET=${SESSION_SECRET}
POSTMARK_API_TOKEN=${POSTMARK_API_TOKEN}
FREIGHTMIND_FROM_EMAIL=${FREIGHTMIND_FROM_EMAIL}
STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
STRIPE_PUBLISHABLE_KEY=${STRIPE_PUBLISHABLE_KEY}
AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
AWS_REGION=${AWS_REGION}
EOL

# Start application with PM2
pm2 start npm --name "freightmind" -- start
pm2 save
pm2 startup systemd -u ec2-user --hp /home/ec2-user
EOF
    
    # Launch EC2 instance
    log_info "Launching EC2 instance..."
    local INSTANCE_ID=$(aws ec2 run-instances \
        --image-id "$AMI_ID" \
        --instance-type "$INSTANCE_TYPE" \
        --key-name "$KEY_NAME" \
        --security-group-ids "$SG_ID" \
        --user-data file:///tmp/user-data.sh \
        --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=${APP_NAME}-${ENVIRONMENT}},{Key=Environment,Value=$ENVIRONMENT}]" \
        --query "Instances[0].InstanceId" \
        --output text)
    
    log_info "EC2 Instance ID: $INSTANCE_ID"
    
    # Wait for instance to be running
    aws ec2 wait instance-running --instance-ids "$INSTANCE_ID"
    
    # Allocate and associate Elastic IP
    log_info "Allocating Elastic IP..."
    local EIP_ALLOC=$(aws ec2 allocate-address --domain vpc --query "AllocationId" --output text)
    aws ec2 associate-address --instance-id "$INSTANCE_ID" --allocation-id "$EIP_ALLOC"
    
    local PUBLIC_IP=$(aws ec2 describe-addresses --allocation-ids "$EIP_ALLOC" --query "Addresses[0].PublicIp" --output text)
    log_success "EC2 instance deployed with Elastic IP: $PUBLIC_IP"
}

# Setup Application Load Balancer
setup_load_balancer() {
    log_info "Setting up Application Load Balancer..."
    
    local ALB_NAME="${APP_NAME}-${ENVIRONMENT}-alb"
    local TARGET_GROUP_NAME="${APP_NAME}-${ENVIRONMENT}-tg"
    
    # Get VPC and Subnets
    local VPC_ID=$(aws ec2 describe-vpcs --filters "Name=isDefault,Values=true" --query "Vpcs[0].VpcId" --output text)
    local SUBNET_IDS=$(aws ec2 describe-subnets --filters "Name=vpc-id,Values=$VPC_ID" --query "Subnets[*].SubnetId" --output text | tr '\t' ',')
    
    # Create target group
    local TG_ARN=$(aws elbv2 create-target-group \
        --name "$TARGET_GROUP_NAME" \
        --protocol HTTP \
        --port 5000 \
        --vpc-id "$VPC_ID" \
        --health-check-path "/api/health" \
        --health-check-interval-seconds 30 \
        --health-check-timeout-seconds 5 \
        --healthy-threshold-count 2 \
        --unhealthy-threshold-count 3 \
        --query "TargetGroups[0].TargetGroupArn" \
        --output text)
    
    # Create load balancer
    local ALB_ARN=$(aws elbv2 create-load-balancer \
        --name "$ALB_NAME" \
        --subnets $SUBNET_IDS \
        --security-groups "$SG_ID" \
        --query "LoadBalancers[0].LoadBalancerArn" \
        --output text)
    
    # Create listener
    aws elbv2 create-listener \
        --load-balancer-arn "$ALB_ARN" \
        --protocol HTTP \
        --port 80 \
        --default-actions Type=forward,TargetGroupArn="$TG_ARN"
    
    # Register targets
    aws elbv2 register-targets \
        --target-group-arn "$TG_ARN" \
        --targets Id="$INSTANCE_ID"
    
    local ALB_DNS=$(aws elbv2 describe-load-balancers \
        --load-balancer-arns "$ALB_ARN" \
        --query "LoadBalancers[0].DNSName" \
        --output text)
    
    log_success "Load Balancer created: $ALB_DNS"
}

# Setup CloudFront distribution
setup_cloudfront() {
    log_info "Setting up CloudFront distribution..."
    
    local DISTRIBUTION_CONFIG="/tmp/cloudfront-config.json"
    
    cat > "$DISTRIBUTION_CONFIG" <<EOF
{
    "CallerReference": "${APP_NAME}-${TIMESTAMP}",
    "Comment": "FreightMind ${ENVIRONMENT} Distribution",
    "DefaultRootObject": "index.html",
    "Origins": {
        "Quantity": 2,
        "Items": [
            {
                "Id": "S3-${APP_NAME}",
                "DomainName": "${BUCKET_NAME}.s3.amazonaws.com",
                "S3OriginConfig": {
                    "OriginAccessIdentity": ""
                }
            },
            {
                "Id": "ALB-${APP_NAME}",
                "DomainName": "${ALB_DNS}",
                "CustomOriginConfig": {
                    "HTTPPort": 80,
                    "HTTPSPort": 443,
                    "OriginProtocolPolicy": "http-only"
                }
            }
        ]
    },
    "DefaultCacheBehavior": {
        "TargetOriginId": "S3-${APP_NAME}",
        "ViewerProtocolPolicy": "redirect-to-https",
        "TrustedSigners": {
            "Enabled": false,
            "Quantity": 0
        },
        "ForwardedValues": {
            "QueryString": false,
            "Cookies": {
                "Forward": "none"
            }
        },
        "MinTTL": 0,
        "DefaultTTL": 86400,
        "MaxTTL": 31536000
    },
    "CacheBehaviors": {
        "Quantity": 1,
        "Items": [
            {
                "PathPattern": "/api/*",
                "TargetOriginId": "ALB-${APP_NAME}",
                "ViewerProtocolPolicy": "https-only",
                "ForwardedValues": {
                    "QueryString": true,
                    "Cookies": {
                        "Forward": "all"
                    },
                    "Headers": {
                        "Quantity": 1,
                        "Items": ["*"]
                    }
                },
                "MinTTL": 0,
                "DefaultTTL": 0,
                "MaxTTL": 0
            }
        ]
    },
    "CustomErrorResponses": {
        "Quantity": 2,
        "Items": [
            {
                "ErrorCode": 404,
                "ResponsePagePath": "/index.html",
                "ResponseCode": "200",
                "ErrorCachingMinTTL": 300
            },
            {
                "ErrorCode": 403,
                "ResponsePagePath": "/index.html",
                "ResponseCode": "200",
                "ErrorCachingMinTTL": 300
            }
        ]
    },
    "Enabled": true,
    "PriceClass": "PriceClass_100"
}
EOF
    
    # Create CloudFront distribution
    local DISTRIBUTION_ID=$(aws cloudfront create-distribution \
        --distribution-config file://"$DISTRIBUTION_CONFIG" \
        --query "Distribution.Id" \
        --output text)
    
    local CF_DOMAIN=$(aws cloudfront get-distribution \
        --id "$DISTRIBUTION_ID" \
        --query "Distribution.DomainName" \
        --output text)
    
    log_success "CloudFront distribution created: https://$CF_DOMAIN"
}

# Main deployment function
main() {
    echo "========================================="
    echo "FreightMind Production Deployment to AWS"
    echo "========================================="
    
    check_prerequisites
    build_application
    deploy_to_s3
    deploy_to_ec2
    setup_load_balancer
    setup_cloudfront
    
    echo ""
    echo "========================================="
    echo "Deployment Complete!"
    echo "========================================="
    echo ""
    echo "Access your application at:"
    echo "- CloudFront: https://$CF_DOMAIN"
    echo "- Load Balancer: http://$ALB_DNS"
    echo "- EC2 Direct: http://$PUBLIC_IP:5000"
    echo "- S3 Static: http://$BUCKET_NAME.s3-website-$AWS_REGION.amazonaws.com"
    echo ""
    echo "Next steps:"
    echo "1. Configure your domain DNS to point to CloudFront"
    echo "2. Setup SSL certificate in AWS Certificate Manager"
    echo "3. Configure CloudFront to use your custom domain"
    echo "4. Monitor application logs in CloudWatch"
    echo ""
    log_success "Deployment completed successfully!"
}

# Run main function
main "$@"