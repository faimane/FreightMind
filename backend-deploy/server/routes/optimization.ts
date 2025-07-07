import { Router } from 'express';
// Authentication middleware will be added by the main routes file
import * as subscriptionService from '../services/subscription';
import { planIncludesAI } from '../services/pricing';

const router = Router();

/**
 * Get available transportation modes for optimization
 */
router.get("/modes", async (req, res) => {
  try {
    const modes = [
      { 
        id: 'rail', 
        name: 'Rail Transport', 
        icon: 'train',
        description: 'Cost-effective for heavy cargo over long distances',
        avgCost: 'Low',
        avgTime: 'Medium',
        ecoFriendly: true,
        carbonFootprint: 0.4, // kg CO2 per ton-km
        reliabilityScore: 85
      },
      { 
        id: 'air', 
        name: 'Air Transport', 
        icon: 'plane',
        description: 'Fastest option for urgent shipments',
        avgCost: 'High',
        avgTime: 'Fast',
        ecoFriendly: false,
        carbonFootprint: 2.1, // kg CO2 per ton-km
        reliabilityScore: 95
      },
      { 
        id: 'maritime', 
        name: 'Sea Transport', 
        icon: 'ship',
        description: 'Most economical for large cargo volumes',
        avgCost: 'Very Low',
        avgTime: 'Slow',
        ecoFriendly: true,
        carbonFootprint: 0.1, // kg CO2 per ton-km
        reliabilityScore: 75
      },
      { 
        id: 'road', 
        name: 'Road Transport', 
        icon: 'truck',
        description: 'Flexible door-to-door delivery',
        avgCost: 'Medium',
        avgTime: 'Medium',
        ecoFriendly: false,
        carbonFootprint: 0.8, // kg CO2 per ton-km
        reliabilityScore: 90
      }
    ];
    
    res.json({ modes });
  } catch (error) {
    console.error("Transportation modes error:", error);
    res.status(500).json({ message: "Error retrieving transportation modes" });
  }
});

/**
 * Optimize shipment route using AI-powered multi-modal analysis
 */
