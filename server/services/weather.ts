import axios from 'axios';
import logger from './logger';

export interface WeatherData {
  location: string;
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
  visibility: number;
  pressure: number;
  uvIndex?: number;
  alerts?: WeatherAlert[];
  riskLevel: 'low' | 'medium' | 'high';
}

export interface WeatherAlert {
  event: string;
  severity: string;
  description: string;
  start: string;
  end: string;
}

export interface ElevationWeatherData {
  elevation: number;
  temperature: number;
  windSpeed: number;
  visibility: number;
  elevationRisk: 'low' | 'medium' | 'high';
  mountainousConditions?: {
    passConditions: string;
    snowLineElevation?: number;
    temperatureLapse: number; // °C per 100m
  };
}

export interface TransportModeWeatherImpact {
  mode: 'air' | 'sea' | 'ground' | 'auto';
  weatherSensitivity: 'low' | 'medium' | 'high';
  specificRisks: string[];
  delayMultiplier: number; // Factor to multiply base delay risk
  recommendations: string[];
}

export interface RouteWeatherAnalysis {
  originWeather: WeatherData;
  destinationWeather: WeatherData;
  routeRiskLevel: 'low' | 'medium' | 'high';
  weatherRecommendations: string[];
  delayRisk: number; // 0-100 percentage
  elevationAnalysis?: {
    maxElevation: number;
    elevationWeather: ElevationWeatherData[];
    mountainPassRisks: string[];
  };
  transportModeImpact?: TransportModeWeatherImpact;
  routeSegmentWeather?: WeatherData[]; // Weather along route segments
}

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

if (!OPENWEATHER_API_KEY) {
  logger.error('OpenWeather API key not configured');
}

/**
 * Extract city name from complex address format
 */
function extractCityFromAddress(address: string): string {
  // Handle complex addresses like "6th Rd, Block F New Katarian Satellite Town, Rawalpindi, Pakistan"
  const parts = address.split(',').map(p => p.trim());
  
  // Look for recognizable city patterns
  if (parts.length >= 2) {
    // Try the second-to-last part (often the city)
    const cityCandidate = parts[parts.length - 2];
    if (cityCandidate && cityCandidate.length > 3 && !cityCandidate.match(/^\d+/)) {
      return cityCandidate;
    }
  }
  
  // Fallback to the first substantial part
  for (const part of parts) {
    if (part && part.length > 3 && !part.match(/^\d+/) && !part.includes('Rd') && !part.includes('St') && !part.includes('Ave')) {
      return part;
    }
  }
  
  return parts[0] || address;
}

/**
 * Extract main location from address
 */
function extractMainLocation(address: string): string {
  // Remove common address elements
  let cleaned = address
    .replace(/\d+\w*\s+(Rd|Road|St|Street|Ave|Avenue|Blvd|Boulevard)\b/gi, '')
    .replace(/Block\s+[A-Z0-9]+/gi, '')
    .replace(/Suite\s+\d+/gi, '')
    .replace(/Apt\s+\d+/gi, '')
    .replace(/Unit\s+\d+/gi, '')
    .trim();
    
  // Get the largest meaningful part
  const parts = cleaned.split(',').map(p => p.trim()).filter(p => p.length > 2);
  
  if (parts.length >= 2) {
    // Return the most likely city name (usually not the first part in complex addresses)
    return parts[Math.min(1, parts.length - 2)] || parts[0];
  }
  
  return parts[0] || address.split(',')[0].trim();
}


/**
 * Generate transport mode impact for fallback scenarios
 */
