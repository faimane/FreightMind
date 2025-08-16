#!/bin/bash

# FreightMind Deployment Fix Script
# This script fixes the deployment issues with vite and cross-env

set -e

echo "🔧 Fixing FreightMind deployment issues..."

# 1. Build the frontend first
echo "📦 Building frontend..."
npm run build

# 2. Create the dist directory structure
echo "📁 Creating dist directory structure..."
mkdir -p dist

# 3. Build the backend with the production entry point
echo "⚙️ Building backend for production..."
npx esbuild server/index.production.ts \
  --platform=node \
  --packages=external \
  --bundle \
  --format=esm \
  --outfile=dist/index.js \
  --minify

# 4. Copy required files
echo "📋 Copying required files..."
cp -r dist/public dist/ 2>/dev/null || true
cp package.json dist/
cp package-lock.json dist/ 2>/dev/null || true

# Copy shared directory if needed
if [ -d "shared" ]; then
  cp -r shared dist/
fi

# Copy db directory if needed  
if [ -d "db" ]; then
  cp -r db dist/
fi

# 5. Create a startup script that doesn't use cross-env
echo "📝 Creating production startup script..."
cat > dist/start.sh << 'EOF'
#!/bin/bash
export NODE_ENV=production
node index.js
EOF
chmod +x dist/start.sh

# 6. Create a package.json override for production
echo "📝 Creating production package.json override..."
cat > dist/package-production.json << 'EOF'
{
  "name": "freightmind-production",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "bash start.sh"
  }
}
EOF

# 7. Install production dependencies
echo "📦 Installing production dependencies in dist..."
cd dist
npm install --production
cd ..

echo "✅ Deployment fixes applied successfully!"
echo ""
echo "📊 Build details:"
echo "   - Frontend built: dist/public/"
echo "   - Backend built: dist/index.js"
echo "   - Start script: dist/start.sh"
echo ""
echo "🚀 To deploy:"
echo "   1. Navigate to dist directory: cd dist"
echo "   2. Start the application: npm start or bash start.sh"
echo ""
echo "🔍 Files created:"
ls -la dist/