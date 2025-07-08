#!/bin/bash

# AWS SES Email Setup for FreightMind
# Configure AWS Simple Email Service for production email sending

set -e

DOMAIN_NAME=${1}
AWS_REGION=${2:-"us-east-1"}

if [ -z "$DOMAIN_NAME" ]; then
    echo "❌ Usage: ./aws-ses-setup.sh DOMAIN_NAME [AWS_REGION]"
    echo "Example: ./aws-ses-setup.sh yourdomain.com us-east-1"
    exit 1
fi

echo "📧 Setting up AWS SES for FreightMind email functionality..."
echo "   Domain: $DOMAIN_NAME"
echo "   Region: $AWS_REGION"

# Step 1: Verify domain identity
echo "🔍 Setting up domain verification..."
aws ses verify-domain-identity --domain $DOMAIN_NAME --region $AWS_REGION

# Step 2: Create configuration set
echo "⚙️  Creating SES configuration set..."
aws sesv2 create-configuration-set \
    --configuration-set-name "freightmind-emails" \
    --region $AWS_REGION 2>/dev/null || echo "Configuration set already exists"

# Step 3: Set up DKIM
echo "🔐 Setting up DKIM authentication..."
aws ses verify-domain-dkim --domain $DOMAIN_NAME --region $AWS_REGION

# Step 4: Create email addresses
echo "📮 Verifying email addresses..."
EMAIL_ADDRESSES=(
    "noreply@${DOMAIN_NAME}"
    "support@${DOMAIN_NAME}"
    "orders@${DOMAIN_NAME}"
    "notifications@${DOMAIN_NAME}"
)

for email in "${EMAIL_ADDRESSES[@]}"; do
    aws ses verify-email-identity --email-address "$email" --region $AWS_REGION || true
    echo "   Verification email sent to: $email"
done

# Step 5: Set up sending statistics
echo "📊 Enabling sending statistics..."
aws ses put-configuration-set-event-destination \
    --configuration-set-name "freightmind-emails" \
    --event-destination Name=cloudwatch-event-destination,Enabled=true,CloudWatchDestination='{
        "DimensionConfigurations": [
            {
                "DimensionName": "MessageTag",
                "DefaultDimensionValue": "freightmind",
                "DimensionValueSource": "messageTag"
            }
        ]
    }' \
    --region $AWS_REGION 2>/dev/null || echo "Event destination already exists"

# Step 6: Request production access (if in sandbox)
echo "🚀 Checking SES sending quota..."
SENDING_QUOTA=$(aws ses get-send-quota --region $AWS_REGION --query 'Max24HourSend' --output text)

if [ "$SENDING_QUOTA" == "200" ]; then
    echo "⚠️  SES is in sandbox mode (200 emails/day limit)"
    echo "   To send to unverified addresses, request production access:"
    echo "   AWS Console > SES > Account dashboard > Request production access"
else
    echo "✅ SES production access active (${SENDING_QUOTA} emails/day)"
fi

# Step 7: Create IAM policy for application
echo "🔑 Creating IAM policy for email sending..."
cat > ses-policy.json << 'EOF'
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "ses:SendEmail",
                "ses:SendRawEmail",
                "ses:GetSendQuota",
                "ses:GetSendStatistics"
            ],
            "Resource": "*"
        }
    ]
}
EOF

aws iam create-policy \
    --policy-name FreightMindSESPolicy \
    --policy-document file://ses-policy.json \
    --description "Policy for FreightMind to send emails via SES" 2>/dev/null || echo "Policy already exists"

# Step 8: Create environment variables template
echo "📝 Creating environment variables template..."
cat > ses-environment-variables.txt << EOF
# Add these environment variables to your EC2 instance or ECS task

# AWS SES Configuration
AWS_SES_REGION=$AWS_REGION
SES_FROM_EMAIL=noreply@$DOMAIN_NAME
SES_SUPPORT_EMAIL=support@$DOMAIN_NAME
SES_CONFIGURATION_SET=freightmind-emails

# For EC2 deployment, also add:
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here

# Email templates
EMAIL_SHIPMENT_NOTIFICATION_TEMPLATE=freightmind-shipment-notification
EMAIL_WELCOME_TEMPLATE=freightmind-welcome
EMAIL_PASSWORD_RESET_TEMPLATE=freightmind-password-reset
EOF

# Step 9: Get DNS records for domain verification
echo "🌐 Getting DNS records for domain verification..."
aws ses get-identity-verification-attributes \
    --identities $DOMAIN_NAME \
    --region $AWS_REGION \
    --query "VerificationAttributes.\"$DOMAIN_NAME\".VerificationToken" \
    --output text > verification-token.txt

if [ -s verification-token.txt ]; then
    VERIFICATION_TOKEN=$(cat verification-token.txt)
    echo ""
    echo "📋 DNS Records to add in Route 53:"
    echo "   Type: TXT"
    echo "   Name: _amazonses.$DOMAIN_NAME"
    echo "   Value: $VERIFICATION_TOKEN"
    echo ""
fi

# Step 10: Get DKIM tokens
echo "🔐 Getting DKIM tokens..."
aws ses get-identity-dkim-attributes \
    --identities $DOMAIN_NAME \
    --region $AWS_REGION \
    --query "DkimAttributes.\"$DOMAIN_NAME\".DkimTokens" \
    --output text > dkim-tokens.txt

if [ -s dkim-tokens.txt ]; then
    echo "📋 DKIM CNAME records to add in Route 53:"
    while read -r token; do
        echo "   Type: CNAME"
        echo "   Name: ${token}._domainkey.$DOMAIN_NAME"
        echo "   Value: ${token}.dkim.amazonses.com"
        echo ""
    done < dkim-tokens.txt
fi

echo "✅ AWS SES setup completed!"
echo ""
echo "📧 Email Features Available:"
echo "   ✓ Shipment notifications"
echo "   ✓ Welcome emails"
echo "   ✓ Password reset emails"
echo "   ✓ Order confirmations"
echo "   ✓ Delivery notifications"
echo ""
echo "📋 Next Steps:"
echo "1. Add DNS records shown above to Route 53"
echo "2. Wait for domain verification (up to 72 hours)"
echo "3. Add environment variables to your EC2 instance"
echo "4. Test email sending with: curl http://your-api/api/test-email"
echo ""
echo "💰 SES Pricing:"
echo "   • First 62,000 emails/month: FREE"
echo "   • Additional emails: $0.10 per 1,000"
echo "   • Data transfer: $0.12 per GB"

# Clean up
rm -f ses-policy.json verification-token.txt dkim-tokens.txt