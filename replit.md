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
-   **PDF Generation**: Professional PDF layouts for documents and AI insights with proper branding. Bill of Lading uses a dedicated multi-language generator (server/services/documents/templates/billOfLading.ts) supporting 8 languages with Noto fonts (fonts/ directory) for CJK and Arabic script rendering.

### Technical Implementations
-   **Frontend State Management**: React hooks and context.
-   **Frontend Build Tool**: Vite.
-   **Backend Framework**: Express.js with TypeScript.
-   **Database**: PostgreSQL with Drizzle ORM, connection pooling, optimized indexes, and health monitoring.
-   **Authentication**: Session-based authentication with multi-role system (admin, warehouse_staff, driver, user).
-   **Subscription Enforcement**: Global middleware (`enforceSubscription`) verifies subscription/trial status from database on every protected API request. Admin users are always exempt. Expired trials and non-subscribers receive 403 with redirect to subscription page. Public paths (auth, billing, user profile, subscription management, dashboard, webhooks) are exempt from subscription checks.
-   **Security**: Comprehensive security middleware (Helmet, CORS, rate limiting), SQL injection prevention, XSS protection, HTTPS enforcement.
-   **Performance**: Request compression, in-memory caching with LRU eviction, response time tracking, slow query detection.
-   **Monitoring**: Health check endpoints (/api/monitoring/health, /ready, /metrics), database metrics, cache performance, memory usage tracking.
-   **Real-time Capabilities**: WebSocket integration for live GPS tracking.
-   **File Storage**: Local file system with configurable AWS S3 support.
-   **Document Management**: Generation of logistics documents (bills of lading, invoices, CMR documents) with customization and PDF download.
-   **Payment Processing**: Integration with Stripe and PayPal for subscriptions and usage-based billing.
-   **AI-Powered Features**: Integration with Anthropic Claude for advanced logistics insights, route optimization, weather-aware planning, and automated document generation.
-   **Route Analysis**: Intelligent route segmentation with dynamic intervals, real-time GPS tracking, elevation analysis, traffic analysis, and mixed-mode transport optimization using Google Maps API.
-   **Fleet Management**: Real-time GPS tracking, driver mobile app integration, vehicle assignment, and route optimization.
-   **Warehouse Management**: Inventory tracking, multi-warehouse operations, stock level monitoring, and CSV import/export.
-   **Deployment Strategy**: Production-optimized with separate entry point (server/index.production.ts) that excludes dev dependencies. AWS EC2 deployment on port 8000 via GitHub Actions with S3/CloudFront for frontend. Environment variables managed via .env file at /opt/freightmind/.env with proper permissions (600). Includes graceful shutdown handling, static file serving, and production-specific optimizations.

### Feature Specifications
-   **User Management**: Multi-role system and session-based authentication.
-   **Shipment Management**: End-to-end shipment lifecycle tracking, document generation, and real-time status updates.
-   **Fleet Tracking**: Real-time GPS, vehicle assignment, and route optimization.
-   **Warehouse Management**: Inventory, multi-warehouse, stock alerts, CSV.
-   **Payment Integration**: Stripe and PayPal for secure transactions and subscription management.
-   **AI Integration**: Anthropic Claude for intelligent route optimization, weather-aware planning, and multilingual support for AI recommendations.
-   **Route Intelligence**: Highway-optimized routes, realistic travel times, and authentic geographical waypoints derived from Google Maps API.
-   **Fuel Cost Calculator**: Terrain-adjusted fuel cost estimation integrated into route analysis. Uses EIA API for live US diesel prices (6-hour cache, fallback to hardcoded values). Terrain multipliers computed from per-segment elevation grades (flat ×1.0, mild ×1.10, moderate ×1.22, steep ×1.40). Supports metric (L/100km) and imperial (MPG) unit systems with market auto-detection from user country/currency. Vehicle profiles: light truck, medium truck, heavy truck, van.
-   **Unit System Preference**: Users can set metric or imperial units in Account Settings → Preferences. Stored in `users.unit_system` column. Preference auto-initializes from country code and currency.
-   **Affiliate System**: Complete in-house affiliate tracking with referral cookies (fm_ref, httpOnly, 30-day), Stripe webhook integration for conversions (customer.subscription.created) and monthly commissions (invoice.payment_succeeded, 20% rate), affiliate dashboard (/affiliate/dashboard), affiliate apply page (/affiliate/apply), and admin management UI (/admin/affiliates).
-   **AWS Marketplace**: ResolveCustomer, GetEntitlements, MeterUsage (hourly scheduler), SNS webhook with signature verification, unified entitlement check endpoint (/api/fulfillment/marketplace/entitlement) that works for both AWS Marketplace and direct subscribers.

