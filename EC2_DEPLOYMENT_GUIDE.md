# FreightMind EC2 Deployment Guide

## Quick Deployment Steps

### 1. Environment Setup (One-time)
```bash
# Create .env file at /opt/freightmind/.env
sudo tee /opt/freightmind/.env >/dev/null <<'ENVVARS'
# --- Core Configuration ---
NODE_ENV=production
PORT=8000
APP_URL=https://app.freightmind.co

# --- Database ---
DATABASE_URL=***                 # REQUIRED
SESSION_SECRET=***               # REQUIRED

# --- Payments / Email ---
STRIPE_SECRET_KEY=***            # REQUIRED to boot cleanly
STRIPE_PUBLISHABLE_KEY=***       # For frontend
POSTMARK_API_TOKEN=***           # Optional but recommended
FREIGHTMIND_FROM_EMAIL=***       # Optional but recommended

# --- External APIs ---
ANTHROPIC_API_KEY=***
VITE_GOOGLE_MAPS_API_KEY=***     # Frontend build uses this
GOOGLE_MAPS_API_KEY=***

# --- AWS (if using) ---
AWS_ACCESS_KEY_ID=***
AWS_SECRET_ACCESS_KEY=***
AWS_REGION=us-east-1
ENVVARS

# Set proper permissions
sudo chown ec2-user:ec2-user /opt/freightmind/.env
sudo chmod 600 /opt/freightmind/.env
```

### 2. Deploy Application
```bash
# Navigate to application directory
cd /opt/freightmind

# Extract deployment package (if coming from CI/CD)
tar -xzf deploy-package.tar.gz

# Run the deployment script
sudo ./opt-freightmind-deploy.sh
```

### 3. Service Management

#### Start Service
```bash
sudo systemctl start freightmind
```

#### Stop Service
```bash
sudo systemctl stop freightmind
```

#### Restart Service
```bash
sudo systemctl restart freightmind
```

#### Check Service Status
```bash
sudo systemctl status freightmind
```

#### View Logs
```bash
# Real-time logs
sudo journalctl -u freightmind -f

# Last 100 lines
sudo journalctl -u freightmind -n 100

# Application logs
tail -f /opt/freightmind/logs/app.log
```

### 4. Health Checks

```bash
# Local health check
curl http://localhost:8000/api/monitoring/health

# Readiness check
curl http://localhost:8000/api/monitoring/ready

# Metrics (requires API key)
curl -H "x-monitoring-key: YOUR_KEY" http://localhost:8000/api/monitoring/metrics
```

## Systemd Service Configuration

The service file is located at `/etc/systemd/system/freightmind.service`:

```ini
[Unit]
Description=FreightMind Logistics Platform
After=network.target

[Service]
Type=simple
User=ec2-user
WorkingDirectory=/opt/freightmind
Environment="NODE_ENV=production"
EnvironmentFile=/opt/freightmind/.env
ExecStart=/usr/bin/node /opt/freightmind/server/index.production.js
Restart=always
RestartSec=10
StandardOutput=append:/opt/freightmind/logs/app.log
StandardError=append:/opt/freightmind/logs/error.log

# Security
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/opt/freightmind/uploads /opt/freightmind/logs /opt/freightmind/temp

# Resource limits
LimitNOFILE=65536
LimitNPROC=512

[Install]
WantedBy=multi-user.target
```

## Directory Structure

```
/opt/freightmind/
├── .env                    # Environment variables (mode 600)
├── server/
│   ├── index.production.js # Production server entry point
│   └── ...                 # Other server files
├── client/
│   └── dist/              # Built frontend assets
├── logs/
│   ├── app.log           # Application logs
│   └── error.log         # Error logs
├── uploads/              # User uploads directory
├── temp/                 # Temporary files
├── freightmind.service   # Systemd service file
├── opt-freightmind-deploy.sh # Deployment script
└── build-production.sh   # Build script
```

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 8000
sudo lsof -i :8000
# Kill the process if needed
sudo kill -9 <PID>
```

### Service Won't Start
```bash
# Check detailed error logs
sudo journalctl -u freightmind -n 200 --no-pager

# Verify .env file exists and has correct permissions
ls -la /opt/freightmind/.env

# Test starting manually
cd /opt/freightmind
NODE_ENV=production PORT=8000 node server/index.production.js
```

### Database Connection Issues
```bash
# Test database connection
psql $DATABASE_URL -c "SELECT 1"

# Verify DATABASE_URL in .env
grep DATABASE_URL /opt/freightmind/.env
```

### Permission Issues
```bash
# Fix ownership
sudo chown -R ec2-user:ec2-user /opt/freightmind

# Fix .env permissions
sudo chmod 600 /opt/freightmind/.env

# Fix directory permissions
sudo chmod 755 /opt/freightmind/logs
sudo chmod 755 /opt/freightmind/uploads
sudo chmod 755 /opt/freightmind/temp
```

## Security Notes

1. **Environment Variables**: Never commit `.env` files to version control
2. **Secrets Management**: Use AWS Parameter Store or Secrets Manager for production secrets
3. **File Permissions**: Ensure `.env` has 600 permissions (read/write for owner only)
4. **User Permissions**: Run service as non-root user (ec2-user)
5. **Network Security**: Configure security groups to only allow necessary ports

## Monitoring

### Application Monitoring Endpoints
- Health: `GET /api/monitoring/health`
- Ready: `GET /api/monitoring/ready`
- Metrics: `GET /api/monitoring/metrics` (requires x-monitoring-key header)
- Database: `GET /api/monitoring/database`
- System: `GET /api/monitoring/system`

### CloudWatch Integration
```bash
# Install CloudWatch agent (if not already installed)
sudo yum install -y amazon-cloudwatch-agent

# Configure to monitor application logs
# Config file: /opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json
```

## Backup Strategy

### Database Backup
```bash
# Create backup
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d-%H%M%S).sql

# Restore backup
psql $DATABASE_URL < backup-file.sql
```

### Application Backup
```bash
# Backup application files
tar -czf freightmind-backup-$(date +%Y%m%d).tar.gz \
  --exclude=node_modules \
  --exclude=logs \
  --exclude=temp \
  /opt/freightmind
```

## Updates and Maintenance

### Rolling Update Process
1. Build new version locally or in CI/CD
2. Upload new deployment package
3. Stop service: `sudo systemctl stop freightmind`
4. Backup current version
5. Deploy new version
6. Start service: `sudo systemctl start freightmind`
7. Verify health checks
8. Monitor logs for errors

### Zero-Downtime Deployment
For zero-downtime deployments, use a load balancer with multiple EC2 instances and perform rolling updates.

## Support

For issues or questions:
1. Check application logs: `/opt/freightmind/logs/app.log`
2. Check system logs: `sudo journalctl -u freightmind`
3. Verify health endpoint: `curl http://localhost:8000/api/monitoring/health`
4. Review this guide's troubleshooting section

Last Updated: 2025-08-17
Version: 1.0.0