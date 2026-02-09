/**
 * Production configuration for FreightMind
 * Implements security, performance, and reliability best practices
 */

export const productionConfig = {
  // Security configurations
  security: {
    // Rate limiting
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // Limit each IP to 100 requests per windowMs
      message: 'Too many requests from this IP, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
    },
    
    // CORS settings
    cors: {
      credentials: true,
      optionsSuccessStatus: 200,
      maxAge: 86400, // 24 hours
    },
    
    // Session configuration
    session: {
      secret: process.env.SESSION_SECRET || 'change-this-in-production',
      resave: false,
      saveUninitialized: false,
      rolling: true, // Reset expiry on activity
      cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: 'strict' as const,
      },
    },
    
    csp: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://js.stripe.com", "https://maps.googleapis.com", "https://*.googleapis.com", "https://*.gstatic.com", "https://www.paypal.com", "https://*.paypal.com", "https://*.paypalobjects.com", "https://accounts.google.com", "https://unpkg.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "https://*.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        connectSrc: ["'self'", "https://api.stripe.com", "https://q.stripe.com", "https://maps.googleapis.com", "https://*.googleapis.com", "https://*.google.com", "https://api.anthropic.com", "https://www.paypal.com", "https://*.paypal.com", "https://*.paypalobjects.com"],
        frameSrc: ["'self'", "https://js.stripe.com", "https://*.stripe.com", "https://www.paypal.com", "https://*.paypal.com"],
        workerSrc: ["'self'", "blob:"],
      },
    },
    
    // API key validation
    apiKeyValidation: {
      minLength: 32,
      maxLength: 128,
      expirationDays: 90,
    },
  },
  
  // Performance configurations
  performance: {
    // Database connection pooling
    database: {
      connectionLimit: 20,
      queueLimit: 0,
      waitForConnections: true,
      connectionTimeout: 60000,
      acquireTimeout: 60000,
      timeout: 60000,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    },
    
    // Caching
    cache: {
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
        db: 0,
        keyPrefix: 'freightmind:',
        ttl: 3600, // 1 hour default TTL
      },
      
      // Cache durations (in seconds)
      durations: {
        userSession: 86400, // 24 hours
        apiResponse: 300, // 5 minutes
        geoData: 604800, // 7 days
        staticAssets: 2592000, // 30 days
      },
    },
    
    // Request compression
    compression: {
      level: 6,
      threshold: 1024, // 1kb
      filter: (req: any, res: any) => {
        if (req.headers['x-no-compression']) {
          return false;
        }
        return /json|text|javascript|css|svg/.test(res.getHeader('Content-Type') as string);
      },
    },
    
    // File upload limits
    upload: {
      maxFileSize: 10 * 1024 * 1024, // 10MB
      maxFiles: 10,
      allowedMimeTypes: [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'application/pdf',
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      ],
    },
  },
  
  // Monitoring and logging
  monitoring: {
    // Error tracking
    sentry: {
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV || 'development',
      sampleRate: 1.0,
      tracesSampleRate: 0.1,
      attachStacktrace: true,
      autoSessionTracking: true,
    },
    
    // Application metrics
    metrics: {
      enabled: true,
      interval: 60000, // 1 minute
      endpoints: {
        health: '/api/health',
        metrics: '/api/metrics',
        ready: '/api/ready',
      },
    },
    
    // Logging
    logging: {
      level: process.env.LOG_LEVEL || 'info',
      format: 'json',
      transports: ['console', 'file'],
      file: {
        filename: 'logs/app.log',
        maxsize: 10485760, // 10MB
        maxFiles: 5,
        compress: true,
      },
    },
  },
  
  // Business logic configurations
  business: {
    // Subscription settings
    subscription: {
      trialDays: 14,
      gracePeriodDays: 3,
      warningDaysBeforeExpiry: 7,
      maxFailedPayments: 3,
    },
    
    // Shipment settings
    shipment: {
      maxItemsPerShipment: 100,
      defaultCurrency: 'USD',
      insuranceRate: 0.02, // 2% of declared value
      trackingUpdateInterval: 300000, // 5 minutes
    },
    
    // Document generation
    documents: {
      maxConcurrentGenerations: 5,
      timeout: 30000, // 30 seconds
      retryAttempts: 3,
      supportedFormats: ['pdf', 'xlsx', 'csv'],
    },
    
    // AI recommendations
    ai: {
      maxTokens: 4096,
      temperature: 0.7,
      timeout: 60000, // 60 seconds
      cacheResults: true,
      cacheDuration: 3600, // 1 hour
    },
    
    // Fleet management
    fleet: {
      locationUpdateInterval: 30000, // 30 seconds
      inactivityThreshold: 600000, // 10 minutes
      maxHistoryDays: 90,
      geofenceRadius: 100, // meters
    },
  },
  
  // Email configuration
  email: {
    provider: 'postmark',
    fromEmail: process.env.FREIGHTMIND_FROM_EMAIL || 'noreply@freightmind.com',
    fromName: 'FreightMind',
    replyTo: process.env.SUPPORT_EMAIL || 'support@freightmind.com',
    
    // Email rate limiting
    rateLimit: {
      maxPerHour: 100,
      maxPerDay: 1000,
    },
    
    // Email templates
    templates: {
      passwordReset: 'password-reset',
      emailVerification: 'email-verification',
      welcome: 'welcome',
      shipmentUpdate: 'shipment-update',
      paymentConfirmation: 'payment-confirmation',
      subscriptionReminder: 'subscription-reminder',
    },
  },
  
  // Third-party service configurations
  services: {
    stripe: {
      webhookEndpoint: '/api/subscription/webhook',
      webhookTolerance: 300, // 5 minutes
      retryAttempts: 3,
    },
    
    googleMaps: {
      rateLimit: 50, // requests per second
      cacheEnabled: true,
      cacheDuration: 86400, // 24 hours
    },
    
    anthropic: {
      model: 'claude-3-sonnet-20240229',
      maxRetries: 3,
      timeout: 60000,
    },
  },
  
  // Backup and disaster recovery
  backup: {
    database: {
      enabled: true,
      schedule: '0 2 * * *', // 2 AM daily
      retention: 30, // days
      s3Bucket: process.env.BACKUP_S3_BUCKET,
    },
    
    files: {
      enabled: true,
      schedule: '0 3 * * *', // 3 AM daily
      retention: 7, // days
    },
  },
  
  // Feature flags
  features: {
    maintenanceMode: false,
    newUserRegistration: true,
    aiRecommendations: true,
    liveTracking: true,
    documentGeneration: true,
    multiLanguageSupport: true,
    twoFactorAuth: true,
    apiAccess: true,
    webhooks: true,
    bulkOperations: true,
  },
};

export default productionConfig;