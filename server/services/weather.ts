import axios from 'axios';
import logger from './logger';

const OPENWEATHERMAP_API_KEY = process.env.OPENWEATHERMAP_API_KEY;
const WEATHER_API_BASE_URL = 'https://api.openweathermap.org/data/2.5';

interface Coordinates {
  lat: number;
  lon: number;
}

interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

interface WeatherData {
  coord: Coordinates;
  weather: WeatherCondition[];
  base: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
    sea_level?: number;
    grnd_level?: number;
  };
  visibility: number;
  wind: {
    speed: number;
    deg: number;
    gust?: number;
  };
  rain?: {
    '1h'?: number;
    '3h'?: number;
  };
  snow?: {
    '1h'?: number;
    '3h'?: number;
  };
  clouds: {
    all: number;
  };
  dt: number;
  sys: {
    type?: number;
    id?: number;
    country: string;
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

interface ForecastItem {
  dt: number;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    sea_level: number;
    grnd_level: number;
    humidity: number;
    temp_kf: number;
  };
  weather: WeatherCondition[];
  clouds: {
    all: number;
  };
  wind: {
    speed: number;
    deg: number;
    gust: number;
  };
  visibility: number;
  pop: number;
  rain?: {
    '3h': number;
  };
  snow?: {
    '3h': number;
  };
  sys: {
    pod: string;
  };
  dt_txt: string;
}

interface ForecastData {
  cod: string;
  message: number;
  cnt: number;
  list: ForecastItem[];
  city: {
    id: number;
    name: string;
    coord: Coordinates;
    country: string;
    population: number;
    timezone: number;
    sunrise: number;
    sunset: number;
  };
}

// Cache weather data to reduce API calls
interface WeatherCache {
  [key: string]: {
    data: WeatherData | ForecastData;
    timestamp: number;
    type: 'current' | 'forecast';
  };
}

const weatherCache: WeatherCache = {};
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes in milliseconds

export async function getWeatherByCoordinates(lat: number, lon: number): Promise<WeatherData | null> {
  try {
    const cacheKey = `${lat},${lon}-current`;
    const cachedData = weatherCache[cacheKey];
    
    if (cachedData && cachedData.type === 'current' && Date.now() - cachedData.timestamp < CACHE_DURATION) {
      logger.debug('Returning cached weather data for coordinates', { lat, lon });
      return cachedData.data as WeatherData;
    }
    
    if (!OPENWEATHERMAP_API_KEY) {
      logger.warn('OpenWeatherMap API key is not configured');
      return null;
    }
    
    const url = `${WEATHER_API_BASE_URL}/weather`;
    const response = await axios.get(url, {
      params: {
        lat,
        lon,
        appid: OPENWEATHERMAP_API_KEY,
        units: 'metric'
      }
    });
    
    const weatherData = response.data as WeatherData;
    
    // Cache the data
    weatherCache[cacheKey] = {
      data: weatherData,
      timestamp: Date.now(),
      type: 'current'
    };
    
    return weatherData;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      logger.error('Weather API error', { 
        status: error.response?.status,
        data: error.response?.data,
        lat,
        lon
      });
    } else {
      logger.error('Error fetching weather data', { error, lat, lon });
    }
    return null;
  }
}

export async function getWeatherByLocationName(locationName: string): Promise<WeatherData | null> {
  try {
    const cacheKey = `${locationName}-current`;
    const cachedData = weatherCache[cacheKey];
    
    if (cachedData && cachedData.type === 'current' && Date.now() - cachedData.timestamp < CACHE_DURATION) {
      logger.debug('Returning cached weather data for location', { locationName });
      return cachedData.data as WeatherData;
    }
    
    if (!OPENWEATHERMAP_API_KEY) {
      logger.warn('OpenWeatherMap API key is not configured');
      return null;
    }
    
    const url = `${WEATHER_API_BASE_URL}/weather`;
    const response = await axios.get(url, {
      params: {
        q: locationName,
        appid: OPENWEATHERMAP_API_KEY,
        units: 'metric'
      }
    });
    
    const weatherData = response.data as WeatherData;
    
    // Cache the data
    weatherCache[cacheKey] = {
      data: weatherData,
      timestamp: Date.now(),
      type: 'current'
    };
    
    return weatherData;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      logger.error('Weather API error', { 
        status: error.response?.status,
        data: error.response?.data,
        locationName
      });
    } else {
      logger.error('Error fetching weather data', { error, locationName });
    }
    return null;
  }
}

