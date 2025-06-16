#!/usr/bin/env tsx

/**
 * FreightMind OAuth Diagnostic and Fix Tool
 * Comprehensive diagnostic for Google OAuth configuration and troubleshooting
 */

interface DiagnosticResult {
  category: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  fix?: string;
}

class OAuthDiagnostic {
  private results: DiagnosticResult[] = [];

  private addResult(category: string, status: 'pass' | 'fail' | 'warning', message: string, fix?: string) {
    this.results.push({ category, status, message, fix });
  }

  private log(message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') {
    const colors = {
      info: '\x1b[36m',
      success: '\x1b[32m',
      error: '\x1b[31m',
      warning: '\x1b[33m'
    };
    const reset = '\x1b[0m';
    console.log(`${colors[type]}${message}${reset}`);
  }

  async checkEnvironmentVariables() {
    this.log('\n🔍 Step 1: Checking Environment Variables...', 'info');
    
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const replitDomain = process.env.REPLIT_DEV_DOMAIN;

    if (!googleClientId) {
      this.addResult('Environment', 'fail', 'GOOGLE_CLIENT_ID is missing', 
        'Add GOOGLE_CLIENT_ID to your Replit Secrets or .env file');
      this.log('❌ GOOGLE_CLIENT_ID is missing', 'error');
    } else {
      this.addResult('Environment', 'pass', `GOOGLE_CLIENT_ID configured (${googleClientId.substring(0, 20)}...)`);
      this.log(`✅ GOOGLE_CLIENT_ID: ${googleClientId.substring(0, 20)}...`, 'success');
    }

    if (!googleClientSecret) {
      this.addResult('Environment', 'fail', 'GOOGLE_CLIENT_SECRET is missing',
        'Add GOOGLE_CLIENT_SECRET to your Replit Secrets or .env file');
      this.log('❌ GOOGLE_CLIENT_SECRET is missing', 'error');
    } else {
      this.addResult('Environment', 'pass', 'GOOGLE_CLIENT_SECRET configured');
      this.log('✅ GOOGLE_CLIENT_SECRET is configured', 'success');
    }

    if (!replitDomain) {
      this.addResult('Environment', 'warning', 'REPLIT_DEV_DOMAIN not found, using fallback detection');
      this.log('⚠️  REPLIT_DEV_DOMAIN not found', 'warning');
    } else {
      this.addResult('Environment', 'pass', `Domain: ${replitDomain}`);
      this.log(`✅ Domain: ${replitDomain}`, 'success');
    }
  }

  async checkRedirectURI() {
    this.log('\n🔍 Step 2: Checking Redirect URI Configuration...', 'info');
    
    const domain = process.env.REPLIT_DEV_DOMAIN;
    if (!domain) {
      this.addResult('Redirect URI', 'fail', 'Cannot determine domain for redirect URI',
        'Set REPLIT_DEV_DOMAIN environment variable');
      return;
    }

    const redirectUri = `https://${domain}/api/auth/google/callback`;
    this.log(`Expected Redirect URI: ${redirectUri}`, 'info');
    
    this.addResult('Redirect URI', 'pass', redirectUri);
    
    this.log('\n📋 Google Console Configuration Required:', 'warning');
    this.log('1. Go to https://console.developers.google.com/', 'info');
    this.log('2. Select your project', 'info');
    this.log('3. Go to Credentials > OAuth 2.0 Client IDs', 'info');
    this.log(`4. Add this exact URI to "Authorized redirect URIs": ${redirectUri}`, 'info');
  }

  async testOAuthEndpoints() {
    this.log('\n🔍 Step 3: Testing OAuth Endpoints...', 'info');
    
    const domain = process.env.REPLIT_DEV_DOMAIN;
    if (!domain) {
      this.addResult('Endpoints', 'fail', 'Cannot test endpoints without domain');
      return;
    }

    try {
      // Test OAuth initiation endpoint
      const response = await fetch(`https://${domain}/api/auth/google`, {
        method: 'GET',
        redirect: 'manual'
      });

      if (response.status === 302) {
        this.addResult('Endpoints', 'pass', 'OAuth initiation endpoint working (302 redirect)');
        this.log('✅ OAuth initiation endpoint responding correctly', 'success');
      } else {
        this.addResult('Endpoints', 'fail', `OAuth endpoint returned ${response.status}`,
          'Check server configuration and ensure OAuth routes are properly configured');
        this.log(`❌ OAuth endpoint returned ${response.status}`, 'error');
      }

      // Test callback endpoint (should return helpful message for direct access)
      const callbackResponse = await fetch(`https://${domain}/api/auth/google/callback`);
      if (callbackResponse.ok) {
        this.addResult('Endpoints', 'pass', 'OAuth callback endpoint accessible');
        this.log('✅ OAuth callback endpoint accessible', 'success');
      } else {
        this.addResult('Endpoints', 'fail', `Callback endpoint returned ${callbackResponse.status}`,
          'Check callback route configuration');
        this.log(`❌ Callback endpoint returned ${callbackResponse.status}`, 'error');
      }

    } catch (error) {
      this.addResult('Endpoints', 'fail', `Network error testing endpoints: ${error}`,
        'Check if server is running and accessible');
      this.log(`❌ Network error: ${error}`, 'error');
    }
  }

