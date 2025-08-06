# FreightMind Production Deployment Checklist

## Pre-deployment Validation ✅

### 1. Environment Variables Configuration
- [ ] `VITE_GOOGLE_MAPS_API_KEY` configured (Frontend Google Maps)
- [ ] `GOOGLE_MAPS_API_KEY` configured (Backend Google Maps)  
- [ ] `ANTHROPIC_API_KEY` configured (AI Features)
- [ ] `STRIPE_SECRET_KEY` configured (Payment Processing)
- [ ] `STRIPE_PUBLISHABLE_KEY` configured (Frontend Payments)
- [ ] `PAYPAL_CLIENT_ID` configured (PayPal Integration)
- [ ] `PAYPAL_CLIENT_SECRET` configured (PayPal Backend)
- [ ] `DATABASE_URL` configured (PostgreSQL Connection)
- [ ] `SESSION_SECRET` configured (32+ characters)

### 2. Google Maps API Fixes Applied
- [ ] Modern Places Autocomplete component created
- [ ] Deprecated `google.maps.places.Autocomplete` removed
- [ ] API parameter validation added to prevent 400 errors
- [ ] Worldwide fallback database (120+ countries) implemented
- [ ] Frontend API key properly configured with `VITE_` prefix

### 3. Payment Integration Ready
- [ ] Stripe payment forms functional
- [ ] PayPal integration working
- [ ] Subscription billing configured
- [ ] Error handling implemented

### 4. Branch Management
- [ ] All development on `replit-agent` branch
- [ ] Main branch protected from direct modifications
- [ ] Changes ready for production merge

## EC2 Deployment Steps

### Phase 1: Server Setup
```bash
# 1. Transfer setup script to EC2
scp ec2-setup-script.sh ec2-user@your-server-ip:~/

# 2. Run complete server setup
sudo bash ec2-setup-script.sh
```

### Phase 2: Environment Configuration
```bash
# 3. Configure environment variables
sudo nano /var/www/freightmind/.env

# 4. Set proper permissions
sudo chown freightmind:freightmind /var/www/freightmind/.env
sudo chmod 600 /var/www/freightmind/.env
```

### Phase 3: Application Deployment
```bash
# 5. Clone application code
cd /var/www/freightmind
sudo -u freightmind git clone https://github.com/your-repo/freightmind.git .

# 6. Install dependencies and build
sudo -u freightmind npm ci --production
sudo -u freightmind npm run build

# 7. Start with PM2
sudo -u freightmind pm2 start ecosystem.config.js
sudo -u freightmind pm2 save
```

### Phase 4: Web Server & SSL
```bash
# 8. Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# 9. Configure SSL certificates
sudo certbot --nginx -d freightmind.co -d www.freightmind.co

# 10. Verify services
sudo systemctl status freightmind
sudo systemctl status nginx
```

## Post-deployment Verification

### 1. Service Health Checks
- [ ] Application responding on https://freightmind.co
- [ ] SSL certificates valid and active
- [ ] Database connections working
- [ ] API endpoints responding

### 2. Feature Validation
- [ ] User authentication working
- [ ] Google Maps autocomplete functional
- [ ] AI recommendations generating
- [ ] Payment processing operational
- [ ] Document generation working

### 3. Performance Monitoring
- [ ] PM2 monitoring active: `pm2 monit`
- [ ] Nginx access logs clean: `tail -f /var/log/nginx/access.log`
- [ ] Application logs healthy: `pm2 logs freightmind`
- [ ] Memory usage acceptable: `free -h`

## Error Resolution Guide

### Common Issues and Solutions

#### 1. "InvalidKeyMapError" - Google Maps
**Cause**: Missing or invalid `VITE_GOOGLE_MAPS_API_KEY`
**Solution**: 
```bash
export VITE_GOOGLE_MAPS_API_KEY="your_actual_google_maps_key"
```

#### 2. Stripe Payment Errors  
**Cause**: Missing Stripe environment variables
**Solution**:
```bash
export STRIPE_SECRET_KEY="sk_live_your_stripe_key"
export STRIPE_PUBLISHABLE_KEY="pk_live_your_stripe_key"
```

#### 3. "Oops! Something went wrong" - AI Features
**Cause**: Missing or invalid `ANTHROPIC_API_KEY`
**Solution**:
```bash
export ANTHROPIC_API_KEY="your_anthropic_key"
```

#### 4. Application Not Starting
**Cause**: Missing dependencies or build issues
**Solution**:
```bash
sudo -u freightmind npm ci
sudo -u freightmind npm run build
sudo -u freightmind pm2 restart freightmind
```

#### 5. SSL Certificate Issues
**Cause**: Certbot configuration problems
**Solution**:
```bash
sudo certbot --nginx -d freightmind.co --force-renewal
sudo nginx -s reload
```

## Security Checklist

### 1. File Permissions
- [ ] `.env` file: 600 permissions (owner read-write only)
- [ ] Application directory: owned by `freightmind` user
- [ ] Log files: restricted access

### 2. Network Security
- [ ] UFW firewall enabled
- [ ] Only ports 22 (SSH), 80 (HTTP), 443 (HTTPS) open
- [ ] SSH key-based authentication

### 3. Application Security
- [ ] All API keys stored as environment variables
- [ ] No secrets in version control
- [ ] Session secrets properly configured
- [ ] HTTPS redirect enabled

## Maintenance Commands

### Daily Operations
```bash
# Check application status
sudo -u freightmind pm2 status

# View recent logs  
sudo -u freightmind pm2 logs freightmind --lines 50

# Monitor resource usage
pm2 monit
```

### Weekly Maintenance
```bash
# Create backup
sudo freightmind-backup

# Update dependencies (if needed)
sudo -u freightmind npm update

# Restart application
sudo -u freightmind pm2 restart freightmind
```

### Emergency Recovery
```bash
# Stop all services
sudo -u freightmind pm2 stop all
sudo systemctl stop nginx

# Restore from backup
sudo freightmind-restore /var/backups/freightmind/latest

# Restart services
sudo systemctl start nginx
sudo -u freightmind pm2 start ecosystem.config.js
```

---

## Deployment Status Tracking

- [ ] **Phase 1**: Server Setup Complete
- [ ] **Phase 2**: Environment Configured  
- [ ] **Phase 3**: Application Deployed
- [ ] **Phase 4**: Web Server & SSL Active
- [ ] **Phase 5**: Post-deployment Verification Complete

**Deployment Date**: ___________
**Deployed By**: ___________
**Production URL**: https://freightmind.co
**Status**: ___________

---

*This checklist ensures zero-downtime deployment of FreightMind to AWS EC2 with all Google Maps fixes, payment integration, and AI features working correctly.*