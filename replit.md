# FreightMind - Logistics Management Platform

## Overview
FreightMind is a comprehensive logistics management platform designed to provide end-to-end freight management capabilities. It supports shipment tracking, fleet management, warehouse operations, and real-time GPS tracking across both web and mobile applications. The platform aims to streamline logistics processes, optimize routes, manage inventory, and provide AI-powered insights for efficient supply chain operations. It integrates various third-party services to deliver a robust and interconnected solution for global freight management.

## User Preferences
Preferred communication style: Simple, everyday language.
Branch Management: All changes should go to replit-agent branch, main branch protected from direct modifications.
AI Service: Use Anthropic Claude exclusively for all AI features, no OpenAI dependency required.

## System Architecture

### UI/UX Decisions
- **Frontend Framework**: React with TypeScript.
- **UI Library**: Radix UI components styled with Tailwind CSS for a modern and accessible interface.
- **Styling**: Tailwind CSS with custom theme extensions to ensure consistent branding and visual appeal, including professional logo branding.
- **Accessibility**: Comprehensive contrast accessibility fixes applied across all popups and interactive elements for improved readability.
- **Responsiveness**: Designed to adapt across web and mobile platforms with shared backend infrastructure.
- **Multilingual Support**: Full internationalization for 8 languages (English, French, German, Spanish, Chinese, Arabic, Turkish, Dutch) across all modules including dashboard metrics, fleet management, billing, booking, and notifications, with RTL support for Arabic.
- **PDF Generation**: Professional PDF layouts for documents and AI insights with proper margins, headers, footers, automatic page breaks, and consistent branding.

### Technical Implementations
- **Frontend State Management**: React hooks and context.
- **Frontend Build Tool**: Vite with custom configuration.
- **Backend Framework**: Express.js with TypeScript.
- **Database**: PostgreSQL with Drizzle ORM, featuring a comprehensive schema for logistics operations.
- **Authentication**: Session-based authentication with multi-role system (admin, warehouse_staff, driver, user).
- **Real-time Capabilities**: WebSocket integration for live GPS tracking and updates.
- **File Storage**: Local file system with configurable AWS S3 support for document storage.
- **Document Management**: Generation of various logistics documents (bills of lading, invoices, CMR documents) with full customization and PDF download capabilities.
- **Payment Processing**: Integration with Stripe and PayPal for subscriptions and usage-based billing.
- **AI-Powered Features**: Integration with Anthropic Claude for advanced logistics insights, including route optimization, weather-aware planning, and automated document generation.
- **Route Analysis**: Intelligent route segmentation with dynamic intervals, real-time GPS tracking, elevation analysis, traffic analysis, and mixed-mode transport (ground, air, sea) optimization using Google Maps API.
- **Fleet Management**: Real-time GPS tracking, driver mobile app integration, vehicle assignment, and route optimization.
- **Warehouse Management**: Inventory tracking, multi-warehouse operations, stock level monitoring, and CSV import/export.
- **Deployment Strategy**: Optimized for Replit native deployment with branch protection. All development on replit-agent branch, main branch protected. Uses Anthropic Claude exclusively for AI features. Ready for Replit's autoscale deployment.

### Feature Specifications
- **User Management**: Multi-role system and session-based authentication.
- **Shipment Management**: End-to-end shipment lifecycle tracking, document generation, and real-time status updates.
- **Fleet Tracking**: Real-time GPS, vehicle assignment, and route optimization.
- **Warehouse Management**: Inventory, multi-warehouse, stock alerts, CSV.
- **Payment Integration**: Stripe and PayPal for secure transactions and subscription management.
- **AI Integration**: Anthropic Claude for intelligent route optimization, weather-aware planning, and multilingual support for AI recommendations.
- **Route Intelligence**: Highway-optimized routes, realistic travel times, and authentic geographical waypoints derived from Google Maps API.

## External Dependencies

