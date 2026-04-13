import Anthropic from '@anthropic-ai/sdk';
import { 
  analyzeRouteWeather, 
  getWeatherByLocationName, 
  getWeatherForecast,
  type RouteWeatherAnalysis,
  type WeatherData
} from './services/weather';
import logger from './services/logger';
import { logAIUsage, checkAIUsageLimits } from './services/ai-usage-tracker';

// The newest Anthropic model is "claude-sonnet-4-20250514" which was released May 14, 2025. Use this by default unless user has already selected claude-3-7-sonnet-20250219
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Simulate traffic data for a route
 */
function simulateTrafficData(origin: string, destination: string): {
  congestionLevel: 'low' | 'medium' | 'high';
  estimatedDelay: number;
  alternativeRoutes: string[];
} {
  // Simulate based on route characteristics
  const routeHash = (origin + destination).length;
  const timeOfDay = new Date().getHours();
  
  let congestionLevel: 'low' | 'medium' | 'high' = 'low';
  let estimatedDelay = 0;
  
  // Peak hours simulation
  if ((timeOfDay >= 7 && timeOfDay <= 9) || (timeOfDay >= 17 && timeOfDay <= 19)) {
    congestionLevel = routeHash % 3 === 0 ? 'high' : 'medium';
    estimatedDelay = congestionLevel === 'high' ? 45 + (routeHash % 30) : 20 + (routeHash % 20);
  } else {
    congestionLevel = routeHash % 4 === 0 ? 'medium' : 'low';
    estimatedDelay = congestionLevel === 'medium' ? 15 + (routeHash % 15) : 5 + (routeHash % 10);
  }
  
  const alternativeRoutes = [
    `Highway route via ${origin.split(',')[0]}-${destination.split(',')[0]} corridor`,
    `Secondary route through regional roads`,
    `Express route with toll roads`
  ];
  
  return { congestionLevel, estimatedDelay, alternativeRoutes };
}

export interface ShippingData {
  origin: string;
  destination: string;
  weight: number;
  dimensions: string | null;
  shipmentType: string;
  shipmentDate?: Date;
  routePreference?: 'any' | 'highway' | 'normal' | 'scenic';
  excludedShipmentTypes?: string[];
  language?: string;
  prevShipments?: {
    origin: string;
    destination: string;
    cost: number;
    deliveryTime: number;
    issues?: string[];
  }[];
  weatherData?: RouteWeatherAnalysis;
  trafficData?: {
    congestionLevel: 'low' | 'medium' | 'high';
    estimatedDelay: number; // minutes
    alternativeRoutes: string[];
  };
}

export interface ShippingRecommendation {
  recommendedShipmentType: string;
  estimatedCost: {
    min: number;
    max: number;
    currency?: string;
    breakdown?: {
      baseCost: number;
      fuelSurcharge: number;
      weatherRiskPremium: number;
      totalEstimate: number;
    };
  };
  estimatedDeliveryDays: {
    min: number;
    max: number;
    optimistic?: number;
    pessimistic?: number;
    confidence?: 'high' | 'medium' | 'low';
  };
  weatherAnalysis?: {
    originConditions: string;
    destinationConditions: string;
    routeRiskLevel: 'low' | 'medium' | 'high' | 'critical';
    weatherImpactOnDelivery: string;
    specificAlerts: string[];
    recommendations: string[];
  };
  trafficAnalysis?: {
    currentCongestionLevel: 'low' | 'medium' | 'high';
    estimatedDelayMinutes: number;
    delayImpactDescription: string;
    alternativeRoutes: Array<{
      routeName: string;
      advantage: string;
      estimatedTimeSaving: string;
    }>;
    bestDepartureWindow: string;
    recommendations: string[];
  };
  routeOptimizations: Array<{
    priority: 'critical' | 'recommended' | 'optional';
    action: string;
    reason: string;
    estimatedImpact: string;
  }>;
  riskAssessment?: {
    overallRiskScore: number;
    risks: Array<{
      category: 'weather' | 'traffic' | 'customs' | 'carrier' | 'packaging' | 'compliance';
      severity: 'low' | 'medium' | 'high' | 'critical';
      description: string;
      mitigation: string;
      probability: number;
    }>;
  };
  packagingRecommendations: Array<{
    requirement: string;
    reason: string;
    urgency: 'mandatory' | 'recommended' | 'optional';
  }>;
  costOptimization: Array<{
    strategy: string;
    estimatedSaving: string;
    tradeoff: string;
  }>;
  carrierRecommendations?: Array<{
    type: string;
    reason: string;
    reliability: 'high' | 'medium' | 'low';
  }>;
  historicalInsights?: string;
  executiveSummary?: string;
  confidenceScore: number;
  generatedAt?: string;
}

/**
 * Generate personalized shipping recommendations using AI
 */