export async function getWeatherForecast(locationName: string): Promise<ForecastData | null> {
  try {
    const cacheKey = `${locationName}-forecast`;
    const cachedData = weatherCache[cacheKey];
    
    if (cachedData && cachedData.type === 'forecast' && Date.now() - cachedData.timestamp < CACHE_DURATION) {
      logger.debug('Returning cached forecast data for location', { locationName });
      return cachedData.data as ForecastData;
    }
    
    if (!OPENWEATHERMAP_API_KEY) {
      logger.warn('OpenWeatherMap API key is not configured');
      return null;
    }
    
    const url = `${WEATHER_API_BASE_URL}/forecast`;
    const response = await axios.get(url, {
      params: {
        q: locationName,
        appid: OPENWEATHERMAP_API_KEY,
        units: 'metric'
      }
    });
    
    const forecastData = response.data as ForecastData;
    
    // Cache the data
    weatherCache[cacheKey] = {
      data: forecastData,
      timestamp: Date.now(),
      type: 'forecast'
    };
    
    return forecastData;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      logger.error('Weather API error', { 
        status: error.response?.status,
        data: error.response?.data,
        locationName
      });
    } else {
      logger.error('Error fetching forecast data', { error, locationName });
    }
    return null;
  }
}

export async function getWeatherForecastByCoordinates(lat: number, lon: number): Promise<ForecastData | null> {
  try {
    const cacheKey = `${lat},${lon}-forecast`;
    const cachedData = weatherCache[cacheKey];
    
    if (cachedData && cachedData.type === 'forecast' && Date.now() - cachedData.timestamp < CACHE_DURATION) {
      logger.debug('Returning cached forecast data for coordinates', { lat, lon });
      return cachedData.data as ForecastData;
    }
    
    if (!OPENWEATHERMAP_API_KEY) {
      logger.warn('OpenWeatherMap API key is not configured');
      return null;
    }
    
    const url = `${WEATHER_API_BASE_URL}/forecast`;
    const response = await axios.get(url, {
      params: {
        lat,
        lon,
        appid: OPENWEATHERMAP_API_KEY,
        units: 'metric'
      }
    });
    
    const forecastData = response.data as ForecastData;
    
    // Cache the data
    weatherCache[cacheKey] = {
      data: forecastData,
      timestamp: Date.now(),
      type: 'forecast'
    };
    
    return forecastData;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      logger.error('Weather API error', { 
        status: error.response?.status,
        data: error.response?.data,
        lat,
        lon
      });
    } else {
      logger.error('Error fetching forecast data', { error, lat, lon });
    }
    return null;
  }
}

