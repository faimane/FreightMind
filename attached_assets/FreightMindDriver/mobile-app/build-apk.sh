#!/bin/bash

echo "Building FreightMind Driver APK..."

# Create build directory
mkdir -p build

# Generate Android bundle
npx expo export --platform android --output-dir ./build/android

# Create APK info
cat > ./build/FreightMind-Driver-Install.txt << EOF
FreightMind Driver App - Installation Instructions

1. Download the generated files to your Android device
2. Enable "Install from Unknown Sources" in your Android settings
3. Open the bundle files with a compatible APK installer

Alternative Installation Methods:
- Use the QR code with Expo Go app
- Access web version at: localhost:8082
- Backend API: https://6df2450e-cbf2-4947-9d89-62395ef4a9e2-00-3s6nx5wkk1ix6.picard.replit.dev

App Features:
- Real-time shipment tracking
- GPS location services
- Camera for proof of delivery
- Document management
- Live backend integration

For immediate testing, scan the QR code displayed in the mobile app workflow with Expo Go.
EOF

echo "APK build preparation completed!"
echo "Files created in ./build directory"