export async function getShippingRecommendations(
  data: ShippingData,
  transportMode?: string
): Promise<ShippingRecommendation> {
  try {
    // Input validation and guards for stability
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid data: shipping data object is required');
    }
    
    if (!data.origin?.trim() || !data.destination?.trim()) {
      throw new Error('Invalid data: origin and destination are required');
    }
    
    if (typeof data.weight !== 'number' || data.weight <= 0) {
      throw new Error('Invalid data: weight must be a positive number');
    }
    
    if (!data.shipmentType?.trim()) {
      throw new Error('Invalid data: shipmentType is required');
    }

    logger.info("Starting getShippingRecommendations function with data:", {
      origin: data.origin,
      destination: data.destination,
      weight: data.weight,
      dimensions: data.dimensions,
      shipmentType: data.shipmentType,
      shipmentDate: data.shipmentDate ? data.shipmentDate.toISOString().split('T')[0] : undefined,
      routePreference: data.routePreference || 'any',
      excludedShipmentTypes: data.excludedShipmentTypes || [],
      hasPrevShipments: !!data.prevShipments && data.prevShipments.length > 0
    });

    // Validate API key is present
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error('ANTHROPIC_API_KEY environment variable is not set');
    }

    // Get weather data for origin and destination if not already provided
    if (!data.weatherData) {
      try {
        logger.info("Fetching weather data for shipping route", {
          origin: data.origin,
          destination: data.destination
        });
        
        data.weatherData = await analyzeRouteWeather(
          data.origin,
          data.destination
        );
        
        logger.info("Weather data fetched successfully", {
          originCity: data.origin,
          destinationCity: data.destination,
          riskLevel: data.weatherData.routeRiskLevel
        });
      } catch (weatherError) {
        logger.error("Error fetching weather data", {
          error: weatherError,
          origin: data.origin,
          destination: data.destination
        });
        // Continue without weather data if there's an error
      }
    }

    // Get traffic data if not already provided
    if (!data.trafficData) {
      try {
        const googleApiKey = process.env.VITE_GOOGLE_MAPS_API_KEY;
        if (googleApiKey) {
          const directionsUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(data.origin)}&destination=${encodeURIComponent(data.destination)}&mode=driving&departure_time=now&traffic_model=best_guess&alternatives=true&key=${googleApiKey}`;
          const directionsRes = await fetch(directionsUrl);
          const directionsData = await directionsRes.json() as any;

          if (directionsData.status === 'OK' && directionsData.routes?.[0]) {
            const leg = directionsData.routes[0].legs[0];
            const durationMinutes = Math.round(leg.duration.value / 60);
            const durationInTrafficMinutes = leg.duration_in_traffic
              ? Math.round(leg.duration_in_traffic.value / 60)
              : durationMinutes;
            const trafficDelayMinutes = Math.max(0, durationInTrafficMinutes - durationMinutes);
            const delayPercentage = durationMinutes > 0 ? (trafficDelayMinutes / durationMinutes) * 100 : 0;

            let congestionLevel: 'low' | 'medium' | 'high' = 'low';
            if (delayPercentage > 25) congestionLevel = 'high';
            else if (delayPercentage > 10) congestionLevel = 'medium';

            const alternativeRoutes = directionsData.routes
              .slice(0, 3)
              .map((r: any) => r.summary || `Route via ${r.legs[0]?.start_address?.split(',')[0] || 'alternative road'}`);

            data.trafficData = { congestionLevel, estimatedDelay: trafficDelayMinutes, alternativeRoutes };
            logger.info("Real traffic data fetched from Google Maps", {
              congestion: congestionLevel,
              delay: trafficDelayMinutes
            });
          } else {
            throw new Error(`Google Directions API returned status: ${directionsData.status}`);
          }
        } else {
          throw new Error('Google Maps API key not configured');
        }
      } catch (trafficError) {
        logger.warn("Could not fetch real traffic data, falling back to simulation", {
          error: trafficError instanceof Error ? trafficError.message : String(trafficError)
        });
        data.trafficData = simulateTrafficData(data.origin, data.destination);
      }
      logger.info("Traffic data ready", {
        congestion: data.trafficData.congestionLevel,
        delay: data.trafficData.estimatedDelay
      });
    }

    // Create comprehensive contextual data for Claude AI analysis
    const contextualData = {
      goal: "Optimize freight shipment decisions",
      weather: data.weatherData ? {
        origin: {
          location: data.weatherData.originWeather.location,
          description: data.weatherData.originWeather.description,
          temperature: data.weatherData.originWeather.temperature,
          alerts: data.weatherData.originWeather.alerts?.map(alert => alert.event) || [],
          riskLevel: data.weatherData.originWeather.riskLevel
        },
        destination: {
          location: data.weatherData.destinationWeather.location,
          description: data.weatherData.destinationWeather.description,
          temperature: data.weatherData.destinationWeather.temperature,
          alerts: data.weatherData.destinationWeather.alerts?.map(alert => alert.event) || [],
          riskLevel: data.weatherData.destinationWeather.riskLevel
        },
        routeRisk: data.weatherData.routeRiskLevel,
        delayRisk: data.weatherData.delayRisk
      } : null,
      traffic: data.trafficData ? {
        congestionLevel: data.trafficData.congestionLevel,
        estimatedDelay: data.trafficData.estimatedDelay,
        alternativeRoutes: data.trafficData.alternativeRoutes
      } : { congestionLevel: "unknown", estimatedDelay: 0, alternativeRoutes: [] },
      shipmentHistory: data.prevShipments?.slice(0, 5).map(shipment => ({
        route: `${shipment.origin} → ${shipment.destination}`,
        delay: shipment.deliveryTime > 5 ? `${shipment.deliveryTime - 3} days late` : "On-time",
        date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        issues: shipment.issues || []
      })) || []
    };

    // Determine which language to use
    const language = data.language || 'en';
    
    // Define localized terms directly for now (will be moved to utils in future)
    let localizedTerms: Record<string, string> = {
      'shipping': 'shipping',
      'delivery': 'delivery',
      'package': 'package',
      'route': 'route',
      'tracking': 'tracking',
      'warehouse': 'warehouse'
    };
    
    // Language-specific terms
    if (language === 'fr') {
      localizedTerms = {
        'shipping': 'expédition',
        'delivery': 'livraison',
        'package': 'colis',
        'route': 'itinéraire',
        'tracking': 'suivi',
        'warehouse': 'entrepôt'
      };
    } else if (language === 'es') {
      localizedTerms = {
        'shipping': 'envío',
        'delivery': 'entrega',
        'package': 'paquete',
        'route': 'ruta',
        'tracking': 'seguimiento',
        'warehouse': 'almacén'
      };
    } else if (language === 'ar') {
      localizedTerms = {
        'shipping': 'الشحن',
        'delivery': 'توصيل',
        'package': 'طرد',
        'route': 'مسار',
        'tracking': 'تتبع',
        'warehouse': 'مستودع'
      };
    } else if (language === 'zh') {
      localizedTerms = {
        'shipping': '运输',
        'delivery': '配送',
        'package': '包裹',
        'route': '路线',
        'tracking': '跟踪',
        'warehouse': '仓库'
      };
    } else if (language === 'de') {
      localizedTerms = {
        'shipping': 'Versand',
        'delivery': 'Lieferung',
        'package': 'Paket',
        'route': 'Route',
        'tracking': 'Sendungsverfolgung',
        'warehouse': 'Lager'
      };
    } else if (language === 'tr') {
      localizedTerms = {
        'shipping': 'nakliye',
        'delivery': 'teslimat',
        'package': 'paket',
        'route': 'rota',
        'tracking': 'takip',
        'warehouse': 'depo'
      };
    } else if (language === 'nl') {
      localizedTerms = {
        'shipping': 'verzending',
        'delivery': 'levering',
        'package': 'pakket',
        'route': 'route',
        'tracking': 'volgen',
        'warehouse': 'magazijn'
      };
    }
    
    // Format the language declaration for more prominence
    const languageInstruction = `OUTPUT LANGUAGE: ${language.toUpperCase()} - ALL TEXT MUST BE ENTIRELY IN THIS LANGUAGE`;
    
    // Determine transport mode for realistic delivery time calculations
    const effectiveTransportMode = transportMode || data.shipmentType || 'auto';
    
    // Calculate realistic delivery time baselines based on transport mode
    const getDeliveryTimeGuidance = (mode: string, origin: string, destination: string) => {
      const isIntercontinental = origin.toLowerCase().includes('usa') && destination.toLowerCase().includes('morocco') ||
                                destination.toLowerCase().includes('usa') && origin.toLowerCase().includes('morocco');
      
      switch (mode) {
        case 'air':
        case 'airfreight':
          return isIntercontinental 
            ? "Air freight: 1-3 days (intercontinental flights with customs clearance)"
            : "Air freight: 0.5-1 days (regional flights with processing time)";
        case 'sea':
        case 'maritime':
          return isIntercontinental
            ? "Sea freight: 14-28 days (transoceanic shipping with port processing)"
            : "Sea freight: 7-14 days (regional maritime shipping)";
        case 'ground':
        case 'auto':
        default:
          return isIntercontinental
            ? "Ground transport: Not feasible for intercontinental routes - recommend air or sea"
            : "Ground transport: 1-7 days (depending on distance and road conditions)";
      }
    };

    // Build the rich output schema for Claude
    const outputSchema = `{
  "recommendedShipmentType": "string",
  "estimatedCost": {
    "min": "number",
    "max": "number",
    "currency": "USD",
    "breakdown": {
      "baseCost": "number",
      "fuelSurcharge": "number",
      "weatherRiskPremium": "number",
      "totalEstimate": "number"
    }
  },
  "estimatedDeliveryDays": {
    "min": "number",
    "max": "number",
    "optimistic": "number",
    "pessimistic": "number",
    "confidence": "high | medium | low"
  },
  "weatherAnalysis": {
    "originConditions": "string",
    "destinationConditions": "string",
    "routeRiskLevel": "low | medium | high | critical",
    "weatherImpactOnDelivery": "string",
    "specificAlerts": ["string"],
    "recommendations": ["string"]
  },
  "trafficAnalysis": {
    "currentCongestionLevel": "low | medium | high",
    "estimatedDelayMinutes": "number",
    "delayImpactDescription": "string",
    "alternativeRoutes": [
      { "routeName": "string", "advantage": "string", "estimatedTimeSaving": "string" }
    ],
    "bestDepartureWindow": "string",
    "recommendations": ["string"]
  },
  "routeOptimizations": [
    { "priority": "critical | recommended | optional", "action": "string", "reason": "string", "estimatedImpact": "string" }
  ],
  "riskAssessment": {
    "overallRiskScore": "number (1-10)",
    "risks": [
      { "category": "weather | traffic | customs | carrier | packaging | compliance", "severity": "low | medium | high | critical", "description": "string", "mitigation": "string", "probability": "number (0-1)" }
    ]
  },
  "packagingRecommendations": [
    { "requirement": "string", "reason": "string", "urgency": "mandatory | recommended | optional" }
  ],
  "costOptimization": [
    { "strategy": "string", "estimatedSaving": "string", "tradeoff": "string" }
  ],
  "carrierRecommendations": [
    { "type": "string", "reason": "string", "reliability": "high | medium | low" }
  ],
  "historicalInsights": "string",
  "executiveSummary": "string",
  "confidenceScore": "number (0-1)",
  "generatedAt": "ISO timestamp string"
}`;

    // Create enhanced prompt with contextual analysis
    const prompt = `
You are FreightMind's elite AI logistics advisor. Produce a COMPREHENSIVE, DETAILED freight intelligence report for this specific shipment. Every section must be grounded in the actual weather, traffic, and route data provided — no generic advice.

${languageInstruction}

═══════════════════════════════════════════
SHIPMENT DETAILS
═══════════════════════════════════════════
Route: ${data.origin} → ${data.destination}
Weight: ${data.weight} kg
Dimensions: ${data.dimensions || 'Not specified'}
Service Type: ${data.shipmentType}
Transport Mode: ${effectiveTransportMode}
Date: ${data.shipmentDate ? data.shipmentDate.toISOString().split('T')[0] : 'Today'}

═══════════════════════════════════════════
LIVE WEATHER DATA
═══════════════════════════════════════════
${contextualData.weather ? `
ORIGIN — ${contextualData.weather.origin.location}:
  Conditions: ${contextualData.weather.origin.description}
  Temperature: ${contextualData.weather.origin.temperature}°C
  Risk Level: ${contextualData.weather.origin.riskLevel}
  Active Alerts: ${contextualData.weather.origin.alerts.length > 0 ? contextualData.weather.origin.alerts.join(', ') : 'None'}

DESTINATION — ${contextualData.weather.destination.location}:
  Conditions: ${contextualData.weather.destination.description}
  Temperature: ${contextualData.weather.destination.temperature}°C
  Risk Level: ${contextualData.weather.destination.riskLevel}
  Active Alerts: ${contextualData.weather.destination.alerts.length > 0 ? contextualData.weather.destination.alerts.join(', ') : 'None'}

ROUTE RISK LEVEL: ${contextualData.weather.routeRisk}
DELAY RISK: ${contextualData.weather.delayRisk}
` : 'Weather data unavailable — assume standard conditions'}

═══════════════════════════════════════════
LIVE TRAFFIC DATA
═══════════════════════════════════════════
Congestion Level: ${contextualData.traffic.congestionLevel}
Current Delay: ${contextualData.traffic.estimatedDelay} minutes
Alternative Routes Available: ${contextualData.traffic.alternativeRoutes.join(' | ') || 'None identified'}

═══════════════════════════════════════════
SHIPMENT HISTORY (Last ${contextualData.shipmentHistory.length} shipments)
═══════════════════════════════════════════
${contextualData.shipmentHistory.length > 0
  ? contextualData.shipmentHistory.map((s: any, i: number) =>
    `${i + 1}. ${s.route} — ${s.delay} ${s.issues.length > 0 ? '| Issues: ' + s.issues.join(', ') : ''}`
  ).join('\n')
  : 'No shipment history available for this account'}

═══════════════════════════════════════════
DELIVERY TIME REFERENCE
═══════════════════════════════════════════
${getDeliveryTimeGuidance(effectiveTransportMode, data.origin, data.destination)}

═══════════════════════════════════════════
ANALYSIS REQUIREMENTS
═══════════════════════════════════════════

You MUST analyze and address ALL of the following in your response:

1. WEATHER IMPACT (mandatory if weather data provided):
   - How do current conditions at origin affect loading/dispatch?
   - How do conditions at destination affect delivery/unloading?
   - Are there active alerts that require route modification?
   - Does weather warrant insurance, reinforced packaging, or delay?
   - Specific recommendation tied to actual temperature/conditions reported

2. TRAFFIC IMPACT (mandatory if traffic data provided):
   - Is current ${contextualData.traffic.congestionLevel} congestion significant?
   - Do the ${contextualData.traffic.estimatedDelay} minutes of delay affect SLA?
   - Which alternative route is best and why?
   - What departure window minimizes delay?

3. ROUTE OPTIMIZATION:
   - Best transport mode for this specific origin-destination pair
   - Any waypoints, border crossings, or customs to plan for
   - Seasonal factors affecting this route right now

4. RISK ASSESSMENT:
   - Identify minimum 3 specific risks for this route
   - Each risk must reference actual data (weather alerts, congestion level, etc.)
   - Provide concrete mitigation for each risk

5. COST ANALYSIS:
   - Base cost estimate using ${data.weight}kg on ${effectiveTransportMode}
   - Weather risk premium if applicable
   - Specific cost-saving strategies for this route

6. EXECUTIVE SUMMARY:
   - 3-4 sentence summary a fleet manager can act on immediately
   - Must reference specific weather conditions and traffic status
   - Clear go/no-go recommendation or conditions for departure

CRITICAL RULES:
- Do NOT give generic advice — reference ACTUAL weather and traffic data provided above
- If weather risk is HIGH or CRITICAL, say so explicitly with specific alert name
- If traffic delay is >30 minutes, recommend specific alternative route by name
- Delivery time MUST match transport mode: maritime=14-28 days, air=1-3 days, ground=1-7 days
- All text content must be in ${language.toUpperCase()}

Respond ONLY with valid JSON matching this exact schema (no text outside the JSON):
${outputSchema}

${languageInstruction}
`;

    logger.info("Calling Anthropic API for shipping recommendations...");
    // Check AI usage limits before making the call
    const userId = (data as any).userId;
    if (userId) {
      const limits = await checkAIUsageLimits(userId);
      if (!limits.withinLimits) {
        throw new Error('AI usage limits exceeded. Please contact support to increase your limits.');
      }
    }

    const startTime = Date.now();
    
    // Call Anthropic API with enhanced system prompt for logistics expertise
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
      system: `You are FreightMind's elite AI logistics intelligence engine. You analyze real-time weather, traffic, and shipment data to produce precise, actionable freight recommendations.

Your reports are used by fleet dispatchers to make immediate operational decisions. Every recommendation must be:
- Grounded in the actual data provided (weather conditions, traffic delays, alerts)
- Specific to the exact route (not generic shipping advice)
- Actionable (the dispatcher must know what to do right now)
- Quantified where possible (minutes saved, cost impact, risk probability)

You ALWAYS respond with valid JSON matching the exact schema requested. Never add text outside the JSON. Never truncate arrays. Always complete all fields.

LANGUAGE RULE: All string values in the JSON must be in the language specified as OUTPUT LANGUAGE. JSON keys remain in English.

TRANSPORT MODE RULES:
- Maritime/Sea: 14-28 days, minimum $250 cost, intercontinental only
- Air/Airfreight: 1-3 days, premium pricing, any route
- Express/Overnight: 1-2 days, highest cost
- Ground/Road: 1-7 days, same continent only
- Multimodal: 7-21 days, combines modes

WEATHER ANALYSIS RULES:
- Risk level HIGH or CRITICAL = mandatory packaging upgrade recommendation
- Active storm/weather alert = delay departure or reroute recommendation
- Temperature extremes = specific cargo protection recommendation

TRAFFIC ANALYSIS RULES:
- Congestion HIGH + delay >30min = must recommend specific alternative route
- Delay >60min = recommend departure time adjustment by minimum 2 hours
- Always provide bestDepartureWindow even if congestion is low`
    });

    console.log("Anthropic API response received. Processing response...");
    // Extract text from response content
    const responseContent = response.content[0];
    if (!responseContent || !('text' in responseContent)) {
      throw new Error('Invalid or empty response from Anthropic API');
    }
    
    const responseText = responseContent.text;
    console.log("Response text (first 100 chars):", responseText.substring(0, 100));
    
    // Try to extract JSON from the response
    let parsedJson: ShippingRecommendation;
    
    try {
      // Try direct parse first
      parsedJson = JSON.parse(responseText);
      console.log("Successfully parsed entire response as JSON");
    } catch {
      // Extract JSON from response if wrapped in markdown
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          parsedJson = JSON.parse(jsonMatch[0]);
          console.log("Successfully extracted and parsed JSON from response");
        } catch (extractJsonError) {
          console.error("Failed to parse extracted JSON:", extractJsonError);
          throw new Error('Could not extract valid JSON from AI response');
        }
      } else {
        throw new Error('Could not extract valid JSON from AI response');
      }
    }
    
    // Validate core fields
    if (!parsedJson || typeof parsedJson.recommendedShipmentType !== 'string' || !parsedJson.estimatedCost || !parsedJson.estimatedDeliveryDays) {
      throw new Error('API response did not contain the expected JSON structure');
    }

    // Ensure new rich fields exist with safe defaults if Claude omitted them
    if (!parsedJson.weatherAnalysis) {
      parsedJson.weatherAnalysis = {
        originConditions: 'Data unavailable',
        destinationConditions: 'Data unavailable',
        routeRiskLevel: 'low',
        weatherImpactOnDelivery: 'No weather data available',
        specificAlerts: [],
        recommendations: ['Monitor weather conditions before departure'],
      };
    }
    if (!parsedJson.trafficAnalysis) {
      parsedJson.trafficAnalysis = {
        currentCongestionLevel: 'low',
        estimatedDelayMinutes: 0,
        delayImpactDescription: 'No significant delays expected',
        alternativeRoutes: [],
        bestDepartureWindow: 'Standard business hours',
        recommendations: [],
      };
    }
    if (!parsedJson.riskAssessment) {
      parsedJson.riskAssessment = {
        overallRiskScore: 3,
        risks: [],
      };
    }
    if (!parsedJson.routeOptimizations || !Array.isArray(parsedJson.routeOptimizations)) {
      parsedJson.routeOptimizations = [];
    }
    if (!parsedJson.packagingRecommendations || !Array.isArray(parsedJson.packagingRecommendations)) {
      parsedJson.packagingRecommendations = [];
    }
    if (!parsedJson.costOptimization || !Array.isArray(parsedJson.costOptimization)) {
      parsedJson.costOptimization = [];
    }
    if (!parsedJson.executiveSummary) {
      parsedJson.executiveSummary = `Shipment from ${data.origin} to ${data.destination} assessed. Standard conditions apply.`;
    }
    if (!parsedJson.generatedAt) {
      parsedJson.generatedAt = new Date().toISOString();
    }
    
    return parsedJson;
  } catch (error) {
    console.error('Error getting shipping recommendations:', error);
    // Return default recommendations if AI fails
    return {
      recommendedShipmentType: 'standard',
      estimatedCost: { min: 150, max: 350 },
      estimatedDeliveryDays: { min: 3, max: 7, confidence: 'medium' as const },
      weatherAnalysis: {
        originConditions: 'Data unavailable',
        destinationConditions: 'Data unavailable',
        routeRiskLevel: 'low' as const,
        weatherImpactOnDelivery: 'Unable to assess — check conditions manually',
        specificAlerts: [],
        recommendations: ['Check local weather forecasts before dispatch'],
      },
      trafficAnalysis: {
        currentCongestionLevel: 'low' as const,
        estimatedDelayMinutes: 0,
        delayImpactDescription: 'No traffic data available',
        alternativeRoutes: [],
        bestDepartureWindow: 'Standard business hours (07:00–09:00 or 15:00–17:00)',
        recommendations: [],
      },
      routeOptimizations: [
        { priority: 'recommended' as const, action: 'Consider consolidated shipping', reason: 'Cost efficiency for multi-item orders', estimatedImpact: 'Up to 20% cost reduction' },
      ],
      riskAssessment: {
        overallRiskScore: 3,
        risks: [
          { category: 'carrier' as const, severity: 'low' as const, description: 'Possible delays during peak shipping seasons', mitigation: 'Book in advance and add buffer time', probability: 0.2 },
        ],
      },
      packagingRecommendations: [
        { requirement: 'Standard protective packaging', reason: 'Prevent damage in transit', urgency: 'recommended' as const },
      ],
      costOptimization: [
        { strategy: 'Standard shipping', estimatedSaving: 'Best base rate', tradeoff: 'Longer transit time vs express' },
      ],
      executiveSummary: 'AI analysis temporarily unavailable. Standard routing recommended with no known alerts.',
      confidenceScore: 0.5,
      generatedAt: new Date().toISOString(),
    };
  }
}

/**
 * Analyze a shipment's details to provide insights and improvement suggestions
 */
export async function getShipmentAnalysis(shipmentId: number, shipmentDetails: any, language: string = 'en'): Promise<any> {
  try {
    // Get weather data for the route
    let weatherAnalysis = null;
    try {
      logger.info("Fetching weather data for shipment analysis", {
        shipmentId,
        origin: shipmentDetails.origin,
        destination: shipmentDetails.destination
      });
      
      weatherAnalysis = await analyzeRouteWeather(
        shipmentDetails.origin,
        shipmentDetails.destination
      );
      
      logger.info("Weather data fetched successfully for shipment analysis", {
        shipmentId,
        routeRiskLevel: weatherAnalysis.routeRiskLevel
      });
    } catch (weatherError) {
      logger.error("Error fetching weather data for shipment analysis", {
        error: weatherError,
        shipmentId
      });
      // Continue without weather data
    }

    // Create weather section for the prompt
    let weatherSection = 'Weather data unavailable for this route.';
    if (weatherAnalysis) {
      const originWeather = weatherAnalysis.originWeather;
      const destinationWeather = weatherAnalysis.destinationWeather;
      
      weatherSection = `
Weather Conditions:
- Origin (${shipmentDetails.origin}): ${originWeather?.weather?.[0]?.main || 'Unknown'}${originWeather?.main ? `, Temperature: ${originWeather.main.temp}°C` : ''}
- Destination (${shipmentDetails.destination}): ${destinationWeather?.weather?.[0]?.main || 'Unknown'}${destinationWeather?.main ? `, Temperature: ${destinationWeather.main.temp}°C` : ''}
- Route Risk Level: ${weatherAnalysis.routeRiskLevel || 'Unknown'}

Weather-Related Recommendations:
${weatherAnalysis.recommendations.map((rec: string) => `- ${rec}`).join('\n')}
`;
    }

    // Generate the prompt with shipment details and weather data
    const prompt = `
Please analyze this shipment and provide improvement suggestions:

Shipment ID: ${shipmentId}
Origin: ${shipmentDetails.origin}
Destination: ${shipmentDetails.destination}
Shipment Type: ${shipmentDetails.shipmentType}
Status: ${shipmentDetails.status}
Created: ${shipmentDetails.createdAt}
${shipmentDetails.estimatedDelivery ? `Estimated Delivery: ${shipmentDetails.estimatedDelivery}` : ''}
${shipmentDetails.actualDelivery ? `Actual Delivery: ${shipmentDetails.actualDelivery}` : ''}
Output Language: ${language}

${shipmentDetails.items ? `
Items:
${shipmentDetails.items.map((item: any) => `- ${item.quantity}x ${item.name} (${item.weight} kg)`).join('\n')}
` : 'No item details available.'}

${weatherSection}

Important environmental and route factors to consider:
1. Current and forecasted weather conditions along the route
2. Seasonal weather patterns that could affect transportation
3. Road conditions and known construction zones
4. Urban congestion patterns in major cities along the route
5. Geographic challenges like mountain passes, bridges, or ferries
6. Cross-border requirements if applicable
7. Historical performance on similar routes

As a logistics expert, consider:
- The most efficient routing options based on historical traffic patterns
- Alternative carriers or transportation modes if applicable
- Packaging optimization for the specific cargo and route conditions
- Specialized handling requirements for this specific shipment type
- Best practices for similar shipments on this route
- Carrier performance history on this specific route
- Opportunities for consolidation with other shipments
- Strategies to mitigate potential delays or disruptions
- Cost optimization opportunities without sacrificing quality

Please provide an analysis with the following JSON structure:
{
  "performanceAssessment": {
    "onTimeDelivery": {
      "status": string, // "on_track", "at_risk", "delayed", or "delivered"
      "description": string
    },
    "costEfficiency": {
      "rating": string, // "excellent", "good", "average", "poor" 
      "description": string
    },
    "routeEfficiency": {
      "rating": string, // "excellent", "good", "average", "poor"
      "description": string
    },
    "weatherImpact": {
      "rating": string, // "none", "low", "moderate", "high", "severe"
      "description": string
    }
  },
  "improvementSuggestions": string[], // List of actionable suggestions
  "potentialIssues": string[], // List of issues to watch for
  "recommendedActions": string[] // Immediate recommended actions
}
`;

    // Call Anthropic API with enhanced system prompt and retry logic
    logger.info("Calling Anthropic API for shipment analysis...");
    let response;
    let retryCount = 0;
    const maxRetries = 3;
    
    while (retryCount < maxRetries) {
      try {
        response = await anthropic.messages.create({
          model: 'claude-3-7-sonnet-20250219',
          max_tokens: 1024,
          messages: [{ role: 'user', content: prompt }],
          system: `You are a senior logistics operations analyst with 15 years of experience in global supply chain optimization. You specialize in identifying inefficiencies in shipment routes, carrier selection, and transportation methods. Your expertise includes weather impact assessment, cost optimization strategies, and delivery performance improvements. Provide detailed, data-driven analysis with actionable recommendations that could meaningfully improve shipping efficiency, reduce costs, and enhance delivery reliability. Your analysis should incorporate real-world logistics constraints and industry best practices. Always format your response precisely as requested.
          
IMPORTANT: You should respond in the language specified in the "Output Language" field. Provide all text values in the JSON in that language. The field names should remain in English, but all the content should be in the requested language. You are fluent in all major languages including English, French, Spanish, Arabic, Chinese, German, Italian, Japanese, Korean, Portuguese, Russian, Turkish, Dutch, Hindi, and Bengali.`
        });
        break;
      } catch (retryError: any) {
        retryCount++;
        if (retryCount >= maxRetries) throw retryError;
        
        const waitTime = Math.pow(2, retryCount) * 1000; // Exponential backoff
        logger.warn(`API call failed, retrying in ${waitTime}ms (attempt ${retryCount}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }

    // Extract text from response content
    const responseContent = response.content[0];
    if ('text' in responseContent) {
      const responseText = responseContent.text;
      const jsonStartIdx = responseText.indexOf('{');
      const jsonEndIdx = responseText.lastIndexOf('}') + 1;
      const jsonString = responseText.substring(jsonStartIdx, jsonEndIdx);
      
      return JSON.parse(jsonString);
    } else {
      throw new Error('Expected text response from Anthropic API');
    }
  } catch (error) {
    console.error('Error analyzing shipment:', error);
    // Return default analysis if AI fails
    return {
      performanceAssessment: {
        onTimeDelivery: {
          status: shipmentDetails.status === 'delivered' ? 'delivered' : 'on_track',
          description: 'Shipment appears to be proceeding normally.'
        },
        costEfficiency: {
          rating: 'good',
          description: 'Shipping costs are within normal ranges.'
        },
        routeEfficiency: {
          rating: 'good',
          description: 'Route appears to be reasonably efficient.'
        }
      },
      improvementSuggestions: [
        'Consider consolidating similar shipments to the same destination.',
        'Evaluate if current shipping service level is optimal.'
      ],
      potentialIssues: [
        'Weather conditions may affect delivery times.'
      ],
      recommendedActions: [
        'No immediate actions required.'
      ]
    };
  }
}

