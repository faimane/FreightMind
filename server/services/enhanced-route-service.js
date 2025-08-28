// Enhanced Route Segmentation Service for FreightMind
// Environment Variables Required:
// - ANTHROPIC_API_KEY: Your Anthropic Claude API key
// - GOOGLE_MAPS_API_KEY: Your Google Maps API key  
// - OPENWEATHER_API_KEY: Your OpenWeather API key
// - ELEVATION_API_KEY: Your elevation service API key (optional)

import Anthropic from '@anthropic-ai/sdk';
import fetch from 'node-fetch';
import { logger } from '../middleware/logger.js';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Enhanced Route Segmentation with AI
 */
export class EnhancedRouteService {
  constructor() {
    this.googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
    this.weatherApiKey = process.env.OPENWEATHER_API_KEY;
    this.elevationApiKey = process.env.ELEVATION_API_KEY;
  }

  /**
   * Main function to get optimized segmented route
   */
  async getSegmentedRoute(request) {
    try {
      logger.info('[RouteService] Starting enhanced route segmentation', {
        origin: request.origin,
        destination: request.destination,
        shipmentType: request.shipmentType,
        priority: request.preferences?.priority
      });

      // Step 1: Get base route from Google Maps
      const baseRoute = await this.getGoogleMapsRoute(request.origin, request.destination);
      
      // Step 2: Create route segments
      const segments = await this.createIntelligentSegments(baseRoute, request);
      
      // Step 3: Analyze each segment
      const analyzedSegments = await this.analyzeSegments(segments, request);
      
      // Step 4: Score and optimize segments
      const optimizedRoute = await this.optimizeRouteSegments(analyzedSegments, request);
      
      // Step 5: Get AI recommendations
      const aiInsights = await this.getAIRouteRecommendations(optimizedRoute, request);
      
      // Step 6: Create fallback route if needed
      const fallbackRoute = await this.createFallbackRoute(baseRoute, request);

      const result = {
        success: true,
        optimizedRoute,
        fallbackRoute,
        aiInsights,
        totalDistance: optimizedRoute.totalDistance,
        totalTime: optimizedRoute.totalTime,
        totalCost: optimizedRoute.totalCost,
        riskScore: optimizedRoute.overallRiskScore,
        confidenceScore: optimizedRoute.confidenceScore,
        segments: optimizedRoute.segments,
        reasoning: optimizedRoute.reasoning
      };

      logger.info('[RouteService] Route segmentation completed', {
        segmentCount: result.segments.length,
        totalDistance: result.totalDistance,
        totalTime: result.totalTime,
        riskScore: result.riskScore
      });

      return result;

    } catch (error) {
      logger.error('[RouteService] Route segmentation failed', {
        error: error.message,
        stack: error.stack
      });

      // Return fallback route on error
      return this.createEmergencyFallback(request, error);
    }
  }

