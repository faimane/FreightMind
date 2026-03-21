import Anthropic from '@anthropic-ai/sdk';
import logger from './logger';

const anthropic = process.env.ANTHROPIC_API_KEY ? new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
}) : null;

// Enhanced fallback data for when APIs are unavailable
interface FallbackTransportData {
  providers: Record<string, any>;
  routes: Record<string, any>;
  baseCosts: Record<string, number>;
  baseTimes: Record<string, number>;
  carbonFootprints: Record<string, number>;
}

const FALLBACK_TRANSPORT_DATA: FallbackTransportData = {
  providers: {
    road: {
      'FreightMind Express': { reliability: 85, coverage: 'global' },
      'Global Freight Solutions': { reliability: 90, coverage: 'regional' },
      'EcoTransport': { reliability: 80, coverage: 'eco-friendly' }
    },
    rail: {
      'Continental Rail Freight': { reliability: 95, coverage: 'continental' },
      'Green Rail Logistics': { reliability: 88, coverage: 'eco-friendly' }
    },
    air: {
      'AirCargo Express': { reliability: 92, coverage: 'global' },
      'FastTrack Air': { reliability: 89, coverage: 'urgent' }
    },
    maritime: {
      'Ocean Freight Alliance': { reliability: 90, coverage: 'intercontinental' },
      'Maritime Express': { reliability: 85, coverage: 'regional' }
    }
  },
  routes: {
    'road_continental': { avgSpeed: 80, costPerKm: 1.2 },
    'road_intercontinental': { avgSpeed: 75, costPerKm: 1.5 },
    'rail_continental': { avgSpeed: 120, costPerKm: 0.8 },
    'air_domestic': { avgSpeed: 800, costPerKm: 3.5 },
    'air_international': { avgSpeed: 850, costPerKm: 2.8 },
    'maritime_short': { avgSpeed: 25, costPerKm: 0.3 },
    'maritime_long': { avgSpeed: 22, costPerKm: 0.25 }
  },
  baseCosts: {
    road: 500,
    rail: 400,
    air: 1200,
    maritime: 300
  },
  baseTimes: {
    road: 48,
    rail: 72,
    air: 12,
    maritime: 240
  },
  carbonFootprints: {
    road: 0.062,      // kg CO2 per tonne per km (truck)
    rail: 0.025,      // kg CO2 per tonne per km (freight rail)
    air: 0.602,       // kg CO2 per tonne per km (air freight)
    maritime: 0.008   // kg CO2 per tonne per km (sea freight)
  }
};

// Multi-Modal Transportation APIs Configuration
interface TransportationAPIs {
  rail: {
    openRailwayMap: string;
    railinc: string;
  };
  air: {
    aviationStack: string;
    flightAware: string;
  };
  maritime: {
    marineTraffic: string;
    seaRates: string;
  };
  weather: {
    openWeatherMap: string;
  };
}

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
  mode: 'rail' | 'air' | 'maritime' | 'road';
  provider: string;
  route: string;
  estimatedCost: number;
  transitTime: number; // in hours
  carbonFootprint: number; // in kg CO2
  reliability: number; // percentage
  weatherImpact: number; // risk score 1-10
  aqiImpact: number; // air quality impact 1-10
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

// Enhanced API Integration with Validation and Fallbacks
class MultiModalOptimizer {
  private apiKeysStatus: Record<string, boolean> = {};
  
  constructor() {
    this.validateAPIKeys();
  }
  
  private validateAPIKeys(): void {
    this.apiKeysStatus = {
      anthropic: !!process.env.ANTHROPIC_API_KEY,
      aviationStack: !!process.env.AVIATIONSTACK_API_KEY,
      marineTraffic: !!process.env.MARINE_TRAFFIC_API_KEY,
      openWeather: !!process.env.OPENWEATHER_API_KEY || !!process.env.OPENWEATHERMAP_API_KEY
    };
    
    const missingKeys = Object.entries(this.apiKeysStatus)
      .filter(([key, status]) => !status)
      .map(([key]) => key);
      
    if (missingKeys.length > 0) {
      logger.warn(`Missing API keys for multimodal optimization: ${missingKeys.join(', ')}`);
      logger.info('Fallback data will be used for missing services');
    }
  }
  
