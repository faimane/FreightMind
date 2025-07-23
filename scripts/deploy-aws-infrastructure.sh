#!/bin/bash

# Deploy FreightMind to AWS using CloudFormation
set -e

STACK_NAME="freightmind-production"
AWS_REGION="us-east-1"
KEY_PAIR_NAME="freightmind-keypair"

echo "🚀 Deploying FreightMind to AWS"
echo "==============================="

# Function to check AWS CLI
check_aws_cli() {
    if ! command -v aws &> /dev/null; then
        echo "❌ AWS CLI not found. Please install AWS CLI first."
        echo "   Visit: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html"
        exit 1
    fi
    
    if ! aws sts get-caller-identity &> /dev/null; then
        echo "❌ AWS credentials not configured. Please run:"
        echo "   aws configure"
        exit 1
    fi
    
    echo "✅ AWS CLI configured and authenticated"
}

# Function to create key pair
create_key_pair() {
    echo "🔑 Creating EC2 key pair..."
    
    if aws ec2 describe-key-pairs --key-names $KEY_PAIR_NAME --region $AWS_REGION &> /dev/null; then
        echo "✅ Key pair '$KEY_PAIR_NAME' already exists"
    else
        aws ec2 create-key-pair --key-name $KEY_PAIR_NAME --region $AWS_REGION --query 'KeyMaterial' --output text > ${KEY_PAIR_NAME}.pem
        chmod 400 ${KEY_PAIR_NAME}.pem
        echo "✅ Key pair created: ${KEY_PAIR_NAME}.pem"
        echo "   🔒 Keep this file secure - you'll need it for SSH access"
    fi
}

# Function to generate database password
generate_db_password() {
    echo "🔐 Generating database password..."
    
    DB_PASSWORD=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-25)
    
    # Store password in Parameter Store
    aws ssm put-parameter \
        --name "/${STACK_NAME}/db-password" \
        --value "$DB_PASSWORD" \
        --type "SecureString" \
        --overwrite \
        --region $AWS_REGION
    
    echo "✅ Database password generated and stored in Parameter Store"
}

# Function to deploy CloudFormation stack
deploy_stack() {
    echo "☁️ Deploying CloudFormation stack..."
    
    # Get domain name from user (optional)
    read -p "Enter custom domain name (optional, press Enter to skip): " DOMAIN_NAME
    
    PARAMETERS="ParameterKey=KeyPairName,ParameterValue=$KEY_PAIR_NAME"
    
    if [ ! -z "$DOMAIN_NAME" ]; then
        PARAMETERS="$PARAMETERS ParameterKey=DomainName,ParameterValue=$DOMAIN_NAME"
    fi
    
    aws cloudformation deploy \
        --template-file aws-infrastructure.yml \
        --stack-name $STACK_NAME \
        --parameter-overrides $PARAMETERS \
        --capabilities CAPABILITY_IAM \
        --region $AWS_REGION
    
    echo "✅ CloudFormation stack deployed successfully"
}

# Function to get stack outputs
get_stack_outputs() {
    echo "📋 Getting deployment information..."
    
    EC2_IP=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`EC2PublicIP`].OutputValue' --output text)
    S3_BUCKET=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`S3BucketName`].OutputValue' --output text)
    CLOUDFRONT_DOMAIN=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDomain`].OutputValue' --output text)
    CLOUDFRONT_ID=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`CloudFrontDistributionId`].OutputValue' --output text)
    RDS_ENDPOINT=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`RDSEndpoint`].OutputValue' --output text)
    
    echo "✅ Deployment completed successfully!"
    echo ""
    echo "📋 Infrastructure Details:"
    echo "├─ EC2 Instance IP: $EC2_IP"
    echo "├─ S3 Bucket: $S3_BUCKET"
    echo "├─ CloudFront Domain: https://$CLOUDFRONT_DOMAIN"
    echo "├─ CloudFront ID: $CLOUDFRONT_ID"
    echo "└─ RDS Endpoint: $RDS_ENDPOINT"
}

# Function to create GitHub secrets helper
create_github_secrets() {
    echo ""
    echo "📝 GitHub Secrets Configuration"
    echo "==============================="
    echo "Add these secrets to your GitHub repository:"
    echo ""
    echo "AWS_ACCESS_KEY_ID=<your-aws-access-key>"
    echo "AWS_SECRET_ACCESS_KEY=<your-aws-secret-key>"
    echo "EC2_HOST=$EC2_IP"
    echo "EC2_USERNAME=ec2-user"
    echo "EC2_PRIVATE_KEY=<contents of ${KEY_PAIR_NAME}.pem>"
    echo "EC2_PORT=22"
    echo "CLOUDFRONT_DISTRIBUTION_ID=$CLOUDFRONT_ID"
    echo "S3_BUCKET_NAME=$S3_BUCKET"
    echo "RDS_ENDPOINT=$RDS_ENDPOINT"
    echo ""
    echo "💡 Run: cat ${KEY_PAIR_NAME}.pem | pbcopy (macOS) to copy the private key"
}

# Function to setup application secrets
setup_app_secrets() {
    echo ""
    echo "🔧 Setting up application secrets..."
    
    # Get database URL
    DB_PASSWORD=$(aws ssm get-parameter --name "/${STACK_NAME}/db-password" --with-decryption --region $AWS_REGION --query 'Parameter.Value' --output text)
    DATABASE_URL="postgresql://freightmind:${DB_PASSWORD}@${RDS_ENDPOINT}:5432/freightmind"
    
    # Store application secrets in Parameter Store
    aws ssm put-parameter --name "/${STACK_NAME}/DATABASE_URL" --value "$DATABASE_URL" --type "SecureString" --overwrite --region $AWS_REGION
    aws ssm put-parameter --name "/${STACK_NAME}/SESSION_SECRET" --value "$(openssl rand -base64 32)" --type "SecureString" --overwrite --region $AWS_REGION
    aws ssm put-parameter --name "/${STACK_NAME}/NODE_ENV" --value "production" --type "String" --overwrite --region $AWS_REGION
    
    echo "✅ Application secrets configured in Parameter Store"
}

# Function to show next steps
show_next_steps() {
    echo ""
    echo "🎯 Next Steps:"
    echo "=============="
    echo ""
    echo "1. Configure GitHub repository with secrets shown above"
    echo ""
    echo "2. Wait for EC2 instance to fully initialize (5-10 minutes)"
    echo ""
    echo "3. Test SSH connection:"
    echo "   ssh -i ${KEY_PAIR_NAME}.pem ec2-user@$EC2_IP"
    echo ""
    echo "4. Push code to GitHub main branch to trigger deployment"
    echo ""
    echo "5. Monitor deployment progress in GitHub Actions"
    echo ""
    echo "6. Access your application:"
    echo "   https://$CLOUDFRONT_DOMAIN"
    echo ""
    echo "💰 Estimated monthly cost: ~\$35-45"
    echo "   - EC2 t3.medium: ~\$25/month"
    echo "   - RDS db.t3.micro: ~\$15/month"
    echo "   - S3 + CloudFront: ~$5/month"
    echo ""
    echo "🔧 Troubleshooting:"
    echo "   ./scripts/verify-deployment.sh"
}

# Main execution
main() {
    check_aws_cli
    create_key_pair
    generate_db_password
    deploy_stack
    get_stack_outputs
    setup_app_secrets
    create_github_secrets
    show_next_steps
}

# Run if script is executed directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi