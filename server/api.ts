import { Express } from 'express';

export function setupApiRoutes(app: Express) {
  // API key routes
  app.get('/api/maps/key', (req, res) => {
    res.json({ apiKey: process.env.GOOGLE_MAPS_API_KEY || '' });
  });
}