#!/bin/bash

# FreightMind EC2 Production Setup Script
# Run this script on your EC2 instance to configure all required environment variables and packages

set -e  # Exit on any error

echo "🚀 FreightMind EC2 Production Setup Starting..."
echo "============================================="

# Check if running as root
if [[ $EUID -ne 0 ]]; then
   echo "❌ This script must be run as root (use sudo)"
   exit 1
fi

# Update system packages
echo "📦 Updating system packages..."
apt update && apt upgrade -y

# Install required packages for FreightMind
echo "🔧 Installing required packages..."
apt install -y \
    nginx \
    certbot \
    python3-certbot-nginx \
    nodejs \
    npm \
    postgresql-client \
    curl \
    wget \
    unzip \
    git \
    htop \
    nano \
    build-essential

# Install PM2 for process management
echo "⚙️ Installing PM2 process manager..."
npm install -g pm2

# Create FreightMind user if doesn't exist
if ! id "freightmind" &>/dev/null; then
    echo "👤 Creating freightmind user..."
    useradd -m -s /bin/bash freightmind
    usermod -aG sudo freightmind
fi

# Create application directory
echo "📁 Creating application directory..."
mkdir -p /var/www/freightmind
chown freightmind:freightmind /var/www/freightmind

# Create environment file
echo "🔑 Creating environment configuration..."
cat > /var/www/freightmind/.env << 'EOF'
# FreightMind Production Environment Variables
# IMPORTANT: Replace all placeholder values with your actual secrets

# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/freightmind"

# AI Services (REQUIRED)
ANTHROPIC_API_KEY="your_anthropic_api_key_here"

# Google Maps API (REQUIRED)
GOOGLE_MAPS_API_KEY="your_google_maps_api_key_here"
VITE_GOOGLE_MAPS_API_KEY="your_google_maps_api_key_here"

# Payment Gateways (REQUIRED for billing)
STRIPE_SECRET_KEY="sk_live_your_stripe_secret_key_here"
STRIPE_PUBLISHABLE_KEY="pk_live_your_stripe_publishable_key_here"
PAYPAL_CLIENT_ID="your_paypal_client_id_here"
PAYPAL_CLIENT_SECRET="your_paypal_client_secret_here"

# AWS Services (Optional but recommended)
AWS_ACCESS_KEY_ID="your_aws_access_key_here"
AWS_SECRET_ACCESS_KEY="your_aws_secret_key_here"
AWS_REGION="us-east-1"

# Session Configuration
SESSION_SECRET="your_super_secure_random_session_secret_here_minimum_32_chars"

# Application Configuration
NODE_ENV="production"
PORT="3000"
FRONTEND_URL="https://freightmind.co"
BACKEND_URL="https://freightmind.co"

# Email Service (Optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your_email@gmail.com"
SMTP_PASS="your_email_password_here"

# Security Headers
CORS_ORIGIN="https://freightmind.co"
DOMAIN="freightmind.co"

EOF

# Set proper permissions for environment file
chown freightmind:freightmind /var/www/freightmind/.env
chmod 600 /var/www/freightmind/.env

echo "✅ Environment file created at /var/www/freightmind/.env"
echo "⚠️  IMPORTANT: Edit this file with your actual API keys and secrets!"

