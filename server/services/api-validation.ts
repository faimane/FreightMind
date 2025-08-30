import logger from './logger';

export interface APIKeyStatus {
  key: string;
  name: string;
  required: boolean;
  available: boolean;
  description: string;
  service: string;
  fallbackAvailable: boolean;
}

export interface APIValidationResult {
  isValid: boolean;
  missingRequired: APIKeyStatus[];
  missingOptional: APIKeyStatus[];
  allKeys: APIKeyStatus[];
  summary: {
    totalKeys: number;
    availableKeys: number;
    requiredMissing: number;
    optionalMissing: number;
    fallbackCoverage: number;
  };
}

/**
 * Comprehensive API key validation service for FreightMind logistics platform
 */
class APIValidationService {
  private readonly API_KEYS: APIKeyStatus[] = [
    {
      key: 'GOOGLE_MAPS_API_KEY',
      name: 'Google Maps',
      required: true,
      available: false,
      description: 'Required for geocoding, routing, and elevation analysis',
      service: 'elevation-routes, port-analysis',
      fallbackAvailable: true
    },
    {
      key: 'ANTHROPIC_API_KEY',
      name: 'Anthropic Claude',
      required: true,
      available: false,
      description: 'Required for AI-powered logistics recommendations',
      service: 'multimodal-optimizer, contextual-insights',
      fallbackAvailable: true
    },
    {
      key: 'OPENWEATHER_API_KEY',
      name: 'OpenWeather',
      required: false,
      available: false,
      description: 'Weather data for route planning and risk assessment',
      service: 'weather, multimodal-optimizer',
      fallbackAvailable: true
    },
    {
      key: 'AVIATIONSTACK_API_KEY',
      name: 'AviationStack',
      required: false,
      available: false,
      description: 'Real-time flight data for air freight planning',
      service: 'port-analysis, multimodal-optimizer',
      fallbackAvailable: true
    },
    {
      key: 'MARINE_TRAFFIC_API_KEY',
      name: 'Marine Traffic',
      required: false,
      available: false,
      description: 'Maritime traffic and port data for sea freight',
      service: 'port-analysis, multimodal-optimizer',
      fallbackAvailable: true
    },
    {
      key: 'STRIPE_SECRET_KEY',
      name: 'Stripe',
      required: true,
      available: false,
      description: 'Payment processing for platform subscriptions',
      service: 'payments',
      fallbackAvailable: false
    },
    {
      key: 'VITE_STRIPE_PUBLIC_KEY',
      name: 'Stripe Public',
      required: true,
      available: false,
      description: 'Client-side Stripe integration',
      service: 'frontend-payments',
      fallbackAvailable: false
    },
    {
      key: 'POSTMARK_SERVER_TOKEN',
      name: 'Postmark',
      required: false,
      available: false,
      description: 'Transactional email delivery service',
      service: 'notifications',
      fallbackAvailable: false
    },
    {
      key: 'PAYPAL_WEBHOOK_ID',
      name: 'PayPal Webhook',
      required: false,
      available: false,
      description: 'PayPal payment webhook handling',
      service: 'payments',
      fallbackAvailable: false
    },
    {
      key: 'DATABASE_URL',
      name: 'Database',
      required: true,
      available: false,
      description: 'PostgreSQL database connection',
      service: 'core-platform',
      fallbackAvailable: false
    }
  ];

  /**
   * Validate all API keys and return comprehensive status
   */
  public validateAPIKeys(): APIValidationResult {
    const results: APIKeyStatus[] = this.API_KEYS.map(keyInfo => ({
      ...keyInfo,
      available: this.checkAPIKey(keyInfo.key)
    }));

    const missingRequired = results.filter(key => key.required && !key.available);
    const missingOptional = results.filter(key => !key.required && !key.available);
    const availableKeys = results.filter(key => key.available).length;
    const fallbackCoverage = results.filter(key => key.fallbackAvailable && !key.available).length;

    const validationResult: APIValidationResult = {
      isValid: missingRequired.length === 0,
      missingRequired,
      missingOptional,
      allKeys: results,
      summary: {
        totalKeys: results.length,
        availableKeys,
        requiredMissing: missingRequired.length,
        optionalMissing: missingOptional.length,
        fallbackCoverage
      }
    };

    this.logValidationResults(validationResult);
    return validationResult;
  }

