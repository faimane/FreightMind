#!/bin/bash

# FreightMind Deployment for Existing AWS Infrastructure
# Deploy to your existing EC2 t3.micro, CloudFront, and Route 53 setup

set -e

# Configuration - Update these with your values
EC2_INSTANCE_ID=${1}
CLOUDFRONT_DISTRIBUTION_ID=${2}
DOMAIN_NAME=${3}
AWS_REGION=${4:-"us-east-1"}

if [ -z "$EC2_INSTANCE_ID" ] || [ -z "$CLOUDFRONT_DISTRIBUTION_ID" ] || [ -z "$DOMAIN_NAME" ]; then
    echo "❌ Usage: ./aws-existing-infrastructure-deploy.sh EC2_INSTANCE_ID CLOUDFRONT_DIST_ID DOMAIN_NAME [AWS_REGION]"
    echo "Example: ./aws-existing-infrastructure-deploy.sh i-1234567890abcdef0 E1234567890ABC yourdomain.com"
    exit 1
fi

echo "🚀 Deploying FreightMind to your existing AWS infrastructure..."
echo "   EC2 Instance: $EC2_INSTANCE_ID"
echo "   CloudFront: $CLOUDFRONT_DISTRIBUTION_ID"
echo "   Domain: $DOMAIN_NAME"
echo "   Region: $AWS_REGION"

# Step 1: Build application for production
echo "🏗️  Building application..."
chmod +x build.sh
./build.sh

# Step 2: Set up AWS SES for email
echo "📧 Setting up AWS SES for email..."
aws ses verify-email-identity --email-address "noreply@${DOMAIN_NAME}" --region $AWS_REGION || true
aws ses verify-email-identity --email-address "support@${DOMAIN_NAME}" --region $AWS_REGION || true

# Create SES configuration set
aws sesv2 create-configuration-set \
    --configuration-set-name "freightmind-emails" \
    --region $AWS_REGION 2>/dev/null || echo "Configuration set already exists"

# Step 3: Deploy frontend to S3 + CloudFront
echo "🌐 Deploying frontend..."

# Get S3 bucket from CloudFront distribution
S3_BUCKET=$(aws cloudfront get-distribution --id $CLOUDFRONT_DISTRIBUTION_ID \
    --query 'Distribution.DistributionConfig.Origins.Items[0].DomainName' \
    --output text | sed 's/.s3.amazonaws.com//')

echo "   Using S3 bucket: $S3_BUCKET"

# Upload frontend files
aws s3 sync dist/public/ s3://$S3_BUCKET --delete \
    --cache-control "public, max-age=31536000" \
    --exclude "*.html" \
    --region $AWS_REGION

# Upload HTML with no-cache
aws s3 sync dist/public/ s3://$S3_BUCKET \
    --cache-control "public, max-age=0, must-revalidate" \
    --include "*.html" \
    --region $AWS_REGION

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
    --distribution-id $CLOUDFRONT_DISTRIBUTION_ID \
    --paths "/*"

# Step 4: Deploy backend to EC2
echo "🖥️  Deploying backend to EC2..."

# Create deployment package
tar -czf freightmind-backend.tar.gz dist/ package*.json

# Copy to EC2
EC2_IP=$(aws ec2 describe-instances --instance-ids $EC2_INSTANCE_ID \
    --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)

echo "   EC2 IP: $EC2_IP"

# Upload and deploy via SSH (requires your key pair)
cat > deploy-to-ec2.sh << 'EOF'
#!/bin/bash
set -e

# Update system
sudo yum update -y

# Install Node.js 20
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo yum install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Create app directory
sudo mkdir -p /opt/freightmind
sudo chown ec2-user:ec2-user /opt/freightmind

# Extract application
cd /opt/freightmind
tar -xzf freightmind-backend.tar.gz

# Install production dependencies
cd dist
npm install --production

# Create environment file
cat > .env << 'ENVEOF'
NODE_ENV=production
PORT=3000
DATABASE_URL=your_database_url_here
SESSION_SECRET=your_session_secret_here
GOOGLE_MAPS_API_KEY=your_google_maps_key_here
AWS_REGION=us-east-1
AWS_SES_REGION=us-east-1
SES_FROM_EMAIL=noreply@yourdomain.com
CORS_ORIGIN=https://yourdomain.com
ENVEOF

# Start application with PM2
pm2 stop freightmind 2>/dev/null || true
pm2 start index.js --name freightmind --env production
pm2 save
pm2 startup