function generateTransportModeImpact(transportMode: 'air' | 'sea' | 'ground' | 'auto'): TransportModeWeatherImpact {
  const impactData = {
    air: {
      mode: 'air' as const,
      weatherSensitivity: 'high' as const,
      specificRisks: ['Turbulence', 'Visibility', 'Wind shear'],
      delayMultiplier: 1.5,
      recommendations: ['Monitor wind conditions', 'Check visibility forecasts']
    },
    sea: {
      mode: 'sea' as const,
      weatherSensitivity: 'medium' as const,
      specificRisks: ['Rough seas', 'High winds', 'Port closures'],
      delayMultiplier: 1.2,
      recommendations: ['Monitor sea conditions', 'Check port status']
    },
    ground: {
      mode: 'ground' as const,
      weatherSensitivity: 'medium' as const,
      specificRisks: ['Road conditions', 'Ice', 'Flooding'],
      delayMultiplier: 1.3,
      recommendations: ['Check road conditions', 'Monitor weather alerts']
    },
    auto: {
      mode: 'auto' as const,
      weatherSensitivity: 'medium' as const,
      specificRisks: ['Variable conditions', 'Multi-modal risks'],
      delayMultiplier: 1.25,
      recommendations: ['Flexible planning', 'Monitor all transport modes']
    }
  };
  
  return impactData[transportMode] || impactData.auto;
}

/**
 * Get current weather data for a location
 */
export async function getWeatherByLocationName(location: string): Promise<WeatherData> {
  try {
    if (!OPENWEATHER_API_KEY) {
      throw new Error('OpenWeather API key not configured');
    }

    // Enhanced validation for location parameter
    const trimmedLocation = location?.trim();
    if (!trimmedLocation || trimmedLocation.length < 3) {
      throw new Error(`Location "${location}" is too short. Minimum 3 characters required.`);
    }

    // Additional validation: reject single words under 3 characters or obvious incomplete entries
    if (trimmedLocation.length < 3 || /^[a-zA-Z]{1,2}$/.test(trimmedLocation)) {
      throw new Error(`Location "${location}" appears incomplete. Please provide a valid city name.`);
    }

    // Try multiple location formats for better API compatibility
    const locationFormats = [
      trimmedLocation, // Original format
      extractCityFromAddress(trimmedLocation), // Extract city name
      trimmedLocation.split(',')[0].trim(), // First part only
      trimmedLocation.split(',').slice(-1)[0].trim(), // Last part (often country)
      trimmedLocation.replace(/,\s*US$/, ''), // Remove US suffix
      trimmedLocation.replace(/,\s*USA$/, ''), // Remove USA suffix
      extractMainLocation(trimmedLocation), // Extract main location
    ].filter(loc => loc && loc.length >= 3); // Filter out short or empty results

    let response;
    let lastError;

    for (const locationFormat of locationFormats) {
      try {
        response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
          params: {
            q: locationFormat.trim(),
            appid: OPENWEATHER_API_KEY,
            units: 'metric'
          },
          timeout: 5000
        });
        
        if (response.data) {
          break; // Success, use this response
        }
      } catch (error) {
        lastError = error;
        continue; // Try next format
      }
    }

    if (!response || !response.data) {
      // Real weather data is required - no fake data allowed
      throw new Error(`Unable to fetch real weather data for location: ${location}. OpenWeatherMap API returned no data.`);
    }

    const data = response.data;
    
    // Get weather alerts if available
    let alerts: WeatherAlert[] = [];
    // Note: Weather alerts require paid subscription plan
    // Free tier API doesn't support OneCall 3.0 alerts endpoint

    // Calculate risk level based on weather conditions
    const riskLevel = calculateWeatherRisk(data, alerts);

    return {
      location: data.name,
      temperature: Math.round(data.main.temp),
      description: data.weather[0].description,
      humidity: data.main.humidity,
      windSpeed: data.wind?.speed || 0,
      visibility: data.visibility ? data.visibility / 1000 : 10, // Convert to km
      pressure: data.main.pressure,
      alerts,
      riskLevel
    };
  } catch (error: any) {
    // Log specific error details for debugging
    logger.error('Error fetching weather data', { 
      location, 
      error: {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        stack: error.stack
      }
    });
    
    // Real weather data is required - no fake data allowed
    throw new Error(`Weather service unavailable for ${location}: ${error.message}`);
  }
}

