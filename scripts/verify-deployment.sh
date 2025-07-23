#!/bin/bash

# Verify FreightMind AWS deployment status
set -e

STACK_NAME="freightmind-production"
AWS_REGION="us-east-1"

echo "🔍 FreightMind AWS Deployment Verification"
echo "=========================================="

# Function to check AWS credentials
check_aws_credentials() {
    if ! aws sts get-caller-identity &> /dev/null; then
        echo "❌ AWS credentials not configured or expired"
        echo "   Run: aws configure"
        exit 1
    fi
    echo "✅ AWS credentials verified"
}

# Function to check CloudFormation stack
check_stack_status() {
    echo ""
    echo "☁️ CloudFormation Stack Status:"
    
    if aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION &> /dev/null; then
        STACK_STATUS=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].StackStatus' --output text)
        echo "├─ Stack Status: $STACK_STATUS"
        
        if [ "$STACK_STATUS" = "CREATE_COMPLETE" ] || [ "$STACK_STATUS" = "UPDATE_COMPLETE" ]; then
            echo "✅ Stack is healthy"
        else
            echo "⚠️ Stack may have issues"
        fi
    else
        echo "❌ Stack '$STACK_NAME' not found"
        echo "   Run: ./scripts/deploy-aws-infrastructure.sh"
        exit 1
    fi
}

# Function to check infrastructure components
check_infrastructure() {
    echo ""
    echo "🏗️ Infrastructure Components:"
    
    # Get stack outputs
    EC2_IP=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`EC2PublicIP`].OutputValue' --output text 2>/dev/null || echo "N/A")
    S3_BUCKET=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`S3BucketName`].OutputValue' --output text 2>/dev/null || echo "N/A")
    CLOUDFRONT_DOMAIN=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDomain`].OutputValue' --output text 2>/dev/null || echo "N/A")
    CLOUDFRONT_ID=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDistributionId`].OutputValue' --output text 2>/dev/null || echo "N/A")
    RDS_ENDPOINT=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`RDSEndpoint`].OutputValue' --output text 2>/dev/null || echo "N/A")
    
    echo "├─ EC2 Instance: $EC2_IP"
    echo "├─ S3 Bucket: $S3_BUCKET" 
    echo "├─ CloudFront: $CLOUDFRONT_DOMAIN"
    echo "├─ CloudFront ID: $CLOUDFRONT_ID"
    echo "└─ RDS Database: $RDS_ENDPOINT"
}

# Function to check EC2 instance
check_ec2_instance() {
    echo ""
    echo "🖥️ EC2 Instance Health:"
    
    if [ "$EC2_IP" != "N/A" ]; then
        # Check instance state
        INSTANCE_STATE=$(aws ec2 describe-instances --filters "Name=ip-address,Values=$EC2_IP" --region $AWS_REGION --query 'Reservations[0].Instances[0].State.Name' --output text 2>/dev/null || echo "unknown")
        echo "├─ Instance State: $INSTANCE_STATE"
        
        if [ "$INSTANCE_STATE" = "running" ]; then
            echo "✅ EC2 instance is running"
            
            # Test HTTP connectivity
            echo "🌐 Testing HTTP connectivity..."
            if curl -f -m 10 "http://$EC2_IP/api/health" &> /dev/null; then
                echo "✅ Backend API is responding"
            else
                echo "❌ Backend API not responding"
                echo "   Check application logs: ssh -i freightmind-keypair.pem ec2-user@$EC2_IP 'sudo journalctl -u freightmind -n 20'"
            fi
        else
            echo "❌ EC2 instance not running"
        fi
    else
        echo "❌ EC2 IP not found"
    fi
}