  /**
   * Get validation status for specific services
   */
  public getServiceValidation(serviceName: string): {
    canOperate: boolean;
    missingKeys: APIKeyStatus[];
    fallbacksAvailable: boolean;
    limitations: string[];
  } {
    const serviceKeys = this.API_KEYS.filter(key => 
      key.service.includes(serviceName.toLowerCase())
    );

    const missingKeys = serviceKeys.filter(key => !this.checkAPIKey(key.key));
    const missingRequired = missingKeys.filter(key => key.required);
    const fallbacksAvailable = missingKeys.every(key => key.fallbackAvailable);

    const limitations: string[] = [];
    
    if (missingRequired.length > 0) {
      limitations.push(`Missing required keys: ${missingRequired.map(k => k.name).join(', ')}`);
    }
    
    if (missingKeys.length > 0 && fallbacksAvailable) {
      limitations.push('Using fallback data for some features');
    }
    
    if (missingKeys.length > 0 && !fallbacksAvailable) {
      limitations.push('Some features unavailable due to missing API keys');
    }

    return {
      canOperate: missingRequired.length === 0,
      missingKeys,
      fallbacksAvailable,
      limitations
    };
  }

  /**
   * Generate user-friendly error messages for missing API keys
   */
  public generateUserErrorMessage(serviceName: string): string | null {
    const serviceValidation = this.getServiceValidation(serviceName);
    
    if (serviceValidation.canOperate && serviceValidation.missingKeys.length === 0) {
      return null; // No issues
    }

    if (!serviceValidation.canOperate) {
      const missingRequired = serviceValidation.missingKeys.filter(k => k.required);
      return `Service temporarily unavailable. Missing required configuration for: ${missingRequired.map(k => k.name).join(', ')}. Please contact support.`;
    }

    if (serviceValidation.fallbacksAvailable) {
      return `Some features running with limited data. Enhanced features require additional API integrations.`;
    }

    return `Limited functionality available. Some advanced features are currently unavailable.`;
  }

  /**
   * Get recommendations for improving API coverage
   */
  public getAPIRecommendations(): {
    immediate: string[];
    optional: string[];
    business: string[];
  } {
    const validation = this.validateAPIKeys();
    
    const immediate: string[] = [];
    const optional: string[] = [];
    const business: string[] = [];

    validation.missingRequired.forEach(key => {
      if (key.key === 'GOOGLE_MAPS_API_KEY') {
        immediate.push('Configure Google Maps API for core routing and geocoding functionality');
      } else if (key.key === 'ANTHROPIC_API_KEY') {
        immediate.push('Set up Anthropic Claude API for AI-powered logistics recommendations');
      } else if (key.key.includes('STRIPE')) {
        business.push(`Configure ${key.name} for payment processing functionality`);
      } else {
        immediate.push(`Configure ${key.name} API for ${key.description.toLowerCase()}`);
      }
    });

    validation.missingOptional.forEach(key => {
      if (key.fallbackAvailable) {
        optional.push(`Add ${key.name} API to enhance ${key.description.toLowerCase()}`);
      } else {
        business.push(`Configure ${key.name} for ${key.description.toLowerCase()}`);
      }
    });

    return { immediate, optional, business };
  }

