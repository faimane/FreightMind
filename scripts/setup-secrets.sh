#!/bin/bash

# Setup application secrets in AWS Parameter Store
set -e

STACK_NAME="freightmind-production"
AWS_REGION="us-east-1"

echo "🔐 FreightMind Application Secrets Setup"
echo "======================================="

# Function to check AWS credentials
check_aws_credentials() {
    if ! aws sts get-caller-identity &> /dev/null; then
        echo "❌ AWS credentials not configured or expired"
        echo "   Run: aws configure"
        exit 1
    fi
    echo "✅ AWS credentials verified"
}

# Function to get infrastructure details
get_infrastructure_details() {
    echo ""
    echo "🔍 Getting infrastructure details..."
    
    if ! aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION &> /dev/null; then
        echo "❌ Infrastructure stack not found: $STACK_NAME"
        echo "   Run: ./scripts/deploy-aws-infrastructure.sh"
        exit 1
    fi
    
    RDS_ENDPOINT=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --region $AWS_REGION --query 'Stacks[0].Outputs[?OutputKey==`RDSEndpoint`].OutputValue' --output text)
    echo "✅ Infrastructure found"
    echo "├─ RDS Endpoint: $RDS_ENDPOINT"
}

# Function to setup database URL
setup_database_url() {
    echo ""
    echo "🗄️ Setting up database connection..."
    
    # Get database password from Parameter Store
    DB_PASSWORD=$(aws ssm get-parameter --name "/${STACK_NAME}/db-password" --with-decryption --region $AWS_REGION --query 'Parameter.Value' --output text 2>/dev/null || echo "")
    
    if [ -z "$DB_PASSWORD" ]; then
        echo "❌ Database password not found in Parameter Store"
        echo "   Run: ./scripts/deploy-aws-infrastructure.sh"
        exit 1
    fi
    
    # Construct database URL
    DATABASE_URL="postgresql://freightmind:${DB_PASSWORD}@${RDS_ENDPOINT}:5432/freightmind"
    
    # Store in Parameter Store
    aws ssm put-parameter \
        --name "/${STACK_NAME}/DATABASE_URL" \
        --value "$DATABASE_URL" \
        --type "SecureString" \
        --overwrite \
        --region $AWS_REGION
    
    echo "✅ Database URL configured"
}

# Function to setup session secret
setup_session_secret() {
    echo ""
    echo "🔑 Setting up session secret..."
    
    # Generate secure session secret
    SESSION_SECRET=$(openssl rand -base64 64 | tr -d "=+/" | cut -c1-50)
    
    # Store in Parameter Store
    aws ssm put-parameter \
        --name "/${STACK_NAME}/SESSION_SECRET" \
        --value "$SESSION_SECRET" \
        --type "SecureString" \
        --overwrite \
        --region $AWS_REGION
    
    echo "✅ Session secret configured"
}

# Function to setup environment variables
setup_environment_variables() {
    echo ""
    echo "🌐 Setting up environment variables..."
    
    # Set NODE_ENV
    aws ssm put-parameter \
        --name "/${STACK_NAME}/NODE_ENV" \
        --value "production" \
        --type "String" \
        --overwrite \
        --region $AWS_REGION
    
    echo "✅ Environment variables configured"
}

