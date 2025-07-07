import { Express, Request, Response } from 'express';
import { db } from "../../db";
import { shipments, locations } from "@shared/schema";
import { eq, and, not, desc, asc, like } from "drizzle-orm";
import { z } from "zod";
import { validateBody, validateParams, validateQuery } from "../middleware/validator";
import logger from "../services/logger";

// Define validation schemas
const routesQuerySchema = z.object({
  page: z.string().optional().transform(val => (val ? parseInt(val) : 1)),
  limit: z.string().optional().transform(val => (val ? parseInt(val) : 10)),
  search: z.string().optional(),
  status: z.enum(['active', 'planned', 'completed', 'cancelled', 'all']).optional().default('all'),
  sort: z.enum(['name', 'origin', 'destination', 'scheduledDate', 'status']).optional().default('scheduledDate'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
});

// Enhanced route data generator function that properly utilizes external data
const generateRouteData = (shipment: any, origin: any, destination: any) => {
  // Use actual coordinates from location data if available, otherwise estimate
  const originCoordinates = origin && origin.latitude && origin.longitude ? 
    { lat: origin.latitude, lng: origin.longitude } : 
    { lat: 40.7128 + (Math.random() * 0.5 - 0.25), lng: -74.006 + (Math.random() * 0.5 - 0.25) };
  
  const destinationCoordinates = destination && destination.latitude && destination.longitude ? 
    { lat: destination.latitude, lng: destination.longitude } : 
    { lat: 40.7580 + (Math.random() * 0.5 - 0.25), lng: -73.9855 + (Math.random() * 0.5 - 0.25) };
  
  // Calculate a center point between origin and destination
  const centerCoordinates = {
    lat: (originCoordinates.lat + destinationCoordinates.lat) / 2,
    lng: (originCoordinates.lng + destinationCoordinates.lng) / 2
  };
  
  // Use distance from external data if available, otherwise calculate
  let distanceKm;
  let estimatedTime;
  
  if (shipment.externalData && shipment.externalData.distanceKm) {
    distanceKm = shipment.externalData.distanceKm;
  } else {
    // Calculate a rough distance
    distanceKm = Math.round(
      Math.sqrt(
        Math.pow(destinationCoordinates.lat - originCoordinates.lat, 2) +
        Math.pow(destinationCoordinates.lng - originCoordinates.lng, 2)
      ) * 111 // Rough conversion to kilometers
    );
  }
  
  // Use estimated time from external data if available, otherwise calculate
  if (shipment.externalData && shipment.externalData.estimatedTime) {
    estimatedTime = shipment.externalData.estimatedTime;
  } else {
    // Generate estimated time based on distance
    const hours = Math.max(1, Math.round(distanceKm / 60));
    estimatedTime = `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  }
  
  // Use externalId for routeId if available
  const routeId = shipment.externalId ? 
    shipment.externalId : 
    `RT-${shipment.id.toString().padStart(4, '0')}`;
  
  // Use route name from external data if available
  const routeName = shipment.externalData && shipment.externalData.name ? 
    shipment.externalData.name : 
    `Route ${shipment.id} - ${origin?.city || 'Unknown'} to ${destination?.city || 'Unknown'}`;
  
  // Map shipment to route object
  return {
    id: shipment.id,
    externalId: shipment.externalId,
    routeId: routeId,
    name: routeName,
    origin: `${origin?.street || ''}, ${origin?.city || 'Unknown'}, ${origin?.country || ''}`,
    destination: `${destination?.street || ''}, ${destination?.city || 'Unknown'}, ${destination?.country || ''}`,
    status: shipment.status || 'planned',
    distanceKm,
    estimatedTime,
    scheduledDate: shipment.scheduledDate || new Date().toISOString(),
    vehicleType: shipment.vehicleType || 'Truck',
    vehicleId: shipment.vehicleId || null,
    driverName: shipment.driverName || null,
    originCoordinates,
    destinationCoordinates,
    centerCoordinates,
    // Include external data reference
    externalSystemId: shipment.externalData?.systemId,
    externalSystemName: shipment.externalData?.systemName,
    lastSynced: shipment.externalData?.lastSynced
  };
};

import { NextFunction } from 'express';

type MiddlewareFunction = (req: Request, res: Response, next: NextFunction) => void;

export function registerRoutesRoutes(app: Express, isAuthenticated: MiddlewareFunction, adminRoleMiddleware: MiddlewareFunction) {
  /**
   * @route GET /api/routes
   * @desc Get list of routes (based on shipments)
   * @access Protected
   */
  app.get("/api/routes", isAuthenticated, validateQuery(routesQuerySchema), async (req: Request, res: Response) => {
    try {
      const { page = 1, limit = 10, search, status, sort, order } = req.query as z.infer<typeof routesQuerySchema>;
      
      // Start building the query for shipments
      let query = db.select({
        shipment: shipments,
        originLocation: locations,
        destinationLocation: locations
      }).from(shipments)
      .leftJoin(
        locations,
        eq(shipments.originLocationId, locations.id)
      ).as('originJoin')
      .leftJoin(
        locations,
        eq(shipments.destinationLocationId, locations.id)
      ).as('destinationJoin');
      
      // Apply status filter
      if (status && status !== 'all') {
        query = query.where(eq(shipments.status, status));
      }
      
      // Apply search filter
      if (search) {
        const searchLike = `%${search}%`;
        query = query.where(
          like(locations.city, searchLike) ||
          like(locations.country, searchLike) ||
          like(shipments.description, searchLike)
        );
      }
      
      // Calculate pagination
      const offset = (page - 1) * limit;
      
      // Apply sorting
      if (sort === 'scheduledDate') {
        query = order === 'asc' 
          ? query.orderBy(asc(shipments.scheduledDate))
          : query.orderBy(desc(shipments.scheduledDate));
      } else if (sort === 'status') {
        query = order === 'asc'
          ? query.orderBy(asc(shipments.status))
          : query.orderBy(desc(shipments.status));
      } else {
        // Default sorting by created date
        query = query.orderBy(desc(shipments.createdAt));
      }
      
      // Apply pagination
      query = query.limit(limit).offset(offset);
      
      // Execute the query
      const shipmentsData = await query;
      
      // Log retrieved data for debugging
      console.log(`Retrieved ${shipmentsData.length} shipments from database for routes view`);
      
      // Map shipments to route objects
      const routes = shipmentsData.map(data => {
        try {
          // Parse externalData if it's a string
          if (data.shipment && data.shipment.externalData && typeof data.shipment.externalData === 'string') {
            try {
              data.shipment.externalData = JSON.parse(data.shipment.externalData);
            } catch (e) {
              console.log('Error parsing external data:', e);
              // Keep as is if parsing fails
            }
          }
          
          // Generate route data with all available information
          return generateRouteData(data.shipment, data.originLocation, data.destinationLocation);
        } catch (err) {
          console.error('Error generating route data:', err);
          // Return basic data if there's an error
          return {
            id: data.shipment?.id || 0,
            routeId: `RT-${(data.shipment?.id || 0).toString().padStart(4, '0')}`,
            name: `Route ${data.shipment?.id || 0}`,
            status: data.shipment?.status || 'unknown',
            origin: 'Unknown origin',
            destination: 'Unknown destination',
          };
        }
      });
      
      // Get total count for pagination
      const [{ count }] = await db.select({ count: db.fn.count() }).from(shipments);
      
      // Return the data with pagination info
      return res.json({
        data: routes,
        pagination: {
          total: Number(count),
          page,
          limit,
          pages: Math.ceil(Number(count) / limit)
        }
      });
    } catch (error) {
      logger.error('Error fetching routes:', { error });
      return res.status(500).json({ message: 'Failed to fetch routes' });
    }
  });

  /**
   * @route GET /api/routes/:id
   * @desc Get a single route by ID
   * @access Protected
   */
  app.get("/api/routes/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      // Get shipment by ID
      const [data] = await db.select({
        shipment: shipments,
        originLocation: locations,
        destinationLocation: locations
      }).from(shipments)
      .leftJoin(
        locations,
        eq(shipments.originLocationId, locations.id)
      ).as('originJoin')
      .leftJoin(
        locations,
        eq(shipments.destinationLocationId, locations.id)
      ).as('destinationJoin')
      .where(eq(shipments.id, parseInt(id)));
      
      if (!data || !data.shipment) {
        return res.status(404).json({ message: 'Route not found' });
      }
      
      // Parse externalData if it's a string
      if (data.shipment && data.shipment.externalData && typeof data.shipment.externalData === 'string') {
        try {
          data.shipment.externalData = JSON.parse(data.shipment.externalData);
        } catch (e) {
          console.log('Error parsing external data for single route:', e);
          // Keep as is if parsing fails
        }
      }
      
      // Map to route object
      const route = generateRouteData(data.shipment, data.originLocation, data.destinationLocation);
      
      // Log successful route retrieval
      console.log(`Successfully retrieved route ${route.routeId}`);
      
      return res.json(route);
    } catch (error) {
      logger.error('Error fetching route:', { error });
      return res.status(500).json({ message: 'Failed to fetch route' });
    }
  });
}