// Convert weather conditions to shipment impact assessment
export function analyzeWeatherImpact(weatherData: WeatherData | ForecastData | null): {
  impact: 'none' | 'low' | 'moderate' | 'high' | 'severe';
  details: string[];
  advisories: string[];
} {
  if (!weatherData) {
    return {
      impact: 'none',
      details: ['Weather data unavailable'],
      advisories: ['Proceed with standard shipping protocols']
    };
  }
  
  const conditions: string[] = [];
  const advisories: string[] = [];
  let impactLevel: 'none' | 'low' | 'moderate' | 'high' | 'severe' = 'none';
  
  // Check if forecast data or current weather
  if ('list' in weatherData) {
    // This is forecast data
    const forecast = weatherData as ForecastData;
    const nextDayForecasts = forecast.list.slice(0, 8); // Next 24 hours (3-hour intervals)
    
    // Check for extreme conditions in the forecast
    const hasHeavyRain = nextDayForecasts.some(item => 
      item.rain && item.rain['3h'] > 10 || 
      (item.weather[0].main === 'Rain' && item.weather[0].id < 600)
    );
    
    const hasSnow = nextDayForecasts.some(item => 
      item.snow && item.snow['3h'] > 5 || 
      (item.weather[0].main === 'Snow')
    );
    
    const hasStrongWinds = nextDayForecasts.some(item => item.wind.speed > 10);
    const hasStorm = nextDayForecasts.some(item => 
      item.weather[0].main === 'Thunderstorm' || 
      item.weather[0].id >= 200 && item.weather[0].id < 300
    );
    
    const hasFog = nextDayForecasts.some(item => 
      item.weather[0].main === 'Fog' || 
      item.weather[0].main === 'Mist' ||
      item.weather[0].id >= 700 && item.weather[0].id < 800
    );
    
    const hasPoorVisibility = nextDayForecasts.some(item => item.visibility < 5000);
    
    // Build condition list based on forecast
    if (hasHeavyRain) {
      conditions.push('Heavy rainfall forecasted');
      advisories.push('Consider water-resistant packaging');
    }
    
    if (hasSnow) {
      conditions.push('Snowfall forecasted');
      advisories.push('Prepare for potential road delays in affected areas');
    }
    
    if (hasStrongWinds) {
      conditions.push('Strong winds forecasted');
      advisories.push('Secure lightweight cargo appropriately');
    }
    
    if (hasStorm) {
      conditions.push('Thunderstorms forecasted');
      advisories.push('Monitor storm progression, consider route adjustment');
    }
    
    if (hasFog || hasPoorVisibility) {
      conditions.push('Poor visibility conditions forecasted');
      advisories.push('Plan for slower transit times in affected areas');
    }
    
    // Determine overall impact level
    if (hasStorm || (hasHeavyRain && hasStrongWinds)) {
      impactLevel = 'severe';
    } else if (hasHeavyRain || hasSnow || (hasStrongWinds && hasFog)) {
      impactLevel = 'high';
    } else if (hasStrongWinds || hasFog) {
      impactLevel = 'moderate';
    } else if (nextDayForecasts.some(item => item.weather[0].main !== 'Clear' && item.weather[0].main !== 'Clouds')) {
      impactLevel = 'low';
    }
    
  } else {
    // This is current weather data
    const weather = weatherData as WeatherData;
    const mainCondition = weather.weather[0].main;
    const weatherId = weather.weather[0].id;
    const windSpeed = weather.wind.speed;
    const visibility = weather.visibility;
    const hasRain = weather.rain !== undefined;
    const hasSnow = weather.snow !== undefined;
    
    // Build condition list based on current weather
    if (mainCondition === 'Rain' || hasRain) {
      conditions.push(`Rainfall (${weather.rain ? Math.round(weather.rain['1h'] || weather.rain['3h'] || 0) : 'light'} mm)`);
      
      if ((weather.rain && ((weather.rain['1h'] || 0) > 10 || (weather.rain['3h'] || 0) > 10)) || weatherId < 600 && weatherId >= 500) {
        advisories.push('Use water-resistant packaging');
      }
    }
    
    if (mainCondition === 'Snow' || hasSnow) {
      conditions.push(`Snowfall (${weather.snow ? Math.round(weather.snow['1h'] || weather.snow['3h'] || 0) : 'light'} mm)`);
      advisories.push('Be aware of potential road closures');
    }
    
    if (windSpeed > 10) {
      conditions.push(`Strong winds (${Math.round(windSpeed)} m/s)`);
      advisories.push('Secure cargo against wind damage');
    }
    
    if (mainCondition === 'Thunderstorm' || (weatherId >= 200 && weatherId < 300)) {
      conditions.push('Thunderstorm activity');
      advisories.push('Avoid outdoor loading/unloading operations');
    }
    
    if (visibility < 5000) {
      conditions.push(`Reduced visibility (${Math.round(visibility / 1000)} km)`);
      advisories.push('Plan for slower transit times');
    }
    
    // Determine overall impact level
    if (mainCondition === 'Thunderstorm' || (hasRain && windSpeed > 15)) {
      impactLevel = 'severe';
    } else if (mainCondition === 'Snow' || (hasRain && windSpeed > 10) || visibility < 2000) {
      impactLevel = 'high';
    } else if (windSpeed > 10 || visibility < 5000 || weatherId >= 500 && weatherId < 600) {
      impactLevel = 'moderate';
    } else if (mainCondition !== 'Clear' && mainCondition !== 'Clouds') {
      impactLevel = 'low';
    }
  }
  
  // If no specific conditions were found
  if (conditions.length === 0) {
    conditions.push('Favorable weather conditions');
    advisories.push('Standard shipping protocols recommended');
  }
  
  return {
    impact: impactLevel,
    details: conditions,
    advisories: advisories
  };
}

