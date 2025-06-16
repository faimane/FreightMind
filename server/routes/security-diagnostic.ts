import type { Express, Request, Response } from "express";

export function setupSecurityDiagnostic(app: Express) {
  // Security diagnostic endpoint
  app.get("/api/security/diagnostic", (req, res) => {
    const protocol = req.protocol;
    const host = req.get('host');
    const isSecure = req.secure;
    const forwarded = req.get('x-forwarded-proto');
    const userAgent = req.get('user-agent');
    
    // Check session configuration
    const sessionConfig = {
      secure: req.sessionStore ? true : false,
      httpOnly: req.session ? true : false,
      sameSite: 'lax', // Default for most frameworks
    };

    // Check headers
    const securityHeaders = {
      csp: req.get('content-security-policy') ? true : false,
      hsts: req.get('strict-transport-security') ? true : false,
      xFrame: req.get('x-frame-options') ? true : false,
      xContentType: req.get('x-content-type-options') ? true : false,
    };

    // OAuth configuration check
    const oauthConfig = {
      googleClientId: !!process.env.GOOGLE_CLIENT_ID,
      googleClientSecret: !!process.env.GOOGLE_CLIENT_SECRET,
      redirectUri: process.env.GOOGLE_REDIRECT_URI || `${protocol}://${host}/api/auth/google/callback`,
      domainSecure: forwarded === 'https' || protocol === 'https',
    };

    // Detect potential issues
    const issues = [];
    
    if (!isSecure && !forwarded) {
      issues.push('Connection not using HTTPS - OAuth may fail');
    }
    
    if (protocol === 'http' && process.env.NODE_ENV === 'production') {
      issues.push('HTTP in production - insecure for OAuth');
    }
    
    if (!sessionConfig.secure && (isSecure || forwarded === 'https')) {
      issues.push('Session cookies not marked as secure despite HTTPS');
    }

    res.json({
      connection: {
        protocol,
        host,
        isSecure,
        forwarded,
        fullUrl: `${forwarded || protocol}://${host}`,
      },
      session: sessionConfig,
      headers: securityHeaders,
      oauth: oauthConfig,
      issues,
      timestamp: new Date().toISOString(),
    });
  });

  // OAuth redirect URI diagnostic
  app.get("/api/security/oauth-redirect", (req, res) => {
    const protocol = req.get('x-forwarded-proto') || req.protocol;
    const host = req.get('host');
    const redirectUri = `${protocol}://${host}/api/auth/google/callback`;
    
    res.json({
      currentRedirectUri: redirectUri,
      configuredRedirectUri: process.env.GOOGLE_REDIRECT_URI,
      matches: redirectUri === process.env.GOOGLE_REDIRECT_URI,
      protocol,
      host,
      isHttps: protocol === 'https',
    });
  });
}