# Create Nginx configuration
echo "🌐 Configuring Nginx..."
cat > /etc/nginx/sites-available/freightmind << 'EOF'
server {
    listen 80;
    server_name freightmind.co www.freightmind.co;
    
    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name freightmind.co www.freightmind.co;
    
    # SSL Configuration (will be configured by certbot)
    ssl_certificate /etc/letsencrypt/live/freightmind.co/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/freightmind.co/privkey.pem;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    # Static files
    location /static/ {
        alias /var/www/freightmind/dist/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # API routes
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # WebSocket support for real-time features
    location /ws {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # All other routes - serve React app
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Handle client-side routing
        try_files $uri $uri/ @fallback;
    }
    
    location @fallback {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

# Enable the site
ln -sf /etc/nginx/sites-available/freightmind /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Test nginx configuration
nginx -t

# Create systemd service for FreightMind
echo "🔧 Creating systemd service..."
cat > /etc/systemd/system/freightmind.service << 'EOF'
[Unit]
Description=FreightMind Logistics Platform
After=network.target

[Service]
Type=simple
User=freightmind
WorkingDirectory=/var/www/freightmind
Environment=NODE_ENV=production
EnvironmentFile=/var/www/freightmind/.env
ExecStart=/usr/bin/node server/index.js
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

# Create PM2 ecosystem file
echo "📋 Creating PM2 configuration..."
cat > /var/www/freightmind/ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'freightmind',
    script: 'server/index.js',
    cwd: '/var/www/freightmind',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    env_file: '/var/www/freightmind/.env',
    log_file: '/var/log/freightmind/combined.log',
    out_file: '/var/log/freightmind/out.log',
    error_file: '/var/log/freightmind/error.log',
    log_date_format: 'YYYY-MM-DD HH:mm Z',
    merge_logs: true,
    max_memory_restart: '1G',
    node_args: '--max-old-space-size=1024'
  }]
};
EOF

chown freightmind:freightmind /var/www/freightmind/ecosystem.config.js

# Create log directory
mkdir -p /var/log/freightmind
chown freightmind:freightmind /var/log/freightmind

# Create backup and deployment scripts
echo "📝 Creating utility scripts..."

# Backup script
cat > /usr/local/bin/freightmind-backup << 'EOF'
#!/bin/bash
# FreightMind Backup Script

BACKUP_DIR="/var/backups/freightmind"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup database
pg_dump $DATABASE_URL > "$BACKUP_DIR/database_$DATE.sql"

# Backup uploads and generated files
tar -czf "$BACKUP_DIR/files_$DATE.tar.gz" -C /var/www/freightmind uploads generated-documents

# Keep only last 7 days of backups
find $BACKUP_DIR -type f -mtime +7 -delete

echo "Backup completed: $DATE"
EOF

chmod +x /usr/local/bin/freightmind-backup

# Deployment script
cat > /usr/local/bin/freightmind-deploy << 'EOF'
#!/bin/bash
# FreightMind Deployment Script

set -e

echo "🚀 Deploying FreightMind..."

cd /var/www/freightmind

# Pull latest code
git pull origin main

# Install dependencies
npm ci --production

# Build frontend
npm run build

# Restart application
pm2 restart freightmind

# Reload nginx
nginx -s reload

echo "✅ Deployment completed successfully!"
EOF

chmod +x /usr/local/bin/freightmind-deploy

# Setup log rotation
cat > /etc/logrotate.d/freightmind << 'EOF'
/var/log/freightmind/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    postrotate
        pm2 reloadLogs
    endscript
}
EOF

# Setup firewall
echo "🔥 Configuring firewall..."
ufw allow ssh
ufw allow 'Nginx Full'
ufw --force enable

# Enable services
systemctl enable nginx
systemctl enable freightmind

# Reload systemd
systemctl daemon-reload

echo ""
echo "✅ FreightMind EC2 setup completed!"
echo "============================================="
echo ""
echo "🔑 NEXT STEPS:"
echo "1. Edit /var/www/freightmind/.env with your actual API keys"
echo "2. Deploy your application code to /var/www/freightmind/"
echo "3. Run: sudo systemctl start freightmind"
echo "4. Setup SSL: sudo certbot --nginx -d freightmind.co -d www.freightmind.co"
echo "5. Start PM2: sudo -u freightmind pm2 start /var/www/freightmind/ecosystem.config.js"
echo ""
echo "🔧 USEFUL COMMANDS:"
echo "- Check status: systemctl status freightmind"
echo "- View logs: journalctl -u freightmind -f"
echo "- PM2 status: sudo -u freightmind pm2 status"
echo "- Deploy updates: freightmind-deploy"
echo "- Create backup: freightmind-backup"
echo ""
echo "🌐 Your app will be available at: https://freightmind.co"
echo ""