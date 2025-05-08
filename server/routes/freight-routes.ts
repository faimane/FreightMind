import { Express, Request, Response } from 'express';
import { db } from '@db';
import { carriers, carrierVehicles, freightMatches, shipments, carrierReviews } from '@shared/schema';
import { eq, and, desc, asc } from 'drizzle-orm';
import { findSuitableCarriers, createFreightMatch, updateFreightMatchStatus, getAIShipmentRecommendations } from '../services/freight-matching';
import { z } from 'zod';

// Create validation schemas
const findCarriersSchema = z.object({
  shipmentId: z.coerce.number(),
  maxResults: z.coerce.number().optional().default(10)
});

const createMatchSchema = z.object({
  shipmentId: z.coerce.number(),
  carrierId: z.coerce.number(),
  matchScore: z.coerce.number().optional(),
  matchReason: z.string().optional()
});

const updateMatchStatusSchema = z.object({
  status: z.enum(['pending', 'accepted', 'rejected', 'completed']),
  notes: z.string().optional(),
  price: z.coerce.number().optional(),
  currency: z.string().optional()
});

const getRecommendationsSchema = z.object({
  shipmentId: z.coerce.number()
});

export function registerFreightRoutes(app: Express) {
  /**
   * Get all carriers
   */
  app.get('/api/carriers', async (req: Request, res: Response) => {
    try {
      const result = await db.query.carriers.findMany({
        where: eq(carriers.isActive, true),
        orderBy: desc(carriers.ratingAverage),
        with: {
          basedLocation: true,
          vehicles: {
            where: eq(carrierVehicles.status, 'active')
          }
        }
      });
      
      res.json(result);
    } catch (error) {
      console.error('Error getting carriers:', error);
      res.status(500).json({ error: 'Failed to get carriers' });
    }
  });

  /**
   * Get carrier by ID
   */
  app.get('/api/carriers/:id', async (req: Request, res: Response) => {
    try {
      const carrierId = parseInt(req.params.id);
      
      if (isNaN(carrierId)) {
        return res.status(400).json({ error: 'Invalid carrier ID' });
      }
      
      const result = await db.query.carriers.findFirst({
        where: and(
          eq(carriers.id, carrierId),
          eq(carriers.isActive, true)
        ),
        with: {
          basedLocation: true,
          vehicles: {
            where: eq(carrierVehicles.status, 'active')
          },
          reviews: {
            orderBy: desc(carrierReviews.createdAt),
            limit: 10,
            with: {
              user: true,
              shipment: true
            }
          }
        }
      });
      
      if (!result) {
        return res.status(404).json({ error: 'Carrier not found' });
      }
      
      res.json(result);
    } catch (error) {
      console.error(`Error getting carrier with ID ${req.params.id}:`, error);
      res.status(500).json({ error: 'Failed to get carrier' });
    }
  });

  /**
   * Find suitable carriers for a shipment
   */
  app.post('/api/freight/match', async (req: Request, res: Response) => {
    try {
      const validatedData = findCarriersSchema.parse(req.body);
      
      const matches = await findSuitableCarriers({
        shipmentId: validatedData.shipmentId,
        maxResults: validatedData.maxResults
      });
      
      res.json(matches);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error('Error finding suitable carriers:', error);
      res.status(500).json({ error: 'Failed to find suitable carriers' });
    }
  });

  /**
   * Create a freight match
   */
  app.post('/api/freight/matches', async (req: Request, res: Response) => {
    try {
      const validatedData = createMatchSchema.parse(req.body);
      
      // Check if shipment exists
      const shipment = await db.query.shipments.findFirst({
        where: eq(shipments.id, validatedData.shipmentId)
      });
      
      if (!shipment) {
        return res.status(404).json({ error: 'Shipment not found' });
      }
      
      // Check if carrier exists
      const carrier = await db.query.carriers.findFirst({
        where: and(
          eq(carriers.id, validatedData.carrierId),
          eq(carriers.isActive, true)
        )
      });
      
      if (!carrier) {
        return res.status(404).json({ error: 'Carrier not found' });
      }
      
      // Create the match
      const match = await createFreightMatch(
        validatedData.shipmentId,
        validatedData.carrierId,
        validatedData.matchScore || 50, // Default score if not provided
        validatedData.matchReason || 'Manual match'
      );
      
      res.status(201).json(match);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error('Error creating freight match:', error);
      res.status(500).json({ error: 'Failed to create freight match' });
    }
  });

  /**
   * Get all freight matches for a shipment
   */
  app.get('/api/shipments/:id/matches', async (req: Request, res: Response) => {
    try {
      const shipmentId = parseInt(req.params.id);
      
      if (isNaN(shipmentId)) {
        return res.status(400).json({ error: 'Invalid shipment ID' });
      }
      
      const matches = await db.query.freightMatches.findMany({
        where: eq(freightMatches.shipmentId, shipmentId),
        with: {
          carrier: true
        },
        orderBy: [
          desc(freightMatches.matchScore),
          desc(freightMatches.createdAt)
        ]
      });
      
      res.json(matches);
    } catch (error) {
      console.error(`Error getting matches for shipment ${req.params.id}:`, error);
      res.status(500).json({ error: 'Failed to get freight matches' });
    }
  });

  /**
   * Update a freight match status
   */
  app.patch('/api/freight/matches/:id', async (req: Request, res: Response) => {
    try {
      const matchId = parseInt(req.params.id);
      
      if (isNaN(matchId)) {
        return res.status(400).json({ error: 'Invalid match ID' });
      }
      
      const validatedData = updateMatchStatusSchema.parse(req.body);
      
      // Check if match exists
      const match = await db.query.freightMatches.findFirst({
        where: eq(freightMatches.id, matchId)
      });
      
      if (!match) {
        return res.status(404).json({ error: 'Freight match not found' });
      }
      
      // Update the match status
      const updatedMatch = await updateFreightMatchStatus(
        matchId,
        validatedData.status,
        validatedData.notes
      );
      
      res.json(updatedMatch);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error(`Error updating freight match ${req.params.id}:`, error);
      res.status(500).json({ error: 'Failed to update freight match' });
    }
  });

  /**
   * Get AI recommendations for carrier matching
   */
  app.post('/api/freight/recommendations', async (req: Request, res: Response) => {
    try {
      const validatedData = getRecommendationsSchema.parse(req.body);
      
      // Check if shipment exists
      const shipment = await db.query.shipments.findFirst({
        where: eq(shipments.id, validatedData.shipmentId)
      });
      
      if (!shipment) {
        return res.status(404).json({ error: 'Shipment not found' });
      }
      
      // Get AI recommendations
      const recommendations = await getAIShipmentRecommendations(validatedData.shipmentId);
      
      res.json(recommendations);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error('Error getting AI recommendations:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      if (errorMessage.includes('ANTHROPIC_API_KEY')) {
        return res.status(500).json({ error: 'API key not configured for AI recommendations' });
      }
      res.status(500).json({ error: 'Failed to get AI recommendations' });
    }
  });
}