# 🚚 FreightMind - Intelligent Logistics Management Platform

A comprehensive logistics management SaaS platform with AI-powered route optimization, real-time fleet tracking, and multilingual support.

## ✨ Features

- **AI Route Optimization** - Claude-powered intelligent routing with real highway analysis
- **Real-time Fleet Tracking** - GPS tracking with mobile driver app integration
- **Multilingual Support** - Complete localization in 8 languages
- **Document Management** - Automated PDF generation for logistics documents
- **Payment Integration** - Stripe and PayPal subscription management
- **Warehouse Management** - Inventory tracking with barcode support
- **Mobile Compatibility** - Enhanced mobile PDF downloads and responsive design

## 🏗️ Architecture

- **Frontend**: React with TypeScript, Vite, Tailwind CSS
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Session-based with optional Firebase OAuth
- **Infrastructure**: AWS deployment with EC2, RDS, S3, CloudFront

## 🚀 Quick Start

### Local Development

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/freightmind.git
cd freightmind

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Configure your environment variables

# Setup database
npm run db:push
npm run db:seed

# Start development server
npm run dev
```

### AWS Deployment

```bash
# Deploy infrastructure
./scripts/deploy-aws-infrastructure.sh

# Setup GitHub integration
./scripts/setup-github-repository.sh username/repository-name

# Deploy application
git push origin main
```

## 🌐 Deployment Options

### Option 1: AWS Production Deployment
- **Cost**: ~$35-45/month
- **Features**: Auto-scaling, global CDN, enterprise security
- **Infrastructure**: EC2, RDS, S3, CloudFront, Route 53

### Option 2: Replit Deployment
- **Cost**: Free tier available
- **Features**: Zero configuration, instant deployment
- **Domain**: `.replit.app` subdomain included

## 📊 Tech Stack

| Category | Technology |
|----------|------------|
| **Frontend** | React, TypeScript, Vite, Tailwind CSS |
| **Backend** | Express.js, TypeScript, Drizzle ORM |
| **Database** | PostgreSQL |
| **Authentication** | Express Sessions, Firebase (optional) |
| **Payments** | Stripe, PayPal |
| **AI/ML** | Anthropic Claude, Google Maps API |
| **Infrastructure** | AWS (EC2, RDS, S3, CloudFront) |
| **CI/CD** | GitHub Actions |

## 🔧 Environment Variables

### Required
```env
DATABASE_URL=postgresql://user:password@host:port/database
SESSION_SECRET=your-secure-session-secret
NODE_ENV=production
```

### Optional Services
```env
GOOGLE_MAPS_API_KEY=your-google-maps-key
STRIPE_SECRET_KEY=your-stripe-secret-key
PAYPAL_CLIENT_ID=your-paypal-client-id
PAYPAL_CLIENT_SECRET=your-paypal-client-secret
ANTHROPIC_API_KEY=your-anthropic-api-key
```

## 📚 Documentation

- [AWS Deployment Guide](./AWS_DEPLOYMENT_STEPS.md)
- [GitHub Setup Guide](./GITHUB-DEPLOYMENT-SETUP.md)
- [Infrastructure Overview](./AWS_DEPLOYMENT_SUMMARY.md)
- [Troubleshooting Guide](./QUICK_FIX_GUIDE.md)

## 🔐 Security

- VPC isolation with private database subnets
- Encrypted secrets in AWS Parameter Store
- Session-based authentication with secure cookies
- HTTPS termination via CloudFront
- Minimal IAM permissions with least privilege

## 🌍 Internationalization

Full support for 8 languages:
- English, French, German, Spanish
- Chinese, Arabic, Turkish, Dutch

## 📱 Mobile Support

- Responsive design for all screen sizes
- Enhanced PDF downloads for mobile devices
- Progressive Web App capabilities
- Mobile driver application integration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in this repository
- Check the troubleshooting documentation
- Review the deployment guides

## 🎯 Production Ready

This platform is production-ready with:
- Comprehensive test coverage
- Automated deployment pipeline
- Professional AWS infrastructure
- Security best practices
- Monitoring and logging
- Cost-optimized resource utilization

Deploy your logistics platform in minutes with enterprise-grade infrastructure!# Deployment test
# Deployment pipeline test