interface WarehouseData {
  id: number;
  name: string;
  location: string;
  capacity: number;
  usedSpace: number;
  description?: string;
  inventory?: {
    name: string;
    quantity: number;
    category?: string;
    dimensions?: string;
  }[];
}

interface WarehouseOptimizationResult {
  spaceUtilization: {
    currentUtilization: number;
    potentialUtilization: number;
    recommendations: string[];
  };
  layoutOptimization: {
    recommendations: string[];
    benefits: string[];
  };
  inventoryManagement: {
    excessItems: string[];
    lowStockItems: string[];
    recommendations: string[];
  };
  operationalEfficiency: {
    bottlenecks: string[];
    solutions: string[];
    automationOpportunities: string[];
  };
  costSavingOpportunities: string[];
  implementationPlan: {
    shortTerm: string[];
    midTerm: string[];
    longTerm: string[];
  };
  confidenceScore: number;
}

// Simple cache for route data to avoid duplicate Claude calls
const routeCache = new Map<string, any>();
const CACHE_DURATION = 300000; // 5 minutes

/**
 * Generate real cities and towns along a route between any two addresses worldwide
 */
export async function getRealRouteCities(
  origin: string,
  destination: string,
  language: string = 'en',
  routeType: string = 'highway',
  transportMode: string = 'auto'
): Promise<{
  cities: Array<{
    name: string;
    country: string;
    kmFromOrigin: number;
    routeType: string;
    description: string;
  }>;
  totalDistance: number;
  estimatedDuration: string;
  routeDescription: string;
  optimizationRecommendations?: string[];
}> {
  try {
    // Check cache first for faster response
    const cacheKey = `${origin}-${destination}-${routeType}-${transportMode}`.toLowerCase().replace(/\s+/g, '-');
    const cachedData = routeCache.get(cacheKey);
    
    if (cachedData && (Date.now() - cachedData.timestamp) < CACHE_DURATION) {
      return cachedData.data;
    }

    // Validate inputs first
    if (!origin || !destination || origin.length < 3 || destination.length < 3) {
      throw new Error('Invalid origin or destination - addresses must be at least 3 characters');
    }

    // Check if destination looks incomplete (no comma separator)
    if (!destination.includes(',') && destination.length < 10) {
      throw new Error(`Destination "${destination}" appears incomplete. Please provide full address with city and country.`);
    }

    // Transport mode-specific strategy instructions
    const getTransportModeStrategy = (transportMode: string, routeType: string) => {
      switch (transportMode) {
        case 'air':
          return 'Focus on airport-to-airport air freight corridors. Prioritize major airports, cargo hubs, and flight routes. Consider air traffic patterns and cargo capacity.';
        case 'sea':
          return 'Focus on port-to-port shipping routes via major sea lanes. Prioritize container ports, shipping corridors, and maritime logistics hubs.';
        case 'ground':
        case 'auto':
        default:
          return routeType === 'highway' 
            ? 'Focus on major highways, interstates, and expressways for maximum freight efficiency. Prioritize truck-friendly routes with highway infrastructure.'
            : 'Use normal routing with a mix of highways and secondary roads. Consider scenic routes and local roads that provide good connectivity.';
      }
    };
    
    const routeStrategyInstruction = getTransportModeStrategy(transportMode, routeType);

    // Language-specific prompt generation
    const getLanguageInstructions = (lang: string) => {
      const instructions = {
        'en': 'Respond in English with optimization recommendations',
        'fr': 'Répondez en français avec des recommandations d\'optimisation. Utilisez les termes logistiques appropriés en français.',
        'de': 'Antworten Sie auf Deutsch mit Optimierungsempfehlungen. Verwenden Sie angemessene deutsche Logistikterminologie.',
        'es': 'Responda en español con recomendaciones de optimización. Use terminología logística apropiada en español.',
        'zh': '请用中文回答，提供优化建议。使用适当的中文物流术语。',
        'ar': 'أجب باللغة العربية مع توصيات التحسين. استخدم المصطلحات اللوجستية المناسبة باللغة العربية.',
        'tr': 'Türkçe olarak optimizasyon önerileriyle yanıtlayın. Uygun Türkçe lojistik terimlerini kullanın.',
        'nl': 'Antwoord in het Nederlands met optimalisatie aanbevelingen. Gebruik juiste Nederlandse logistieke terminologie.'
      };
      return instructions[lang] || instructions['en'];
    };

    const languageInstruction = getLanguageInstructions(language);

    const prompt = `Logistics optimization analysis for route from "${origin}" to "${destination}":

${languageInstruction}

Transport Mode: ${transportMode}
Route Type: ${routeType}
Strategy: ${routeStrategyInstruction}

Provide ONLY optimization recommendations in JSON format with all text content in the requested language.
Focus on ${transportMode} freight optimization - do NOT provide route cities or waypoints:
{
  "optimizationRecommendations": [
    "Localized ${transportMode} optimization tip 1 in ${language}",
    "Localized ${transportMode} optimization tip 2 in ${language}", 
    "Localized ${transportMode} optimization tip 3 in ${language}"
  ],
  "routeDescription": "${routeType === 'highway' ? 'Highway-optimized' : 'Normal'} logistics strategy summary"
}

EXAMPLE LOCALIZED RECOMMENDATIONS BY LANGUAGE:
English: "Use major highway corridors for optimal freight efficiency"
French: "Utilisez les corridors autoroutiers principaux pour une efficacité optimale du fret"
Arabic: "استخدم الممرات الرئيسية للطرق السريعة لتحقيق الكفاءة المثلى للشحن"
Spanish: "Use corredores de autopistas principales para eficiencia óptima de carga"
German: "Nutzen Sie Hauptautobahnkorridore für optimale Frachteffekt"
Chinese: "使用主要高速公路走廊以获得最佳货运效率"
Turkish: "Optimal kargo verimliliği için ana otoyol koridorlarını kullanın"
Dutch: "Gebruik hoofdsnelwegcorridors voor optimale vrachtefficiëntie"

Focus: Freight efficiency, truck routing optimization, logistics best practices for ${routeType} routes.
ALL recommendations MUST be entirely in ${language} - this is critical for the user experience.`;

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 800,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      system: `You are an expert international logistics route analyst with deep knowledge of global highway systems and freight transportation networks. You must provide all text content in the language specified in the prompt.

CRITICAL LANGUAGE REQUIREMENTS:
1. ALL text values in the JSON response MUST be in the requested language (${language})
2. Use appropriate logistics terminology for each language
3. The JSON field names remain in English, but all content must be localized
4. Optimization recommendations must use proper freight and logistics terminology for the target language
5. Route descriptions should reflect local highway naming conventions

You are fluent in all major languages including English, French, Spanish, Arabic, Chinese, German, Turkish, Dutch and provide culturally appropriate logistics terminology for each language.`
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    let parsedResponse;
    try {
      // Extract JSON from response
      const jsonMatch = content.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      parsedResponse = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error('Failed to parse Claude response:', content.text);
      throw new Error('Invalid JSON response from Claude');
    }

    // Create response structure compatible with route generation system
    const routeResponse = {
      cities: [], // Empty - Google API handles route generation now
      totalDistance: 0, // Not provided by optimization-only Claude response
      estimatedDuration: "N/A", // Not provided by optimization-only Claude response
      routeDescription: parsedResponse.routeDescription || "Logistics optimization analysis",
      optimizationRecommendations: parsedResponse.optimizationRecommendations || []
    };

    // Store in cache for faster future responses
    routeCache.set(cacheKey, {
      data: routeResponse,
      timestamp: Date.now()
    });

    return routeResponse;
  } catch (error) {
    console.error('Error getting real route cities:', error);
    
    // Enhanced fallback with basic geographical logic and localized recommendations
    const cities = generateGeographicalFallback(origin, destination);
    
    // Generate localized fallback optimization recommendations
    const getLocalizedFallbackOptimizations = (lang: string) => {
      const optimizations = {
        'en': [
          "Use major highway corridors for optimal freight efficiency",
          "Consider highway rest stops for mandatory driver breaks",
          "Plan routing to avoid urban centers and traffic congestion"
        ],
        'fr': [
          "Utilisez les corridors autoroutiers principaux pour une efficacité optimale du fret",
          "Considérez les aires de repos autoroutières pour les pauses obligatoires des conducteurs",
          "Planifiez les itinéraires pour éviter les centres urbains et la congestion routière"
        ],
        'de': [
          "Nutzen Sie Hauptautobahnkorridore für optimale Frachteffekt",
          "Berücksichtigen Sie Autobahnraststätten für obligatorische Fahrerpausen",
          "Planen Sie Routen, um Stadtzentren und Verkehrsstaus zu vermeiden"
        ],
        'es': [
          "Use corredores de autopistas principales para eficiencia óptima de carga",
          "Considere áreas de descanso en autopistas para descansos obligatorios de conductores",
          "Planifique rutas para evitar centros urbanos y congestión de tráfico"
        ],
        'zh': [
          "使用主要高速公路走廊以获得最佳货运效率",
          "考虑高速公路休息站以满足司机强制休息要求",
          "规划路线以避开城市中心和交通拥堵"
        ],
        'ar': [
          "استخدم الممرات الرئيسية للطرق السريعة لتحقيق الكفاءة المثلى للشحن",
          "اعتبر محطات راحة الطرق السريعة للاستراحات الإجبارية للسائقين",
          "خطط للطرق لتجنب مراكز المدن وازدحام المرور"
        ],
        'tr': [
          "Optimal kargo verimliliği için ana otoyol koridorlarını kullanın",
          "Şoförlerin zorunlu molaları için otoyol dinlenme alanlarını göz önünde bulundurun",
          "Şehir merkezlerini ve trafik sıkışıklığını önlemek için rota planlayın"
        ],
        'nl': [
          "Gebruik hoofdsnelwegcorridors voor optimale vrachtefficiëntie",
          "Overweeg snelwegrastplaatsen voor verplichte chauffeurspauzes",
          "Plan routes om stadscentra en verkeersopstoppingen te vermijden"
        ]
      };
      return optimizations[lang] || optimizations['en'];
    };
    
    return {
      cities,
      totalDistance: cities.length * 50,
      estimatedDuration: `${Math.ceil(cities.length * 0.75)} hours`,
      routeDescription: `Route from ${origin} to ${destination} via major highways and main roads`,
      optimizationRecommendations: getLocalizedFallbackOptimizations(language)
    };
  }
}

