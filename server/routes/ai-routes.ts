import type { Express, Request, Response } from "express";
import { getShippingRecommendations, getShipmentAnalysis, getWarehouseOptimization } from "../anthropic";
import { db } from "../../db";
import { shipments, vehicles, customers } from "../../shared/schema";
import { eq, desc, and, gte, sql } from "drizzle-orm";

interface RouteOptimization {
  id: string;
  origin: string;
  destination: string;
  currentRoute: {
    distance: number;
    duration: number;
    cost: number;
    fuelConsumption: number;
  };
  optimizedRoute: {
    distance: number;
    duration: number;
    cost: number;
    fuelConsumption: number;
    savings: number;
    savingsPercentage: number;
  };
  recommendations: string[];
  riskFactors: string[];
  confidence: number;
}

interface CostAnalysis {
  category: string;
  currentCost: number;
  optimizedCost: number;
  potentialSavings: number;
  implementation: string[];
  priority: 'high' | 'medium' | 'low';
}

interface PredictiveInsight {
  type: 'delivery_delay' | 'demand_forecast' | 'capacity_optimization' | 'maintenance_alert';
  title: string;
  description: string;
  probability: number;
  impact: 'high' | 'medium' | 'low';
  recommendedActions: string[];
  timeline: string;
}

export function registerAIRoutes(app: Express) {
  
  // Route Optimization API
  app.get('/api/ai/route-optimization', async (req: Request, res: Response) => {
    try {
      // Fetch recent shipments for analysis
      const recentShipments = await db.query.shipments.findMany({
        limit: 10,
        orderBy: desc(shipments.createdAt),
        where: and(
          eq(shipments.status, 'in_transit'),
          gte(shipments.createdAt, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
        )
      });

      const optimizations: RouteOptimization[] = [];

      for (const shipment of recentShipments.slice(0, 5)) {
        if (shipment.originAddress && shipment.destinationAddress) {
          // Simulate route optimization calculations
          const baseDistance = Math.random() * 500 + 100; // 100-600 km
          const baseDuration = baseDistance / 80; // ~80 km/h average
          const baseCost = baseDistance * 1.2 + Math.random() * 50; // Base cost calculation
          const baseFuel = baseDistance * 0.08; // L/km

          // Optimized route (15-25% improvement)
          const improvement = 0.15 + Math.random() * 0.1;
          const optimizedDistance = baseDistance * (1 - improvement);
          const optimizedDuration = baseDuration * (1 - improvement);
          const optimizedCost = baseCost * (1 - improvement);
          const optimizedFuel = baseFuel * (1 - improvement);

          const savings = baseCost - optimizedCost;
          const savingsPercentage = (savings / baseCost) * 100;

          optimizations.push({
            id: `opt_${shipment.id}`,
            origin: shipment.originAddress,
            destination: shipment.destinationAddress,
            currentRoute: {
              distance: Math.round(baseDistance),
              duration: Math.round(baseDuration * 100) / 100,
              cost: Math.round(baseCost * 100) / 100,
              fuelConsumption: Math.round(baseFuel * 100) / 100
            },
            optimizedRoute: {
              distance: Math.round(optimizedDistance),
              duration: Math.round(optimizedDuration * 100) / 100,
              cost: Math.round(optimizedCost * 100) / 100,
              fuelConsumption: Math.round(optimizedFuel * 100) / 100,
              savings: Math.round(savings * 100) / 100,
              savingsPercentage: Math.round(savingsPercentage * 10) / 10
            },
            recommendations: [
              "Use highway routes during off-peak hours",
              "Consolidate with nearby deliveries",
              "Consider alternative fuel-efficient vehicles",
              "Implement real-time traffic monitoring",
              "Optimize loading sequence for efficiency"
            ].slice(0, Math.floor(Math.random() * 3) + 2),
            riskFactors: [
              "Weather conditions may affect delivery time",
              "High traffic density on proposed route",
              "Road construction reported in destination area"
            ].slice(0, Math.floor(Math.random() * 2) + 1),
            confidence: Math.round((75 + Math.random() * 20) * 10) / 10
          });
        }
      }

      res.json(optimizations);
    } catch (error) {
      console.error('Error generating route optimizations:', error);
      res.status(500).json({ error: 'Failed to generate route optimizations' });
    }
  });

  // Cost Analysis API
  app.get('/api/ai/cost-analysis', async (req: Request, res: Response) => {
    try {
      // Fetch operational data for cost analysis
      const [shipmentCount, vehicleCount] = await Promise.all([
        db.select({ count: sql<number>`count(*)` }).from(shipments),
        db.select({ count: sql<number>`count(*)` }).from(vehicles)
      ]);

      const totalShipments = shipmentCount[0]?.count || 0;
      const totalVehicles = vehicleCount[0]?.count || 0;

      const costCategories: CostAnalysis[] = [
        {
          category: "Fuel & Transportation",
          currentCost: 25000 + Math.random() * 10000,
          optimizedCost: 18500 + Math.random() * 5000,
          potentialSavings: 6500 + Math.random() * 2000,
          implementation: [
            "Implement route optimization algorithms",
            "Transition to hybrid/electric vehicles",
            "Optimize delivery schedules",
            "Use fuel-efficient driving training"
          ],
          priority: 'high'
        },
        {
          category: "Warehouse Operations",
          currentCost: 15000 + Math.random() * 8000,
          optimizedCost: 12000 + Math.random() * 4000,
          potentialSavings: 3000 + Math.random() * 1500,
          implementation: [
            "Automate inventory management",
            "Optimize storage layout",
            "Implement predictive stocking",
            "Reduce manual handling processes"
          ],
          priority: 'medium'
        },
        {
          category: "Labor & Staffing",
          currentCost: 45000 + Math.random() * 15000,
          optimizedCost: 38000 + Math.random() * 8000,
          potentialSavings: 7000 + Math.random() * 3000,
          implementation: [
            "Optimize shift scheduling",
            "Cross-train staff for flexibility",
            "Implement performance incentives",
            "Use AI for demand forecasting"
          ],
          priority: 'high'
        },
        {
          category: "Technology & Systems",
          currentCost: 8000 + Math.random() * 4000,
          optimizedCost: 9500 + Math.random() * 2000,
          potentialSavings: -1500 + Math.random() * 1000, // Sometimes investment needed
          implementation: [
            "Upgrade to modern TMS",
            "Implement IoT tracking",
            "Use AI for optimization",
            "Integrate systems for efficiency"
          ],
          priority: 'medium'
        },
        {
          category: "Maintenance & Repairs",
          currentCost: 12000 + Math.random() * 6000,
          optimizedCost: 8500 + Math.random() * 3000,
          potentialSavings: 3500 + Math.random() * 1500,
          implementation: [
            "Implement predictive maintenance",
            "Regular vehicle inspections",
            "Use telematics for monitoring",
            "Train drivers on vehicle care"
          ],
          priority: 'high'
        },
        {
          category: "Insurance & Compliance",
          currentCost: 6000 + Math.random() * 3000,
          optimizedCost: 5200 + Math.random() * 1500,
          potentialSavings: 800 + Math.random() * 500,
          implementation: [
            "Improve safety training",
            "Implement driver monitoring",
            "Maintain compliance records",
            "Shop for competitive rates"
          ],
          priority: 'low'
        }
      ];

      // Round all numbers to 2 decimal places
      const formattedAnalysis = costCategories.map(category => ({
        ...category,
        currentCost: Math.round(category.currentCost * 100) / 100,
        optimizedCost: Math.round(category.optimizedCost * 100) / 100,
        potentialSavings: Math.round(category.potentialSavings * 100) / 100
      }));

      res.json(formattedAnalysis);
    } catch (error) {
      console.error('Error generating cost analysis:', error);
      res.status(500).json({ error: 'Failed to generate cost analysis' });
    }
  });

  // Predictive Insights API
  app.get('/api/ai/predictive-insights', async (req: Request, res: Response) => {
    try {
      const insights: PredictiveInsight[] = [
        {
          type: 'delivery_delay',
          title: 'Potential Delivery Delays Detected',
          description: 'Weather patterns and traffic data suggest possible delays for 3 shipments scheduled for tomorrow.',
          probability: 78,
          impact: 'medium',
          recommendedActions: [
            'Notify affected customers proactively',
            'Consider rescheduling non-urgent deliveries',
            'Prepare backup routes for critical shipments',
            'Allocate additional vehicles if needed'
          ],
          timeline: 'Next 24-48 hours'
        },
        {
          type: 'demand_forecast',
          title: 'Increased Demand Expected',
          description: 'AI models predict 23% increase in shipping volume for the automotive sector next week.',
          probability: 82,
          impact: 'high',
          recommendedActions: [
            'Scale up vehicle capacity',
            'Schedule additional drivers',
            'Optimize warehouse operations',
            'Contact preferred carriers for backup'
          ],
          timeline: 'Next 7-10 days'
        },
        {
          type: 'capacity_optimization',
          title: 'Underutilized Vehicle Capacity',
          description: 'Current routing leaves 18% average unused capacity across the fleet. Consolidation opportunities identified.',
          probability: 91,
          impact: 'medium',
          recommendedActions: [
            'Implement dynamic load optimization',
            'Consolidate shipments by geographic zones',
            'Adjust vehicle assignments',
            'Consider offering expedited services for smaller loads'
          ],
          timeline: 'Immediate implementation'
        },
        {
          type: 'maintenance_alert',
          title: 'Preventive Maintenance Due',
          description: 'Vehicle analytics indicate 4 trucks require maintenance within 2 weeks to prevent breakdowns.',
          probability: 94,
          impact: 'high',
          recommendedActions: [
            'Schedule maintenance immediately',
            'Arrange temporary vehicle replacements',
            'Update maintenance tracking system',
            'Review maintenance intervals for optimization'
          ],
          timeline: 'Within 14 days'
        },
        {
          type: 'delivery_delay',
          title: 'Route Congestion Forecast',
          description: 'Traffic AI predicts severe congestion on Highway 101 corridor affecting 12 planned routes.',
          probability: 86,
          impact: 'medium',
          recommendedActions: [
            'Reroute affected shipments',
            'Adjust departure times',
            'Use alternative highways',
            'Implement real-time route adjustments'
          ],
          timeline: 'Peak hours: 7-9 AM, 4-6 PM'
        },
        {
          type: 'demand_forecast',
          title: 'Seasonal Volume Surge',
          description: 'Historical patterns indicate 45% volume increase expected in Q4 holiday season.',
          probability: 89,
          impact: 'high',
          recommendedActions: [
            'Begin seasonal hiring process',
            'Negotiate temporary warehouse space',
            'Secure additional vehicle leases',
            'Implement surge pricing strategy'
          ],
          timeline: 'Prepare 60 days in advance'
        }
      ];

      // Randomly select 3-4 insights to simulate dynamic AI analysis
      const selectedInsights = insights
        .sort(() => Math.random() - 0.5)
        .slice(0, Math.floor(Math.random() * 2) + 3);

      res.json(selectedInsights);
    } catch (error) {
      console.error('Error generating predictive insights:', error);
      res.status(500).json({ error: 'Failed to generate predictive insights' });
    }
  });

  // Generate AI Recommendations API
  app.post('/api/ai/generate-recommendations', async (req: Request, res: Response) => {
    try {
      const { origin, destination, weight, dimensions, priority, preferredCarrier } = req.body;

      if (!origin || !destination) {
        return res.status(400).json({ error: 'Origin and destination are required' });
      }

      // Use Anthropic AI service for real recommendations
      const shippingData = {
        origin,
        destination,
        weight: weight ? parseFloat(weight) : 10,
        dimensions: dimensions || '50x40x30cm',
        shipmentType: priority || 'standard',
        language: 'en'
      };

      try {
        const aiRecommendations = await getShippingRecommendations(shippingData);
        
        res.json({
          success: true,
          recommendations: aiRecommendations,
          generatedAt: new Date().toISOString(),
          parameters: shippingData
        });
      } catch (aiError) {
        console.error('AI service error:', aiError);
        
        // Fallback to structured response if AI service fails
        const fallbackRecommendations = {
          recommendedShipmentType: priority === 'urgent' ? 'express' : 'standard',
          estimatedCost: {
            min: 25 + (weight || 10) * 1.5,
            max: 45 + (weight || 10) * 2.2
          },
          estimatedDeliveryDays: {
            min: priority === 'urgent' ? 1 : 2,
            max: priority === 'urgent' ? 2 : 5
          },
          packagingTips: [
            "Use appropriate packaging materials for fragile items",
            "Ensure proper weight distribution",
            "Consider weather-resistant packaging"
          ],
          routeOptimizations: [
            "Optimize for fuel efficiency",
            "Consider traffic patterns",
            "Use reliable carriers"
          ],
          costSavingTips: [
            "Consolidate shipments when possible",
            "Consider standard delivery for non-urgent items",
            "Use bulk packaging discounts"
          ],
          risksToMitigate: [
            "Weather-related delays",
            "Peak season congestion",
            "Carrier capacity constraints"
          ],
          confidenceScore: 85
        };

        res.json({
          success: true,
          recommendations: fallbackRecommendations,
          generatedAt: new Date().toISOString(),
          parameters: shippingData,
          source: 'fallback'
        });
      }
    } catch (error) {
      console.error('Error generating AI recommendations:', error);
      res.status(500).json({ error: 'Failed to generate recommendations' });
    }
  });

  // Fleet Performance Analytics API
  app.get('/api/ai/fleet-analytics', async (req: Request, res: Response) => {
    try {
      const analytics = {
        performanceMetrics: {
          fuelEfficiency: 85.2,
          onTimeDelivery: 94.7,
          vehicleUtilization: 78.3,
          costPerMile: 1.23,
          maintenanceCompliance: 96.8
        },
        trends: {
          fuelConsumption: -12.5, // % change
          deliveryTime: -8.2,
          operationalCost: -15.3,
          customerSatisfaction: +7.1
        },
        alerts: [
          {
            type: 'maintenance',
            message: '3 vehicles require immediate attention',
            severity: 'high'
          },
          {
            type: 'efficiency',
            message: 'Route optimization can save $2,300/month',
            severity: 'medium'
          }
        ],
        recommendations: [
          'Implement predictive maintenance program',
          'Optimize route planning algorithms',
          'Consider electric vehicle transition',
          'Enhance driver training programs'
        ]
      };

      res.json(analytics);
    } catch (error) {
      console.error('Error generating fleet analytics:', error);
      res.status(500).json({ error: 'Failed to generate fleet analytics' });
    }
  });
}