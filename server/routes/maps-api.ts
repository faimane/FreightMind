import type { Express, Request, Response } from "express";
import { geocodingCache } from "../services/geocoding-cache";
import { routeCacheService } from "../services/route-cache";
import logger from "../services/logger";
import { apiServiceRateLimiter } from "../middleware/rate-limiter";

/**
 * Register map optimization API routes
 * These routes provide cached access to Google Maps API functionality
 * to reduce API costs and improve performance.
 */
export function registerMapOptimizationRoutes(app: Express) {
  // Cached geocoding API
  app.get("/api/maps/geocode", apiServiceRateLimiter, async (req, res) => {
    try {
      const { address } = req.query;
      
      if (!address || typeof address !== "string") {
        return res.status(400).json({ 
          error: "Missing or invalid address parameter"
        });
      }
      
      // Get from cache or API
      const result = await geocodingCache.geocodeAddress(address);
      
      if (!result) {
        return res.status(404).json({ 
          error: "Could not geocode the provided address" 
        });
      }
      
      return res.json({
        formatted_address: result.formatted_address,
        location: {
          lat: result.lat,
          lng: result.lng
        }
      });
    } catch (error) {
      logger.error("Error in /api/maps/geocode", { error });
      return res.status(500).json({ 
        error: "An error occurred while geocoding the address" 
      });
    }
  });

  // Cached reverse geocoding API
  app.get("/api/maps/reverse-geocode", apiServiceRateLimiter, async (req, res) => {
    try {
      const { lat, lng } = req.query;
      
      const latitude = parseFloat(lat as string);
      const longitude = parseFloat(lng as string);
      
      if (isNaN(latitude) || isNaN(longitude)) {
        return res.status(400).json({ 
          error: "Invalid latitude or longitude parameters" 
        });
      }
      
      // Get from cache or API
      const address = await geocodingCache.reverseGeocode(latitude, longitude);
      
      if (!address) {
        return res.status(404).json({ 
          error: "Could not find an address for the provided coordinates" 
        });
      }
      
      return res.json({ formatted_address: address });
    } catch (error) {
      logger.error("Error in /api/maps/reverse-geocode", { error });
      return res.status(500).json({ 
        error: "An error occurred while reverse geocoding" 
      });
    }
  });
  
  // Route segment retrieval by ID
  app.get("/api/maps/route/:id", async (req, res) => {
    try {
      const routeId = parseInt(req.params.id);
      
      if (isNaN(routeId)) {
        return res.status(400).json({ 
          error: "Invalid route ID" 
        });
      }
      
      const routeSegment = await routeCacheService.getRouteSegmentById(routeId);
      
      if (!routeSegment) {
        return res.status(404).json({ 
          error: "Route segment not found" 
        });
      }
      
      return res.json({
        id: routeSegment.id,
        origin: {
          lat: routeSegment.originLat,
          lng: routeSegment.originLng
        },
        destination: {
          lat: routeSegment.destinationLat,
          lng: routeSegment.destinationLng
        },
        points: routeSegment.routePoints,
        distance: {
          meters: routeSegment.distanceMeters,
          // Also provide in miles and kilometers
          miles: Math.round(routeSegment.distanceMeters * 0.000621371 * 10) / 10,
          kilometers: Math.round(routeSegment.distanceMeters / 100) / 10
        },
        duration: {
          seconds: routeSegment.durationSeconds,
          // Also provide in minutes and hours
          minutes: Math.round(routeSegment.durationSeconds / 60),
          hours: Math.round(routeSegment.durationSeconds / 3600 * 10) / 10
        },
        createdAt: routeSegment.createdAt,
        expiresAt: routeSegment.expiresAt
      });
    } catch (error) {
      logger.error("Error in /api/maps/route/:id", { 
        routeId: req.params.id, 
        error 
      });
      return res.status(500).json({ 
        error: "An error occurred while retrieving the route" 
      });
    }
  });
  
  // Store a route segment
  app.post("/api/maps/route", apiServiceRateLimiter, async (req, res) => {
    try {
      const { 
        origin,
        destination,
        points,
        distance,
        duration
      } = req.body;
      
      // Validate required fields
      if (!origin || !destination || !points || !distance || !duration) {
        return res.status(400).json({ 
          error: "Missing required parameters" 
        });
      }
      
      // Validate coordinates
      if (!origin.lat || !origin.lng || !destination.lat || !destination.lng) {
        return res.status(400).json({ 
          error: "Invalid coordinates format" 
        });
      }
      
      // Check if route already exists in cache
      const existingRoute = await routeCacheService.findRouteSegment(
        origin.lat,
        origin.lng,
        destination.lat,
        destination.lng
      );
      
      if (existingRoute) {
        return res.json({
          id: existingRoute.id,
          message: "Found existing route segment",
          existing: true
        });
      }
      
      // Store the new route segment
      const routeId = await routeCacheService.storeRouteSegment({
        originLat: origin.lat,
        originLng: origin.lng,
        destinationLat: destination.lat,
        destinationLng: destination.lng,
        routePoints: points,
        distanceMeters: distance,
        durationSeconds: duration
      });
      
      return res.status(201).json({
        id: routeId,
        message: "Route segment stored successfully",
        existing: false
      });
    } catch (error) {
      logger.error("Error in POST /api/maps/route", { error });
      return res.status(500).json({ 
        error: "An error occurred while storing the route" 
      });
    }
  });
  
  // Find a matching route segment based on origin and destination
  app.get("/api/maps/route/find", apiServiceRateLimiter, async (req, res) => {
    try {
      const { origin_lat, origin_lng, dest_lat, dest_lng } = req.query;
      
      const originLat = parseFloat(origin_lat as string);
      const originLng = parseFloat(origin_lng as string);
      const destLat = parseFloat(dest_lat as string);
      const destLng = parseFloat(dest_lng as string);
      
      if (
        isNaN(originLat) || isNaN(originLng) || 
        isNaN(destLat) || isNaN(destLng)
      ) {
        return res.status(400).json({ 
          error: "Invalid coordinate parameters" 
        });
      }
      
      const routeSegment = await routeCacheService.findRouteSegment(
        originLat,
        originLng,
        destLat,
        destLng
      );
      
      if (!routeSegment) {
        return res.status(404).json({ 
          error: "No matching route segment found" 
        });
      }
      
      return res.json({
        id: routeSegment.id,
        origin: {
          lat: routeSegment.originLat,
          lng: routeSegment.originLng
        },
        destination: {
          lat: routeSegment.destinationLat,
          lng: routeSegment.destinationLng
        },
        points: routeSegment.routePoints,
        distance: {
          meters: routeSegment.distanceMeters,
          miles: Math.round(routeSegment.distanceMeters * 0.000621371 * 10) / 10,
          kilometers: Math.round(routeSegment.distanceMeters / 100) / 10
        },
        duration: {
          seconds: routeSegment.durationSeconds,
          minutes: Math.round(routeSegment.durationSeconds / 60),
          hours: Math.round(routeSegment.durationSeconds / 3600 * 10) / 10
        }
      });
    } catch (error) {
      logger.error("Error in /api/maps/route/find", { error });
      return res.status(500).json({ 
        error: "An error occurred while finding a route segment" 
      });
    }
  });
}