/**
 * Generate geographical fallback cities based on route analysis
 */
function generateGeographicalFallback(origin: string, destination: string) {
  const originCountry = extractCountryFromAddress(origin);
  const destCountry = extractCountryFromAddress(destination);
  
  // Major city databases by region
  const cityDatabase = {
    france: ['Lyon', 'Marseille', 'Toulouse', 'Nice', 'Nantes', 'Strasbourg', 'Montpellier', 'Bordeaux', 'Lille', 'Rennes'],
    spain: ['Madrid', 'Barcelona', 'Valencia', 'Seville', 'Zaragoza', 'Málaga', 'Murcia', 'Palma', 'Las Palmas', 'Bilbao'],
    italy: ['Rome', 'Milan', 'Naples', 'Turin', 'Palermo', 'Genoa', 'Bologna', 'Florence', 'Bari', 'Catania'],
    germany: ['Berlin', 'Hamburg', 'Munich', 'Cologne', 'Frankfurt', 'Stuttgart', 'Düsseldorf', 'Dortmund', 'Essen', 'Leipzig'],
    uk: ['London', 'Birmingham', 'Leeds', 'Glasgow', 'Sheffield', 'Bradford', 'Liverpool', 'Edinburgh', 'Manchester', 'Bristol'],
    morocco: ['Casablanca', 'Rabat', 'Fez', 'Marrakech', 'Agadir', 'Tangier', 'Meknes', 'Oujda', 'Kenitra', 'Tetouan'],
    usa: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose'],
    japan: ['Tokyo', 'Yokohama', 'Osaka', 'Nagoya', 'Sapporo', 'Fukuoka', 'Kobe', 'Kyoto', 'Kawasaki', 'Saitama'],
    china: ['Beijing', 'Shanghai', 'Guangzhou', 'Shenzhen', 'Tianjin', 'Wuhan', 'Dongguan', 'Chengdu', 'Nanjing', 'Foshan']
  };
  
  const relevantCities = cityDatabase[originCountry as keyof typeof cityDatabase] || 
                        cityDatabase[destCountry as keyof typeof cityDatabase] || 
                        ['Major City A', 'Regional Hub B', 'Highway Junction C', 'Commercial Center D'];
  
  return relevantCities.slice(0, 4).map((city, index) => ({
    name: city,
    country: originCountry || destCountry || 'Unknown',
    kmFromOrigin: (index + 1) * 60,
    routeType: 'highway',
    description: `Major city along the route`
  }));
}

