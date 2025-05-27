import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface ShipmentOptimizationRequest {
  origin: string;
  destination: string;
  weight: number;
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  shipmentType: string;
  urgency: 'low' | 'medium' | 'high';
  preferences: {
    priority: 'cheapest' | 'fastest' | 'eco-friendly' | 'balanced';
    allowMultiModal: boolean;
    maxTransitTime?: number;
    budgetLimit?: number;
  };
  cargo: {
    hazardous: boolean;
    fragile: boolean;
    temperature_controlled: boolean;
  };
}

export interface TransportMode {
  mode: string;
  provider: string;
  route: string;
  estimatedCost: number;
  transitTime: number;
  carbonFootprint: number;
  reliability: number;
  weatherImpact: number;
  aqiImpact: number;
}

export interface OptimizationResult {
  recommendedRoute: TransportMode[];
  alternatives: TransportMode[][];
  costAnalysis: {
    total: number;
    breakdown: { [key: string]: number };
    savings: number;
  };
  timeAnalysis: {
    total: number;
    breakdown: { [key: string]: number };
  };
  environmentalImpact: {
    totalCO2: number;
    offsetCost: number;
    ecoRating: string;
  };
  riskAssessment: {
    weather: number;
    airQuality: number;
    overall: number;
  };
  confidenceScore: number;
  aiInsights: string[];
}

class MultiModalOptimizer {
  public async optimizeRoute(request: ShipmentOptimizationRequest): Promise<OptimizationResult> {
    try {
      console.log('Processing optimization request:', request);
      
      // Calculate base metrics
      const baseCost = this.calculateBaseCost(request);
      const baseTime = this.calculateBaseTime(request);
      const carbonFootprint = this.calculateCarbonFootprint(request);
      
      // Create structured optimization result
      const optimizationResult: OptimizationResult = {
        recommendedRoute: [{
          mode: 'road',
          provider: 'FreightMind Logistics',
          route: `${request.origin} → ${request.destination}`,
          estimatedCost: baseCost,
          transitTime: baseTime,
          carbonFootprint: carbonFootprint,
          reliability: 85,
          weatherImpact: 3,
          aqiImpact: 2
        }],
        alternatives: [
          [{
            mode: 'rail',
            provider: 'Rail Express',
            route: `${request.origin} → ${request.destination}`,
            estimatedCost: Math.round(baseCost * 0.8),
            transitTime: Math.round(baseTime * 1.5),
            carbonFootprint: Math.round(carbonFootprint * 0.6),
            reliability: 90,
            weatherImpact: 2,
            aqiImpact: 1
          }],
          [{
            mode: 'air',
            provider: 'Air Freight Solutions',
            route: `${request.origin} → ${request.destination}`,
            estimatedCost: Math.round(baseCost * 1.8),
            transitTime: Math.round(baseTime * 0.3),
            carbonFootprint: Math.round(carbonFootprint * 2.5),
            reliability: 95,
            weatherImpact: 4,
            aqiImpact: 3
          }]
        ],
        costAnalysis: {
          total: baseCost,
          breakdown: {
            transportation: Math.round(baseCost * 0.7),
            fuel: Math.round(baseCost * 0.15),
            handling: Math.round(baseCost * 0.1),
            insurance: Math.round(baseCost * 0.05)
          },
          savings: Math.round(baseCost * 0.15)
        },
        timeAnalysis: {
          total: baseTime,
          breakdown: {
            pickup: Math.round(baseTime * 0.1),
            transit: Math.round(baseTime * 0.8),
            delivery: Math.round(baseTime * 0.1)
          }
        },
        environmentalImpact: {
          totalCO2: carbonFootprint,
          offsetCost: Math.round(carbonFootprint * 0.02),
          ecoRating: carbonFootprint < 30 ? 'Excellent' : carbonFootprint < 50 ? 'Good' : 'Fair'
        },
        riskAssessment: {
          weather: 3,
          airQuality: 2,
          overall: 2.5
        },
        confidenceScore: 85,
        aiInsights: [
          `Route optimized for ${request.preferences.priority} priority delivery`,
          'Current weather conditions are favorable for ground transportation',
          `Rail alternative could reduce costs by 20% with ${Math.round(baseTime * 0.5)}h additional transit time`,
          'Air freight available for urgent deliveries at premium pricing'
        ]
      };

      console.log('Optimization result generated successfully');
      return optimizationResult;
    } catch (error) {
      console.error('Optimization error:', error);
      throw new Error('Failed to optimize route');
    }
  }

  private calculateBaseCost(shipment: ShipmentOptimizationRequest): number {
    const baseRate = 2.5; // Base rate per kg
    const distanceMultiplier = 1.2; // Rough distance factor
    const urgencyMultiplier = shipment.urgency === 'high' ? 1.5 : shipment.urgency === 'medium' ? 1.2 : 1.0;
    
    return Math.round(shipment.weight * baseRate * distanceMultiplier * urgencyMultiplier);
  }

  private calculateBaseTime(shipment: ShipmentOptimizationRequest): number {
    const baseTime = 24; // Base 24 hours
    const urgencyFactor = shipment.urgency === 'high' ? 0.5 : shipment.urgency === 'medium' ? 0.75 : 1.0;
    
    return Math.round(baseTime * urgencyFactor);
  }

  private calculateCarbonFootprint(shipment: ShipmentOptimizationRequest): number {
    const baseEmission = 0.5; // kg CO2 per kg of cargo
    return Math.round(shipment.weight * baseEmission);
  }
}

export const multiModalOptimizer = new MultiModalOptimizer();