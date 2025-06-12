# FreightMind Email Service

Enterprise-grade email microservice for FreightMind logistics platform with advanced features including AWS SES v3, queue management, bounce handling, rate limiting, and production-ready deployment.

## 🚀 Features

### Core Functionality
- **AWS SES v3 Integration** - Latest AWS SDK with enhanced performance
- **Email Queue Management** - Redis-based BullMQ for reliable email processing
- **Template Engine** - EJS templates for beautiful, responsive emails
- **Email Types** - Account verification and shipment proposal notifications

### Advanced Production Features
- **Rate Limiting** - 5 emails per hour per email address using Redis
- **Exponential Backoff** - 5 maximum retries with intelligent retry logic
- **Bounce/Complaint Handling** - AWS SNS integration with suppression lists
- **Health Monitoring** - Comprehensive health checks and logging
- **Docker Deployment** - Complete containerization with orchestration
- **Load Balancing** - NGINX with SSL termination and rate limiting
- **Monitoring** - Optional Prometheus and Grafana integration

## 📁 Project Structure

```
email-service/
├── server.js                 # Main email service API
├── workers/
│   └── emailWorker.js        # Email processing worker
├── queues/
│   └── emailQueue.js         # Queue configuration
├── templates/
│   ├── verify-email.ejs      # Account verification template
│   └── shipment-proposal.ejs # Shipment proposal template
├── utils/
│   └── logger.js             # Winston logging configuration
├── logs/                     # Application logs
├── docker-compose.yml        # Production deployment
├── Dockerfile                # API service container
├── Dockerfile.worker         # Worker service container
├── nginx.conf                # Load balancer configuration
├── redis.conf                # Redis optimization
├── integration-example.js    # FreightMind integration guide
└── package.json              # Dependencies and scripts
```

## 🛠 Installation & Setup

### Prerequisites
- Node.js 18+
- Redis 7+
- Docker & Docker Compose (for production)
- AWS SES account with verified domain

### Quick Start

1. **Clone and Install**
```bash
git clone <repository>
cd email-service
npm install
```

2. **Environment Configuration**
```bash
cp .env.example .env
# Edit .env with your AWS credentials and configuration
```

3. **Start Services**

**Development:**
```bash
npm start
```

**Production with Docker:**
```bash
docker-compose up -d
```

**With Monitoring:**
```bash
docker-compose --profile monitoring up -d
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment mode | Yes | production |
| `PORT` | API server port | No | 3001 |
| `REDIS_URL` | Redis connection URL | Yes | redis://localhost:6379 |
| `AWS_REGION` | AWS region | Yes | us-east-1 |
| `AWS_ACCESS_KEY_ID` | AWS access key | Yes | - |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key | Yes | - |
| `FROM_EMAIL` | Sender email address | Yes | - |
| `FROM_NAME` | Sender name | Yes | FreightMind |
| `MAX_RETRY_ATTEMPTS` | Maximum retry attempts | No | 5 |
| `RATE_LIMIT_MAX_REQUESTS` | Rate limit per hour | No | 5 |

### AWS SES Setup

1. **Verify Domain**
   - Go to AWS SES Console
   - Add and verify your domain
   - Set up DKIM authentication

2. **Configure SNS (for bounce handling)**
   - Create SNS topic for bounces/complaints
   - Subscribe your webhook endpoint: `https://your-domain.com/sns/bounce-complaint`
   - Configure SES to publish to SNS topic

3. **Production Access**
   - Request production access in SES console
   - Set up reputation monitoring

## 🌐 API Endpoints

### Email Operations

**Send Verification Email**
```http
POST /email/verify
Content-Type: application/json

{
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "verificationCode": "123456",
  "verificationUrl": "https://app.freightmind.com/verify?token=..."
}
```

**Send Shipment Proposal**
```http
POST /email/shipment-proposal
Content-Type: application/json

{
  "customerEmail": "customer@company.com",
  "customerName": "Jane Smith",
  "proposalId": "PROP-12345",
  "shipmentDetails": {
    "origin": "New York, NY",
    "destination": "Los Angeles, CA",
    "weight": "500 lbs",
    "dimensions": "48x40x36 inches"
  },
  "carrierInfo": {
    "name": "FreightMind Logistics",
    "phone": "+1-555-123-4567",
    "email": "proposals@freightmind.com"
  },
  "proposalExpiresAt": "2024-01-15T23:59:59Z",
  "acceptUrl": "https://app.freightmind.com/proposals/PROP-12345/accept",
  "declineUrl": "https://app.freightmind.com/proposals/PROP-12345/decline"
}
```

### Monitoring & Management

**Health Check**
```http
GET /health
```

**Queue Statistics**
```http
GET /email/queue-stats
```

**Job Status**
```http
GET /email/job/:jobId
```

**Suppression List**
```http
GET /email/suppression-list
```