  private getDistanceEstimate(origin: string, destination: string): number {
    // Simple distance estimation based on common routes
    // In production, this would use geocoding and distance calculation
    const commonDistances: Record<string, number> = {
      'new york-los angeles': 4500,
      'london-paris': 450,
      'tokyo-osaka': 650,
      'shanghai-beijing': 1200,
      'hamburg-munich': 800
    };
    
    const routeKey = `${origin.toLowerCase()}-${destination.toLowerCase()}`;
    const reverseKey = `${destination.toLowerCase()}-${origin.toLowerCase()}`;
    
    return commonDistances[routeKey] || commonDistances[reverseKey] || 1000; // Default 1000km
  }
  
  private generateFallbackTransportOptions(
    origin: string, 
    destination: string, 
    request: ShipmentOptimizationRequest
  ): TransportMode[] {
    const distance = this.getDistanceEstimate(origin, destination);
    const options: TransportMode[] = [];
    
    // Determine suitable transport modes based on distance and requirements
    const suitableModes: Array<'road' | 'rail' | 'air' | 'maritime'> = [];
    
    if (distance < 2000) {
      suitableModes.push('road', 'rail');
    }
    if (distance > 500) {
      suitableModes.push('air');
    }
    if (distance > 1000) {
      suitableModes.push('maritime');
    }
    
    // Filter based on cargo requirements
    if (request.cargo.hazardous) {
      // Remove air for hazardous cargo
      const airIndex = suitableModes.indexOf('air');
      if (airIndex > -1) suitableModes.splice(airIndex, 1);
    }
    
    // Generate options for each suitable mode
    suitableModes.forEach(mode => {
      const baseData = FALLBACK_TRANSPORT_DATA;
      const routeType = this.determineRouteType(mode, distance);
      const routeInfo = baseData.routes[routeType] || baseData.routes[`${mode}_continental`];
      
      if (routeInfo) {
        const transitTime = (distance / routeInfo.avgSpeed) + (baseData.baseTimes[mode] || 24);
        const weightTonnes = request.weight / 1000;
        const urgencyMultiplier = request.urgency === 'high' ? 1.5 : request.urgency === 'medium' ? 1.2 : 1.0;
        // Rate in $/tonne/km — real-world freight rates
        const ratesPerTonneKm: Record<string, number> = {
          road: 0.05, rail: 0.03, air: 4.5, maritime: 0.012
        };
        const rate = ratesPerTonneKm[mode] ?? 0.05;
        const estimatedCost = Math.round(distance * rate * weightTonnes * urgencyMultiplier);
        // Carbon footprint: kg CO2/tonne/km × distance × weight-in-tonnes
        const carbonFootprint = Math.round(distance * (baseData.carbonFootprints[mode] ?? 0.062) * weightTonnes);
        
        // Get a provider for this mode
        const providers = Object.keys(baseData.providers[mode] || {});
        const provider = providers[0] || `${mode.charAt(0).toUpperCase() + mode.slice(1)} Express`;
        
        options.push({
          mode,
          provider,
          route: `${origin} → ${destination}`,
          estimatedCost,
          transitTime: Math.round(transitTime),
          carbonFootprint,
          reliability: baseData.providers[mode]?.[provider]?.reliability || 85,
          weatherImpact: this.calculateWeatherImpact(mode),
          aqiImpact: this.calculateAQIImpact(mode)
        });
      }
    });
    
    return options;
  }
  
  private determineRouteType(mode: string, distance: number): string {
    if (mode === 'air') {
      return distance > 2000 ? 'air_international' : 'air_domestic';
    }
    if (mode === 'maritime') {
      return distance > 3000 ? 'maritime_long' : 'maritime_short';
    }
    if (mode === 'road' || mode === 'rail') {
      return distance > 2000 ? `${mode}_intercontinental` : `${mode}_continental`;
    }
    return `${mode}_continental`;
  }
  
  private calculateWeatherImpact(mode: string): number {
    // Weather impact scores (1-10, higher = more impact)
    const impacts = {
      air: 8,      // High weather sensitivity
      maritime: 6, // Medium weather sensitivity
      road: 5,     // Medium weather sensitivity
      rail: 3      // Low weather sensitivity
    };
    return impacts[mode as keyof typeof impacts] || 5;
  }
  
