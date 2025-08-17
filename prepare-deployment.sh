#!/bin/bash
# FreightMind Deployment Package Preparation Script
# This script creates a tarball for deployment to EC2

set -euo pipefail

echo "📦 Preparing FreightMind deployment package..."
echo "============================================="

# Build the application first
echo "🔨 Building application..."
npm ci
# Use production build script with proper environment variables
./build-production.sh

# Compile production server if needed
if [ ! -f server/index.production.js ]; then
  echo "📝 Compiling production server..."
  npx esbuild server/index.production.ts \
    --platform=node \
    --packages=external \
    --bundle \
    --format=esm \
    --outfile=server/index.production.js \
    --target=node18
fi

# Create temporary directory for deployment package
TEMP_DIR=$(mktemp -d)
DEPLOY_DIR="$TEMP_DIR/freightmind"

echo "📂 Creating deployment structure..."
mkdir -p "$DEPLOY_DIR"

# Copy necessary files
echo "📋 Copying application files..."
cp -r server "$DEPLOY_DIR/"
cp -r client/dist "$DEPLOY_DIR/client/dist"
cp -r shared "$DEPLOY_DIR/"
cp -r db "$DEPLOY_DIR/"
cp package.json "$DEPLOY_DIR/"
cp package-lock.json "$DEPLOY_DIR/"
cp tsconfig.json "$DEPLOY_DIR/"
cp drizzle.config.ts "$DEPLOY_DIR/"
cp .env.template "$DEPLOY_DIR/"
cp freightmind.service "$DEPLOY_DIR/"
cp deploy.sh "$DEPLOY_DIR/"

# Create required directories
mkdir -p "$DEPLOY_DIR/logs"
mkdir -p "$DEPLOY_DIR/uploads"
mkdir -p "$DEPLOY_DIR/temp"

# Create deployment info
echo "📝 Creating deployment info..."
cat > "$DEPLOY_DIR/DEPLOYMENT_INFO.txt" <<EOF
FreightMind Deployment Package
Generated: $(date)
Version: $(git rev-parse --short HEAD 2>/dev/null || echo "unknown")
Node Version: $(node --version)
EOF

# Create the tarball
TARBALL_NAME="freightmind-backend.tar.gz"
echo "🗜️ Creating deployment package: $TARBALL_NAME"
cd "$TEMP_DIR"
tar -czf "$TARBALL_NAME" freightmind/

# Move to current directory
mv "$TARBALL_NAME" "$OLDPWD/"
cd "$OLDPWD"

# Cleanup
rm -rf "$TEMP_DIR"

# Calculate size
SIZE=$(du -h "$TARBALL_NAME" | cut -f1)

echo ""
echo "✅ Deployment package created successfully!"
echo "==========================================="
echo "📦 Package: $TARBALL_NAME"
echo "📏 Size: $SIZE"
echo ""
echo "🚀 Next steps:"
echo "1. Transfer to EC2:"
echo "   scp -i ~/.ssh/id_rsa $TARBALL_NAME ec2-user@your-server:/tmp/"
echo ""
echo "2. Deploy on EC2:"
echo "   ssh -i ~/.ssh/id_rsa ec2-user@your-server"
echo "   cd /opt && sudo tar -xzf /tmp/$TARBALL_NAME"
echo "   cd /opt/freightmind && sudo ./deploy.sh"
echo ""