echo "✅ Backend deployed and running on port 3000"
EOF

# Copy files and deploy
scp -o StrictHostKeyChecking=no freightmind-backend.tar.gz ec2-user@$EC2_IP:/tmp/
scp -o StrictHostKeyChecking=no deploy-to-ec2.sh ec2-user@$EC2_IP:/tmp/

ssh -o StrictHostKeyChecking=no ec2-user@$EC2_IP "chmod +x /tmp/deploy-to-ec2.sh && /tmp/deploy-to-ec2.sh"

# Step 5: Configure Route 53 for API subdomain
echo "🌐 Setting up Route 53 DNS..."

# Get hosted zone ID
HOSTED_ZONE_ID=$(aws route53 list-hosted-zones-by-name \
    --dns-name $DOMAIN_NAME \
    --query 'HostedZones[0].Id' \
    --output text | sed 's/\/hostedzone\///')

# Create API subdomain record
cat > api-dns-record.json << EOF
{
    "Changes": [{
        "Action": "UPSERT",
        "ResourceRecordSet": {
            "Name": "api.${DOMAIN_NAME}",
            "Type": "A",
            "TTL": 300,
            "ResourceRecords": [{"Value": "${EC2_IP}"}]
        }
    }]
}
EOF

aws route53 change-resource-record-sets \
    --hosted-zone-id $HOSTED_ZONE_ID \
    --change-batch file://api-dns-record.json

# Step 6: Update CloudFront to proxy API calls
echo "🔄 Updating CloudFront configuration..."

# Get current distribution config
aws cloudfront get-distribution-config --id $CLOUDFRONT_DISTRIBUTION_ID > cf-config.json

# Extract ETag and config
ETAG=$(jq -r '.ETag' cf-config.json)
jq '.DistributionConfig' cf-config.json > distribution-config.json

# Add API behavior to distribution config
jq '.CacheBehaviors.Items += [{
    "PathPattern": "/api/*",
    "TargetOriginId": "API-Origin",
    "ViewerProtocolPolicy": "https-only",
    "Compress": true,
    "CachePolicyId": "4135ea2d-6df8-44a3-9df3-4b5a84be39ad",
    "OriginRequestPolicyId": "88a5eaf4-2fd4-4709-b370-b4c650ea3fcf"
}] | .Origins.Items += [{
    "Id": "API-Origin",
    "DomainName": "api.'$DOMAIN_NAME'",
    "CustomOriginConfig": {
        "HTTPPort": 3000,
        "HTTPSPort": 443,
        "OriginProtocolPolicy": "http-only"
    }
}]' distribution-config.json > updated-distribution-config.json

# Update CloudFront distribution
aws cloudfront update-distribution \
    --id $CLOUDFRONT_DISTRIBUTION_ID \
    --distribution-config file://updated-distribution-config.json \
    --if-match $ETAG

echo "✅ CloudFront updated to proxy API calls"

# Step 7: Set up SSL certificate (if not already done)
echo "🔒 Setting up SSL certificate..."
aws acm request-certificate \
    --domain-name $DOMAIN_NAME \
    --subject-alternative-names "*.${DOMAIN_NAME}" \
    --validation-method DNS \
    --region us-east-1 || echo "Certificate may already exist"

# Clean up temporary files
rm -f freightmind-backend.tar.gz deploy-to-ec2.sh cf-config.json distribution-config.json updated-distribution-config.json api-dns-record.json

echo ""
echo "🎉 Deployment completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Set environment variables on EC2:"
echo "   - SSH to EC2: ssh ec2-user@${EC2_IP}"
echo "   - Edit: sudo nano /opt/freightmind/dist/.env"
echo "   - Add your database URL, session secret, API keys"
echo "   - Restart: pm2 restart freightmind"
echo ""
echo "2. Verify email addresses in AWS SES:"
echo "   - Check your email for verification links"
echo "   - Or verify in AWS Console: SES > Verified identities"
echo ""
echo "3. Update SSL certificate in CloudFront:"
echo "   - Validate certificate in ACM"
echo "   - Update CloudFront to use the certificate"
echo ""
echo "📊 Your application URLs:"
echo "   Frontend: https://${DOMAIN_NAME}"
echo "   API: https://api.${DOMAIN_NAME}"
echo "   Backend Health: http://${EC2_IP}:3000/health"
echo ""
echo "💰 Estimated monthly cost: $15-25 (t3.micro + SES + Route53)"