## Production Readiness Status

### Security & Compliance
- **Authentication**: Multi-factor auth, secure session management, API key authentication
- **Data Protection**: Encrypted passwords, secure cookies, input validation with Zod
- **Security Headers**: Helmet.js, CSP, CORS whitelisting, XSS/SQL injection prevention
- **Rate Limiting**: API endpoint protection against abuse
- **Compliance**: GDPR ready, PCI DSS compliant payment processing

### Performance & Monitoring
- **Database**: Connection pooling, optimized indexes, automatic VACUUM scheduling
- **Caching**: In-memory LRU cache with namespace support, hit rate monitoring
- **Monitoring Endpoints**: /api/monitoring/health, /ready, /metrics, /database, /system
- **Performance Tracking**: Request duration, memory usage, CPU metrics, slow query detection
- **Error Handling**: Global error handler, structured logging with Winston, circuit breaker pattern

### Business Features
- **Core Logistics**: Shipment tracking, fleet management, warehouse operations
- **Payments**: Stripe & PayPal integration, subscription management, usage-based billing
- **Email Services**: Postmark integration for transactional emails with retry logic
- **AI Integration**: Anthropic Claude for route optimization and intelligent recommendations
- **Surgical Route Analysis**: Per-corridor AI analysis via `POST /api/ai/route-analysis` (claude-opus-4-5). Output validated for specific route references (mode-aware: roads for ground, airports for air, ports for sea); auto-retries up to 2 times. Results cached 6h in `route_analysis_cache` table. Displayed in "AI Route Brief" card on `/contextual-insights`. Note: claude-3-7-sonnet-20250219 and claude-sonnet-4-20250514 both return 404 on this API key — use claude-opus-4-5.
- **Documentation**: Multi-format document generation (PDF, Excel), professional templates

## External Dependencies

-   **Google Maps API**: Used for geocoding, routing, fleet tracking, and providing authentic geographical data for route analysis (including Places API for autocomplete).
-   **PostgreSQL**: The primary relational database for all platform data, managed via Drizzle ORM.
-   **Anthropic API**: Integrated for AI-powered logistics optimization and generation of smart recommendations.
-   **EIA API** (optional): US Energy Information Administration API for live diesel fuel prices. Free registration at eia.gov. Key stored as `EIA_API_KEY` env variable. Falls back to hardcoded prices if not configured.
-   **Stripe**: Payment gateway for credit card processing and subscription management.
-   **PayPal**: Alternative payment gateway for secure transactions and subscriptions.
-   **AWS SES**: Used for email notifications (optional).
-   **AWS Services (for production deployment)**:
    -   **ECS Fargate / EC2**: For application hosting.
    -   **RDS PostgreSQL**: For managed database services.
    -   **S3**: For static asset hosting and file storage.
    -   **CloudFront**: Content Delivery Network for global content delivery.
    -   **Application Load Balancer**: For traffic distribution and high availability.
    -   **CloudWatch**: For monitoring and logging.
    -   **Parameter Store**: For secure environment variable management.
    -   **Route 53**: For DNS management.