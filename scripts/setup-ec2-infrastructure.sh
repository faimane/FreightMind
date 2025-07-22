#!/bin/bash

# FreightMind EC2/S3/Route53 Infrastructure Setup Script
# Usage: ./scripts/setup-ec2-infrastructure.sh [domain-name]

set -e

PROJECT_NAME="freightmind"
AWS_REGION="us-east-1"
DOMAIN_NAME=${1:-""}

echo "🚀 Setting up FreightMind infrastructure (EC2/S3/Route53)..."

# Check required tools
command -v aws >/dev/null 2>&1 || { echo "❌ AWS CLI not found. Please install it first." >&2; exit 1; }

# Set AWS region
aws configure set region $AWS_REGION

# Get AWS account ID
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
echo "📋 AWS Account ID: $ACCOUNT_ID"

echo "1️⃣ Creating S3 bucket for frontend assets..."
S3_BUCKET="${PROJECT_NAME}-frontend-assets-${ACCOUNT_ID}"
aws s3 mb s3://$S3_BUCKET --region $AWS_REGION || echo "✅ S3 bucket already exists"

# Configure S3 bucket for static website hosting
aws s3 website s3://$S3_BUCKET --index-document index.html --error-document index.html

# Set S3 bucket policy for public read access
cat > /tmp/s3-bucket-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::$S3_BUCKET/*"
        }
    ]
}
EOF

aws s3api put-bucket-policy --bucket $S3_BUCKET --policy file:///tmp/s3-bucket-policy.json
echo "✅ S3 bucket configured for static website hosting"

echo "2️⃣ Creating CloudFront distribution..."

# Wait for EC2 instance to get public IP first for backend origin
echo "⏳ Waiting for EC2 instance to be launched first..."

# We'll create CloudFront after EC2 is ready
CLOUDFRONT_SETUP_REQUIRED=true

echo "3️⃣ Creating EC2 key pair..."
KEY_NAME="${PROJECT_NAME}-keypair"
if ! aws ec2 describe-key-pairs --key-names $KEY_NAME >/dev/null 2>&1; then
    aws ec2 create-key-pair --key-name $KEY_NAME --query 'KeyMaterial' --output text > ${KEY_NAME}.pem
    chmod 400 ${KEY_NAME}.pem
    echo "✅ Key pair created: ${KEY_NAME}.pem"
else
    echo "✅ Key pair already exists"
fi

echo "4️⃣ Creating security group..."
VPC_ID=$(aws ec2 describe-vpcs --filters "Name=is-default,Values=true" --query 'Vpcs[0].VpcId' --output text)
SG_ID=$(aws ec2 create-security-group --group-name ${PROJECT_NAME}-sg --description "FreightMind Security Group" --vpc-id $VPC_ID --query 'GroupId' --output text || aws ec2 describe-security-groups --filters "Name=group-name,Values=${PROJECT_NAME}-sg" --query 'SecurityGroups[0].GroupId' --output text)

# Add security group rules
aws ec2 authorize-security-group-ingress --group-id $SG_ID --protocol tcp --port 22 --cidr 0.0.0.0/0 || echo "SSH rule already exists"
aws ec2 authorize-security-group-ingress --group-id $SG_ID --protocol tcp --port 80 --cidr 0.0.0.0/0 || echo "HTTP rule already exists"
aws ec2 authorize-security-group-ingress --group-id $SG_ID --protocol tcp --port 443 --cidr 0.0.0.0/0 || echo "HTTPS rule already exists"
aws ec2 authorize-security-group-ingress --group-id $SG_ID --protocol tcp --port 5000 --cidr 0.0.0.0/0 || echo "App port rule already exists"

echo "✅ Security group configured: $SG_ID"

echo "5️⃣ Launching EC2 instance..."
# Get latest Amazon Linux 2023 AMI
AMI_ID=$(aws ec2 describe-images --owners amazon --filters "Name=name,Values=al2023-ami-*-x86_64" "Name=state,Values=available" --query 'Images | sort_by(@, &CreationDate) | [-1].ImageId' --output text)

USER_DATA=$(cat << 'EOF'
#!/bin/bash
yum update -y
yum install -y git nginx

# Install Node.js 20
curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
yum install -y nodejs

# Install PostgreSQL client
yum install -y postgresql15

# Configure nginx as reverse proxy
cat > /etc/nginx/conf.d/freightmind.conf << 'NGINX_EOF'
server {
    listen 80;
    server_name _;

    # Serve frontend from S3/CloudFront for static assets
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # API endpoints
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
NGINX_EOF

systemctl enable nginx
systemctl start nginx

# Create application directory
mkdir -p /opt/freightmind
chown ec2-user:ec2-user /opt/freightmind
EOF
)

INSTANCE_ID=$(aws ec2 run-instances \
    --image-id $AMI_ID \
    --count 1 \
    --instance-type t3.medium \
    --key-name $KEY_NAME \
    --security-group-ids $SG_ID \
    --user-data "$USER_DATA" \
    --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=${PROJECT_NAME}-server}]" \
    --query 'Instances[0].InstanceId' \
    --output text)

echo "✅ EC2 instance launching: $INSTANCE_ID"

echo "6️⃣ Waiting for instance to be running..."
aws ec2 wait instance-running --instance-ids $INSTANCE_ID

# Get instance public IP
INSTANCE_IP=$(aws ec2 describe-instances --instance-ids $INSTANCE_ID --query 'Reservations[0].Instances[0].PublicIpAddress' --output text)
echo "✅ EC2 instance running at: $INSTANCE_IP"

# Now create CloudFront distribution with proper origins
echo "2️⃣ Creating CloudFront distribution with EC2 backend..."
cat > /tmp/cloudfront-config.json << EOF
{
    "CallerReference": "$PROJECT_NAME-$(date +%s)",
    "Aliases": {
        "Quantity": 0
    },
    "DefaultRootObject": "index.html",
    "Comment": "FreightMind Frontend Distribution",
    "Enabled": true,
    "Origins": {
        "Quantity": 2,
        "Items": [
            {
                "Id": "S3-$S3_BUCKET",
                "DomainName": "$S3_BUCKET.s3-website-$AWS_REGION.amazonaws.com",
                "CustomOriginConfig": {
                    "HTTPPort": 80,
                    "HTTPSPort": 443,
                    "OriginProtocolPolicy": "http-only"
                }
            },
            {
                "Id": "EC2-Backend",
                "DomainName": "$INSTANCE_IP",
                "CustomOriginConfig": {
                    "HTTPPort": 80,
                    "HTTPSPort": 443,
                    "OriginProtocolPolicy": "http-only"
                }
            }
        ]
    },
    "DefaultCacheBehavior": {
        "TargetOriginId": "S3-$S3_BUCKET",
        "ViewerProtocolPolicy": "redirect-to-https",
        "MinTTL": 0,
        "DefaultTTL": 86400,
        "MaxTTL": 31536000,
        "ForwardedValues": {
            "QueryString": false,
            "Cookies": {
                "Forward": "none"
            },
            "Headers": {
                "Quantity": 0
            }
        },
        "TrustedSigners": {
            "Enabled": false,
            "Quantity": 0
        },
        "Compress": true
    },
    "CacheBehaviors": {
        "Quantity": 1,
        "Items": [
            {
                "PathPattern": "/api/*",
                "TargetOriginId": "EC2-Backend",
                "ViewerProtocolPolicy": "redirect-to-https",
                "MinTTL": 0,
                "DefaultTTL": 0,
                "MaxTTL": 0,
                "ForwardedValues": {
                    "QueryString": true,
                    "Cookies": {
                        "Forward": "all"
                    },
                    "Headers": {
                        "Quantity": 1,
                        "Items": ["*"]
                    }
                }
            }
        ]
    },
    "CustomErrorResponses": {
        "Quantity": 1,
        "Items": [
            {
                "ErrorCode": 404,
                "ResponsePagePath": "/index.html",
                "ResponseCode": "200",
                "ErrorCachingMinTTL": 300
            }
        ]
    },
    "PriceClass": "PriceClass_100"
}
EOF

CLOUDFRONT_ID=$(aws cloudfront create-distribution --distribution-config file:///tmp/cloudfront-config.json --query 'Distribution.Id' --output text)
echo "✅ CloudFront distribution created: $CLOUDFRONT_ID"

echo "7️⃣ Setting up RDS PostgreSQL database..."
DB_PASSWORD=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-25)
DB_SUBNET_GROUP="${PROJECT_NAME}-db-subnet-group"

# Create DB subnet group
aws rds create-db-subnet-group \
    --db-subnet-group-name $DB_SUBNET_GROUP \
    --db-subnet-group-description "FreightMind DB Subnet Group" \
    --subnet-ids $(aws ec2 describe-subnets --filters "Name=vpc-id,Values=$VPC_ID" --query 'Subnets[*].SubnetId' --output text) || echo "DB subnet group already exists"

# Create RDS instance
aws rds create-db-instance \
    --db-instance-identifier ${PROJECT_NAME}-db \
    --db-instance-class db.t3.micro \
    --engine postgres \
    --engine-version 16.3 \
    --master-username freightmind \
    --master-user-password $DB_PASSWORD \
    --allocated-storage 20 \
    --vpc-security-group-ids $SG_ID \
    --db-subnet-group-name $DB_SUBNET_GROUP \
    --no-publicly-accessible \
    --backup-retention-period 7 \
    --no-multi-az \
    --storage-type gp2 \
    --db-name freightmind || echo "RDS instance already exists"

echo "⏳ Waiting for RDS instance to be available..."
aws rds wait db-instance-available --db-instance-identifier ${PROJECT_NAME}-db

# Get RDS endpoint
DB_ENDPOINT=$(aws rds describe-db-instances --db-instance-identifier ${PROJECT_NAME}-db --query 'DBInstances[0].Endpoint.Address' --output text)
echo "✅ RDS PostgreSQL database created: $DB_ENDPOINT"

# Store database URL in AWS Systems Manager Parameter Store
DATABASE_URL="postgresql://freightmind:${DB_PASSWORD}@${DB_ENDPOINT}:5432/freightmind"
aws ssm put-parameter \
    --name "/${PROJECT_NAME}/DATABASE_URL" \
    --value "$DATABASE_URL" \
    --type "SecureString" \
    --overwrite

echo "8️⃣ Setting up Route 53 (if domain provided)..."
if [ ! -z "$DOMAIN_NAME" ]; then
    # Create hosted zone
    HOSTED_ZONE_ID=$(aws route53 create-hosted-zone --name $DOMAIN_NAME --caller-reference $(date +%s) --query 'HostedZone.Id' --output text | sed 's/\/hostedzone\///' || aws route53 list-hosted-zones --query "HostedZones[?Name=='${DOMAIN_NAME}.'].Id" --output text | sed 's/\/hostedzone\///')
    
    # Create A record pointing to CloudFront
    CLOUDFRONT_DOMAIN=$(aws cloudfront get-distribution --id $CLOUDFRONT_ID --query 'Distribution.DomainName' --output text)
    
    cat > /tmp/route53-record.json << EOF
{
    "Changes": [
        {
            "Action": "UPSERT",
            "ResourceRecordSet": {
                "Name": "$DOMAIN_NAME",
                "Type": "CNAME",
                "TTL": 300,
                "ResourceRecords": [
                    {
                        "Value": "$CLOUDFRONT_DOMAIN"
                    }
                ]
            }
        }
    ]
}
EOF
    
    aws route53 change-resource-record-sets --hosted-zone-id $HOSTED_ZONE_ID --change-batch file:///tmp/route53-record.json
    echo "✅ Route 53 configured for domain: $DOMAIN_NAME"
fi

echo ""
echo "🎉 FreightMind infrastructure setup complete!"
echo ""
echo "📋 Summary:"
echo "├─ S3 Bucket: $S3_BUCKET"
echo "├─ CloudFront Distribution: $CLOUDFRONT_ID"
echo "├─ EC2 Instance: $INSTANCE_ID ($INSTANCE_IP)"
echo "├─ RDS Database: ${PROJECT_NAME}-db ($DB_ENDPOINT)"
echo "├─ Security Group: $SG_ID"
echo "└─ SSH Key: ${KEY_NAME}.pem"
echo ""
echo "📝 Next Steps:"
echo "1. Add these GitHub Secrets:"
echo "   - AWS_ACCESS_KEY_ID: [your-access-key]"
echo "   - AWS_SECRET_ACCESS_KEY: [your-secret-key]"
echo "   - EC2_HOST: $INSTANCE_IP"
echo "   - EC2_USERNAME: ec2-user"
echo "   - EC2_PRIVATE_KEY: [contents of ${KEY_NAME}.pem]"
echo "   - EC2_PORT: 22"
echo "   - CLOUDFRONT_DISTRIBUTION_ID: $CLOUDFRONT_ID"
echo ""
echo "2. Configure application secrets:"
echo "   ./scripts/setup-secrets.sh"
echo ""
echo "3. Push to GitHub main branch to trigger deployment"
echo ""
echo "🌐 Your application will be accessible at:"
if [ ! -z "$DOMAIN_NAME" ]; then
    echo "   - Custom domain: https://$DOMAIN_NAME"
fi
CLOUDFRONT_DOMAIN=$(aws cloudfront get-distribution --id $CLOUDFRONT_ID --query 'Distribution.DomainName' --output text)
echo "   - CloudFront: https://$CLOUDFRONT_DOMAIN"
echo "   - EC2 direct: http://$INSTANCE_IP"
echo ""
echo "💰 Estimated monthly cost: ~$35-45"
echo "   - EC2 t3.medium: ~$25/month"
echo "   - RDS db.t3.micro: ~$15/month"
echo "   - S3 + CloudFront: ~$5/month"

# Cleanup temporary files
rm -f /tmp/s3-bucket-policy.json /tmp/cloudfront-config.json /tmp/route53-record.json