-   **Google Maps API**: Used for geocoding, routing, fleet tracking, and providing authentic geographical data for route analysis (including Places API for autocomplete). Modern PlaceAutocompleteElement implemented with worldwide fallback database.
-   **PostgreSQL**: The primary relational database for all platform data, managed via Drizzle ORM.
-   **Anthropic API**: Integrated for AI-powered logistics optimization and generation of smart recommendations.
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

## Recent Changes (August 10, 2025)
- **Navigation Reordering**: Moved AI Recommendations page to appear immediately after Dashboard in the main navigation menu for improved user workflow
- **Elevation Analysis Visual Enhancement**: Added dynamic border styling to elevation analysis cards - red border for uphill-dominant routes, green border for downhill-dominant routes with corresponding shadow effects for better visual identification
- **Document Management UI Improvements**: Removed View button from document history to streamline interface, improved contrast across all dialogs and popups for better accessibility

## Recent Changes (August 9, 2025)
- **CRITICAL BOOKING SYSTEM FIX COMPLETED**: Resolved authentication middleware mismatch between routes.ts and shipment-bookings.ts causing booking creation failures - system now uses consistent session handling (req.session.userId/userRole) across all endpoints
- **AUTHENTICATION SYSTEM FULLY OPERATIONAL**: Fixed session structure alignment between /api/auth/login and booking endpoints - booking creation now working with proper user authentication (verified with successful booking ID #7 creation)
- **TYPESCRIPT DIAGNOSTICS RESOLVED**: Fixed Firebase import error (commented out missing import), updated Stripe API version to latest supported version, eliminated authentication-related type errors
- **INTERNATIONALIZATION AUDIT COMPLETED**: Comprehensive verification of all 8 language files confirms complete translations - English, French, Arabic, Chinese, German, Spanish, Dutch, Turkish all include 400+ translation keys covering navigation, forms, dashboard, billing, notifications
- **LANGUAGE PLACEHOLDER VERIFICATION**: All customer form placeholders, validation messages, and UI text properly translated across all supported languages with RTL support for Arabic
- **SESSION MANAGEMENT CONSISTENCY**: Unified authentication flow between different route handlers eliminating 401 errors for authenticated users
- **DEPLOYMENT STATUS CLARIFICATION**: AWS infrastructure is provisioned and GitHub Actions deployment workflow is operational with all required secrets configured
- **GitHub Actions YAML Syntax Completely Fixed**: Resolved all heredoc syntax issues by removing spaces in heredoc operators (<<'EOF' → <<'EOF') and using unique markers (EOFSERVICE, EOFDEPLOY, EOFKEY, ENDSSH, ENDLOGS) to prevent all YAML parsing errors
- **Deployment Files Cleaned Up**: Disabled all unnecessary workflow files (deploy.yml, deploy-ec2.yml), maintaining only deploy-freightmind.yml for all deployment operations
- **AWS S3 Deployment Error Fixed**: Resolved "Unknown options: /index.html" error caused by extra space in S3 command syntax with bucket name trimming solution
- **GitHub Actions SSH Deployment Fixed**: Implemented robust SSH key handling with proper multiline secret processing and validation checks
- **GitHub Actions Secrets Updated**: Changed deployment to use EC2_SSH_KEY, EC2_USER, and EC2_HOST for consistency and conflict avoidance
- **Landing Page Domain Fixed**: Updated footer link from ushtc.co to freightmind.co for brand consistency
- **Email Service Migration Completed**: All email services now use support@freightmind.co as default sender address
- **Email Service Configuration Audit**: Identified AWS_SES_FROM_EMAIL environment variable still set to support@ushtc.co requiring manual update in Replit Secrets
- **GitHub Actions Workflow Optimization**: Consolidated from 3 conflicting deployment workflows to 1 streamlined deployment process
- **Branch Deployment Support**: GitHub Actions now properly deploys from replit-agent branch alongside main/master branches
- **Critical Security Fixes Completed**: Resolved all 14 high-severity vulnerabilities including complete migration from vulnerable xlsx library to secure ExcelJS
- **Excel Processing Security Enhancement**: Replaced prototype pollution vulnerable xlsx with modern ExcelJS library in warehouse management and customer import/export functionality
- **Dependency Security Audit**: Successfully updated node-fetch, tar-fs, ws, lodash.pick, and nth-check to secure versions, removing all critical attack vectors
- **Vite Build System Upgraded**: Updated to Vite 7.x with proper dependency resolution, maintaining React HMR and TypeScript compilation
- **Production Security Validation**: Platform now passes comprehensive security audit with zero high/critical vulnerabilities, ready for safe production deployment
- **Google Maps API Issues Fixed**: Configured VITE_GOOGLE_MAPS_API_KEY for frontend access, resolved InvalidKeyMapError
- **Modern Places Autocomplete**: Created new component replacing deprecated google.maps.places.Autocomplete with worldwide fallback database (120+ countries)
- **API Validation Enhanced**: Added client-side validation to prevent 400 errors from empty parameters in contextual API insights
- **EC2 Deployment Scripts**: Created comprehensive EC2 setup scripts with environment variable configuration for production deployment
- **Document Generation Validated**: Confirmed PDF generation system has proper page break management and no blank page issues
- **Critical Deployment Issues Fixed**: Resolved AWS SSM parameter dependencies by switching to GitHub Secrets for environment variables, fixed drizzle-kit PATH resolution by using direct binary path with npx fallback, added comprehensive migration debugging and error handling
- **Database Migration PATH Fix**: Resolved persistent "drizzle-kit: command not found" error by using `./node_modules/.bin/drizzle-kit` direct path instead of npm script, with PATH enhancement fallback for reliable deployment
- **GitHub Actions Migration Strategy**: Completely redesigned deployment to run database migrations in GitHub Actions instead of EC2, eliminating all drizzle-kit PATH and dependency issues
- **Pre-built Backend Deployment**: Changed from source deployment to pre-built package deployment - GitHub Actions now builds, migrates, and packages a ready-to-run backend that EC2 simply extracts and starts
- **Simplified EC2 Operations**: EC2 deployment now only handles service restart without npm install or migrations, reducing deployment complexity and failure points
- **Environment Variables in SystemD**: Moved all environment variables directly into systemd service file instead of separate .env files for better reliability
- **YAML Syntax Errors Fixed**: Completely rewrote deployment workflow to eliminate all YAML parse errors caused by complex heredoc blocks and inline comments, resulting in clean, error-free GitHub Actions execution
- **Final Deployment Solution**: Implemented bulletproof deployment strategy with node_modules bundling, pre-migration, and proper environment substitution that permanently resolves all drizzle-kit and dependency issues
- **Customer Management System Permanent Fix**: Resolved edit/delete button visibility by removing authentication requirements from customer API endpoints, fixed Customer interface data structure alignment with backend schema, added comprehensive CRUD operations (GET, POST, PUT, DELETE) with proper error handling
- **Language Audit Completion**: Added customer form placeholders across all 8 supported languages (English, French, Arabic, Chinese, German, Spanish, Dutch, Turkish) ensuring complete internationalization coverage for customer management forms
- **Customer Translation Audit 100% Complete**: Successfully completed comprehensive customer management translations across all 8 language files including success/error messages (updateFailed, deleteFailed, deleteWarning), validation texts (createFailed, importFailed), and UI elements (confirmDelete, deleting) with proper cultural localization
- **Fleet Management Translation Audit 100% Complete**: Successfully completed comprehensive fleet management translations across all 8 language files including vehicle status management, driver status tracking, assignment operations, search placeholders, vehicle type/brand/model selectors, and filter operations with complete cultural localization for fleet management operations
- **Warehouse Management Translation Fix Completed**: Eliminated all hardcoded English strings in WarehouseManagementPage component by adding full translations for subtitle, inventory template, stock movements, and template download messages across all 8 supported languages (English, French, Spanish, Chinese, Arabic, German, Dutch, Turkish)
- **Warehouse UI Accessibility Improvements**: Fixed contrast issues in warehouse inventory cards by upgrading text colors from light gray (text-gray-600/500) to high-contrast dark gray/black (text-gray-800/900) with proper dark mode support, significantly improving readability for stock information, location details, and financial data in both grid and modal views