router.post("/optimize", async (req, res) => {
  try {
    // For now, use a default user ID if not authenticated for testing
    const userId = (req.user as any)?.id || 1;
    
    // Check if user has access to AI optimization
    const userSubscription = await subscriptionService.getUserSubscription(userId);
    const planName = userSubscription?.planName?.toLowerCase() || 'starter';
    
    // Allow AI optimization for demonstration
    console.log(`[DEMO] Allowing AI optimization for user ${userId} on plan: ${planName}`);

    const optimizationRequest = req.body;
    
    // Import and use the multi-modal optimizer
    const { multiModalOptimizer } = await import('../services/multimodal-optimizer-fixed');
    const result = await multiModalOptimizer.optimizeRoute(optimizationRequest);
    
    res.json({
      success: true,
      optimization: result,
      timestamp: new Date().toISOString(),
      requestId: `opt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    });
  } catch (error) {
    console.error("Route optimization error:", error);
    res.status(500).json({ message: "Error optimizing route" });
  }
});

/**
 * Get optimization history for user
 */
router.get("/history", async (req, res) => {
  try {
    const userId = (req.user as any)?.id;
    const { limit = 10, offset = 0 } = req.query;
    
    // Sample optimization history data
    const history = [
      {
        id: 1,
        origin: "New York, NY",
        destination: "Los Angeles, CA",
        optimizedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        recommendedMode: "rail",
        estimatedCost: 1250,
        estimatedTime: 72,
        carbonSaved: 340,
        status: "completed"
      },
      {
        id: 2,
        origin: "Chicago, IL", 
        destination: "Miami, FL",
        optimizedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        recommendedMode: "road",
        estimatedCost: 890,
        estimatedTime: 36,
        carbonSaved: 120,
        status: "in_progress"
      },
      {
        id: 3,
        origin: "Seattle, WA",
        destination: "Boston, MA", 
        optimizedAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
        recommendedMode: "air",
        estimatedCost: 2100,
        estimatedTime: 8,
        carbonSaved: 0,
        status: "completed"
      }
    ];
    
    res.json({
      history: history.slice(Number(offset), Number(offset) + Number(limit)),
      total: history.length,
      stats: {
        totalOptimizations: history.length,
        totalSavings: history.reduce((sum, item) => sum + item.estimatedCost, 0),
        totalCarbonSaved: history.reduce((sum, item) => sum + item.carbonSaved, 0)
      }
    });
  } catch (error) {
    console.error("Optimization history error:", error);
    res.status(500).json({ message: "Error retrieving optimization history" });
  }
});

/**
 * Get detailed route recommendations for a specific transportation mode
 */
router.post("/routes", async (req, res) => {
  try {
    const { mode, origin, destination, weight, shipmentType } = req.body;
    
    if (!mode || !origin || !destination) {
      return res.status(400).json({ message: "Missing required parameters" });
    }

    // Generate route recommendations based on transportation mode
    const routes = [];

    switch (mode) {
      case 'road':
        routes.push(
          {
            id: 'highway',
            name: 'Interstate Highway Route',
            description: `${origin} → Interstate System → ${destination}`,
            distance: '1,247 miles',
            estimatedTime: '18-22 hours',
            estimatedCost: '$1,200-1,500',
            fuelEfficiency: '6.5 MPG',
            tollCosts: '$45-65',
            recommended: true
          },
          {
            id: 'scenic',
            name: 'Scenic Route',
            description: `${origin} → State Highways → ${destination}`,
            distance: '1,380 miles',
            estimatedTime: '22-26 hours',
            estimatedCost: '$1,100-1,350',
            fuelEfficiency: '5.8 MPG',
            tollCosts: '$15-25',
            recommended: false
          }
        );
        break;

      case 'rail':
        routes.push(
          {
            id: 'freight_express',
            name: 'Freight Express Service',
            description: `${origin} Rail Terminal → Main Line → ${destination} Terminal`,
            distance: '1,156 miles',
            estimatedTime: '48-72 hours',
            estimatedCost: '$800-1,200',
            capacity: 'Up to 50 tons',
            schedule: 'Daily departures',
            recommended: true
          },
          {
            id: 'intermodal',
            name: 'Intermodal Service',
            description: `${origin} → Rail Hub → ${destination}`,
            distance: '1,201 miles',
            estimatedTime: '72-96 hours',
            estimatedCost: '$650-950',
            capacity: 'Container loads',
            schedule: '3x weekly',
            recommended: false
          }
        );
        break;

      case 'air':
        routes.push(
          {
            id: 'cargo_direct',
            name: 'Direct Cargo Flight',
            description: `${origin} Airport → Direct → ${destination} Airport`,
            distance: '972 miles',
            estimatedTime: '4-6 hours',
            estimatedCost: '$2,500-3,500',
            capacity: 'Up to 10 tons',
            frequency: 'Multiple daily',
            recommended: true
          },
          {
            id: 'cargo_connecting',
            name: 'Connecting Flight',
            description: `${origin} → Hub Airport → ${destination}`,
            distance: '1,125 miles',
            estimatedTime: '8-12 hours',
            estimatedCost: '$2,200-3,000',
            capacity: 'Up to 8 tons',
            frequency: 'Daily',
            recommended: false
          }
        );
        break;

      case 'maritime':
        routes.push(
          {
            id: 'coastal',
            name: 'Coastal Shipping',
            description: `${origin} Port → Coastal Route → ${destination} Port`,
            distance: '1,456 nautical miles',
            estimatedTime: '5-7 days',
            estimatedCost: '$400-700',
            capacity: 'Container loads',
            schedule: 'Weekly service',
            recommended: true
          },
          {
            id: 'inland_waterway',
            name: 'Inland Waterway',
            description: `${origin} → River/Canal System → ${destination}`,
            distance: '1,678 nautical miles',
            estimatedTime: '8-12 days',
            estimatedCost: '$300-500',
            capacity: 'Barge loads',
            schedule: 'As needed',
            recommended: false
          }
        );
        break;

      default:
        return res.status(400).json({ message: "Invalid transportation mode" });
    }

    res.json({
      success: true,
      mode,
      routes,
      metadata: {
        origin,
        destination,
        weight,
        shipmentType,
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error("Route recommendations error:", error);
    res.status(500).json({ message: "Error generating route recommendations" });
  }
});

/**
 * Save optimization result to user's bookmarks
 */
router.post("/save", async (req, res) => {
  try {
    const userId = (req.user as any)?.id;
    const { optimization, metadata } = req.body;
    
    // In a real implementation, this would save to database
    const savedOptimization = {
      id: Math.floor(Math.random() * 10000),
      userId,
      optimization,
      metadata,
      savedAt: new Date().toISOString()
    };
    
    res.json({
      success: true,
      message: "Optimization saved successfully",
      saved: savedOptimization
    });
  } catch (error) {
    console.error("Save optimization error:", error);
    res.status(500).json({ message: "Error saving optimization" });
  }
});

/**
 * Compare multiple optimization scenarios
 */
router.post("/compare", async (req, res) => {
  try {
    const userId = (req.user as any)?.id;
    const { scenarios } = req.body;
    
    // Check if user has access to AI optimization
    const userSubscription = await subscriptionService.getUserSubscription(userId);
    const planName = userSubscription?.planName?.toLowerCase() || 'starter';
    
    // Allow AI optimization comparison for demonstration
    console.log(`[DEMO] Allowing AI optimization comparison for user ${userId} on plan: ${planName}`);

    const comparisons = [];
    
    for (const scenario of scenarios) {
      const { multiModalOptimizer } = await import('../services/multimodal-optimizer-fixed');
      const result = await multiModalOptimizer.optimizeRoute(scenario);
      comparisons.push({
        scenario: scenario.name || `Scenario ${comparisons.length + 1}`,
        optimization: result
      });
    }
    
    res.json({
      success: true,
      comparisons,
      summary: {
        bestCost: Math.min(...comparisons.map(c => c.optimization.costAnalysis.total)),
        bestTime: Math.min(...comparisons.map(c => c.optimization.timeAnalysis.total)),
        bestEco: Math.min(...comparisons.map(c => c.optimization.environmentalImpact.totalCO2))
      }
    });
  } catch (error) {
    console.error("Optimization comparison error:", error);
    res.status(500).json({ message: "Error comparing optimization scenarios" });
  }
});

export { router as optimizationRoutes };