  async validateGoogleConsoleSetup() {
    this.log('\n🔍 Step 4: Google Console Setup Validation...', 'info');
    
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      this.addResult('Google Console', 'fail', 'Cannot validate without Client ID');
      return;
    }

    // Check if client ID format is correct
    if (!clientId.includes('.apps.googleusercontent.com')) {
      this.addResult('Google Console', 'fail', 'Client ID format appears incorrect',
        'Ensure you copied the complete Client ID from Google Console');
      this.log('❌ Client ID format appears incorrect', 'error');
    } else {
      this.addResult('Google Console', 'pass', 'Client ID format is correct');
      this.log('✅ Client ID format is correct', 'success');
    }

    this.log('\n📋 Verify these settings in Google Console:', 'info');
    this.log('• Application type: Web application', 'info');
    this.log('• Authorized JavaScript origins: https://your-replit-domain', 'info');
    this.log('• Authorized redirect URIs: https://your-replit-domain/api/auth/google/callback', 'info');
    this.log('• OAuth consent screen configured with valid email', 'info');
  }

  async checkSessionConfiguration() {
    this.log('\n🔍 Step 5: Session Configuration Check...', 'info');
    
    const sessionSecret = process.env.SESSION_SECRET;
    if (!sessionSecret) {
      this.addResult('Session', 'fail', 'SESSION_SECRET is missing',
        'Add SESSION_SECRET to environment variables');
      this.log('❌ SESSION_SECRET is missing', 'error');
    } else {
      this.addResult('Session', 'pass', 'SESSION_SECRET configured');
      this.log('✅ SESSION_SECRET configured', 'success');
    }

    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      this.addResult('Session', 'fail', 'DATABASE_URL is missing',
        'Session storage requires database connection');
      this.log('❌ DATABASE_URL is missing', 'error');
    } else {
      this.addResult('Session', 'pass', 'Database connection available for sessions');
      this.log('✅ Database connection available', 'success');
    }
  }

  generateReport() {
    this.log('\n📊 DIAGNOSTIC REPORT', 'info');
    this.log('='.repeat(50), 'info');

    const grouped = this.results.reduce((acc, result) => {
      if (!acc[result.category]) acc[result.category] = [];
      acc[result.category].push(result);
      return acc;
    }, {} as Record<string, DiagnosticResult[]>);

    for (const [category, results] of Object.entries(grouped)) {
      this.log(`\n${category}:`, 'info');
      for (const result of results) {
        const icon = result.status === 'pass' ? '✅' : result.status === 'fail' ? '❌' : '⚠️';
        const color = result.status === 'pass' ? 'success' : result.status === 'fail' ? 'error' : 'warning';
        this.log(`  ${icon} ${result.message}`, color);
        if (result.fix) {
          this.log(`     💡 Fix: ${result.fix}`, 'info');
        }
      }
    }

    const failed = this.results.filter(r => r.status === 'fail');
    const warnings = this.results.filter(r => r.status === 'warning');

    this.log('\n📋 SUMMARY', 'info');
    this.log('='.repeat(50), 'info');
    
    if (failed.length === 0) {
      this.log('🎉 All critical checks passed!', 'success');
      if (warnings.length > 0) {
        this.log(`⚠️  ${warnings.length} warning(s) to review`, 'warning');
      }
    } else {
      this.log(`❌ ${failed.length} critical issue(s) found`, 'error');
      this.log(`⚠️  ${warnings.length} warning(s) to review`, 'warning');
    }

    this.log('\n🔧 NEXT STEPS', 'info');
    this.log('='.repeat(50), 'info');
    
    if (failed.length > 0) {
      this.log('1. Fix all critical issues listed above', 'error');
      this.log('2. Restart your application', 'info');
      this.log('3. Test OAuth flow again', 'info');
    } else {
      this.log('1. Verify Google Console settings match the expected redirect URI', 'info');
      this.log('2. Test the OAuth flow from your application', 'info');
      this.log('3. Check browser console for any JavaScript errors', 'info');
    }
  }

  async runFullDiagnostic() {
    this.log('🚀 FreightMind OAuth Diagnostic Tool', 'info');
    this.log('='.repeat(50), 'info');

    await this.checkEnvironmentVariables();
    await this.checkRedirectURI();
    await this.testOAuthEndpoints();
    await this.validateGoogleConsoleSetup();
    await this.checkSessionConfiguration();
    
    this.generateReport();
  }
}

// Run diagnostic
async function main() {
  const diagnostic = new OAuthDiagnostic();
  await diagnostic.runFullDiagnostic();
}

if (require.main === module) {
  main().catch(console.error);
}

export { OAuthDiagnostic };