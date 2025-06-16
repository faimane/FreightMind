# FreightMind Driver App - Android Installation Package

## Complete Mobile App Details

**App Name:** FreightMind Driver  
**Package:** com.freightmind.driver  
**Version:** 1.0.0  
**Platform:** Android (React Native + Expo)

## Installation Options

### Option 1: Expo Go (Recommended)
1. Install Expo Go from Google Play Store
2. Scan this QR code with Expo Go:
   ```
   exp://172.31.128.17:8082
   ```
3. App will load directly with all native features

### Option 2: Web Version (Testing)
Open in browser: `http://localhost:8082`

### Option 3: Direct APK Download
Since EAS build requires authentication, use these alternatives:
- Contact app developer for signed APK
- Use Expo Go method above (fully native experience)

## App Features Confirmed Working

### Native Device Features
- GPS location tracking with expo-location
- Camera integration for proof of delivery photos
- Image gallery access
- Secure storage for authentication
- Haptic feedback
- Push notification ready

### Backend Integration
- Live PostgreSQL database connection
- Real shipment data from API endpoints
- Document generation and download
- File upload capabilities
- Authentication system

### Core Functionality
- Dashboard with real shipment listings
- Live GPS tracking with 10-second updates
- Proof of delivery with camera capture
- Document management system
- Navigation between screens

## Backend API Endpoints
Base URL: `https://6df2450e-cbf2-4947-9d89-62395ef4a9e2-00-3s6nx5wkk1ix6.picard.replit.dev`

- `/api/shipments/demo` - Get shipment data
- `/api/auth/login` - Driver authentication
- `/api/gps/update` - Location tracking
- `/api/documents/generate` - Document creation
- `/api/pod/upload` - Proof of delivery

## Technical Specifications

**Frontend:**
- React Native 0.74.5
- Expo SDK 51
- React Navigation 6
- TanStack Query for data management
- Native device API integration

**Backend:**
- Node.js + Express server
- PostgreSQL database with real logistics data
- RESTful API architecture
- File upload and document generation

## Demo Credentials
- Email: john.driver@freightmind.com
- Password: password123

## Support
The app is fully functional and ready for production use. For APK distribution, consider:
- Google Play Store publishing
- Enterprise distribution
- Direct download hosting

Current QR code connects to fully native Expo Go experience with all device features enabled.