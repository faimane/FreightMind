# FreightMind EC2 Deployment Guide

## Overview
This guide provides comprehensive instructions for deploying FreightMind to AWS EC2 infrastructure using port 8000.

## Prerequisites
- EC2 instance running Amazon Linux 2 or Ubuntu
- Node.js 18+ installed
- PostgreSQL database (RDS or local)
- SSH access to EC2 instance
- Domain name configured in Route 53

## Deployment Architecture
```
/opt/freightmind/           # Application root directory
├── server/                 # Backend server code
├── client/dist/           # Built frontend assets
├── shared/                # Shared modules
├── db/                    # Database schemas
├── logs/                  # Application logs
├── uploads/               # User uploads
├── .env                   # Environment variables (PORT=8000)
└── freightmind.service    # Systemd service file
```

## Quick Deployment

### 1. Using SSH Deployment Script (Recommended)
```bash
# Set your EC2 host
export REMOTE_HOST=your-ec2-instance.amazonaws.com

# Run deployment
./ssh-deploy.sh
```

### 2. Manual Deployment
```bash
# Prepare deployment package
./prepare-deployment.sh

# Transfer to EC2
scp -i ~/.ssh/id_rsa freightmind-backend.tar.gz ec2-user@your-server:/tmp/

# SSH into server and deploy
ssh -i ~/.ssh/id_rsa ec2-user@your-server
cd /opt
sudo tar -xzf /tmp/freightmind-backend.tar.gz
cd /opt/freightmind
sudo ./deploy.sh
```

## Environment Configuration

### Required Environment Variables
Create `/opt/freightmind/.env` with:
```env
# Core Configuration
NODE_ENV=production
PORT=8000                    # MUST be 8000 for EC2 deployment
APP_URL=https://your-domain.com

# Database
DATABASE_URL=postgresql://user:password@host:5432/database

# Security
SESSION_SECRET=your-strong-secret
JWT_SECRET=your-jwt-secret

# External Services
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
VITE_STRIPE_PUBLIC_KEY=pk_live_...  # Same as STRIPE_PUBLISHABLE_KEY
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_MAPS_API_KEY=AIza...
POSTMARK_API_TOKEN=...

# AWS (if using S3)
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
```

## Service Management

### Starting the Service
```bash
sudo systemctl start freightmind
```

### Stopping the Service
```bash
sudo systemctl stop freightmind
```

### Restarting the Service
```bash
sudo systemctl restart freightmind
```

### Checking Service Status
```bash
sudo systemctl status freightmind
```

### Viewing Logs
```bash
# Real-time logs
sudo journalctl -u freightmind -f

# Last 100 lines
sudo journalctl -u freightmind -n 100

# Logs from specific time
sudo journalctl -u freightmind --since "1 hour ago"
```

## Health Monitoring

### Health Check Endpoints
```bash
# Basic health check
curl http://localhost:8000/api/monitoring/health

# Readiness check
curl http://localhost:8000/ready

# Database status
curl http://localhost:8000/api/monitoring/database

# System metrics
curl http://localhost:8000/api/monitoring/system
```

## Rollback Procedure

### Emergency Rollback
If deployment fails, rollback to previous version:
```bash
cd /opt/freightmind
sudo ./rollback.sh
```

### Manual Rollback
```bash
# Stop service
sudo systemctl stop freightmind

# Restore from backup
sudo rsync -a --delete /opt/freightmind-backup/ /opt/freightmind/

# Start service
sudo systemctl start freightmind
```

## CI/CD with GitHub Actions

### Setup GitHub Secrets
Add these secrets in your GitHub repository:
- `EC2_SSH_KEY`: Your EC2 private key
- `EC2_HOST`: Your EC2 instance hostname
- `EC2_USER`: EC2 user (usually `ec2-user`)
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Session secret
- All other API keys and secrets

### Trigger Deployment
Deployment triggers on:
- Push to `main` or `production` branch
- Manual workflow dispatch

## Security Considerations

### File Permissions
```bash
# Set secure permissions on .env
chmod 600 /opt/freightmind/.env

# Set ownership
sudo chown -R ec2-user:ec2-user /opt/freightmind
```

### Firewall Rules
Ensure EC2 security group allows:
- Port 22 (SSH)
- Port 80 (HTTP redirect)
- Port 443 (HTTPS)
- Port 8000 (Application, internal only)

### SSL/TLS Configuration
Use AWS Application Load Balancer or Nginx reverse proxy for SSL termination.

## Troubleshooting

### Service Won't Start
```bash
# Check logs
sudo journalctl -u freightmind -n 50

# Check port availability
sudo lsof -i :8000

# Verify .env file
cat /opt/freightmind/.env | grep PORT
```

### High Memory Usage
```bash
# Check memory
free -h

# Restart service
sudo systemctl restart freightmind
```

### Database Connection Issues
```bash
# Test database connection
cd /opt/freightmind
node -e "require('dotenv').config(); console.log(process.env.DATABASE_URL)"

# Check PostgreSQL status (if local)
sudo systemctl status postgresql
```

## Performance Optimization

### Node.js Options
Set in systemd service file:
```ini
Environment="NODE_OPTIONS=--max-old-space-size=2048"
```

### Process Management
The service uses systemd with automatic restart on failure:
```ini
Restart=on-failure
RestartSec=10
```

## Backup Strategy

### Automated Backups
Backups are created automatically before each deployment at:
- `/opt/freightmind-backup/` (previous version)
- `/opt/freightmind-failed/` (failed deployments)

### Manual Backup
```bash
sudo rsync -a /opt/freightmind/ /opt/freightmind-backup-$(date +%Y%m%d)/
```

## Monitoring Integration

### CloudWatch Integration
Application logs are automatically sent to CloudWatch if AWS credentials are configured.

### Health Check Alerts
Configure CloudWatch alarms on:
- `/api/monitoring/health` endpoint
- CPU usage > 80%
- Memory usage > 90%
- Response time > 2s

## Support

For issues:
1. Check logs: `sudo journalctl -u freightmind -n 100`
2. Verify environment: `cat /opt/freightmind/.env`
3. Test health: `curl http://localhost:8000/api/monitoring/health`
4. Review this guide for troubleshooting steps

## Important Notes

⚠️ **PORT Configuration**: The application MUST run on port 8000 for EC2 deployment.

⚠️ **Directory Structure**: Always deploy to `/opt/freightmind/` directory.

⚠️ **Service Management**: Use systemd commands, not npm directly.

⚠️ **Environment Variables**: Never commit `.env` to Git. Use GitHub Secrets for CI/CD.

✅ **Best Practice**: Always test deployment in staging before production.