**Manual Suppression**
```http
POST /email/suppress
{
  "email": "spam@example.com",
  "reason": "Manual suppression"
}
```

## 🔗 Integration with FreightMind

### Using FreightMindEmailClient

```javascript
const { FreightMindEmailClient } = require('./integration-example');

const emailClient = new FreightMindEmailClient('http://email-service:3001');

// Send verification email
await emailClient.sendVerificationEmail({
  email: user.email,
  firstName: user.firstName,
  lastName: user.lastName,
  verificationCode: code,
  verificationUrl: `${baseUrl}/verify?token=${token}`
});

// Send shipment proposal
await emailClient.sendShipmentProposal({
  customerEmail: booking.customerEmail,
  customerName: booking.customerName,
  proposalId: proposal.id,
  shipmentDetails: proposal.shipmentDetails,
  carrierInfo: proposal.carrierInfo,
  proposalExpiresAt: proposal.expiresAt,
  acceptUrl: `${baseUrl}/proposals/${proposal.id}/accept`,
  declineUrl: `${baseUrl}/proposals/${proposal.id}/decline`
});
```

### Express.js Middleware Integration

```javascript
const emailMiddleware = require('./email-middleware');
app.use('/api', emailMiddleware);

// Automatically sends verification emails on user registration
app.post('/api/users/register', async (req, res) => {
  const user = await createUser(req.body);
  // Email is sent automatically via middleware
  res.json({ success: true, userId: user.id });
});
```

## 🐳 Production Deployment

### Docker Compose Deployment

**Standard Deployment:**
```bash
docker-compose up -d
```

**With Monitoring Stack:**
```bash
docker-compose --profile monitoring up -d
```

### AWS/Cloud Deployment

1. **Configure Load Balancer**
   - Use Application Load Balancer
   - Configure health checks on `/health`
   - Set up SSL termination

2. **Redis Configuration**
   - Use AWS ElastiCache or Redis Cloud
   - Enable persistence and backups
   - Configure appropriate instance size

3. **Monitoring Setup**
   - CloudWatch integration
   - Custom metrics for email delivery rates
   - Alerting for failed emails and queue backlogs

### Scaling Considerations

- **Horizontal Scaling**: Deploy multiple worker instances
- **Redis Optimization**: Tune memory and persistence settings
- **Rate Limiting**: Adjust based on AWS SES limits
- **Monitoring**: Set up alerts for queue depth and error rates

## 📊 Monitoring & Observability

### Built-in Metrics
- Email delivery success/failure rates
- Queue depth and processing times
- Bounce and complaint rates
- Rate limiting violations

### Prometheus Metrics (Optional)
- `freightmind_emails_sent_total`
- `freightmind_emails_failed_total`
- `freightmind_queue_depth`
- `freightmind_processing_duration_seconds`

### Log Files
- `logs/email.log` - Email processing logs
- `logs/bounce-complaint.log` - Bounce/complaint handling
- `logs/error.log` - Error logs

## 🔒 Security Features

### Rate Limiting
- 5 emails per hour per email address
- Redis-based tracking across instances
- Configurable limits and windows

### Bounce Protection
- Automatic suppression of bounced emails
- Complaint handling and suppression
- AWS SNS webhook validation

### Input Validation
- Joi schema validation for all endpoints
- Email address validation
- Template data sanitization

## 🧪 Testing

### Unit Tests
```bash
npm test
```

### Load Testing
```bash
npm run load-test
```

### Integration Testing
```bash
npm run test:integration
```

## 🚨 Troubleshooting

### Common Issues

**Email Not Sending**
1. Check AWS SES credentials and region
2. Verify sender email is verified in SES
3. Check queue status: `GET /email/queue-stats`
4. Review logs for detailed error messages

**High Bounce Rate**
1. Verify email list quality
2. Check domain reputation
3. Review email content for spam triggers
4. Monitor AWS SES reputation dashboard

**Queue Backlog**
1. Scale worker instances
2. Check Redis memory usage
3. Review worker processing times
4. Monitor for failed jobs

### Performance Optimization

**Email Throughput**
- Increase worker concurrency
- Optimize template rendering
- Use Redis clustering for high volume

**Memory Usage**
- Tune Redis memory settings
- Implement job result expiration
- Monitor container memory limits

## 📚 Additional Resources

- [AWS SES Documentation](https://docs.aws.amazon.com/ses/)
- [BullMQ Documentation](https://docs.bullmq.io/)
- [Redis Configuration Guide](https://redis.io/documentation)
- [Docker Compose Reference](https://docs.docker.com/compose/)

## 🤝 Support

For technical support or feature requests:
- Email: support@freightmind.com
- Documentation: [FreightMind Docs](https://docs.freightmind.com)
- Issues: Create an issue in the repository

---

**FreightMind Email Service** - Enterprise-grade email infrastructure for modern logistics platforms.