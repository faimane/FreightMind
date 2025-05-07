import { Express, Request, Response } from 'express';
import { geocodingCacheService } from '../services/geocoding-cache';
import { routeCacheService } from '../services/route-cache';
import { placesAutocompleteCacheService } from '../services/places-autocomplete-cache';
import { z } from 'zod';

// Schema validation for geocoding requests
const geocodeSchema = z.object({
  address: z.string().min(3).max(500)
});

const reverseGeocodeSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180)
});

const routeDirectionsSchema = z.object({
  originLat: z.number().min(-90).max(90),
  originLng: z.number().min(-180).max(180),
  destinationLat: z.number().min(-90).max(90),
  destinationLng: z.number().min(-180).max(180)
});

const placesAutocompleteSchema = z.object({
  query: z.string().min(2).max(100),
  sessionToken: z.string().min(10).max(100)
});

/**
 * Register map optimization API routes
 * These routes provide cached access to Google Maps API functionality
 * to reduce API costs and improve performance.
 */
export function registerMapOptimizationRoutes(app: Express) {
  // Geocode address to coordinates with caching
  app.get('/api/maps/geocode', async (req: Request, res: Response) => {
    try {
      const { address } = req.query;
      
      const parseResult = geocodeSchema.safeParse({ address });
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: 'Invalid address parameter',
          errors: parseResult.error.errors
        });
      }
      
      const result = await geocodingCacheService.geocodeAddress(String(address));
      
      if (!result) {
        return res.status(404).json({ message: 'Address not found' });
      }
      
      return res.json(result);
    } catch (error) {
      console.error('[maps-api] Error in geocode endpoint:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  });
  
  // Reverse geocode coordinates to address with caching
  app.get('/api/maps/reverse-geocode', async (req: Request, res: Response) => {
    try {
      const lat = Number(req.query.lat);
      const lng = Number(req.query.lng);
      
      const parseResult = reverseGeocodeSchema.safeParse({ lat, lng });
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: 'Invalid coordinates',
          errors: parseResult.error.errors
        });
      }
      
      const result = await geocodingCacheService.reverseGeocode(lat, lng);
      
      if (!result) {
        return res.status(404).json({ message: 'No address found for coordinates' });
      }
      
      return res.json(result);
    } catch (error) {
      console.error('[maps-api] Error in reverse-geocode endpoint:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  });
  
  // Get route directions between two points with caching
  app.get('/api/maps/directions', async (req: Request, res: Response) => {
    try {
      const originLat = Number(req.query.originLat);
      const originLng = Number(req.query.originLng);
      const destinationLat = Number(req.query.destinationLat);
      const destinationLng = Number(req.query.destinationLng);
      
      const parseResult = routeDirectionsSchema.safeParse({
        originLat,
        originLng,
        destinationLat,
        destinationLng
      });
      
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: 'Invalid coordinates',
          errors: parseResult.error.errors
        });
      }
      
      const result = await routeCacheService.getRouteDirections(
        originLat,
        originLng,
        destinationLat,
        destinationLng
      );
      
      if (!result) {
        return res.status(404).json({ message: 'No route found between points' });
      }
      
      return res.json(result);
    } catch (error) {
      console.error('[maps-api] Error in directions endpoint:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  });
  
  // Get route by ID (for historic route playback)
  app.get('/api/maps/route/:id', async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      
      if (isNaN(id) || id <= 0) {
        return res.status(400).json({ message: 'Invalid route ID' });
      }
      
      const result = await routeCacheService.getRouteSegmentById(id);
      
      if (!result) {
        return res.status(404).json({ message: 'Route not found' });
      }
      
      return res.json(result);
    } catch (error) {
      console.error('[maps-api] Error in get route endpoint:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  });
  
  // Get place autocomplete predictions with caching
  app.get('/api/maps/places/autocomplete', async (req: Request, res: Response) => {
    try {
      const { query, sessionToken } = req.query;
      
      const parseResult = placesAutocompleteSchema.safeParse({
        query,
        sessionToken
      });
      
      if (!parseResult.success) {
        return res.status(400).json({ 
          message: 'Invalid parameters',
          errors: parseResult.error.errors
        });
      }
      
      const results = await placesAutocompleteCacheService.getPlaceAutocomplete(
        String(query),
        String(sessionToken)
      );
      
      return res.json(results);
    } catch (error) {
      console.error('[maps-api] Error in places autocomplete endpoint:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  });
  
  // Cleanup API for maintenance - requires authenticated admin
  app.post('/api/maps/cleanup-cache', async (req: Request, res: Response) => {
    try {
      // Ensure the user is an admin
      if (!req.session?.userId || req.session?.role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden - requires admin access' });
      }
      
      const geocodeCleanupCount = await geocodingCacheService.cleanupExpiredCache();
      const routeCleanupCount = await routeCacheService.cleanupExpiredRoutes();
      const placesCleanupCount = await placesAutocompleteCacheService.cleanupExpiredCache();
      
      return res.json({
        message: 'Cache cleanup completed successfully',
        stats: {
          geocodeEntriesRemoved: geocodeCleanupCount,
          routeSegmentsRemoved: routeCleanupCount,
          placesEntriesRemoved: placesCleanupCount
        }
      });
    } catch (error) {
      console.error('[maps-api] Error in cleanup-cache endpoint:', error);
      return res.status(500).json({ message: 'Internal server error' });
    }
  });
  
  console.log('[maps-api] Map optimization routes registered successfully');
}