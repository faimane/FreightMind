import { Router } from 'express';
import { z } from 'zod';
import { getShippingRecommendations, getShipmentAnalysis, ShippingData } from '../anthropic';
import { analyzeRouteWeather } from '../services/weather';
import logger from '../services/logger';

const recommendationsRouter = Router();

// Schema for validating shipping recommendation requests
const shippingRecommendationSchema = z.object({
  origin: z.string().min(3, "Origin must be at least 3 characters"),
  destination: z.string().min(3, "Destination must be at least 3 characters"),
  weight: z.number().positive("Weight must be positive"),
  dimensions: z.string().nullable().optional(),
  shipmentType: z.string(),
  shipmentDate: z.string().or(z.date()).transform(val => 
    typeof val === 'string' ? new Date(val) : val
  ),
  routePreference: z.enum(['any', 'highway', 'normal', 'scenic']).default('any'),
  excludedShipmentTypes: z.array(z.string()).optional(),
  language: z.string().optional(),
  prevShipments: z.array(
    z.object({
      origin: z.string(),
      destination: z.string(),
      cost: z.number(),
      deliveryTime: z.number(),
      issues: z.array(z.string()).optional()
    })
  ).optional()
});

// API endpoint for getting AI-powered shipping recommendations
recommendationsRouter.post('/shipping', async (req, res) => {
  try {
    // Validate request body
    const data = shippingRecommendationSchema.parse(req.body);

    logger.info('Received shipping recommendation request', {
      origin: data.origin,
      destination: data.destination,
      weight: data.weight,
      shipmentType: data.shipmentType,
      routePreference: data.routePreference,
      excludedTypes: data.excludedShipmentTypes || []
    });

    // Get weather data for the route
    try {
      const weatherData = await analyzeRouteWeather(
        data.origin,
        data.destination
      );
      
      logger.info('Weather data retrieved for shipping recommendation', {
        origin: data.origin,
        destination: data.destination,
        riskLevel: weatherData.routeRiskLevel
      });
      
      // Add weather data to the request
      (data as any).weatherData = {
        originWeather: weatherData.originWeather,
        destinationWeather: weatherData.destinationWeather,
        routeRiskLevel: weatherData.routeRiskLevel,
        weatherRecommendations: weatherData.recommendations
      };
    } catch (weatherError) {
      logger.warn('Error fetching weather data for shipping recommendation', {
        error: weatherError,
        origin: data.origin,
        destination: data.destination
      });
      // Continue without weather data
    }
    
    // Get shipping recommendations from AI
    const shippingData: ShippingData = {
      origin: data.origin,
      destination: data.destination,
      weight: data.weight,
      dimensions: data.dimensions || null,
      shipmentType: data.shipmentType,
      shipmentDate: data.shipmentDate,
      routePreference: data.routePreference,
      excludedShipmentTypes: data.excludedShipmentTypes,
      language: data.language || 'en',
      prevShipments: data.prevShipments,
      weatherData: (data as any).weatherData
    };
    
    const recommendations = await getShippingRecommendations(shippingData);
    
    logger.info('Generated shipping recommendations', {
      origin: data.origin,
      destination: data.destination,
      recommendedType: recommendations.recommendedShipmentType,
      routePreference: data.routePreference,
      excludedTypes: data.excludedShipmentTypes || [],
      estimatedDeliveryDays: recommendations.estimatedDeliveryDays
    });
    
    return res.json(recommendations);
  } catch (error) {
    if (error instanceof z.ZodError) {
      logger.warn('Invalid shipping recommendation request', {
        errors: error.errors
      });
      return res.status(400).json({
        message: 'Invalid request parameters',
        errors: error.errors
      });
    }
    
    logger.error('Error generating shipping recommendations', {
      error
    });
    
    return res.status(500).json({
      message: 'An error occurred while generating shipping recommendations'
    });
  }
});

// Schema for validating shipment analysis requests
const shipmentAnalysisSchema = z.object({
  shipmentId: z.number().int().positive(),
  origin: z.string().min(3),
  destination: z.string().min(3),
  shipmentType: z.string(),
  status: z.string(),
  createdAt: z.string(),
  estimatedDelivery: z.string().optional().nullable(),
  actualDelivery: z.string().optional().nullable(),
  language: z.string().optional(),
  items: z.array(
    z.object({
      name: z.string(),
      quantity: z.number().int().positive(),
      weight: z.number().optional()
    })
  ).optional()
});

// API endpoint for analyzing existing shipments
recommendationsRouter.post('/analyze', async (req, res) => {
  try {
    // Validate request body
    const data = shipmentAnalysisSchema.parse(req.body);
    
    logger.info('Received shipment analysis request', {
      shipmentId: data.shipmentId,
      origin: data.origin,
      destination: data.destination
    });
    
    // Get shipment analysis from AI
    const analysis = await getShipmentAnalysis(data.shipmentId, data, data.language || 'en');
    
    logger.info('Generated shipment analysis', {
      shipmentId: data.shipmentId,
      onTimeStatus: analysis.performanceAssessment?.onTimeDelivery?.status
    });
    
    return res.json(analysis);
  } catch (error) {
    if (error instanceof z.ZodError) {
      logger.warn('Invalid shipment analysis request', {
        errors: error.errors
      });
      return res.status(400).json({
        message: 'Invalid request parameters',
        errors: error.errors
      });
    }
    
    logger.error('Error generating shipment analysis', {
      error
    });
    
    return res.status(500).json({
      message: 'An error occurred while analyzing the shipment'
    });
  }
});

// Endpoint to test weather data retrieval
recommendationsRouter.get('/weather/:origin/:destination', async (req, res) => {
  try {
    const { origin, destination } = req.params;
    
    if (!origin || !destination) {
      return res.status(400).json({
        message: 'Origin and destination are required'
      });
    }
    
    logger.info('Testing weather data retrieval', {
      origin,
      destination
    });
    
    const weatherData = await analyzeRouteWeather(origin, destination);
    
    return res.json(weatherData);
  } catch (error) {
    logger.error('Error retrieving weather data', {
      error
    });
    
    return res.status(500).json({
      message: 'An error occurred while retrieving weather data'
    });
  }
});

export default recommendationsRouter;