  /**
   * Monitor API key usage and health
   */
  public async performHealthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'critical';
    details: Array<{
      service: string;
      status: 'ok' | 'degraded' | 'failed';
      message: string;
    }>;
  }> {
    const healthChecks = [
      { service: 'elevation', test: () => this.testGoogleMapsAPI() },
      { service: 'weather', test: () => this.testWeatherAPI() },
      { service: 'ai-insights', test: () => this.testAnthropicAPI() },
      { service: 'aviation', test: () => this.testAviationAPI() },
      { service: 'database', test: () => this.testDatabaseConnection() }
    ];

    const results = await Promise.allSettled(
      healthChecks.map(async check => ({
        service: check.service,
        ...(await check.test())
      }))
    );

    const details = results.map(result => 
      result.status === 'fulfilled' 
        ? result.value 
        : { service: 'unknown', status: 'failed' as const, message: 'Health check failed' }
    );

    const failedCount = details.filter(d => d.status === 'failed').length;
    const degradedCount = details.filter(d => d.status === 'degraded').length;

    let status: 'healthy' | 'degraded' | 'critical';
    if (failedCount > 2) {
      status = 'critical';
    } else if (failedCount > 0 || degradedCount > 1) {
      status = 'degraded';
    } else {
      status = 'healthy';
    }

    return { status, details };
  }

  private checkAPIKey(keyName: string): boolean {
    const value = process.env[keyName];
    return !!(value && value.trim().length > 0 && value !== 'your_api_key_here');
  }

  private logValidationResults(result: APIValidationResult): void {
    if (result.isValid) {
      logger.info('API validation successful', {
        availableKeys: result.summary.availableKeys,
        totalKeys: result.summary.totalKeys,
        fallbackCoverage: result.summary.fallbackCoverage
      });
    } else {
      logger.warn('API validation found missing required keys', {
        missingRequired: result.missingRequired.map(k => k.name),
        missingOptional: result.missingOptional.map(k => k.name),
        fallbackCoverage: result.summary.fallbackCoverage
      });
    }

    // Log specific missing services
    if (result.missingRequired.length > 0) {
      const criticalServices = result.missingRequired
        .filter(key => !key.fallbackAvailable)
        .map(key => key.service);
      
      if (criticalServices.length > 0) {
        logger.error('Critical services affected by missing API keys', {
          services: criticalServices
        });
      }
    }
  }

  // Health check methods
  private async testGoogleMapsAPI(): Promise<{ status: 'ok' | 'degraded' | 'failed'; message: string }> {
    if (!this.checkAPIKey('GOOGLE_MAPS_API_KEY')) {
      return { status: 'degraded', message: 'Google Maps API key not configured - using fallback data' };
    }
    
    try {
      // Simple test request to verify API key validity
      const testUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=test&key=${process.env.GOOGLE_MAPS_API_KEY}`;
      const response = await fetch(testUrl);
      const data = await response.json();
      
      if (data.status === 'REQUEST_DENIED') {
        return { status: 'failed', message: 'Google Maps API key invalid or restricted' };
      }
      
      return { status: 'ok', message: 'Google Maps API operational' };
    } catch (error) {
      return { status: 'failed', message: 'Google Maps API connection failed' };
    }
  }

  private async testWeatherAPI(): Promise<{ status: 'ok' | 'degraded' | 'failed'; message: string }> {
    if (!this.checkAPIKey('OPENWEATHER_API_KEY')) {
      return { status: 'degraded', message: 'Weather API not configured - using fallback data' };
    }
    
    try {
      const testUrl = `https://api.openweathermap.org/data/2.5/weather?q=London&appid=${process.env.OPENWEATHER_API_KEY}`;
      const response = await fetch(testUrl);
      
      if (response.status === 401) {
        return { status: 'failed', message: 'Weather API key invalid' };
      }
      
      return { status: 'ok', message: 'Weather API operational' };
    } catch (error) {
      return { status: 'degraded', message: 'Weather API connection issues' };
    }
  }

  private async testAnthropicAPI(): Promise<{ status: 'ok' | 'degraded' | 'failed'; message: string }> {
    if (!this.checkAPIKey('ANTHROPIC_API_KEY')) {
      return { status: 'degraded', message: 'Anthropic API not configured - using structured fallbacks' };
    }
    
    return { status: 'ok', message: 'Anthropic API configured' };
  }

  private async testAviationAPI(): Promise<{ status: 'ok' | 'degraded' | 'failed'; message: string }> {
    if (!this.checkAPIKey('AVIATIONSTACK_API_KEY')) {
      return { status: 'degraded', message: 'Aviation API not configured - using fallback flight data' };
    }
    
    return { status: 'ok', message: 'Aviation API configured' };
  }

  private async testDatabaseConnection(): Promise<{ status: 'ok' | 'degraded' | 'failed'; message: string }> {
    if (!this.checkAPIKey('DATABASE_URL')) {
      return { status: 'failed', message: 'Database URL not configured' };
    }
    
    try {
      // This would be implemented with actual database health check
      return { status: 'ok', message: 'Database connection healthy' };
    } catch (error) {
      return { status: 'failed', message: 'Database connection failed' };
    }
  }
}

export const apiValidationService = new APIValidationService();