  /**
   * Get base route from Google Maps Directions API
   */
  async getGoogleMapsRoute(origin, destination) {
    try {
      const url = `https://maps.googleapis.com/maps/api/directions/json?` +
        `origin=${encodeURIComponent(origin)}&` +
        `destination=${encodeURIComponent(destination)}&` +
        `mode=driving&` +
        `alternatives=true&` +
        `key=${this.googleMapsApiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status !== 'OK') {
        throw new Error(`Google Maps API error: ${data.status}`);
      }

      return {
        routes: data.routes,
        primaryRoute: data.routes[0],
        alternatives: data.routes.slice(1)
      };
    } catch (error) {
      logger.error('[RouteService] Google Maps API error', { error: error.message });
      throw error;
    }
  }

  /**
   * Create intelligent route segments based on geographic and logistic factors
   */
  async createIntelligentSegments(baseRoute, request) {
    const route = baseRoute.primaryRoute;
    const steps = route.legs[0].steps;
    const segments = [];
    
    let currentSegment = {
      id: 1,
      type: 'origin',
      startLocation: null,
      endLocation: null,
      steps: [],
      distance: 0,
      duration: 0,
      description: ''
    };

    // Group steps into logical segments
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      currentSegment.steps.push(step);
      currentSegment.distance += step.distance.value;
      currentSegment.duration += step.duration.value;

      // Determine if this should be a segment break
      const shouldBreak = this.shouldCreateSegmentBreak(step, i, steps, request);
      
      if (shouldBreak || i === steps.length - 1) {
        currentSegment.endLocation = step.end_location;
        currentSegment.description = this.generateSegmentDescription(currentSegment, i === steps.length - 1);
        segments.push(currentSegment);

        // Start new segment
        if (i < steps.length - 1) {
          currentSegment = {
            id: segments.length + 1,
            type: this.determineSegmentType(step, i, steps),
            startLocation: step.end_location,
            endLocation: null,
            steps: [],
            distance: 0,
            duration: 0,
            description: ''
          };
        }
      }
    }

    return segments;
  }

  /**
   * Determine if a segment break should be created
   */
  shouldCreateSegmentBreak(step, index, allSteps, request) {
    // Break on major highways
    if (step.html_instructions.includes('highway') || 
        step.html_instructions.includes('interstate') ||
        step.html_instructions.includes('freeway')) {
      return true;
    }

    // Break on significant distance changes
    if (step.distance.value > 50000) { // 50km+
      return true;
    }

    // Break on city boundaries (approximate)
    if (step.html_instructions.includes('city') || 
        step.html_instructions.includes('town')) {
      return true;
    }

    // Break every 10-15 steps to keep segments manageable
    if (index > 0 && index % 12 === 0) {
      return true;
    }

    return false;
  }

  /**
   * Determine segment type based on context
   */
  determineSegmentType(step, index, allSteps) {
    const instruction = step.html_instructions.toLowerCase();
    
    if (instruction.includes('highway') || instruction.includes('interstate')) {
      return 'highway';
    }
    if (instruction.includes('city') || instruction.includes('urban')) {
      return 'urban';
    }
    if (instruction.includes('bridge') || instruction.includes('tunnel')) {
      return 'infrastructure';
    }
    if (index === 0) {
      return 'origin';
    }
    if (index === allSteps.length - 1) {
      return 'destination';
    }
    
    return 'regional';
  }

  /**
   * Generate human-readable segment description
   */
  generateSegmentDescription(segment, isLast) {
    const distanceKm = (segment.distance / 1000).toFixed(1);
    const durationMin = Math.round(segment.duration / 60);
    
    if (isLast) {
      return `Final approach to destination (${distanceKm}km, ${durationMin}min)`;
    }
    
    switch (segment.type) {
      case 'origin':
        return `Departure from origin (${distanceKm}km, ${durationMin}min)`;
      case 'highway':
        return `Highway segment (${distanceKm}km, ${durationMin}min)`;
      case 'urban':
        return `Urban area transit (${distanceKm}km, ${durationMin}min)`;
      case 'infrastructure':
        return `Bridge/tunnel crossing (${distanceKm}km, ${durationMin}min)`;
      default:
        return `Regional route segment (${distanceKm}km, ${durationMin}min)`;
    }
  }

  /**
   * Analyze each segment with elevation, weather, and traffic data
   */
  async analyzeSegments(segments, request) {
    const analyzedSegments = [];

    for (const segment of segments) {
      try {
        // Get elevation data
        const elevationData = await this.getElevationData(segment);
        
        // Get weather data
        const weatherData = await this.getWeatherData(segment);
        
        // Get traffic data
        const trafficData = await this.getTrafficData(segment);
        
        // Calculate segment scores
        const scores = this.calculateSegmentScores(segment, elevationData, weatherData, trafficData, request);

        analyzedSegments.push({
          ...segment,
          elevation: elevationData,
          weather: weatherData,
          traffic: trafficData,
          scores,
          riskFactors: this.identifyRiskFactors(segment, elevationData, weatherData, trafficData)
        });

      } catch (error) {
        logger.warn('[RouteService] Segment analysis failed', {
          segmentId: segment.id,
          error: error.message
        });
        
        // Add segment with default values if analysis fails
        analyzedSegments.push({
          ...segment,
          scores: { cost: 50, time: 50, distance: 50, risk: 50, overall: 50 },
          riskFactors: ['analysis_unavailable']
        });
      }
    }

    return analyzedSegments;
  }

  /**
   * Get elevation data for a segment
   */
  async getElevationData(segment) {
    try {
      if (!segment.steps.length) return { gain: 0, loss: 0, maxElevation: 0, avgGrade: 0 };

      const path = segment.steps.map(step => 
        `${step.start_location.lat},${step.start_location.lng}`
      ).join('|');

      const url = `https://maps.googleapis.com/maps/api/elevation/json?` +
        `path=${path}&samples=10&key=${this.googleMapsApiKey}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK' && data.results) {
        const elevations = data.results.map(r => r.elevation);
        const gain = this.calculateElevationGain(elevations);
        const loss = this.calculateElevationLoss(elevations);
        const maxElevation = Math.max(...elevations);
        const avgGrade = this.calculateAverageGrade(elevations, segment.distance);

        return { gain, loss, maxElevation, avgGrade, elevations };
      }
    } catch (error) {
      logger.warn('[RouteService] Elevation data unavailable', { error: error.message });
    }

    return { gain: 0, loss: 0, maxElevation: 0, avgGrade: 0 };
  }

  /**
   * Get weather data for segment
   */
  async getWeatherData(segment) {
    try {
      if (!segment.steps.length) return { condition: 'unknown', risk: 0 };

      const midpoint = this.getSegmentMidpoint(segment);
      const url = `https://api.openweathermap.org/data/2.5/weather?` +
        `lat=${midpoint.lat}&lon=${midpoint.lng}&appid=${this.weatherApiKey}&units=metric`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.weather) {
        const condition = data.weather[0].main.toLowerCase();
        const risk = this.calculateWeatherRisk(condition, data.wind?.speed || 0);
        
        return {
          condition,
          temperature: data.main.temp,
          humidity: data.main.humidity,
          windSpeed: data.wind?.speed || 0,
          visibility: data.visibility || 10000,
          risk
        };
      }
    } catch (error) {
      logger.warn('[RouteService] Weather data unavailable', { error: error.message });
    }

