# FreightMind Driver App

A comprehensive logistics management application designed for professional drivers, featuring real-time GPS tracking, document generation, and proof of delivery management.

## 🚛 Features

### Mobile Application (React Web App)
- **Dashboard**: Overview of assigned shipments and delivery status
- **Live GPS Tracking**: Real-time location updates with backend synchronization
- **Shipment Management**: Detailed shipment information with integrated Google Maps
- **Document Generation**: Professional PDF documents for freight operations
- **Proof of Delivery**: Camera integration for delivery confirmation photos
- **Driver Profile**: Personal and vehicle information management

### Backend API (Node.js + Express)
- **Authentication**: Secure user authentication with Replit Auth
- **GPS Tracking**: Real-time location data processing and storage
- **Document Generation**: Professional PDF templates for logistics documents
- **File Management**: Secure file upload and storage for POD images
- **Database Integration**: PostgreSQL with Drizzle ORM
- **Rate Limiting**: API protection and performance optimization

### Supported Documents
- Bill of Lading
- Commercial Invoice
- Packing List
- Freight Invoice
- Delivery Order
- Proof of Delivery
- Air Waybill
- CMR Road Transport Document

## 🛠 Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **React Query** for state management and API calls
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Google Maps** integration for route visualization

### Backend
- **Node.js** with Express framework
- **TypeScript** for type safety
- **PostgreSQL** database
- **Drizzle ORM** for database operations
- **Replit Auth** for authentication
- **PDFKit** for document generation
- **Multer** for file uploads

### Development Tools
- **Vite** for frontend development
- **ESLint** and **Prettier** for code quality
- **TypeScript** for type checking
- **Replit** for deployment and hosting

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- Replit account (for authentication)

### 1. Environment Setup

Create a `.env` file in the root directory based on `.env.example`:

```bash
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/freightmind

# Session Configuration  
SESSION_SECRET=your-super-secret-session-key-change-this-in-production

# Replit Auth Configuration
REPLIT_DOMAINS=your-repl-domain.repl.co
REPL_ID=your-repl-id
ISSUER_URL=https://replit.com/oidc

# Server Configuration
NODE_ENV=development
PORT=8000
FRONTEND_URL=http://localhost:5000

# Optional: Google Maps API Key
GOOGLE_MAPS_API_KEY=your-google-maps-api-key
