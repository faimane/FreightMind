import { Express } from 'express';

export function setupApiRoutes(app: Express) {
  // Main endpoint for map configuration
  app.get('/api/config/maps', (req, res) => {
    console.log('Providing Google Maps API key:', process.env.GOOGLE_MAPS_API_KEY?.substring(0, 10) + '...');
    res.json({ 
      googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || '',
      apiKey: process.env.GOOGLE_MAPS_API_KEY || '' // Include both formats for backward compatibility
    });
  });

  // Legacy endpoint - maintains backward compatibility but redirects to /api/config/maps
  app.get('/api/maps/key', (req, res) => {
    // Log warning about using the deprecated endpoint
    console.warn('Deprecated endpoint /api/maps/key was accessed. Please update your code to use /api/config/maps.');
    
    // Send response in both formats for maximum compatibility
    res.json({ 
      apiKey: process.env.GOOGLE_MAPS_API_KEY || '',
      googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || ''
    });
  });
}