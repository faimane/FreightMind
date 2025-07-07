# FreightMind AWS Deployment Guide

## Prerequisites
- AWS CLI configured with proper permissions
- S3 bucket created
- CloudFront distribution configured
- Domain pointing to CloudFront

## Quick Deploy Commands

### 1. Update Configuration
Edit `aws-deploy.sh`:
```bash
S3_BUCKET="your-bucket-name"
CLOUDFRONT_DISTRIBUTION_ID="your-distribution-id"
```

### 2. Deploy Frontend
```bash
./aws-deploy.sh
```

### 3. Deploy Backend
```bash
./aws-backend-deploy.sh
# Upload backend-deploy/ to your EC2/ECS
```

### 4. Environment Variables (Backend)
Set these on your backend server:
```
DATABASE_URL=postgresql://user:pass@your-rds-endpoint/freightmind
SESSION_SECRET=your-secret-key
GOOGLE_MAPS_API_KEY=your-maps-key
ANTHROPIC_API_KEY=your-anthropic-key
```

### 5. CloudFront Behaviors
Configure in AWS Console:
- Default: S3 origin (static files)
- `/api/*`: Backend origin (API calls)

## Testing
1. Frontend: https://your-domain.com
2. API: https://your-domain.com/api/user
3. Health: Check all features work end-to-end

## Troubleshooting
- Check CloudFront cache if changes don't appear
- Verify backend environment variables
- Check RDS database connection
- Monitor CloudWatch logs for errors