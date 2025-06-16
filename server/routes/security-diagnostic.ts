import type { Express, Request, Response } from "express";

export function setupSecurityDiagnostic(app: Express) {
  // Security diagnostic endpoint
  app.get("/api/security/diagnostic", (req, res) => {
    const protocol = req.protocol;
    const host = req.get('host');
    const isSecure = req.secure;
    const forwarded = req.get('x-forwarded-proto');
    const userAgent = req.get('user-agent');
    const realIp = req.get('x-real-ip') || req.get('x-forwarded-for') || req.ip;
    
    // Detailed proxy analysis
    const proxyHeaders = {
      'x-forwarded-proto': req.get('x-forwarded-proto'),
      'x-forwarded-for': req.get('x-forwarded-for'),
      'x-real-ip': req.get('x-real-ip'),
      'x-forwarded-host': req.get('x-forwarded-host'),
      'x-forwarded-port': req.get('x-forwarded-port'),
      'x-forwarded-ssl': req.get('x-forwarded-ssl'),
      'cf-connecting-ip': req.get('cf-connecting-ip'),
    };
    
    // Check session configuration
    const sessionConfig = {
      store: req.sessionStore ? 'configured' : 'none',
      sessionExists: !!req.session,
      sessionId: req.sessionID || 'none',
      cookieSettings: req.session?.cookie || {},
    };

    // Comprehensive header analysis
    const securityHeaders = {
      csp: req.get('content-security-policy'),
      hsts: req.get('strict-transport-security'),
      xFrame: req.get('x-frame-options'),
      xContentType: req.get('x-content-type-options'),
      xXssProtection: req.get('x-xss-protection'),
      referrerPolicy: req.get('referrer-policy'),
    };

    // OAuth configuration analysis
    const finalProtocol = forwarded || protocol;
    const oauthConfig = {
      googleClientId: !!process.env.GOOGLE_CLIENT_ID,
      googleClientSecret: !!process.env.GOOGLE_CLIENT_SECRET,
      configuredRedirectUri: process.env.GOOGLE_REDIRECT_URI,
      computedRedirectUri: `${finalProtocol}://${host}/api/auth/google/callback`,
      domainSecure: finalProtocol === 'https',
      protocolMismatch: (forwarded && forwarded !== protocol),
    };

    // Environment analysis
    const environment = {
      nodeEnv: process.env.NODE_ENV,
      trustProxy: app.get('trust proxy'),
      isReplit: !!process.env.REPL_ID,
      replitDomain: process.env.REPLIT_DOMAINS,
    };

    // Detailed issue detection
    const issues = [];
    const warnings = [];
    const recommendations = [];
    
    if (!isSecure && finalProtocol !== 'https') {
      issues.push('Connection not using HTTPS - Google OAuth will fail');
      recommendations.push('Configure HTTPS proxy headers or use HTTPS endpoint');
    }
    
    if (protocol === 'http' && process.env.NODE_ENV === 'production') {
      issues.push('HTTP in production environment');
    }
    
    if (forwarded && forwarded !== protocol) {
      warnings.push(`Protocol mismatch: forwarded=${forwarded}, local=${protocol}`);
    }
    
    if (!process.env.GOOGLE_REDIRECT_URI) {
      warnings.push('GOOGLE_REDIRECT_URI not configured - using computed URI');
    }
    
    if (oauthConfig.configuredRedirectUri !== oauthConfig.computedRedirectUri) {
      issues.push('OAuth redirect URI mismatch between configured and computed');
      recommendations.push('Update GOOGLE_REDIRECT_URI environment variable');
    }

    res.json({
      connection: {
        protocol,
        host,
        isSecure,
        forwarded,
        finalProtocol,
        fullUrl: `${finalProtocol}://${host}`,
        realIp,
      },
      proxy: proxyHeaders,
      session: sessionConfig,
      headers: securityHeaders,
      oauth: oauthConfig,
      environment,
      issues,
      warnings,
      recommendations,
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