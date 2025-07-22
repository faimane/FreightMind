#!/bin/bash

# FreightMind AWS Secrets Setup Script
# Sets up all required secrets in AWS Systems Manager Parameter Store

set -e

PROJECT_NAME="freightmind"
AWS_REGION="us-east-1"

echo "🔐 Setting up FreightMind secrets in AWS Parameter Store..."

# Check AWS CLI
command -v aws >/dev/null 2>&1 || { echo "❌ AWS CLI not found. Please install it first." >&2; exit 1; }

# Set AWS region
aws configure set region $AWS_REGION

# Function to create or update parameter
create_parameter() {
    local param_name=$1
    local param_description=$2
    local is_required=${3:-true}
    
    echo -n "Enter $param_description: "
    if [[ $param_name == *"password"* || $param_name == *"secret"* || $param_name == *"key"* ]]; then
        read -s param_value
        echo
    else
        read param_value
    fi
    
    if [ -z "$param_value" ] && [ "$is_required" = true ]; then
        echo "❌ $param_description is required!"
        exit 1
    fi
    
    if [ ! -z "$param_value" ]; then
        aws ssm put-parameter \
            --name "/$PROJECT_NAME/$param_name" \
            --value "$param_value" \
            --type "SecureString" \
            --overwrite \
            --description "$param_description" >/dev/null 2>&1
        echo "✅ $param_description set successfully"
    fi
}

echo "📋 Setting up required secrets..."

# Required parameters
create_parameter "google-maps-api-key" "Google Maps API Key" true
create_parameter "session-secret" "Session Secret Key (generate random string)" true

echo ""
echo "📋 Setting up optional API keys (press Enter to skip)..."

# Optional parameters
create_parameter "anthropic-api-key" "Anthropic API Key (for AI features)" false
create_parameter "stripe-secret-key" "Stripe Secret Key (for payments)" false
create_parameter "paypal-client-id" "PayPal Client ID (for payments)" false
create_parameter "paypal-client-secret" "PayPal Client Secret (for payments)" false
create_parameter "ses-from-email" "SES From Email (for notifications)" false

echo ""
echo "📋 Setting up AWS credentials for the application..."
create_parameter "aws-access-key-id" "AWS Access Key ID (for SES/S3)" false
create_parameter "aws-secret-access-key" "AWS Secret Access Key (for SES/S3)" false

echo ""
echo "✅ All secrets have been configured in AWS Parameter Store!"
echo "🔍 You can view them at: https://console.aws.amazon.com/systems-manager/parameters"
echo ""
echo "Next steps:"
echo "1. Run: ./scripts/deploy.sh"
echo "2. Your application will use these secrets automatically"