/**
 * Get weather forecast for a location
 */
export async function getWeatherForecast(location: string, days: number = 5): Promise<any[]> {
  try {
    if (!OPENWEATHER_API_KEY) {
      throw new Error('OpenWeather API key not configured');
    }

    const response = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
      params: {
        q: location,
        appid: OPENWEATHER_API_KEY,
        units: 'metric',
        cnt: days * 8 // 8 forecasts per day (3-hour intervals)
      },
      timeout: 5000
    });

    return response.data.list;
  } catch (error) {
    logger.error('Error fetching weather forecast', { location, error });
    throw new Error(`Failed to fetch weather forecast for ${location}`);
  }
}

/**
 * Get weather data for a specific future date (up to 5 days ahead)
 * Returns forecast data for the target date, formatted like current weather
 */
export async function getWeatherForDate(location: string, targetDate: string): Promise<WeatherData> {
  try {
    if (!OPENWEATHER_API_KEY) {
      throw new Error('OpenWeather API key not configured');
    }

    const trimmedLocation = location?.trim();
    if (!trimmedLocation || trimmedLocation.length < 3) {
      throw new Error(`Location "${location}" is too short. Minimum 3 characters required.`);
    }

    const targetDateTime = new Date(targetDate);
    
    // Validate date format
    if (isNaN(targetDateTime.getTime())) {
      throw new Error(`Invalid date format: ${targetDate}. Please use YYYY-MM-DD format.`);
    }
    
    const now = new Date();
    const daysAhead = Math.ceil((targetDateTime.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    // If the date is today or in the past, use current weather
    if (daysAhead <= 0) {
      return getWeatherByLocationName(location);
    }

    // OpenWeatherMap free tier only supports 5 days forecast - enforce this limit
    if (daysAhead > 5) {
      throw new Error(`Forecast only available for up to 5 days ahead. Requested date is ${daysAhead} days in the future.`);
    }

    // Get forecast data
    const response = await axios.get('https://api.openweathermap.org/data/2.5/forecast', {
      params: {
        q: trimmedLocation,
        appid: OPENWEATHER_API_KEY,
        units: 'metric'
      },
      timeout: 5000
    });

    if (!response.data || !response.data.list || response.data.list.length === 0) {
      throw new Error(`No forecast data available for ${location}`);
    }

    // Find the forecast closest to the target date (noon of that day)
    const targetNoon = new Date(targetDate);
    targetNoon.setHours(12, 0, 0, 0);
    
    let closestForecast = response.data.list[0];
    let closestDiff = Infinity;

    for (const forecast of response.data.list) {
      const forecastTime = new Date(forecast.dt * 1000);
      const diff = Math.abs(forecastTime.getTime() - targetNoon.getTime());
      if (diff < closestDiff) {
        closestDiff = diff;
        closestForecast = forecast;
      }
    }

    // Calculate risk level based on forecast conditions
    const riskLevel = calculateForecastRisk(closestForecast);

    return {
      location: response.data.city?.name || location,
      temperature: Math.round(closestForecast.main.temp),
      description: closestForecast.weather[0].description,
      humidity: closestForecast.main.humidity,
      windSpeed: closestForecast.wind?.speed || 0,
      visibility: closestForecast.visibility ? closestForecast.visibility / 1000 : 10,
      pressure: closestForecast.main.pressure,
      riskLevel,
      alerts: []
    };
  } catch (error: any) {
    logger.error('Error fetching weather forecast for date', { location, targetDate, error: error.message });
    throw new Error(`Weather forecast unavailable for ${location} on ${targetDate}: ${error.message}`);
  }
}

/**
 * Calculate risk level from forecast data
 */
function calculateForecastRisk(forecast: any): 'low' | 'medium' | 'high' {
  const temp = forecast.main.temp;
  const windSpeed = forecast.wind?.speed || 0;
  const weatherMain = forecast.weather[0]?.main?.toLowerCase() || '';
  const pop = forecast.pop || 0; // Probability of precipitation

  // High risk conditions
  if (temp < -10 || temp > 40) return 'high';
  if (windSpeed > 20) return 'high';
  if (weatherMain.includes('storm') || weatherMain.includes('extreme')) return 'high';
  if (pop > 0.7 && (weatherMain.includes('rain') || weatherMain.includes('snow'))) return 'high';

  // Medium risk conditions
  if (temp < 0 || temp > 35) return 'medium';
  if (windSpeed > 10) return 'medium';
  if (pop > 0.5) return 'medium';
  if (weatherMain.includes('rain') || weatherMain.includes('snow')) return 'medium';

  return 'low';
}

/**
 * Enhanced weather analysis with elevation and transport mode considerations
 */
export async function analyzeRouteWeatherEnhanced(
  origin: string, 
  destination: string,
  estimatedDeliveryDays: number = 3,
  transportMode: 'air' | 'sea' | 'ground' | 'auto' = 'auto',
  elevationData?: Array<{ lat: number; lng: number; elevation: number }>,
  routeSegments?: Array<{ lat: number; lng: number; city?: string }>
): Promise<RouteWeatherAnalysis> {
  try {
    // Get current weather for both locations
    const [originWeather, destinationWeather] = await Promise.all([
      getWeatherByLocationName(origin),
      getWeatherByLocationName(destination)
    ]);

    // Get weather for route segments if provided
    let routeSegmentWeather: WeatherData[] = [];
    if (routeSegments && routeSegments.length > 0) {
      try {
        const segmentWeatherPromises = routeSegments
          .filter(segment => segment.city)
          .map(segment => getWeatherByLocationName(segment.city!));
        
        routeSegmentWeather = await Promise.all(segmentWeatherPromises);
      } catch (error) {
        logger.warn('Failed to fetch some route segment weather data', { error });
      }
    }

    // Perform elevation weather analysis if elevation data is provided
    let elevationAnalysis;
    if (elevationData && elevationData.length > 0) {
      elevationAnalysis = await analyzeElevationWeather(elevationData);
    }

    // Analyze transport mode specific weather impact
    const transportModeImpact = analyzeTransportModeWeatherImpact(
      transportMode,
      originWeather,
      destinationWeather,
      elevationAnalysis
    );

    // Calculate enhanced route risk considering elevation and transport mode
    const routeRiskLevel = calculateEnhancedRouteRisk(
      originWeather, 
      destinationWeather,
      transportModeImpact,
      elevationAnalysis,
      routeSegmentWeather
    );
    
    // Generate enhanced weather-based recommendations
    const weatherRecommendations = generateEnhancedWeatherRecommendations(
      originWeather, 
      destinationWeather, 
      estimatedDeliveryDays,
      transportMode,
      elevationAnalysis
    );

    // Calculate enhanced delay risk
    const delayRisk = calculateEnhancedDelayRisk(
      originWeather, 
      destinationWeather,
      transportModeImpact,
      elevationAnalysis
    );

    return {
      originWeather,
      destinationWeather,
      routeRiskLevel,
      weatherRecommendations,
      delayRisk,
      elevationAnalysis,
      transportModeImpact,
      routeSegmentWeather: routeSegmentWeather.length > 0 ? routeSegmentWeather : undefined
    };
  } catch (error: any) {
    logger.error('Error analyzing enhanced route weather', { origin, destination, transportMode, error });
    
    // Real weather data is required - no fake data allowed
    throw new Error(`Route weather analysis failed: ${error.message}`);
  }
}

/**
 * Analyze weather conditions for a shipping route (legacy function for compatibility)
 */
export async function analyzeRouteWeather(
  origin: string, 
  destination: string,
  estimatedDeliveryDays: number = 3
): Promise<RouteWeatherAnalysis> {
  // Use enhanced analysis with default parameters for backward compatibility
  return analyzeRouteWeatherEnhanced(origin, destination, estimatedDeliveryDays, 'auto');
}

/**
 * Calculate weather risk level based on conditions
 */
function calculateWeatherRisk(weatherData: any, alerts: WeatherAlert[]): 'low' | 'medium' | 'high' {
  let riskScore = 0;

  // Temperature extremes
  if (weatherData.main.temp < -10 || weatherData.main.temp > 40) {
    riskScore += 30;
  } else if (weatherData.main.temp < 0 || weatherData.main.temp > 35) {
    riskScore += 15;
  }

  // Precipitation
  if (weatherData.weather[0].main === 'Rain') {
    riskScore += 20;
  } else if (weatherData.weather[0].main === 'Snow') {
    riskScore += 40;
  } else if (weatherData.weather[0].main === 'Thunderstorm') {
    riskScore += 50;
  }

  // Wind conditions
  if (weatherData.wind?.speed > 15) {
    riskScore += 25;
  } else if (weatherData.wind?.speed > 10) {
    riskScore += 10;
  }

  // Visibility
  if (weatherData.visibility && weatherData.visibility < 1000) {
    riskScore += 30;
  } else if (weatherData.visibility && weatherData.visibility < 5000) {
    riskScore += 15;
  }

  // Weather alerts
  if (alerts.length > 0) {
    const severeAlerts = alerts.filter(alert => 
      ['severe', 'extreme'].includes(alert.severity.toLowerCase())
    );
    if (severeAlerts.length > 0) {
      riskScore += 60;
    } else {
      riskScore += 25;
    }
  }

  if (riskScore >= 60) return 'high';
  if (riskScore >= 30) return 'medium';
  return 'low';
}

/**
 * Calculate overall route risk based on origin and destination weather
 */
function calculateRouteRisk(
  originWeather: WeatherData, 
  destinationWeather: WeatherData
): 'low' | 'medium' | 'high' {
  const riskLevels = { low: 1, medium: 2, high: 3 };
  const maxRisk = Math.max(
    riskLevels[originWeather.riskLevel], 
    riskLevels[destinationWeather.riskLevel]
  );

  if (maxRisk === 3) return 'high';
  if (maxRisk === 2) return 'medium';
  return 'low';
}

/**
 * Generate weather-based shipping recommendations
 */
function generateWeatherRecommendations(
  originWeather: WeatherData,
  destinationWeather: WeatherData,
  estimatedDeliveryDays: number
): string[] {
  const recommendations: string[] = [];

  // Temperature-based recommendations
  if (originWeather.temperature < 0 || destinationWeather.temperature < 0) {
    recommendations.push('Consider temperature-controlled shipping due to freezing conditions');
  }
  if (originWeather.temperature > 35 || destinationWeather.temperature > 35) {
    recommendations.push('Use insulated packaging due to high temperatures');
  }

  // Precipitation recommendations
  const hasRain = originWeather.description.includes('rain') || destinationWeather.description.includes('rain');
  const hasSnow = originWeather.description.includes('snow') || destinationWeather.description.includes('snow');
  
  if (hasSnow) {
    recommendations.push('Expect potential delays due to snow conditions - add 1-2 days buffer');
  } else if (hasRain) {
    recommendations.push('Monitor for potential weather-related delays');
  }

  // Alert-based recommendations
  if (originWeather.alerts && originWeather.alerts.length > 0) {
    recommendations.push(`Weather alert at origin: ${originWeather.alerts[0].event}`);
  }
  if (destinationWeather.alerts && destinationWeather.alerts.length > 0) {
    recommendations.push(`Weather alert at destination: ${destinationWeather.alerts[0].event}`);
  }

  // Wind recommendations
  if (originWeather.windSpeed > 15 || destinationWeather.windSpeed > 15) {
    recommendations.push('High winds detected - secure packaging recommended');
  }

  // Visibility recommendations
  if (originWeather.visibility < 5 || destinationWeather.visibility < 5) {
    recommendations.push('Poor visibility conditions may cause transport delays');
  }

  return recommendations;
}

/**
 * Analyze elevation-specific weather conditions
 */
async function analyzeElevationWeather(
  elevationData: Array<{ lat: number; lng: number; elevation: number }>
): Promise<{
  maxElevation: number;
  elevationWeather: ElevationWeatherData[];
  mountainPassRisks: string[];
}> {
  const maxElevation = Math.max(...elevationData.map(point => point.elevation));
  const mountainPassRisks: string[] = [];
  const elevationWeather: ElevationWeatherData[] = [];

  // Analyze high elevation points (above 1000m)
  const highElevationPoints = elevationData.filter(point => point.elevation > 1000);
  
  for (const point of highElevationPoints) {
    // Estimate temperature at elevation using lapse rate (6.5°C per 1000m)
    const temperatureLapse = (point.elevation / 100) * 0.65; // °C per 100m
    const estimatedTemp = 15 - temperatureLapse; // Assuming base temp of 15°C at sea level
    
    // Estimate wind speed increase with elevation (10% per 100m)
    const windMultiplier = 1 + (point.elevation / 1000) * 0.1;
    const estimatedWindSpeed = 5 * windMultiplier; // Base wind speed 5 m/s
    
    // Estimate visibility (often reduced at high elevations due to clouds)
    const estimatedVisibility = point.elevation > 2000 ? 5 : 10; // km
    
    let elevationRisk: 'low' | 'medium' | 'high' = 'low';
    if (point.elevation > 3000 || estimatedTemp < -10) elevationRisk = 'high';
    else if (point.elevation > 2000 || estimatedTemp < 0) elevationRisk = 'medium';
    
    const elevationWeatherPoint: ElevationWeatherData = {
      elevation: point.elevation,
      temperature: Math.round(estimatedTemp),
      windSpeed: Math.round(estimatedWindSpeed * 10) / 10,
      visibility: estimatedVisibility,
      elevationRisk,
      mountainousConditions: {
        passConditions: estimatedTemp < 0 ? 'icy conditions possible' : 'normal conditions',
        snowLineElevation: estimatedTemp < 0 ? point.elevation : undefined,
        temperatureLapse: 0.65
      }
    };
    
    elevationWeather.push(elevationWeatherPoint);
  }

  // Generate mountain pass risks
  if (maxElevation > 2000) {
    mountainPassRisks.push('High altitude route - monitor for altitude-related weather changes');
  }
  if (maxElevation > 3000) {
    mountainPassRisks.push('Extreme elevation - severe weather conditions possible');
  }
  if (elevationWeather.some(point => point.temperature < 0)) {
    mountainPassRisks.push('Freezing conditions at elevation - ice and snow risk');
  }
  if (elevationWeather.some(point => point.windSpeed > 15)) {
    mountainPassRisks.push('High winds at elevation - vehicle stability concerns');
  }

  return {
    maxElevation,
    elevationWeather,
    mountainPassRisks
  };
}

/**
 * Analyze transport mode specific weather impact
 */
function analyzeTransportModeWeatherImpact(
  transportMode: 'air' | 'sea' | 'ground' | 'auto',
  originWeather: WeatherData,
  destinationWeather: WeatherData,
  elevationAnalysis?: any
): TransportModeWeatherImpact {
  const impact: TransportModeWeatherImpact = {
    mode: transportMode,
    weatherSensitivity: 'medium',
    specificRisks: [],
    delayMultiplier: 1.0,
    recommendations: []
  };

  switch (transportMode) {
    case 'air':
      impact.weatherSensitivity = 'high';
      impact.delayMultiplier = 1.5;
      
      // Air transport specific risks
      if (originWeather.windSpeed > 15 || destinationWeather.windSpeed > 15) {
        impact.specificRisks.push('High winds may cause flight delays');
        impact.delayMultiplier += 0.3;
      }
      if (originWeather.visibility < 5 || destinationWeather.visibility < 5) {
        impact.specificRisks.push('Poor visibility may ground flights');
        impact.delayMultiplier += 0.4;
      }
      if (originWeather.description.includes('thunderstorm') || destinationWeather.description.includes('thunderstorm')) {
        impact.specificRisks.push('Thunderstorms can cause significant flight disruptions');
        impact.delayMultiplier += 0.5;
      }
      
      impact.recommendations.push('Monitor weather closely for flight schedule changes');
      break;
      
    case 'sea':
      impact.weatherSensitivity = 'medium';
      impact.delayMultiplier = 1.2;
      
      // Sea transport specific risks
      if (originWeather.windSpeed > 20 || destinationWeather.windSpeed > 20) {
        impact.specificRisks.push('High seas due to strong winds');
        impact.delayMultiplier += 0.2;
      }
      if (originWeather.description.includes('storm') || destinationWeather.description.includes('storm')) {
        impact.specificRisks.push('Storms can cause port closures and rough seas');
        impact.delayMultiplier += 0.3;
      }
      
      impact.recommendations.push('Consider port weather conditions for loading/unloading delays');
      break;
      
    case 'ground':
      impact.weatherSensitivity = 'medium';
      impact.delayMultiplier = 1.1;
      
      // Ground transport specific risks
      if (originWeather.description.includes('snow') || destinationWeather.description.includes('snow')) {
        impact.specificRisks.push('Snow and ice conditions affect road safety');
        impact.delayMultiplier += 0.4;
      }
      if (originWeather.description.includes('rain') || destinationWeather.description.includes('rain')) {
        impact.specificRisks.push('Wet road conditions may slow traffic');
        impact.delayMultiplier += 0.1;
      }
      if (elevationAnalysis && elevationAnalysis.maxElevation > 2000) {
        impact.specificRisks.push('Mountain passes subject to elevation weather effects');
        impact.delayMultiplier += 0.2;
      }
      
      impact.recommendations.push('Monitor road conditions along route');
      break;
      
    case 'auto':
      // Auto mode considers all transport types
      impact.weatherSensitivity = 'medium';
      impact.delayMultiplier = 1.0;
      impact.recommendations.push('Weather impact varies by selected transport mode');
      break;
  }

  return impact;
}

/**
 * Enhanced route risk calculation with elevation and transport mode
 */
function calculateEnhancedRouteRisk(
  originWeather: WeatherData,
  destinationWeather: WeatherData,
  transportModeImpact?: TransportModeWeatherImpact,
  elevationAnalysis?: any,
  routeSegmentWeather?: WeatherData[]
): 'low' | 'medium' | 'high' {
  let riskScore = 0;
  
  // Base weather risk
  const riskLevels = { low: 1, medium: 2, high: 3 };
  const baseRisk = Math.max(
    riskLevels[originWeather.riskLevel], 
    riskLevels[destinationWeather.riskLevel]
  );
  riskScore += baseRisk * 20;
  
  // Transport mode risk
  if (transportModeImpact) {
    const sensitivityScore = { low: 0, medium: 10, high: 20 }[transportModeImpact.weatherSensitivity];
    riskScore += sensitivityScore;
    riskScore += (transportModeImpact.delayMultiplier - 1) * 30;
  }
  
  // Elevation risk
  if (elevationAnalysis) {
    const highRiskElevations = elevationAnalysis.elevationWeather?.filter(
      (point: ElevationWeatherData) => point.elevationRisk === 'high'
    ).length || 0;
    riskScore += highRiskElevations * 15;
    
    if (elevationAnalysis.maxElevation > 3000) riskScore += 20;
    else if (elevationAnalysis.maxElevation > 2000) riskScore += 10;
  }
  
  // Route segment weather risk
  if (routeSegmentWeather && routeSegmentWeather.length > 0) {
    const segmentHighRisk = routeSegmentWeather.filter(weather => weather.riskLevel === 'high').length;
    riskScore += segmentHighRisk * 10;
  }
  
  if (riskScore >= 70) return 'high';
  if (riskScore >= 40) return 'medium';
  return 'low';
}

/**
 * Enhanced weather recommendations with elevation and transport mode
 */
function generateEnhancedWeatherRecommendations(
  originWeather: WeatherData,
  destinationWeather: WeatherData,
  estimatedDeliveryDays: number,
  transportMode: 'air' | 'sea' | 'ground' | 'auto',
  elevationAnalysis?: any
): string[] {
  const recommendations: string[] = [];
  
  // Include basic weather recommendations
  const baseRecommendations = generateWeatherRecommendations(
    originWeather,
    destinationWeather,
    estimatedDeliveryDays
  );
  recommendations.push(...baseRecommendations);
  
  // Transport mode specific recommendations
  if (transportMode === 'air') {
    if (originWeather.windSpeed > 15 || destinationWeather.windSpeed > 15) {
      recommendations.push('Flight delays likely due to high winds - consider flexible scheduling');
    }
  } else if (transportMode === 'ground') {
    if (elevationAnalysis && elevationAnalysis.mountainPassRisks.length > 0) {
      recommendations.push(...elevationAnalysis.mountainPassRisks);
    }
  }
  
  // Elevation-specific recommendations
  if (elevationAnalysis) {
    if (elevationAnalysis.maxElevation > 2000) {
      recommendations.push('High elevation route - check mountain pass conditions');
    }
    
    const freezingElevations = elevationAnalysis.elevationWeather?.filter(
      (point: ElevationWeatherData) => point.temperature < 0
    ).length || 0;
    
    if (freezingElevations > 0) {
      recommendations.push(`${freezingElevations} elevation points with freezing conditions - winter preparations needed`);
    }
  }
  
  return recommendations.filter((rec, index, arr) => arr.indexOf(rec) === index); // Remove duplicates
}

/**
 * Enhanced delay risk calculation
 */
function calculateEnhancedDelayRisk(
  originWeather: WeatherData,
  destinationWeather: WeatherData,
  transportModeImpact?: TransportModeWeatherImpact,
  elevationAnalysis?: any
): number {
  let riskPercentage = calculateDelayRisk(originWeather, destinationWeather);
  
  // Apply transport mode multiplier
  if (transportModeImpact) {
    riskPercentage *= transportModeImpact.delayMultiplier;
  }
  
  // Add elevation risk
  if (elevationAnalysis) {
    const highRiskElevations = elevationAnalysis.elevationWeather?.filter(
      (point: ElevationWeatherData) => point.elevationRisk === 'high'
    ).length || 0;
    riskPercentage += highRiskElevations * 5;
    
    if (elevationAnalysis.maxElevation > 3000) riskPercentage += 15;
    else if (elevationAnalysis.maxElevation > 2000) riskPercentage += 8;
  }
  
  return Math.min(riskPercentage, 95); // Cap at 95%
}

/**
 * Calculate delay risk percentage based on weather conditions (legacy function)
 */
function calculateDelayRisk(originWeather: WeatherData, destinationWeather: WeatherData): number {
  let riskPercentage = 0;

  // Base risk from weather conditions
  const originRiskValue = { low: 5, medium: 25, high: 60 }[originWeather.riskLevel];
  const destRiskValue = { low: 5, medium: 25, high: 60 }[destinationWeather.riskLevel];
  
  riskPercentage = Math.max(originRiskValue, destRiskValue);

  // Additional risk from specific conditions
  if (originWeather.alerts && originWeather.alerts.length > 0) riskPercentage += 20;
  if (destinationWeather.alerts && destinationWeather.alerts.length > 0) riskPercentage += 20;
  
  return Math.min(riskPercentage, 95); // Cap at 95%
}