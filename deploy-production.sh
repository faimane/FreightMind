#!/bin/bash
# FreightMind Production Deployment Script
# This script configures the production environment with proper environment variables

set -e

echo "🚀 FreightMind Production Deployment Configuration"
echo "=================================================="

# Create application directory
sudo mkdir -p /opt/freightmind
cd /opt/freightmind

# Create the .env file with production configuration
echo "📝 Creating production environment configuration..."
sudo tee /opt/freightmind/.env >/dev/null <<'ENVVARS'
# --- Core Configuration ---
NODE_ENV=production
PORT=8000
APP_URL=https://app.freightmind.co

# --- Database ---
DATABASE_URL=${DATABASE_URL}                 # REQUIRED - PostgreSQL connection string
DATABASE_HOST=${DATABASE_HOST}
DATABASE_PORT=${DATABASE_PORT}
DATABASE_NAME=${DATABASE_NAME}
DATABASE_USER=${DATABASE_USER}
DATABASE_PASSWORD=${DATABASE_PASSWORD}

# --- Authentication ---
SESSION_SECRET=${SESSION_SECRET}             # REQUIRED - Strong random string
JWT_SECRET=${JWT_SECRET}

# --- Payment Processing ---
STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}       # REQUIRED for payment processing
STRIPE_PUBLISHABLE_KEY=${STRIPE_PUBLISHABLE_KEY}
STRIPE_WEBHOOK_SECRET=${STRIPE_WEBHOOK_SECRET}
PAYPAL_CLIENT_ID=${PAYPAL_CLIENT_ID}
PAYPAL_CLIENT_SECRET=${PAYPAL_CLIENT_SECRET}

# --- Email Service ---
POSTMARK_API_TOKEN=${POSTMARK_API_TOKEN}     # Optional but recommended
FREIGHTMIND_FROM_EMAIL=${FREIGHTMIND_FROM_EMAIL}
FREIGHTMIND_FROM_NAME=FreightMind
SUPPORT_EMAIL=${SUPPORT_EMAIL}

# --- External APIs ---
ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}       # For AI features
GOOGLE_MAPS_API_KEY=${GOOGLE_MAPS_API_KEY}

# --- Frontend Build-Time Variables (VITE_ prefix required) ---
VITE_PAYPAL_CLIENT_ID=${VITE_PAYPAL_CLIENT_ID}
VITE_PAYPAL_CURRENCY=${VITE_PAYPAL_CURRENCY:-USD}
VITE_PAYPAL_PLAN_ID=${VITE_PAYPAL_PLAN_ID}
VITE_STRIPE_PUBLIC_KEY=${VITE_STRIPE_PUBLIC_KEY}
VITE_GOOGLE_MAPS_API_KEY=${VITE_GOOGLE_MAPS_API_KEY}

# --- AWS Services (if using) ---
AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
AWS_REGION=${AWS_REGION:-us-east-1}
AWS_S3_BUCKET=${AWS_S3_BUCKET}

# --- Security & CORS ---
ALLOWED_ORIGINS=https://app.freightmind.co,https://freightmind.co,https://d181ysuy9grw6r.cloudfront.net

# --- Monitoring ---
SENTRY_DSN=${SENTRY_DSN}
MONITORING_API_KEY=${MONITORING_API_KEY}

# --- Application Settings ---
STATIC_DIR=/opt/freightmind/client/dist
UPLOADS_DIR=/opt/freightmind/uploads
LOG_LEVEL=info
ENVVARS

# Set proper ownership and permissions
sudo chown ec2-user:ec2-user /opt/freightmind/.env
sudo chmod 600 /opt/freightmind/.env

echo "✅ Environment configuration created"

# Create required directories
echo "📁 Creating application directories..."
sudo mkdir -p /opt/freightmind/uploads
sudo mkdir -p /opt/freightmind/logs
sudo mkdir -p /opt/freightmind/temp
sudo chown -R ec2-user:ec2-user /opt/freightmind

# Install Node.js dependencies
echo "📦 Installing production dependencies..."
npm ci --production

# Build the application
echo "🔨 Building production application..."
npm run build

# Run database migrations
echo "🗄️ Running database migrations..."
npm run db:push

# Create systemd service
echo "⚙️ Creating systemd service..."
sudo tee /etc/systemd/system/freightmind.service >/dev/null <<'SERVICE'
[Unit]
Description=FreightMind Logistics Platform
After=network.target

[Service]
Type=simple
User=ec2-user
WorkingDirectory=/opt/freightmind
ExecStart=/usr/bin/node server/index.production.js
Restart=always
RestartSec=10
StandardOutput=append:/opt/freightmind/logs/app.log
StandardError=append:/opt/freightmind/logs/error.log
Environment=NODE_ENV=production

# Security
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/opt/freightmind/uploads /opt/freightmind/logs /opt/freightmind/temp

[Install]
WantedBy=multi-user.target
SERVICE

# Reload systemd and start service
echo "🚀 Starting FreightMind service..."
sudo systemctl daemon-reload
sudo systemctl enable freightmind.service
sudo systemctl restart freightmind.service

# Setup nginx configuration
echo "🌐 Configuring nginx..."
sudo tee /etc/nginx/sites-available/freightmind >/dev/null <<'NGINX'
server {
    listen 80;
    server_name app.freightmind.co;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name app.freightmind.co;

    # SSL configuration (update with your certificates)
    ssl_certificate /etc/letsencrypt/live/app.freightmind.co/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.freightmind.co/privkey.pem;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' https:; script-src 'self' 'unsafe-inline' https://js.stripe.com https://maps.googleapis.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: blob:; connect-src 'self' https://api.stripe.com https://maps.googleapis.com https://api.anthropic.com wss://app.freightmind.co;" always;
    
    # Performance
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss application/rss+xml application/atom+xml image/svg+xml text/javascript application/vnd.ms-fontobject application/x-font-ttf font/opentype;
    
    location / {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # WebSocket support
        proxy_read_timeout 86400;
    }
    
    # Static assets caching
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
NGINX

# Enable nginx site
sudo ln -sf /etc/nginx/sites-available/freightmind /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Health check
echo "🏥 Running health check..."
sleep 5
curl -f http://localhost:8000/api/monitoring/health || {
    echo "❌ Health check failed!"
    sudo journalctl -u freightmind.service -n 50
    exit 1
}

echo "✅ FreightMind deployment complete!"
echo ""
echo "📊 Service Status:"
sudo systemctl status freightmind.service --no-pager
echo ""
echo "🔍 View logs with: sudo journalctl -u freightmind.service -f"
echo "🌐 Application URL: https://app.freightmind.co"
echo ""
echo "📋 Post-deployment checklist:"
echo "  1. Verify SSL certificates are properly configured"
echo "  2. Test all critical user flows"
echo "  3. Monitor application logs for errors"
echo "  4. Configure backup strategy"
echo "  5. Set up monitoring alerts"