# Function to setup optional API keys
setup_optional_secrets() {
    echo ""
    echo "🔧 Optional API Keys Setup"
    echo "========================="
    echo ""
    echo "Configure these optional services by adding parameters:"
    echo ""
    
    # Google Maps API Key
    read -p "Enter Google Maps API Key (optional, press Enter to skip): " GOOGLE_MAPS_API_KEY
    if [ ! -z "$GOOGLE_MAPS_API_KEY" ]; then
        aws ssm put-parameter \
            --name "/${STACK_NAME}/GOOGLE_MAPS_API_KEY" \
            --value "$GOOGLE_MAPS_API_KEY" \
            --type "SecureString" \
            --overwrite \
            --region $AWS_REGION
        echo "✅ Google Maps API Key configured"
    fi
    
    # Stripe Secret Key
    read -p "Enter Stripe Secret Key (optional, press Enter to skip): " STRIPE_SECRET_KEY
    if [ ! -z "$STRIPE_SECRET_KEY" ]; then
        aws ssm put-parameter \
            --name "/${STACK_NAME}/STRIPE_SECRET_KEY" \
            --value "$STRIPE_SECRET_KEY" \
            --type "SecureString" \
            --overwrite \
            --region $AWS_REGION
        echo "✅ Stripe Secret Key configured"
    fi
    
    # PayPal Client ID
    read -p "Enter PayPal Client ID (optional, press Enter to skip): " PAYPAL_CLIENT_ID
    if [ ! -z "$PAYPAL_CLIENT_ID" ]; then
        aws ssm put-parameter \
            --name "/${STACK_NAME}/PAYPAL_CLIENT_ID" \
            --value "$PAYPAL_CLIENT_ID" \
            --type "SecureString" \
            --overwrite \
            --region $AWS_REGION
        echo "✅ PayPal Client ID configured"
    fi
    
    # PayPal Client Secret
    read -p "Enter PayPal Client Secret (optional, press Enter to skip): " PAYPAL_CLIENT_SECRET
    if [ ! -z "$PAYPAL_CLIENT_SECRET" ]; then
        aws ssm put-parameter \
            --name "/${STACK_NAME}/PAYPAL_CLIENT_SECRET" \
            --value "$PAYPAL_CLIENT_SECRET" \
            --type "SecureString" \
            --overwrite \
            --region $AWS_REGION
        echo "✅ PayPal Client Secret configured"
    fi
    
    # Anthropic API Key
    read -p "Enter Anthropic API Key (optional, press Enter to skip): " ANTHROPIC_API_KEY
    if [ ! -z "$ANTHROPIC_API_KEY" ]; then
        aws ssm put-parameter \
            --name "/${STACK_NAME}/ANTHROPIC_API_KEY" \
            --value "$ANTHROPIC_API_KEY" \
            --type "SecureString" \
            --overwrite \
            --region $AWS_REGION
        echo "✅ Anthropic API Key configured"
    fi
}

# Function to verify secrets
verify_secrets() {
    echo ""
    echo "🔍 Verifying configured secrets..."
    
    # List all parameters for the stack
    PARAMETERS=$(aws ssm get-parameters-by-path \
        --path "/${STACK_NAME}" \
        --region $AWS_REGION \
        --query 'Parameters[*].Name' \
        --output text)
    
    echo "✅ Configured parameters:"
    for param in $PARAMETERS; do
        echo "├─ $param"
    done
}

# Function to show next steps
show_next_steps() {
    echo ""
    echo "🎯 Next Steps:"
    echo "=============="
    echo ""
    echo "1. **Deploy application to use these secrets:**"
    echo "   git push origin main"
    echo ""
    echo "2. **Verify secrets are loaded in application:**"
    echo "   ssh -i freightmind-keypair.pem ec2-user@[EC2-IP]"
    echo "   sudo journalctl -u freightmind -n 20"
    echo ""
    echo "3. **Update secrets if needed:**"
    echo "   ./scripts/setup-secrets.sh"
    echo ""
    echo "4. **View all secrets:**"
    echo "   aws ssm get-parameters-by-path --path /${STACK_NAME} --region $AWS_REGION"
    echo ""
    echo "🔐 **Security Note:**"
    echo "   All secrets are encrypted in AWS Parameter Store"
    echo "   EC2 instance has IAM permissions to read these secrets"
    echo "   Secrets are automatically loaded into application environment"
}

# Main execution
main() {
    check_aws_credentials
    get_infrastructure_details
    setup_database_url
    setup_session_secret
    setup_environment_variables
    setup_optional_secrets
    verify_secrets
    show_next_steps
    
    echo ""
    echo "✅ Application secrets setup completed!"
    echo "Your FreightMind application is configured with secure environment variables."
}

# Run if script is executed directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi