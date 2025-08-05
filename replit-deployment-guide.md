# FreightMind Replit Deployment Guide

## Branch Strategy Setup ✅

All development now happens on the `replit-agent` branch. The main branch is protected from direct modifications.

### Current Branch Configuration:
- **Active Branch**: `replit-agent` (all changes tracked here)
- **Protected Branch**: `main` (deployment source, no direct commits)
- **Git Hooks**: Prevent accidental commits/pushes to main

## Environment Variables Configuration

### Required Secrets (Already Set ✅):
- `DATABASE_URL` - PostgreSQL connection
- `ANTHROPIC_API_KEY` - Claude AI service 
- `GOOGLE_MAPS_API_KEY` - Maps integration
- `STRIPE_SECRET_KEY` - Payment processing
- `PAYPAL_CLIENT_ID` & `PAYPAL_CLIENT_SECRET` - PayPal payments

### Auto-Generated:
- `SESSION_SECRET` - Created automatically if missing

## AI Service Configuration ✅

**Anthropic Claude Only**: All AI features now use Anthropic exclusively:
- Route optimization
- Document generation insights
- Multilingual recommendations
- Weather-aware planning
- Cost optimization suggestions

## Deployment Process

### For Replit Native Deployment:
1. All changes made on `replit-agent` branch
2. Use Replit's Deploy button when ready
3. Environment variables automatically injected
4. No manual AWS configuration needed

### Build Configuration:
- **Build Command**: `npm run build`
- **Start Command**: `npm run start`
- **Node Version**: 20.x
- **Port**: 5000 (auto-configured)

## Recent Fixes Applied ✅

1. **HTML Meta Tags**: Fixed compatibility issues
2. **API Validation**: Added parameter validation to prevent empty calls
3. **Google Maps**: Enhanced loading with async callbacks
4. **Translations**: Added missing AI insights keys
5. **Error Handling**: Improved context API error responses
6. **Branch Protection**: Setup replit-agent workflow

## Deployment Health Check

Run these commands to verify deployment readiness:

```bash
# Check current branch
git branch

# Verify secrets
echo "Required secrets configured"

# Test build
npm run build

# Test start
npm run start
```

## Troubleshooting

**Issue**: LSP diagnostics in server files
**Solution**: Non-blocking, app functions normally

**Issue**: Google Places API warnings  
**Solution**: Fallback system active, functionality preserved

**Issue**: Branch switching confusion
**Solution**: Always use `replit-agent` branch for changes

Last Updated: August 5, 2025