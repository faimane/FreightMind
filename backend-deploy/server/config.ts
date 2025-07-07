/**
 * Server configuration utilities
 */

/**
 * Get the Google Maps API key from environment variables
 * @returns The Google Maps API key
 */
export async function getGoogleMapsApiKey(): Promise<string> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  
  if (!apiKey) {
    console.warn('Google Maps API key not found in environment variables');
    return '';
  }
  
  return apiKey;
}

/**
 * Get application configuration
 * @returns Application configuration object
 */
export function getAppConfig() {
  return {
    appName: 'FreightMind',
    appVersion: '1.0.0',
    supportEmail: 'support@freightmind.co'
  };
}