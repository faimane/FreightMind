# FreightMind Production Deployment Guide

## Payment Integration Setup

### Stripe Configuration

1. **Create Stripe Account**
   - Sign up at https://stripe.com
   - Complete business verification
   - Enable live mode

2. **Get API Keys**
   - Navigate to Developers > API keys
   - Copy your publishable key (starts with `pk_live_`)
   - Copy your secret key (starts with `sk_live_`)

3. **Environment Variables**
   ```bash
   STRIPE_SECRET_KEY=sk_live_your_secret_key
   VITE_STRIPE_PUBLIC_KEY=pk_live_your_publishable_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   ```

4. **Configure Webhooks**
   - Go to Developers > Webhooks
   - Add endpoint: `https://yourdomain.com/webhook/stripe`
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copy webhook secret to environment

### PayPal Configuration

1. **Create PayPal Business Account**
   - Sign up at https://developer.paypal.com
   - Create a new app in your dashboard
   - Switch to live mode for production

2. **Get API Credentials**
   - Navigate to your app settings
   - Copy Client ID and Client Secret

3. **Environment Variables**
   ```bash
   PAYPAL_CLIENT_ID=your_live_client_id
   PAYPAL_CLIENT_SECRET=your_live_client_secret
   ```

4. **Configure Webhooks**
   - In PayPal Developer Dashboard
   - Add webhook URL: `https://yourdomain.com/webhook/paypal`
   - Subscribe to: `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.DENIED`

## Database Setup

### Production Database
```sql
-- Ensure subscription tracking tables exist
CREATE TABLE IF NOT EXISTS user_subscriptions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  plan_id VARCHAR(50) NOT NULL,
  stripe_subscription_id VARCHAR(255),
  paypal_subscription_id VARCHAR(255),
  status VARCHAR(50) DEFAULT 'active',
  current_period_start TIMESTAMP,
  current_period_end TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Index for performance
CREATE INDEX idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_status ON user_subscriptions(status);
```

## Security Configuration

### HTTPS Setup
- Ensure SSL certificate is properly configured
- All payment endpoints require HTTPS
- Update CORS settings for production domain

### Environment Security
```bash
# Required for production
NODE_ENV=production
SESSION_SECRET=your_secure_session_secret_min_32_chars

# Database
DATABASE_URL=postgresql://user:password@host:port/database

# Payment Processing
STRIPE_SECRET_KEY=sk_live_...
VITE_STRIPE_PUBLIC_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
PAYPAL_CLIENT_ID=your_live_client_id
PAYPAL_CLIENT_SECRET=your_live_client_secret
```

## Deployment Checklist

### Pre-Deployment
- [ ] Test all payment flows in sandbox/test mode
- [ ] Verify webhook endpoints respond correctly
- [ ] Test subscription creation and management
- [ ] Validate error handling for failed payments
- [ ] Confirm email notifications work
- [ ] Test refund and cancellation flows

### Payment Testing
- [ ] Test successful Stripe payments
- [ ] Test failed Stripe payments
- [ ] Test successful PayPal payments
- [ ] Test PayPal cancellations
- [ ] Verify webhook delivery for both systems
- [ ] Test subscription upgrades/downgrades

### Production Monitoring
- [ ] Set up logging for payment events
- [ ] Monitor webhook delivery success rates
- [ ] Track payment failure rates
- [ ] Set up alerts for payment system issues
- [ ] Monitor subscription churn rates

## Post-Deployment

### Payment Analytics
- Track conversion rates by payment method
- Monitor failed payment patterns
- Analyze subscription upgrade/downgrade trends
- Set up automated reconciliation between payment providers and internal records

### Compliance
- Ensure PCI DSS compliance (handled by Stripe/PayPal)
- Implement proper data retention policies
- Set up audit logs for payment transactions
- Configure automated backup procedures

## Troubleshooting

### Common Issues
1. **Webhook Failures**: Check endpoint URLs and secret keys
2. **Payment Declines**: Implement retry logic and user notifications
3. **Subscription Sync**: Regular reconciliation between payment providers and database
4. **API Rate Limits**: Implement proper retry mechanisms with exponential backoff

### Support Contacts
- Stripe Support: https://support.stripe.com
- PayPal Developer Support: https://developer.paypal.com/support