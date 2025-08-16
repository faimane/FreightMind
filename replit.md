# FreightMind - Logistics Management Platform

## Overview
FreightMind is a comprehensive logistics management platform designed to provide end-to-end freight management capabilities. It supports shipment tracking, fleet management, warehouse operations, and real-time GPS tracking across both web and mobile applications. The platform aims to streamline logistics processes, optimize routes, manage inventory, and provide AI-powered insights for efficient supply chain operations. It integrates various third-party services to deliver a robust and interconnected solution for global freight management with a clear business vision for market leadership.

## User Preferences
Preferred communication style: Simple, everyday language.
Branch Management: All changes should go to replit-agent branch, main branch protected from direct modifications.
AI Service: Use Anthropic Claude exclusively for all AI features, no OpenAI dependency required.

## System Architecture

### UI/UX Decisions
-   **Frontend Framework**: React with TypeScript.
-   **UI Library**: Radix UI components styled with Tailwind CSS for a modern and accessible interface.
-   **Styling**: Tailwind CSS with custom theme extensions for consistent branding and visual appeal, including professional logo branding.
-   **Accessibility**: Comprehensive contrast accessibility fixes across all interactive elements.
-   **Responsiveness**: Designed to adapt across web and mobile platforms.
-   **Multilingual Support**: Full internationalization for 8 languages (English, French, German, Spanish, Chinese, Arabic, Turkish, Dutch) with RTL support for Arabic.
-   **PDF Generation**: Professional PDF layouts for documents and AI insights with proper branding.

### Technical Implementations
-   **Frontend State Management**: React hooks and context.
-   **Frontend Build Tool**: Vite.
-   **Backend Framework**: Express.js with TypeScript.
-   **Database**: PostgreSQL with Drizzle ORM.
-   **Authentication**: Session-based authentication with multi-role system (admin, warehouse_staff, driver, user).
-   **Real-time Capabilities**: WebSocket integration for live GPS tracking.
-   **File Storage**: Local file system with configurable AWS S3 support.
-   **Document Management**: Generation of logistics documents (bills of lading, invoices, CMR documents) with customization and PDF download.
-   **Payment Processing**: Integration with Stripe and PayPal for subscriptions and usage-based billing.
-   **AI-Powered Features**: Integration with Anthropic Claude for advanced logistics insights, route optimization, weather-aware planning, and automated document generation.
-   **Route Analysis**: Intelligent route segmentation with dynamic intervals, real-time GPS tracking, elevation analysis, traffic analysis, and mixed-mode transport optimization using Google Maps API.
-   **Fleet Management**: Real-time GPS tracking, driver mobile app integration, vehicle assignment, and route optimization.
-   **Warehouse Management**: Inventory tracking, multi-warehouse operations, stock level monitoring, and CSV import/export.
-   **Deployment Strategy**: Optimized for Replit native deployment with branch protection. Ready for Replit's autoscale deployment.

### Feature Specifications
-   **User Management**: Multi-role system and session-based authentication.
-   **Shipment Management**: End-to-end shipment lifecycle tracking, document generation, and real-time status updates.
-   **Fleet Tracking**: Real-time GPS, vehicle assignment, and route optimization.
-   **Warehouse Management**: Inventory, multi-warehouse, stock alerts, CSV.
-   **Payment Integration**: Stripe and PayPal for secure transactions and subscription management.
-   **AI Integration**: Anthropic Claude for intelligent route optimization, weather-aware planning, and multilingual support for AI recommendations.
-   **Route Intelligence**: Highway-optimized routes, realistic travel times, and authentic geographical waypoints derived from Google Maps API.

## External Dependencies

-   **Google Maps API**: Used for geocoding, routing, fleet tracking, and providing authentic geographical data for route analysis (including Places API for autocomplete).
-   **PostgreSQL**: The primary relational database for all platform data, managed via Drizzle ORM.
-   **Anthropic API**: Integrated for AI-powered logistics optimization and generation of smart recommendations.
-   **Stripe**: Payment gateway for credit card processing and subscription management.
-   **PayPal**: Alternative payment gateway for secure transactions and subscriptions.
-   **AWS SES**: Used for email notifications (optional).
-   **AWS Services (for production deployment)**:
    -   **EC2**: Backend application hosting behind ALB at api.freightmind.co.
    -   **S3 Bucket**: Frontend assets at freightmind-frontend-assets-522814733876.
    -   **CloudFront**: CDN serving app.freightmind.co with /api/* forwarding to ALB.
    -   **Application Load Balancer**: Routes HTTPS traffic to EC2 instances.
    -   **Route 53**: DNS management for freightmind.co domains.

## Recent Updates (August 16, 2025)

-   **Production Deployment Fixed**: GitHub Actions workflow updated to properly inject Vite environment variables at build time.
-   **CORS Configuration**: Updated to include app.freightmind.co, freightmind.co, and CloudFront domains.
-   **Stripe Integration**: Fixed initialization with proper secret key handling and error checking.
-   **Health Checks**: Dual health check system testing both ALB and direct EC2 endpoints.
-   **Required Secrets**: VITE_GOOGLE_MAPS_API_KEY, STRIPE_PUBLISHABLE_KEY, STRIPE_SECRET_KEY, CLOUDFRONT_DISTRIBUTION_ID.