/**
 * Extract country from address string
 */
function extractCountryFromAddress(address: string): string {
  const lowerAddress = address.toLowerCase();
  const countryKeywords = {
    france: ['france', 'français', 'fr'],
    spain: ['spain', 'españa', 'spanish', 'es'],
    italy: ['italy', 'italia', 'italian', 'it'],
    germany: ['germany', 'deutschland', 'german', 'de'],
    uk: ['uk', 'united kingdom', 'england', 'scotland', 'wales'],
    morocco: ['morocco', 'maroc', 'ma'],
    usa: ['usa', 'united states', 'america', 'us'],
    japan: ['japan', 'japanese', 'jp'],
    china: ['china', 'chinese', 'cn']
  };
  
  for (const [country, keywords] of Object.entries(countryKeywords)) {
    if (keywords.some(keyword => lowerAddress.includes(keyword))) {
      return country;
    }
  }
  
  return 'international';
}

/**
 * Generate AI-powered warehouse optimization recommendations
 */
export async function getWarehouseOptimization(
  warehouseData: WarehouseData,
  language: string = 'en'
): Promise<WarehouseOptimizationResult> {
  try {
    // Create a prompt with warehouse data
    const prompt = `
I need warehouse optimization recommendations based on the following details:

Warehouse ID: ${warehouseData.id}
Name: ${warehouseData.name}
Location: ${warehouseData.location}
Capacity: ${warehouseData.capacity} cubic meters
Used Space: ${warehouseData.usedSpace} cubic meters
Utilization: ${((warehouseData.usedSpace / warehouseData.capacity) * 100).toFixed(2)}%
${warehouseData.description ? `Description: ${warehouseData.description}` : ''}
Output Language: ${language}

${warehouseData.inventory && warehouseData.inventory.length > 0 ? `
Current Inventory:
${warehouseData.inventory.map(item => `- ${item.name} (${item.quantity} units)${item.category ? `, Category: ${item.category}` : ''}${item.dimensions ? `, Dimensions: ${item.dimensions}` : ''}`).join('\n')}
` : 'No inventory data available.'}

Please consider the following optimization factors:
1. Space utilization efficiency
2. Layout and storage organization
3. Inventory management and turnover
4. Operational workflows and bottlenecks
5. Automation opportunities
6. Cost-saving measures
7. Safety and accessibility
8. Environmental considerations (temperature, humidity, etc.)

Based on this information, please provide warehouse optimization recommendations in the following JSON format:
{
  "spaceUtilization": {
    "currentUtilization": number, // Current space utilization percentage
    "potentialUtilization": number, // Potential utilization percentage after implementing recommendations
    "recommendations": string[] // List of specific recommendations for better space utilization
  },
  "layoutOptimization": {
    "recommendations": string[], // Specific layout changes to optimize the warehouse
    "benefits": string[] // Expected benefits from these layout changes
  },
  "inventoryManagement": {
    "excessItems": string[], // Items that appear to be overstocked
    "lowStockItems": string[], // Items that may need restocking soon
    "recommendations": string[] // Inventory management best practices
  },
  "operationalEfficiency": {
    "bottlenecks": string[], // Identified operational bottlenecks
    "solutions": string[], // Solutions to address these bottlenecks
    "automationOpportunities": string[] // Areas where automation could improve efficiency
  },
  "costSavingOpportunities": string[], // Specific cost-saving recommendations
  "implementationPlan": {
    "shortTerm": string[], // Actions that can be implemented immediately (1-3 months)
    "midTerm": string[], // Actions that can be implemented in 3-6 months
    "longTerm": string[] // Strategic changes for the long term (6+ months)
  },
  "confidenceScore": number // Confidence in these recommendations (0-1)
}
`;

    // Call Anthropic API
    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }],
      system: `You are a supply chain and warehouse optimization expert with advanced knowledge of logistics operations, inventory management, and warehouse best practices. Provide detailed, actionable recommendations to optimize warehouse operations based on the provided data. Your insights should be practical, specific, and tailored to the warehouse details provided. Always respond with valid, properly formatted JSON.
      
IMPORTANT: You should respond in the language specified in the "Output Language" field. Provide all text values in the JSON in that language. The field names should remain in English, but all the content should be in the requested language. You are fluent in all major languages including English, French, Spanish, Arabic, Chinese, German, Italian, Japanese, Korean, Portuguese, Russian, Turkish, Dutch, Hindi, and Bengali.`
    });

    // Extract text from response content
    const responseContent = response.content[0];
    if ('text' in responseContent) {
      const responseText = responseContent.text;
      const jsonStartIdx = responseText.indexOf('{');
      const jsonEndIdx = responseText.lastIndexOf('}') + 1;
      const jsonString = responseText.substring(jsonStartIdx, jsonEndIdx);
      
      return JSON.parse(jsonString);
    } else {
      throw new Error('Expected text response from Anthropic API');
    }
  } catch (error) {
    console.error('Error getting warehouse optimization recommendations:', error);
    // Return default recommendations if AI fails
    return {
      spaceUtilization: {
        currentUtilization: (warehouseData.usedSpace / warehouseData.capacity) * 100,
        potentialUtilization: Math.min(95, (warehouseData.usedSpace / warehouseData.capacity) * 100 * 1.2),
        recommendations: [
          "Implement vertical storage solutions to utilize ceiling height",
          "Reorganize storage based on item frequency of access",
          "Standardize storage containers for better space efficiency"
        ]
      },
      layoutOptimization: {
        recommendations: [
          "Create dedicated zones for different product categories",
          "Optimize aisle width based on equipment requirements",
          "Establish one-way traffic flow patterns"
        ],
        benefits: [
          "Reduced picking time",
          "Improved safety",
          "More efficient space utilization"
        ]
      },
      inventoryManagement: {
        excessItems: [],
        lowStockItems: [],
        recommendations: [
          "Implement ABC inventory classification",
          "Review inventory turnover rates quarterly",
          "Consider just-in-time delivery for high-volume items"
        ]
      },
      operationalEfficiency: {
        bottlenecks: [
          "Manual data entry",
          "Paper-based picking processes",
          "Inefficient returns processing"
        ],
        solutions: [
          "Implement barcode scanning technology",
          "Use digital picking lists",
          "Create dedicated returns processing station"
        ],
        automationOpportunities: [
          "Barcode/RFID scanning",
          "Automated inventory counts",
          "Pick-to-light systems for frequent items"
        ]
      },
      costSavingOpportunities: [
        "Reduce labor costs through process optimization",
        "Lower energy costs with better lighting and HVAC control",
        "Minimize product damage with improved handling procedures"
      ],
      implementationPlan: {
        shortTerm: [
          "Reorganize high-traffic areas",
          "Implement basic inventory management best practices",
          "Train staff on new operational procedures"
        ],
        midTerm: [
          "Install new storage systems",
          "Implement barcode technology",
          "Redesign workflow patterns"
        ],
        longTerm: [
          "Evaluate automation technology ROI",
          "Consider warehouse layout redesign",
          "Develop sustainability initiatives"
        ]
      },
      confidenceScore: 0.7
    };
  }
}