    return { condition: 'unknown', risk: 30 };
  }

  /**
   * Get traffic data for segment
   */
  async getTrafficData(segment) {
    try {
      // Simulate traffic data based on segment characteristics
      const timeOfDay = new Date().getHours();
      const isRushHour = (timeOfDay >= 7 && timeOfDay <= 9) || (timeOfDay >= 17 && timeOfDay <= 19);
      
      let congestionLevel = 'low';
      let delayMinutes = 0;
      
      if (segment.type === 'urban' && isRushHour) {
        congestionLevel = 'high';
        delayMinutes = 15 + Math.random() * 20;
      } else if (segment.type === 'highway' && isRushHour) {
        congestionLevel = 'medium';
        delayMinutes = 5 + Math.random() * 15;
      } else if (segment.type === 'urban') {
        congestionLevel = 'medium';
        delayMinutes = 3 + Math.random() * 10;
      }

      return {
        congestionLevel,
        delayMinutes,
        speedReduction: delayMinutes > 10 ? 0.3 : delayMinutes > 5 ? 0.15 : 0,
        alternativeAvailable: segment.type === 'highway'
      };

    } catch (error) {
      logger.warn('[RouteService] Traffic data simulation failed', { error: error.message });
      return { congestionLevel: 'unknown', delayMinutes: 0, speedReduction: 0 };
    }
  }

  /**
   * Calculate comprehensive scores for each segment
   */
  calculateSegmentScores(segment, elevation, weather, traffic, request) {
    // Distance score (lower distance = higher score)
    const distanceScore = Math.max(0, 100 - (segment.distance / 1000) * 2);
    
    // Time score (including traffic delays)
    const baseTime = segment.duration / 60; // minutes
    const adjustedTime = baseTime + traffic.delayMinutes;
    const timeScore = Math.max(0, 100 - adjustedTime * 0.5);
    
    // Cost score (based on distance, elevation, and traffic)
    const baseCost = segment.distance * 0.001; // $0.001 per meter
    const elevationCostFactor = 1 + (elevation.gain / 1000) * 0.1;
    const trafficCostFactor = 1 + traffic.delayMinutes * 0.02;
    const totalCost = baseCost * elevationCostFactor * trafficCostFactor;
    const costScore = Math.max(0, 100 - totalCost * 10);
    
    // Risk score (weather, elevation, traffic)
    const elevationRisk = elevation.avgGrade > 5 ? 30 : elevation.avgGrade > 3 ? 15 : 5;
    const weatherRisk = weather.risk || 10;
    const trafficRisk = traffic.congestionLevel === 'high' ? 25 : 
                       traffic.congestionLevel === 'medium' ? 15 : 5;
    const totalRisk = elevationRisk + weatherRisk + trafficRisk;
    const riskScore = Math.max(0, 100 - totalRisk);
    
    // Overall score based on user preferences
    const weights = this.getScoreWeights(request.preferences?.priority);
    const overallScore = (
      distanceScore * weights.distance +
      timeScore * weights.time +
      costScore * weights.cost +
      riskScore * weights.risk
    ) / 100;

    return {
      distance: Math.round(distanceScore),
      time: Math.round(timeScore),
      cost: Math.round(costScore),
      risk: Math.round(riskScore),
      overall: Math.round(overallScore)
    };
  }

  /**
   * Get scoring weights based on user priorities
   */
  getScoreWeights(priority) {
    switch (priority) {
      case 'fastest':
        return { distance: 0.1, time: 0.5, cost: 0.2, risk: 0.2 };
      case 'cheapest':
        return { distance: 0.2, time: 0.1, cost: 0.5, risk: 0.2 };
      case 'safest':
        return { distance: 0.2, time: 0.2, cost: 0.1, risk: 0.5 };
      default: // balanced
        return { distance: 0.25, time: 0.25, cost: 0.25, risk: 0.25 };
    }
  }

  /**
   * Optimize route segments based on scores
   */
  async optimizeRouteSegments(analyzedSegments, request) {
    const optimizedSegments = analyzedSegments.map(segment => ({
      ...segment,
      optimizations: this.generateSegmentOptimizations(segment, request),
      priority: this.calculateSegmentPriority(segment, request)
    }));

    // Calculate overall route metrics
    const totalDistance = optimizedSegments.reduce((sum, seg) => sum + seg.distance, 0);
    const totalTime = optimizedSegments.reduce((sum, seg) => sum + seg.duration + seg.traffic.delayMinutes * 60, 0);
    const totalCost = optimizedSegments.reduce((sum, seg) => sum + this.estimateSegmentCost(seg), 0);
    const overallRiskScore = optimizedSegments.reduce((sum, seg) => sum + seg.scores.risk, 0) / optimizedSegments.length;
    const confidenceScore = this.calculateOverallConfidence(optimizedSegments);

    return {
      segments: optimizedSegments,
      totalDistance: Math.round(totalDistance),
      totalTime: Math.round(totalTime / 60), // in minutes
      totalCost: Math.round(totalCost * 100) / 100,
      overallRiskScore: Math.round(overallRiskScore),
      confidenceScore: Math.round(confidenceScore),
      reasoning: this.generateRouteReasoning(optimizedSegments, request)
    };
  }

  /**
   * Generate AI-powered route recommendations
   */
  async getAIRouteRecommendations(optimizedRoute, request) {
    try {
      const prompt = `As a logistics AI expert, analyze this route and provide specific recommendations:

Route Details:
- Origin: ${request.origin}
- Destination: ${request.destination}
- Total Distance: ${optimizedRoute.totalDistance}m
- Total Time: ${optimizedRoute.totalTime} minutes
- Total Cost: $${optimizedRoute.totalCost}
- Risk Score: ${optimizedRoute.overallRiskScore}/100
- Segments: ${optimizedRoute.segments.length}

Segment Analysis:
${optimizedRoute.segments.map(seg => 
  `- Segment ${seg.id} (${seg.type}): ${seg.distance/1000}km, Risk: ${seg.scores.risk}/100, Weather: ${seg.weather?.condition || 'unknown'}`
).join('\n')}

User Preferences: ${request.preferences?.priority || 'balanced'} priority

Provide 3-5 specific, actionable recommendations to optimize this route considering:
1. Cost savings opportunities
2. Time optimization suggestions  
3. Risk mitigation strategies
4. Weather-related advice
5. Alternative routing options

Format as brief bullet points.`;

      const message = await anthropic.messages.create({
        model: "claude-3-haiku-20240307",
        max_tokens: 500,
        messages: [{ role: "user", content: prompt }]
      });

      const recommendations = message.content[0].text
        .split('\n')
        .filter(line => line.trim().startsWith('-') || line.trim().startsWith('•'))
        .map(line => line.trim().replace(/^[-•]\s*/, ''))
        .filter(line => line.length > 0);

      return recommendations;

    } catch (error) {
      logger.warn('[RouteService] AI recommendations unavailable', { error: error.message });
      return [
        'Monitor weather conditions along the route',
        'Consider traffic patterns for optimal departure time',
        'Verify vehicle capacity matches shipment requirements',
        'Plan for fuel stops at strategic locations'
      ];
    }
  }

  /**
   * Create fallback route if optimization fails
   */
  async createFallbackRoute(baseRoute, request) {
    return {
      type: 'fallback',
      description: 'Standard Google Maps route without advanced optimization',
      distance: baseRoute.primaryRoute.legs[0].distance.value,
      duration: baseRoute.primaryRoute.legs[0].duration.value,
      overview: baseRoute.primaryRoute.overview_polyline.points,
      warnings: ['Advanced optimization unavailable', 'Using basic route calculation'],
      estimatedCost: (baseRoute.primaryRoute.legs[0].distance.value * 0.002).toFixed(2)
    };
  }

  /**
   * Create emergency fallback when everything fails
   */
  async createEmergencyFallback(request, error) {
    return {
      success: false,
      error: error.message,
      fallbackRoute: {
        type: 'emergency',
        description: 'Direct route estimation (services unavailable)',
        estimatedDistance: 'Unknown',
        estimatedDuration: 'Unknown',
        warning: 'Route optimization services are currently unavailable. Please verify route manually.',
        recommendation: 'Use standard navigation apps and check current traffic/weather conditions'
      },
      segments: [{
        id: 1,
        type: 'direct',
        description: `Direct route from ${request.origin} to ${request.destination}`,
        scores: { overall: 50 },
        riskFactors: ['services_unavailable']
      }]
    };
  }

  // Helper methods
  calculateElevationGain(elevations) {
    let gain = 0;
    for (let i = 1; i < elevations.length; i++) {
      const diff = elevations[i] - elevations[i-1];
      if (diff > 0) gain += diff;
    }
    return gain;
  }

  calculateElevationLoss(elevations) {
    let loss = 0;
    for (let i = 1; i < elevations.length; i++) {
      const diff = elevations[i-1] - elevations[i];
      if (diff > 0) loss += diff;
    }
    return loss;
  }

  calculateAverageGrade(elevations, distance) {
    if (elevations.length < 2) return 0;
    const totalElevationChange = Math.abs(elevations[elevations.length - 1] - elevations[0]);
    return (totalElevationChange / (distance / 1000)) * 100; // Percentage grade
  }

  calculateWeatherRisk(condition, windSpeed) {
    const riskMap = {
      'rain': 40,
      'snow': 70,
      'thunderstorm': 80,
      'fog': 50,
      'clear': 5,
      'clouds': 15
    };
    const baseRisk = riskMap[condition] || 20;
    const windRisk = windSpeed > 15 ? 20 : windSpeed > 10 ? 10 : 0;
    return Math.min(100, baseRisk + windRisk);
  }

  getSegmentMidpoint(segment) {
    if (!segment.steps.length) return { lat: 0, lng: 0 };
    const midIndex = Math.floor(segment.steps.length / 2);
    return segment.steps[midIndex].start_location;
  }

  estimateSegmentCost(segment) {
    const baseCost = segment.distance * 0.001; // $0.001 per meter
    const elevationMultiplier = 1 + (segment.elevation?.gain || 0) / 10000;
    const trafficMultiplier = 1 + (segment.traffic?.delayMinutes || 0) * 0.01;
    return baseCost * elevationMultiplier * trafficMultiplier;
  }

  calculateOverallConfidence(segments) {
    const hasElevationData = segments.filter(s => s.elevation?.gain !== undefined).length;
    const hasWeatherData = segments.filter(s => s.weather?.condition !== 'unknown').length;
    const hasTrafficData = segments.filter(s => s.traffic?.congestionLevel !== 'unknown').length;
    
    const dataCompleteness = (hasElevationData + hasWeatherData + hasTrafficData) / (segments.length * 3);
    return Math.round(dataCompleteness * 100);
  }

  generateSegmentOptimizations(segment, request) {
    const optimizations = [];
    
    if (segment.scores.risk < 60) {
      optimizations.push('Consider alternative timing to reduce risk');
    }
    if (segment.weather?.risk > 40) {
      optimizations.push('Monitor weather conditions closely');
    }
    if (segment.traffic?.delayMinutes > 10) {
      optimizations.push('Avoid peak traffic hours if possible');
    }
    if (segment.elevation?.avgGrade > 5) {
      optimizations.push('Ensure adequate vehicle power for steep grades');
    }
    
    return optimizations;
  }

  calculateSegmentPriority(segment, request) {
    const riskWeight = segment.scores.risk < 50 ? 'high' : segment.scores.risk < 70 ? 'medium' : 'low';
    const distanceWeight = segment.distance > 50000 ? 'high' : 'medium';
    
    if (riskWeight === 'high' || distanceWeight === 'high') return 'high';
    return 'medium';
  }

  identifyRiskFactors(segment, elevation, weather, traffic) {
    const risks = [];
    
    if (elevation.avgGrade > 5) risks.push('steep_grades');
    if (weather.risk > 50) risks.push('adverse_weather');
    if (traffic.congestionLevel === 'high') risks.push('heavy_traffic');
    if (segment.type === 'infrastructure') risks.push('bridge_tunnel');
    if (weather.condition === 'fog' && segment.type === 'highway') risks.push('reduced_visibility');
    
    return risks.length > 0 ? risks : ['normal_conditions'];
  }

  generateRouteReasoning(segments, request) {
    const highRiskSegments = segments.filter(s => s.scores.risk < 60).length;
    const longestSegment = segments.reduce((max, seg) => seg.distance > max.distance ? seg : max);
    const priority = request.preferences?.priority || 'balanced';
    
    let reasoning = `Route optimized for ${priority} priority. `;
    
    if (highRiskSegments > 0) {
      reasoning += `${highRiskSegments} segment(s) identified with elevated risk requiring attention. `;
    }
    
    reasoning += `Longest segment is ${(longestSegment.distance/1000).toFixed(1)}km (${longestSegment.type}). `;
    
    const avgScore = segments.reduce((sum, seg) => sum + seg.scores.overall, 0) / segments.length;
    if (avgScore > 75) {
      reasoning += 'Route conditions are favorable for efficient transport.';
    } else if (avgScore > 50) {
      reasoning += 'Route has moderate complexity requiring standard precautions.';
    } else {
      reasoning += 'Route presents challenges requiring careful planning and monitoring.';
    }
    
    return reasoning;
  }
}

// Export default instance
export const routeService = new EnhancedRouteService();

// Main route optimization function
export async function getOptimizedRoute(request) {
  return routeService.getSegmentedRoute(request);
}

export default { EnhancedRouteService, routeService, getOptimizedRoute };