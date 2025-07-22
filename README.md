# FreightMind - AI-Powered Logistics Management Platform

FreightMind is a comprehensive logistics management platform that leverages advanced AI and geospatial technologies to provide intelligent route planning, real-time tracking, and comprehensive analytics for global transportation needs.

## Features

### Core Functionality
- **Advanced Route Optimization**: AI-powered route planning with multi-modal transport support
- **Real-time GPS Tracking**: Live fleet tracking with driver mobile app integration
- **Intelligent Analytics**: Comprehensive dashboard with predictive insights
- **Document Generation**: Automated creation of bills of lading, invoices, and logistics documents
- **Warehouse Management**: Complete inventory tracking with barcode/QR code support
- **Payment Integration**: Stripe and PayPal payment processing

### AI-Powered Features
- **Contextual AI Insights**: Real-time traffic, weather, and elevation analysis
- **Route Recommendations**: Claude AI-powered logistics optimization
- **Multi-language Support**: 8-language interface (English, French, German, Spanish, Chinese, Arabic, Turkish, Dutch)
- **PDF Report Generation**: Comprehensive AI insights with mobile-friendly downloads

### Transport Modes
- Ground freight with highway optimization
- Air freight with global airport database
- Sea freight with international port routing
- Mixed-mode transport for intercontinental shipments

## Technology Stack

### Frontend
- React with TypeScript
- Vite build system
- Tailwind CSS with Radix UI components
- TanStack React Query for data management
- Wouter for routing

### Backend
- Express.js with TypeScript
- PostgreSQL with Drizzle ORM
- Session-based authentication
- WebSocket for real-time tracking
- RESTful API architecture

### External Integrations
- Google Maps API for geocoding and routing
- Anthropic Claude for AI recommendations
- Stripe & PayPal for payments
- AWS SES for email notifications
- Firebase for authentication (optional)

## Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 16+
- Google Maps API key

### Installation
```bash
# Clone the repository
git clone https://github.com/yourusername/freightmind.git
cd freightmind

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Initialize database
npm run db:push
npm run db:seed

# Start development server
npm run dev
```

### Environment Variables
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/freightmind
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
SESSION_SECRET=your_session_secret
ANTHROPIC_API_KEY=your_anthropic_api_key (optional)
STRIPE_SECRET_KEY=your_stripe_key (optional)
PAYPAL_CLIENT_ID=your_paypal_client_id (optional)
PAYPAL_CLIENT_SECRET=your_paypal_client_secret (optional)
```

## Quick Deployment to AWS

### Cost-Optimized AWS Deployment (~$35-45/month)

Complete automated deployment using EC2, S3, and Route 53:

```bash
# 1. Set up GitHub repository (automated)
./scripts/setup-github-repository.sh freightmind yourusername yourdomain.com

# 2. Set up AWS infrastructure  
./scripts/setup-ec2-infrastructure.sh yourdomain.com

# 3. Configure GitHub secrets (follow the prompts)
./scripts/setup-github-secrets.sh yourusername/freightmind

# 4. Configure application secrets
./scripts/setup-secrets.sh

# 5. Deploy
git push origin main
```

Your application will be live in 5-10 minutes with:
- **Frontend**: Global CDN via CloudFront  
- **Backend**: EC2 instance with nginx reverse proxy
- **Database**: Managed PostgreSQL RDS
- **Monitoring**: Automated health checks and logging
- **SSL**: Automatic HTTPS via CloudFront
- **Scaling**: Ready for auto-scaling configuration

### Alternative: ECS Fargate Deployment (~$50-70/month)

For enterprise-grade deployment with full containerization:

```bash
# Set up ECS infrastructure
./scripts/deploy.sh production

# Configure secrets
./scripts/setup-secrets.sh
```

### Documentation
- **[EC2 Deployment Guide](EC2-DEPLOYMENT-GUIDE.md)** - Detailed EC2/S3/Route53 setup
- **[GitHub Repository Setup](GITHUB-DEPLOYMENT-SETUP.md)** - Complete repository configuration
- **[Repository Setup Guide](REPOSITORY-SETUP-GUIDE.md)** - Step-by-step setup instructions

### Local Docker Deployment
```bash
# Build production image
docker build -t freightmind -f Dockerfile.production .

# Run with docker-compose (create docker-compose.yml first)
docker-compose up -d
```

## Architecture

### Database Schema
- **Users & Authentication**: Role-based access (admin, manager, driver)
- **Shipments**: Complete lifecycle tracking with status updates
- **Fleet Management**: Vehicle assignment and GPS tracking
- **Warehouse Operations**: Inventory management with locations
- **Documents**: Generated logistics documents storage
- **Analytics**: KPI tracking and reporting

### API Endpoints
- `/api/auth/*` - Authentication and session management
- `/api/shipments/*` - Shipment CRUD operations
- `/api/fleet/*` - Vehicle and driver management  
- `/api/analytics/*` - Dashboard and reporting data
- `/api/ai/*` - AI insights and route optimization
- `/api/documents/*` - Document generation and management

### Real-time Features
- WebSocket connections for live GPS tracking
- Real-time shipment status updates
- Live dashboard metrics
- Mobile driver app synchronization

## Development

### Project Structure
```
freightmind/
├── client/                 # React frontend
│   ├── src/components/     # Reusable UI components
│   ├── src/pages/         # Application pages
│   └── src/lib/           # Utilities and configurations
├── server/                # Express backend
│   ├── routes/            # API route handlers
│   └── utils/             # Server utilities
├── db/                    # Database configuration
├── shared/                # Shared TypeScript types
├── .github/workflows/     # CI/CD automation
└── .aws/                  # AWS deployment configs
```

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run db:push` - Update database schema
- `npm run db:seed` - Seed database with sample data
- `npm run docker:build` - Build Docker image

### Contributing
1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## Mobile Support

FreightMind includes a companion driver mobile app with features:
- GPS location tracking
- Shipment status updates  
- Route navigation
- Document scanning
- Offline capability

## API Documentation

RESTful API with comprehensive endpoint documentation available at `/api/docs` when running the server.

### Authentication
Session-based authentication with secure cookie storage. API endpoints require valid session.

### Rate Limiting  
Implemented per-endpoint rate limiting to prevent abuse.

## Monitoring & Analytics

- CloudWatch integration for AWS deployments
- Custom analytics dashboard
- Performance monitoring
- Error tracking and alerting

## Security

- HTTPS/TLS encryption in production
- SQL injection prevention via ORM
- XSS protection headers
- CSRF protection
- Session security hardening
- Input validation and sanitization

## Cost Optimization

### AWS Production (~$50-70/month)
- ECS Fargate: $25/month
- RDS PostgreSQL: $15/month  
- Application Load Balancer: $20/month
- Data transfer: $5-10/month

### Scaling Options
- Auto-scaling ECS services
- RDS read replicas
- CloudFront CDN distribution
- Multi-region deployment

## Support

For issues and questions:
1. Check the deployment guide
2. Review AWS CloudWatch logs
3. Verify environment variables
4. Test database connectivity  
5. Check GitHub Actions workflow logs

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- Built with modern web technologies
- Powered by AI for intelligent logistics
- Designed for global freight operations
- Optimized for cloud deployment

---

**FreightMind** - Intelligent Logistics Management for the Digital Age