// Analyze route weather conditions for multiple points along a route
export async function analyzeRouteWeather(
  originLocation: string,
  destinationLocation: string
): Promise<{
  originWeather: WeatherData | null;
  destinationWeather: WeatherData | null;
  originImpact: any;
  destinationImpact: any;
  routeRiskLevel: 'low' | 'moderate' | 'high';
  recommendations: string[];
}> {
  try {
    // Get current weather for origin and destination
    const [originWeather, destinationWeather] = await Promise.all([
      getWeatherByLocationName(originLocation),
      getWeatherByLocationName(destinationLocation)
    ]);
    
    // Analyze weather impact for origin and destination
    const originImpact = analyzeWeatherImpact(originWeather);
    const destinationImpact = analyzeWeatherImpact(destinationWeather);
    
    // Determine overall route risk level
    let routeRiskLevel: 'low' | 'moderate' | 'high' = 'low';
    
    if (originImpact.impact === 'severe' || destinationImpact.impact === 'severe') {
      routeRiskLevel = 'high';
    } else if (originImpact.impact === 'high' || destinationImpact.impact === 'high') {
      routeRiskLevel = 'high';
    } else if (originImpact.impact === 'moderate' || destinationImpact.impact === 'moderate') {
      routeRiskLevel = 'moderate';
    }
    
    // Generate recommendations
    const recommendations: string[] = [];
    
    // Add unique advisories from both origin and destination
    const combinedAdvisories = [...originImpact.advisories, ...destinationImpact.advisories];
    const uniqueAdvisories = Array.from(new Set(combinedAdvisories));
    
    // Add specific recommendations based on risk level
    if (routeRiskLevel === 'high') {
      recommendations.push('Consider delaying shipment if possible');
      recommendations.push('Use weather-resistant packaging and secure cargo thoroughly');
      recommendations.push('Allow for extended transit time due to adverse conditions');
    } else if (routeRiskLevel === 'moderate') {
      recommendations.push('Monitor weather updates throughout transit');
      recommendations.push('Allow for additional transit time');
    } else {
      recommendations.push('Standard weather preparations sufficient');
    }
    
    // Add all unique advisories
    recommendations.push(...uniqueAdvisories);
    
    return {
      originWeather,
      destinationWeather,
      originImpact,
      destinationImpact,
      routeRiskLevel,
      recommendations: Array.from(new Set(recommendations)) // Ensure uniqueness
    };
  } catch (error) {
    logger.error('Error analyzing route weather', { error, originLocation, destinationLocation });
    return {
      originWeather: null,
      destinationWeather: null,
      originImpact: { impact: 'none', details: ['Weather data unavailable'], advisories: [] },
      destinationImpact: { impact: 'none', details: ['Weather data unavailable'], advisories: [] },
      routeRiskLevel: 'low',
      recommendations: ['Unable to assess weather conditions, proceed with standard protocols']
    };
  }
}