# Function to check S3 bucket
check_s3_bucket() {
    echo ""
    echo "🪣 S3 Bucket Status:"
    
    if [ "$S3_BUCKET" != "N/A" ]; then
        # Check bucket exists and has content
        if aws s3 ls s3://$S3_BUCKET &> /dev/null; then
            OBJECT_COUNT=$(aws s3 ls s3://$S3_BUCKET --recursive | wc -l)
            echo "├─ Bucket accessible: ✅"
            echo "├─ Object count: $OBJECT_COUNT"
            
            # Check index.html exists
            if aws s3 ls s3://$S3_BUCKET/index.html &> /dev/null; then
                echo "├─ Frontend deployed: ✅"
            else
                echo "├─ Frontend deployed: ❌"
                echo "   Run GitHub Actions deployment or: aws s3 sync dist/client/ s3://$S3_BUCKET"
            fi
            
            # Test S3 website endpoint
            S3_WEBSITE_URL="http://$S3_BUCKET.s3-website-$AWS_REGION.amazonaws.com"
            echo "├─ S3 Website URL: $S3_WEBSITE_URL"
            
            if curl -f -m 10 "$S3_WEBSITE_URL" &> /dev/null; then
                echo "└─ S3 website accessible: ✅"
            else
                echo "└─ S3 website accessible: ❌"
            fi
        else
            echo "❌ S3 bucket not accessible"
        fi
    else
        echo "❌ S3 bucket not found"
    fi
}

# Function to check CloudFront
check_cloudfront() {
    echo ""
    echo "☁️ CloudFront Distribution:"
    
    if [ "$CLOUDFRONT_ID" != "N/A" ]; then
        # Check distribution status
        DISTRIBUTION_STATUS=$(aws cloudfront get-distribution --id $CLOUDFRONT_ID --query 'Distribution.Status' --output text 2>/dev/null || echo "unknown")
        DISTRIBUTION_ENABLED=$(aws cloudfront get-distribution --id $CLOUDFRONT_ID --query 'Distribution.DistributionConfig.Enabled' --output text 2>/dev/null || echo "unknown")
        
        echo "├─ Status: $DISTRIBUTION_STATUS"
        echo "├─ Enabled: $DISTRIBUTION_ENABLED"
        echo "├─ Domain: https://$CLOUDFRONT_DOMAIN"
        
        if [ "$DISTRIBUTION_STATUS" = "Deployed" ]; then
            echo "├─ Distribution ready: ✅"
            
            # Test CloudFront endpoint
            echo "🌐 Testing CloudFront endpoint..."
            if curl -f -m 15 "https://$CLOUDFRONT_DOMAIN" &> /dev/null; then
                echo "├─ Frontend via CloudFront: ✅"
            else
                echo "├─ Frontend via CloudFront: ❌"
            fi
            
            # Test API via CloudFront
            if curl -f -m 15 "https://$CLOUDFRONT_DOMAIN/api/health" &> /dev/null; then
                echo "└─ API via CloudFront: ✅"
            else
                echo "└─ API via CloudFront: ❌"
                echo "   Check cache behavior for /api/* paths"
            fi
        elif [ "$DISTRIBUTION_STATUS" = "InProgress" ]; then
            echo "⏳ Distribution still deploying (typically 10-15 minutes)"
        else
            echo "❌ Distribution has issues"
        fi
    else
        echo "❌ CloudFront distribution not found"
    fi
}

# Function to check RDS database
check_rds_database() {
    echo ""
    echo "🗄️ RDS Database:"
    
    if [ "$RDS_ENDPOINT" != "N/A" ]; then
        # Check RDS instance status
        DB_STATUS=$(aws rds describe-db-instances --db-instance-identifier ${STACK_NAME}-db --region $AWS_REGION --query 'DBInstances[0].DBInstanceStatus' --output text 2>/dev/null || echo "unknown")
        
        echo "├─ Status: $DB_STATUS"
        echo "├─ Endpoint: $RDS_ENDPOINT"
        
        if [ "$DB_STATUS" = "available" ]; then
            echo "└─ Database ready: ✅"
        else
            echo "└─ Database not ready: ❌"
        fi
    else
        echo "❌ RDS endpoint not found"
    fi
}

# Function to check GitHub secrets
check_github_secrets() {
    echo ""
    echo "🔐 GitHub Secrets Checklist:"
    echo "Required secrets for GitHub Actions deployment:"
    echo "├─ AWS_ACCESS_KEY_ID"
    echo "├─ AWS_SECRET_ACCESS_KEY"
    echo "├─ EC2_HOST: $EC2_IP"
    echo "├─ EC2_USERNAME: ec2-user"
    echo "├─ EC2_PRIVATE_KEY: [freightmind-keypair.pem content]"
    echo "├─ EC2_PORT: 22"
    echo "├─ CLOUDFRONT_DISTRIBUTION_ID: $CLOUDFRONT_ID"
    echo "├─ S3_BUCKET_NAME: $S3_BUCKET"
    echo "└─ RDS_ENDPOINT: $RDS_ENDPOINT"
}

# Function to show application URLs
show_application_urls() {
    echo ""
    echo "🌐 Application Access URLs:"
    
    if [ "$CLOUDFRONT_DOMAIN" != "N/A" ]; then
        echo "├─ 🌍 Global CDN: https://$CLOUDFRONT_DOMAIN"
    fi
    
    if [ "$EC2_IP" != "N/A" ]; then
        echo "├─ 🖥️  Direct EC2: http://$EC2_IP"
        echo "└─ 🏥 Health Check: http://$EC2_IP/api/health"
    fi
    
    echo ""
    echo "🔑 Admin Access:"
    echo "├─ Username: admin"
    echo "└─ Password: admin123"
}

# Function to show next steps
show_next_steps() {
    echo ""
    echo "🎯 Troubleshooting Commands:"
    echo "=========================="
    echo ""
    
    if [ "$EC2_IP" != "N/A" ]; then
        echo "SSH to EC2 instance:"
        echo "ssh -i freightmind-keypair.pem ec2-user@$EC2_IP"
        echo ""
        echo "Check application logs:"
        echo "ssh -i freightmind-keypair.pem ec2-user@$EC2_IP 'sudo journalctl -u freightmind -f'"
        echo ""
        echo "Restart application:"
        echo "ssh -i freightmind-keypair.pem ec2-user@$EC2_IP 'sudo systemctl restart freightmind'"
        echo ""
    fi
    
    if [ "$CLOUDFRONT_ID" != "N/A" ]; then
        echo "Create CloudFront invalidation:"
        echo "aws cloudfront create-invalidation --distribution-id $CLOUDFRONT_ID --paths '/*'"
        echo ""
    fi
    
    echo "Deploy latest code:"
    echo "git push origin main"
    echo ""
    echo "Redeploy infrastructure:"
    echo "./scripts/deploy-aws-infrastructure.sh"
}

# Main execution
main() {
    check_aws_credentials
    check_stack_status
    check_infrastructure
    check_ec2_instance
    check_s3_bucket
    check_cloudfront
    check_rds_database
    check_github_secrets
    show_application_urls
    show_next_steps
    
    echo ""
    echo "🔍 Verification completed!"
}

# Run if script is executed directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi