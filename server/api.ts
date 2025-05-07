import { Express } from 'express';

export function setupApiRoutes(app: Express) {
  // API key routes - maintains backward compatibility but redirects to /api/config/maps
  app.get('/api/maps/key', (req, res) => {
    // Log warning about using the deprecated endpoint
    console.warn('Deprecated endpoint /api/maps/key was accessed. Please update your code to use /api/config/maps.');
    
    // Forward to consistent endpoint
    res.json({ apiKey: process.env.GOOGLE_MAPS_API_KEY || '' });
  });
}