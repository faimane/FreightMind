#!/bin/bash
echo "Building FreightMind for deployment..."

# Create build directories
mkdir -p dist/public
mkdir -p dist/server

# Build frontend (simplified for deployment)
echo "Building frontend..."
cp -r client/src dist/public/
cp client/index.html dist/public/

# Copy server files
echo "Copying server files..."
cp -r server/* dist/server/
cp package.json dist/
cp -r db dist/
cp -r shared dist/

echo "Build complete! Files ready in dist/ folder"
echo "Deploy with: npm start"