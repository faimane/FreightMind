# FreightMind Email Service

A professional email management microservice for the FreightMind logistics platform, built with Node.js, Express, and AWS SES v3 SDK. Features queue-based email processing with Redis and BullMQ for high-performance, reliable email delivery.

## Features

- **AWS SES v3 Integration**: Professional email delivery using AWS Simple Email Service
- **Queue-Based Processing**: Redis + BullMQ for reliable email job management
- **Professional Templates**: Beautiful HTML email templates with EJS templating
- **Rate Limiting**: Configurable email sending limits to prevent spam
- **Comprehensive Logging**: Winston-based logging with file rotation
- **Error Handling**: Robust error handling with retry mechanisms
- **Health Monitoring**: Built-in health check endpoints
- **Production Ready**: Designed for deployment on AWS, Replit, or any Node.js environment

## Email Types Supported

1. **Account Verification**: Welcome emails with verification codes
2. **Shipment Proposals**: Carrier proposal notifications with accept/decline actions

## Quick Start

### Prerequisites

- Node.js 18+ 
- Redis server
- AWS SES configured account
- AWS credentials with SES permissions

### Installation

1. Clone or copy the email-service directory
2. Install dependencies:
```bash
cd email-service
npm install
```

3. Configure environment variables (copy `.env` and update values):
```bash
cp .env .env.local
```

4. Start Redis server (if running locally):
```bash
redis-server
```

5. Start the email service:
```bash
npm start
```

6. In a separate terminal, start the email worker:
```bash
npm run worker
```

## Environment Configuration

Create a `.env` file with the following configuration:

```env
# AWS SES Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key

# Email Configuration
EMAIL_FROM_ADDRESS=noreply@yourdomain.com
EMAIL_FROM_NAME=FreightMind

# Redis Configuration
REDIS_URL=redis://localhost:6379

# Server Configuration
PORT=3001
NODE_ENV=production

# Queue Configuration
EMAIL_QUEUE_NAME=email-queue
MAX_RETRY_ATTEMPTS=3
EMAIL_RATE_LIMIT=100
```

## API Endpoints

### Health Check
```http
GET /health
```
Returns service health status and version information.

### Send Verification Email
```http
POST /email/verify
Content-Type: application/json

{
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "verificationCode": "ABC123",
  "verificationUrl": "https://yourdomain.com/verify?token=..."
}
```

### Send Shipment Proposal Email
```http
POST /email/shipment-proposal
Content-Type: application/json

{
  "customerEmail": "customer@example.com",
  "customerName": "Jane Smith",
  "proposalId": "PROP-2024-001",
  "shipmentDetails": {
    "origin": "New York, NY",
    "destination": "Los Angeles, CA",
    "shipmentType": "Standard",
    "estimatedPrice": 1250,
    "estimatedDeliveryDate": "2024-01-15",
    "weight": 500,
    "dimensions": "100x80x60 cm"
  },
  "carrierInfo": {
    "name": "Express Logistics Co.",
    "contactEmail": "carrier@example.com",
    "contactPhone": "+1-555-0123"
  },
  "proposalExpiresAt": "2024-01-10 23:59:59",
  "acceptUrl": "https://yourdomain.com/proposals/accept/...",
  "declineUrl": "https://yourdomain.com/proposals/decline/..."
}
```

### Queue Status
```http
GET /email/queue/status
```
Returns current queue statistics (waiting, active, completed, failed jobs).

### Job Status
```http
GET /email/job/:jobId/status
```
Returns detailed status of a specific email job.

## AWS SES Setup

1. **Configure SES in AWS Console**:
   - Go to AWS SES Console
   - Verify your domain or email addresses
   - Move out of sandbox mode for production use

2. **Create IAM User** with SES permissions:
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "ses:SendEmail",
                "ses:SendRawEmail"
            ],
            "Resource": "*"
        }
    ]
}
```

3. **Get AWS Credentials**:
   - Access Key ID
   - Secret Access Key
   - Note the region where SES is configured

## Deployment

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

### AWS ECS/Lambda Deployment
The service is designed to work seamlessly with AWS ECS or Lambda functions. Ensure Redis is available via AWS ElastiCache.

### Replit Deployment
1. Upload the email-service directory to Replit
2. Configure environment variables in Replit secrets
3. Use Replit's Redis add-on or external Redis service
4. Run with `npm start`

## Monitoring and Logging

### Log Files
- `logs/combined.log`: All log entries
- `logs/error.log`: Error-level logs only
- `logs/email.log`: Email activity log

### Health Monitoring
Monitor the `/health` endpoint for service availability:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "service": "FreightMind Email Service",
  "version": "1.0.0"
}
```

## Error Handling

The service includes comprehensive error handling:

- **Validation Errors**: Invalid request data returns 400 with details
- **AWS SES Errors**: Logged and retried based on configuration
- **Redis Connection**: Automatic reconnection with exponential backoff
- **Job Failures**: Failed jobs are retried up to `MAX_RETRY_ATTEMPTS`

## Development

### Running in Development
```bash
npm run dev  # Uses nodemon for auto-restart
```

### Adding New Email Types

1. Create new EJS template in `templates/`
2. Add validation schema in `server.js`
3. Add processor function in `workers/emailWorker.js`
4. Add API endpoint in `server.js`

### Testing
```bash
# Test verification email
curl -X POST http://localhost:3001/email/verify \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "firstName": "Test",
    "lastName": "User",
    "verificationCode": "123456",
    "verificationUrl": "https://example.com/verify"
  }'
```

## Security

- **Rate Limiting**: Built-in email rate limiting prevents abuse
- **Input Validation**: All inputs validated with Joi schemas
- **CORS Protection**: Configurable CORS for cross-origin requests
- **Helmet**: Security headers automatically applied
- **AWS Credentials**: Never expose AWS credentials in logs or responses

## Support

For issues or questions about the FreightMind Email Service:
1. Check the logs in `logs/` directory
2. Verify AWS SES configuration and credentials
3. Ensure Redis connectivity
4. Review queue status via `/email/queue/status` endpoint

## License

MIT License - See LICENSE file for details.