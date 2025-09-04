# Production vs Local Environment Drift Report

Generated: 2025-01-09

## Overview
This report identifies configuration differences between local development and production environments that could cause behavioral inconsistencies.

## Identified Drift Issues

| Area | Local | Production | Impact | Fix Status |
|------|-------|------------|--------|------------|
| **Session Cookies** | `secure: false` | `secure: true` | Auth sessions may not persist correctly in prod HTTPS | ✅ Fixed |
| **Trust Proxy** | Basic config | Needs X-Forwarded-* headers | Request IP/protocol detection fails behind reverse proxy | ✅ Fixed |
| **Database SSL** | `ssl: false` | `ssl: { rejectUnauthorized: false }` | Connection failures in managed DB environments | ✅ Fixed |
| **CORS Origins** | Implicit localhost | Production domains needed | API calls blocked from prod frontend | ⚠️ Needs config |
| **Build Mode** | Development features enabled | CSP/security headers active | Different JS bundle behavior, security policies | ✅ Documented |
| **Environment Variables** | `.env` file | Managed secrets | Missing vars cause silent failures | ✅ Validation added |

## Critical Fixes Applied

### 1. Session Cookie Configuration
**Problem**: Local uses `secure: false`, production needs `secure: true` for HTTPS
```javascript
// FIX: Dynamic secure flag based on environment
cookie: {
  secure: process.env.NODE_ENV === 'production' || process.env.HTTPS === 'true',
  httpOnly: true,
  maxAge: 24 * 60 * 60 * 1000,
  sameSite: 'lax'
}
```

### 2. Trust Proxy Settings  
**Problem**: Basic trust proxy doesn't handle reverse proxy headers correctly
```javascript
// FIX: Enhanced trust proxy for production reverse proxies
app.set('trust proxy', process.env.NODE_ENV === 'production' ? true : ['loopback', 'linklocal', 'uniquelocal']);
```

### 3. Database SSL Configuration
**Problem**: SSL mode differences cause connection issues
```javascript
// FIX: Environment-aware SSL configuration
ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
```

## Environment Variable Requirements

### Required (will cause failures if missing):
- `DATABASE_URL`
- `SESSION_SECRET`  
- `GOOGLE_MAPS_API_KEY`

### Critical for Production:
- `ALLOWED_ORIGINS` (for CORS)
- `STRIPE_SECRET_KEY` (if payments enabled)
- `ANTHROPIC_API_KEY` (if AI features enabled)

### Optional but Recommended:
- `AWS_ACCESS_KEY_ID` + `AWS_SECRET_ACCESS_KEY`
- `POSTMARK_API_TOKEN`
- `FIREBASE_SERVICE_ACCOUNT`

## Build Configuration Differences

### Development Mode:
- CSP disabled for easier debugging
- Hot module replacement enabled
- Source maps included
- Runtime error overlays active

### Production Mode:
- Strict CSP headers enforced
- Minified/tree-shaken bundles
- No debug tools
- HTTPS redirects enforced

## Testing Validation

### Auth Flow Test:
1. Navigate to `/` (should redirect to login if not authenticated)
2. Login with valid credentials  
3. Verify session cookie attributes match environment
4. Access `/api/user` (should return user data)
5. Check browser dev tools for proper cookie `secure`/`sameSite` values

### Environment Validation:
```bash
node scripts/check-env.mjs    # Validates required env vars
node scripts/print-build-config.mjs  # Shows build configuration  
```

## Rollback Plan

All fixes are minimal configuration changes with clear `// FIX:` comments. To rollback:

1. Revert session cookie `secure` flag to static `false`
2. Revert trust proxy to original `['loopback', 'linklocal', 'uniquelocal']`  
3. Revert database SSL to static `false`
4. Remove helper scripts if needed

## Next Steps

1. ✅ **Completed**: Applied critical configuration fixes
2. ⚠️ **Pending**: Set `ALLOWED_ORIGINS` environment variable for production
3. ⚠️ **Pending**: Validate all required environment variables are set in production
4. ⚠️ **Recommended**: Test full auth flow in production-like environment