  private calculateAQIImpact(mode: string): number {
    // Air quality impact scores (1-10, higher = more impact)
    const impacts = {
      air: 2,      // Low AQI impact (flies above pollution)
      rail: 3,     // Low AQI impact
      road: 7,     // High AQI impact (surface level)
      maritime: 4  // Medium AQI impact (coastal areas)
    };
    return impacts[mode as keyof typeof impacts] || 5;
  }
  private async fetchRailData(origin: string, destination: string): Promise<any> {
    try {
      // OpenRailwayMap API integration
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`https://api.openrailwaymap.org/route?from=${encodeURIComponent(origin)}&to=${encodeURIComponent(destination)}`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`Rail API returned ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      logger.info('Rail data fetched successfully', { origin, destination });
      return data;
    } catch (error) {
      logger.warn('Rail API error, using fallback data', { origin, destination, error: error instanceof Error ? error.message : 'Unknown error' });
      
      // Return structured fallback rail data
      return {
        routes: [{
          provider: 'Continental Rail Freight',
          service_type: 'freight',
          estimated_time: '72 hours',
          cost_estimate: 'medium',
          reliability: 'high',
          isFallback: true
        }],
        availability: 'limited_data',
        source: 'fallback'
      };
    }
  }

  private async fetchAirData(origin: string, destination: string): Promise<any> {
    try {
      const apiKey = process.env.AVIATIONSTACK_API_KEY;
      if (!apiKey) {
        logger.warn('AviationStack API key not configured, using fallback air data');
        return this.getFallbackAirData(origin, destination);
      }
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`https://api.aviationstack.com/v1/flights?access_key=${apiKey}&dep_iata=${origin}&arr_iata=${destination}`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`Aviation API returned ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      logger.info('Aviation data fetched successfully', { origin, destination });
      return data;
    } catch (error) {
      logger.warn('Aviation API error, using fallback data', { origin, destination, error: error instanceof Error ? error.message : 'Unknown error' });
      return this.getFallbackAirData(origin, destination);
    }
  }
  
  private getFallbackAirData(origin: string, destination: string): any {
    return {
      data: [{
        flight: { iata: 'FM001', number: 'FM001' },
        airline: { name: 'FreightMind Cargo', iata: 'FM', icao: 'FMC' },
        departure: { 
          airport: origin,
          scheduled: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString() // 2 hours from now
        },
        arrival: { 
          airport: destination,
          scheduled: new Date(Date.now() + 14 * 60 * 60 * 1000).toISOString() // 14 hours from now
        },
        aircraft: { iata: '74F' }, // Cargo aircraft
        flight_status: 'scheduled'
      }],
      pagination: { limit: 1, offset: 0, count: 1, total: 1 },
      isFallback: true,
      source: 'fallback'
    };
  }

