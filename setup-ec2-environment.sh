#!/bin/bash
# FreightMind EC2 Environment Setup Script
# This script configures the EC2 instance with the proper environment variables

set -e

echo "🚀 Setting up FreightMind Production Environment"
echo "================================================"

# Function to create the .env file
create_env_file() {
    echo "📝 Creating environment configuration..."
    
    # Create the application directory
    sudo mkdir -p /opt/freightmind
    
    # Create the .env file with proper formatting
    sudo tee /opt/freightmind/.env >/dev/null <<'ENVVARS'
# --- Core Configuration ---
NODE_ENV=production
PORT=8000
APP_URL=https://app.freightmind.co

# --- Database Configuration ---
DATABASE_URL=${DATABASE_URL}                 # REQUIRED
DATABASE_HOST=${DATABASE_HOST}
DATABASE_PORT=${DATABASE_PORT}
DATABASE_NAME=${DATABASE_NAME}
DATABASE_USER=${DATABASE_USER}
DATABASE_PASSWORD=${DATABASE_PASSWORD}

# --- Authentication ---
SESSION_SECRET=${SESSION_SECRET}             # REQUIRED
JWT_SECRET=${JWT_SECRET}

# --- Payment Processing ---
STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}       # REQUIRED to boot cleanly
STRIPE_PUBLISHABLE_KEY=${STRIPE_PUBLISHABLE_KEY}
STRIPE_WEBHOOK_SECRET=${STRIPE_WEBHOOK_SECRET}
PAYPAL_CLIENT_ID=${PAYPAL_CLIENT_ID}
PAYPAL_CLIENT_SECRET=${PAYPAL_CLIENT_SECRET}

# --- Email Service ---
POSTMARK_API_TOKEN=${POSTMARK_API_TOKEN}     # Optional but recommended
FREIGHTMIND_FROM_EMAIL=${FREIGHTMIND_FROM_EMAIL}
FREIGHTMIND_FROM_NAME=FreightMind
SUPPORT_EMAIL=${SUPPORT_EMAIL}

# --- External APIs ---
ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
GOOGLE_MAPS_API_KEY=${GOOGLE_MAPS_API_KEY}
VITE_GOOGLE_MAPS_API_KEY=${VITE_GOOGLE_MAPS_API_KEY}  # Front-end build

# --- AWS Services ---
AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
AWS_REGION=${AWS_REGION:-us-east-1}
AWS_S3_BUCKET=${AWS_S3_BUCKET}

# --- Security & CORS ---
ALLOWED_ORIGINS=https://app.freightmind.co,https://freightmind.co,https://d181ysuy9grw6r.cloudfront.net

# --- Monitoring ---
SENTRY_DSN=${SENTRY_DSN}
MONITORING_API_KEY=${MONITORING_API_KEY}

# --- Application Settings ---
STATIC_DIR=/opt/freightmind/client/dist
UPLOADS_DIR=/opt/freightmind/uploads
LOG_LEVEL=info
ENVVARS

    # Set proper ownership and permissions
    sudo chown ec2-user:ec2-user /opt/freightmind/.env
    sudo chmod 600 /opt/freightmind/.env
    
    echo "✅ Environment configuration created at /opt/freightmind/.env"
}

# Function to verify required variables
verify_env_vars() {
    echo "🔍 Verifying required environment variables..."
    
    local required_vars=(
        "DATABASE_URL"
        "SESSION_SECRET"
        "STRIPE_SECRET_KEY"
    )
    
    local missing_vars=()
    
    # Source the .env file to check variables
    if [ -f /opt/freightmind/.env ]; then
        set -a
        source /opt/freightmind/.env
        set +a
        
        for var in "${required_vars[@]}"; do
            if [ -z "${!var}" ]; then
                missing_vars+=("$var")
            fi
        done
        
        if [ ${#missing_vars[@]} -gt 0 ]; then
            echo "⚠️  Warning: The following required variables are not set:"
            printf '   - %s\n' "${missing_vars[@]}"
            echo ""
            echo "Please ensure these are configured in AWS Parameter Store or your deployment pipeline."
        else
            echo "✅ All required environment variables are configured"
        fi
    else
        echo "❌ Error: .env file not found at /opt/freightmind/.env"
        exit 1
    fi
}

# Function to create application directories
create_directories() {
    echo "📁 Creating application directories..."
    
    sudo mkdir -p /opt/freightmind/uploads
    sudo mkdir -p /opt/freightmind/logs
    sudo mkdir -p /opt/freightmind/temp
    sudo mkdir -p /opt/freightmind/client/dist
    
    # Set ownership
    sudo chown -R ec2-user:ec2-user /opt/freightmind
    
    echo "✅ Application directories created"
}

# Function to display next steps
show_next_steps() {
    echo ""
    echo "════════════════════════════════════════════════════"
    echo "✅ Environment setup complete!"
    echo "════════════════════════════════════════════════════"
    echo ""
    echo "📋 Next Steps:"
    echo "1. Update the .env file with your actual values:"
    echo "   sudo nano /opt/freightmind/.env"
    echo ""
    echo "2. Deploy your application code to /opt/freightmind"
    echo ""
    echo "3. Install dependencies:"
    echo "   cd /opt/freightmind && npm ci --production"
    echo ""
    echo "4. Build the application:"
    echo "   npm run build"
    echo ""
    echo "5. Start the application:"
    echo "   NODE_ENV=production PORT=8000 node server/index.production.js"
    echo ""
    echo "🔒 Security Reminder:"
    echo "- Ensure all secrets are properly configured"
    echo "- Use AWS Parameter Store or Secrets Manager for sensitive values"
    echo "- Never commit .env files to version control"
    echo ""
}

# Main execution
main() {
    create_env_file
    create_directories
    verify_env_vars
    show_next_steps
}

# Run the main function
main "$@"