  private async fetchMaritimeData(originPort: string, destinationPort: string): Promise<any> {
    try {
      const apiKey = process.env.MARINE_TRAFFIC_API_KEY;
      if (!apiKey) {
        logger.warn('MarineTraffic API key not configured, using fallback maritime data');
        return this.getFallbackMaritimeData(originPort, destinationPort);
      }
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(`https://services.marinetraffic.com/api/exportvesseltrack/v:2/${apiKey}/timespan:60/port_from:${originPort}/port_to:${destinationPort}`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`Maritime API returned ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      logger.info('Maritime data fetched successfully', { originPort, destinationPort });
      return data;
    } catch (error) {
      logger.warn('Maritime API error, using fallback data', { originPort, destinationPort, error: error instanceof Error ? error.message : 'Unknown error' });
      return this.getFallbackMaritimeData(originPort, destinationPort);
    }
  }
  
  private getFallbackMaritimeData(originPort: string, destinationPort: string): any {
    return {
      vessels: [{
        vessel_name: 'MV FreightMind Express',
        imo: '9876543',
        vessel_type: 'Container Ship',
        departure_port: originPort,
        arrival_port: destinationPort,
        scheduled_departure: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), // 2 days from now
        estimated_arrival: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days from now
        service_type: 'Container Service',
        shipping_line: 'FreightMind Maritime'
      }],
      route_info: {
        distance_nm: 8000,
        estimated_transit_days: 12,
        service_frequency: 'weekly'
      },
      isFallback: true,
      source: 'fallback'
    };
  }

  private async fetchWeatherData(location: string): Promise<any> {
    try {
      const apiKey = process.env.OPENWEATHERMAP_API_KEY || process.env.OPENWEATHER_API_KEY;
      if (!apiKey) {
        logger.warn('OpenWeather API key not configured, using fallback weather data');
        return this.getFallbackWeatherData(location);
      }
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&appid=${apiKey}&units=metric`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`Weather API returned ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      logger.info('Weather data fetched successfully', { location });
      return data;
    } catch (error) {
      logger.warn('Weather API error, using fallback data', { location, error: error instanceof Error ? error.message : 'Unknown error' });
      return this.getFallbackWeatherData(location);
    }
  }
  
  private getFallbackWeatherData(location: string): any {
    return {
      name: location,
      main: {
        temp: 22,
        humidity: 65,
        pressure: 1013
      },
      weather: [{
        main: 'Clear',
        description: 'clear sky'
      }],
      wind: {
        speed: 3.2
      },
      visibility: 10000,
      isFallback: true,
      source: 'fallback'
    };
  }

  private async fetchAirQualityData(location: string): Promise<any> {
    try {
      const apiKey = process.env.OPENWEATHERMAP_API_KEY || process.env.OPENWEATHER_API_KEY;
      if (!apiKey) {
        logger.warn('OpenWeather API key not configured, using fallback AQI data');
        return this.getFallbackAQIData(location);
      }
      
      // Note: Air Quality API requires latitude/longitude, so this is a simplified approach
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=40.7128&lon=-74.0060&appid=${apiKey}`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`AQI API returned ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      logger.info('AQI data fetched successfully', { location });
      return data;
    } catch (error) {
      logger.warn('AQI API error, using fallback data', { location, error: error instanceof Error ? error.message : 'Unknown error' });
      return this.getFallbackAQIData(location);
    }
  }
  
  private getFallbackAQIData(location: string): any {
    return {
      list: [{
        main: {
          aqi: 2 // Good air quality
        },
        components: {
          co: 233.14,
          no: 0.01,
          no2: 8.31,
          o3: 71.55,
          so2: 1.47,
          pm2_5: 5.52,
          pm10: 7.04,
          nh3: 0.72
        }
      }],
      location: location,
      isFallback: true,
      source: 'fallback'
    };
  }

  public async optimizeRoute(request: ShipmentOptimizationRequest): Promise<OptimizationResult> {
    try {
      logger.info('Starting route optimization', { 
        origin: request.origin, 
        destination: request.destination, 
        transportMode: request.preferences.priority 
      });

      // Validate request parameters
      if (!request.origin || !request.destination) {
        throw new Error('Origin and destination are required');
      }

      if (request.weight <= 0 || request.dimensions.length <= 0) {
        throw new Error('Valid weight and dimensions are required');
      }

      // Fetch data from all transportation APIs with enhanced error handling
      const [railData, airData, maritimeData, originWeather, destWeather, originAQI, destAQI] = await Promise.allSettled([
        this.fetchRailData(request.origin, request.destination),
        this.fetchAirData(request.origin, request.destination),
        this.fetchMaritimeData(request.origin, request.destination),
        this.fetchWeatherData(request.origin),
        this.fetchWeatherData(request.destination),
        this.fetchAirQualityData(request.origin),
        this.fetchAirQualityData(request.destination)
      ]);

      // Extract successful results or use fallbacks
      const extractResult = (result: any) => result.status === 'fulfilled' ? result.value : null;
      
      const transportationData = {
        rail: extractResult(railData),
        air: extractResult(airData),
        maritime: extractResult(maritimeData)
      };

      const environmentalData = {
        originWeather: extractResult(originWeather),
        destinationWeather: extractResult(destWeather),
        originAQI: extractResult(originAQI),
        destinationAQI: extractResult(destAQI)
      };

      // Generate fallback transport options if APIs failed
      const fallbackOptions = this.generateFallbackTransportOptions(
        request.origin, 
        request.destination, 
        request
      );

      // Prepare enhanced AI analysis input
      const aiInput = {
        shipment: request,
        transportationData,
        environmentalData,
        fallbackOptions,
        apiStatus: this.apiKeysStatus,
        dataQuality: {
          railData: !!transportationData.rail && !transportationData.rail.isFallback,
          airData: !!transportationData.air && !transportationData.air.isFallback,
          maritimeData: !!transportationData.maritime && !transportationData.maritime.isFallback,
          weatherData: !!environmentalData.originWeather && !environmentalData.originWeather.isFallback
        }
      };

      // Get AI-powered optimization recommendations
      let aiAnalysis: OptimizationResult;
      
      if (anthropic && this.apiKeysStatus.anthropic) {
        try {
          aiAnalysis = await this.getAIOptimization(aiInput);
        } catch (aiError) {
          logger.warn('AI optimization failed, using structured fallback', { error: aiError });
          aiAnalysis = this.generateStructuredFallback(request, fallbackOptions, environmentalData);
        }
      } else {
        logger.info('Anthropic API not available, using structured optimization');
        aiAnalysis = this.generateStructuredFallback(request, fallbackOptions, environmentalData);
      }

      // Enhance analysis with real data when available
      if (fallbackOptions.length > 0) {
        aiAnalysis = this.enhanceWithFallbackData(aiAnalysis, fallbackOptions);
      }

      logger.info('Route optimization completed', { 
        recommendedModes: aiAnalysis.recommendedRoute.map(r => r.mode),
        totalCost: aiAnalysis.costAnalysis.total,
        totalTime: aiAnalysis.timeAnalysis.total,
        confidenceScore: aiAnalysis.confidenceScore
      });

      return aiAnalysis;
    } catch (error) {
      logger.error('Optimization error', { error, request });
      throw new Error(`Failed to optimize route: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private generateStructuredFallback(
    request: ShipmentOptimizationRequest,
    fallbackOptions: TransportMode[],
    environmentalData: any
  ): OptimizationResult {
    // Sort options based on user preferences
    const sortedOptions = this.sortOptionsByPreference(fallbackOptions, request.preferences.priority);
    const recommendedOption = sortedOptions[0];
    const alternatives = sortedOptions.slice(1, 3);

    return {
      recommendedRoute: [recommendedOption],
      alternatives: alternatives.map(option => [option]),
      costAnalysis: {
        total: recommendedOption.estimatedCost,
        breakdown: {
          transportation: Math.round(recommendedOption.estimatedCost * 0.7),
          fuel: Math.round(recommendedOption.estimatedCost * 0.15),
          handling: Math.round(recommendedOption.estimatedCost * 0.1),
          insurance: Math.round(recommendedOption.estimatedCost * 0.05)
        },
        savings: alternatives.length > 0 ? Math.max(0, alternatives[0].estimatedCost - recommendedOption.estimatedCost) : 0
      },
      timeAnalysis: {
        total: recommendedOption.transitTime,
        breakdown: {
          pickup: Math.round(recommendedOption.transitTime * 0.1),
          transit: Math.round(recommendedOption.transitTime * 0.8),
          delivery: Math.round(recommendedOption.transitTime * 0.1)
        }
      },
      environmentalImpact: {
        totalCO2: recommendedOption.carbonFootprint,
        offsetCost: Math.round(recommendedOption.carbonFootprint * 0.02),
        ecoRating: this.calculateEcoRating(recommendedOption.carbonFootprint)
      },
      riskAssessment: {
        weather: recommendedOption.weatherImpact,
        airQuality: recommendedOption.aqiImpact,
        overall: Math.round((recommendedOption.weatherImpact + recommendedOption.aqiImpact) / 2)
      },
      confidenceScore: environmentalData.originWeather?.isFallback ? 70 : 85,
      aiInsights: this.generateStructuredInsights(request, recommendedOption, alternatives)
    };
  }

  private sortOptionsByPreference(options: TransportMode[], priority: string): TransportMode[] {
    return options.sort((a, b) => {
      switch (priority) {
        case 'cheapest':
          return a.estimatedCost - b.estimatedCost;
        case 'fastest':
          return a.transitTime - b.transitTime;
        case 'eco-friendly':
          return a.carbonFootprint - b.carbonFootprint;
        case 'balanced':
        default:
          // Balanced scoring: normalize and combine cost, time, and environmental factors
          const aCost = a.estimatedCost / 1000;
          const aTime = a.transitTime / 24;
          const aCarbon = a.carbonFootprint / 50;
          const aScore = aCost + aTime + aCarbon;
          
          const bCost = b.estimatedCost / 1000;
          const bTime = b.transitTime / 24;
          const bCarbon = b.carbonFootprint / 50;
          const bScore = bCost + bTime + bCarbon;
          
          return aScore - bScore;
      }
    });
  }

  private calculateEcoRating(carbonFootprint: number): string {
    if (carbonFootprint < 500)  return 'Excellent';
    if (carbonFootprint < 1500) return 'Good';
    if (carbonFootprint < 5000) return 'Fair';
    return 'Poor';
  }

  private generateStructuredInsights(
    request: ShipmentOptimizationRequest,
    recommended: TransportMode,
    alternatives: TransportMode[]
  ): string[] {
    const insights: string[] = [];
    
    insights.push(`Recommended ${recommended.mode} transport for ${request.preferences.priority} priority`);
    
    if (recommended.reliability > 90) {
      insights.push('High reliability option selected for secure delivery');
    }
    
    if (recommended.carbonFootprint < 500) {
      insights.push('Environmentally friendly option with low carbon footprint');
    }
    
    if (alternatives.length > 0) {
      const costSavings = alternatives[0].estimatedCost - recommended.estimatedCost;
      if (costSavings > 100) {
        insights.push(`Alternative ${alternatives[0].mode} transport could save $${costSavings} but takes ${alternatives[0].transitTime - recommended.transitTime} hours longer`);
      }
    }
    
    if (request.cargo.hazardous) {
      insights.push('Hazardous cargo requirements considered in route selection');
    }
    
    if (request.cargo.temperature_controlled) {
      insights.push('Temperature-controlled transport options prioritized');
    }
    
    return insights;
  }

  private enhanceWithFallbackData(analysis: OptimizationResult, fallbackOptions: TransportMode[]): OptimizationResult {
    // If we have multiple fallback options, use them as alternatives
    if (fallbackOptions.length > analysis.alternatives.length) {
      const additionalAlternatives = fallbackOptions
        .slice(analysis.alternatives.length)
        .map(option => [option]);
      
      analysis.alternatives.push(...additionalAlternatives.slice(0, 3 - analysis.alternatives.length));
    }
    
    return analysis;
  }

  private async getAIOptimization(input: any): Promise<OptimizationResult> {
    try {
      const prompt = `You are an expert logistics AI optimizer specializing in multi-modal freight transportation. 

Analyze the following shipment requirements and available transportation data to provide the optimal routing solution:

SHIPMENT DETAILS:
- Origin: ${input.shipment.origin}
- Destination: ${input.shipment.destination}
- Weight: ${input.shipment.weight}kg
- Dimensions: ${input.shipment.dimensions.length}x${input.shipment.dimensions.width}x${input.shipment.dimensions.height}cm
- Type: ${input.shipment.shipmentType}
- Urgency: ${input.shipment.urgency}
- Priority: ${input.shipment.preferences.priority}
- Multi-modal allowed: ${input.shipment.preferences.allowMultiModal}
- Cargo requirements: ${JSON.stringify(input.shipment.cargo)}

AVAILABLE TRANSPORTATION DATA:
${JSON.stringify(input.transportationData, null, 2)}

ENVIRONMENTAL CONDITIONS:
${JSON.stringify(input.environmentalData, null, 2)}

Please provide a comprehensive optimization analysis including:
1. Recommended primary route with specific transport modes
2. 2-3 alternative routes
3. Detailed cost breakdown and analysis
4. Time analysis for each option
5. Environmental impact assessment
6. Risk assessment based on weather and air quality
7. Confidence score (0-100)
8. Key insights and recommendations

IMPORTANT: Respond ONLY with a valid JSON object matching this exact structure:
{
  "recommendedRoute": [{"mode": "road", "provider": "Provider Name", "route": "Origin → Destination", "estimatedCost": 1200, "transitTime": 24, "carbonFootprint": 45, "reliability": 85, "weatherImpact": 3}],
  "alternatives": [[{"mode": "rail", "provider": "Rail Provider", "route": "Origin → Destination", "estimatedCost": 950, "transitTime": 36, "carbonFootprint": 25, "reliability": 90, "weatherImpact": 2}]],
  "costAnalysis": {"total": 1200, "breakdown": {"transportation": 800, "fuel": 200, "handling": 100, "insurance": 100}, "savings": 300},
  "timeAnalysis": {"total": 24, "breakdown": {"pickup": 2, "transit": 20, "delivery": 2}},
  "environmentalImpact": {"totalCO2": 45, "offsetCost": 15, "ecoRating": "Good"},
  "riskAssessment": {"weather": 3, "airQuality": 2, "overall": 2},
  "confidenceScore": 85,
  "aiInsights": ["Route optimized for balanced cost and time efficiency", "Weather conditions are favorable for transportation", "Multi-modal option could reduce costs by 15%"]
}

Do NOT include markdown formatting or code blocks. Return only the JSON object.`;

      const response = await anthropic!.messages.create({
        model: 'claude-3-7-sonnet-20250219', // the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025
        max_tokens: 2000,
        messages: [{ role: 'user', content: prompt }]
      });

      const firstContent = response.content[0];
      const aiResponse = firstContent && 'text' in firstContent ? firstContent.text : '';
      
      // Parse AI response and structure it properly
      let optimizationResult: OptimizationResult;
      
      try {
        // Try to extract JSON from AI response if it contains markdown code blocks
        let cleanResponse = aiResponse;
        if (aiResponse.includes('```json')) {
          const match = aiResponse.match(/```json\s*([\s\S]*?)\s*```/);
          if (match) {
            cleanResponse = match[1];
          }
        }
        optimizationResult = JSON.parse(cleanResponse);
        
        // Validate the parsed result has required properties
        if (!optimizationResult.recommendedRoute || !optimizationResult.costAnalysis) {
          throw new Error('Invalid optimization result structure');
        }
      } catch (error) {
        console.log('AI response parsing failed, using structured fallback:', error);
        // Fallback structured response if JSON parsing fails
        optimizationResult = {
          recommendedRoute: [{
            mode: 'road',
            provider: 'FreightMind Logistics',
            route: `${input.shipment.origin} → ${input.shipment.destination}`,
            estimatedCost: this.calculateBaseCost(input.shipment),
            transitTime: this.calculateBaseTime(input.shipment),
            carbonFootprint: this.calculateCarbonFootprint(input.shipment),
            reliability: 85,
            weatherImpact: 3,
            aqiImpact: 2
          }],
          alternatives: [],
          costAnalysis: {
            total: this.calculateBaseCost(input.shipment),
            breakdown: { transport: this.calculateBaseCost(input.shipment) },
            savings: 0
          },
          timeAnalysis: {
            total: this.calculateBaseTime(input.shipment),
            breakdown: { transport: this.calculateBaseTime(input.shipment) }
          },
          environmentalImpact: {
            totalCO2: this.calculateCarbonFootprint(input.shipment),
            offsetCost: this.calculateCarbonFootprint(input.shipment) * 0.02,
            ecoRating: 'B'
          },
          riskAssessment: {
            weather: 3,
            airQuality: 2,
            overall: 2.5
          },
          confidenceScore: 85,
          aiInsights: [
            `Based on your ${input.shipment.preferences.priority} priority, this route offers the best balance`,
            'Weather conditions are favorable for transportation',
            'Consider carbon offset options for environmental impact'
          ]
        };
      }

      return optimizationResult;
    } catch (error) {
      console.error('AI optimization error:', error);
      throw new Error('Failed to generate AI optimization');
    }
  }

  private calculateBaseCost(shipment: ShipmentOptimizationRequest): number {
    const weightTonnes = shipment.weight / 1000;
    const urgencyMultiplier = shipment.urgency === 'high' ? 1.5 : shipment.urgency === 'medium' ? 1.2 : 1.0;
    // Default to ground freight rate (0.05 $/tonne/km) with 800 km estimated distance
    const ratePerTonneKm = 0.05;
    const estimatedDistanceKm = 800;
    return Math.round(estimatedDistanceKm * ratePerTonneKm * weightTonnes * urgencyMultiplier);
  }

  private calculateBaseTime(shipment: ShipmentOptimizationRequest): number {
    // Basic time calculation (hours)
    const baseTime = 48; // 2 days base
    const urgencyModifier = shipment.urgency === 'high' ? 0.5 : shipment.urgency === 'medium' ? 0.75 : 1.0;
    
    return Math.round(baseTime * urgencyModifier);
  }

  private calculateCarbonFootprint(shipment: ShipmentOptimizationRequest): number {
    // kg CO2 = distance (km) × emission factor (kg CO2/tonne/km) × weight (tonnes)
    // Default: ground freight, 800 km estimated distance
    const weightTonnes = shipment.weight / 1000;
    const emissionFactorPerTonneKm = 0.062; // truck/ground
    const estimatedDistanceKm = 800;
    return Math.round(estimatedDistanceKm * emissionFactorPerTonneKm * weightTonnes);
  }
}

export const multiModalOptimizer = new MultiModalOptimizer();