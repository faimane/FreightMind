import express from 'express';
import axios from 'axios';
import { requireFeature } from '../middleware/featureGuard';

const router = express.Router();

// Enhanced caching system for elevation data
interface CacheEntry {
  data: any;
  timestamp: number;
  expiresAt: number;
}

class ElevationCache {
  private cache = new Map<string, CacheEntry>();
  private readonly CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours
  private readonly MAX_CACHE_SIZE = 1000;

  generateKey(origin: string, destination: string, transportMode = 'ground'): string {
    return `${origin}-${destination}-${transportMode}`.toLowerCase().replace(/[^a-z0-9-]/g, '');
  }

  get(key: string): any | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }

  set(key: string, data: any): void {
    // Clean up old entries if cache is getting too large
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      this.cleanup();
    }
    
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + this.CACHE_DURATION
    });
  }

  private cleanup(): void {
    const now = Date.now();
    const entries = Array.from(this.cache.entries());
    
    // Remove expired entries first
    entries.forEach(([key, entry]) => {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
      }
    });
    
    // If still too large, remove oldest entries
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      const sortedEntries = entries
        .filter(([_, entry]) => now <= entry.expiresAt)
        .sort((a, b) => a[1].timestamp - b[1].timestamp);
      
      const toRemove = sortedEntries.slice(0, this.cache.size - this.MAX_CACHE_SIZE + 100);
      toRemove.forEach(([key]) => this.cache.delete(key));
    }
  }

  getStats(): { size: number; hitRate: number } {
    return {
      size: this.cache.size,
      hitRate: 0 // Could be implemented with additional tracking
    };
  }
}

const elevationCache = new ElevationCache();

interface CoordinatePoint {
  lat: number;
  lng: number;
  elevation?: number;
  distance?: number;
  cumulativeDistance?: number;
  slope?: 'ascending' | 'descending' | 'flat';
  elevationGain?: number;
  elevationLoss?: number;
}

interface ElevationAnalysis {
  route: CoordinatePoint[];
  totalDistance: number;
  totalElevationGain: number;
  totalElevationLoss: number;
  maxElevation?: number;
  minElevation?: number;
  fuelEfficiencyMessage: string;
  routeProfile: 'uphill-dominant' | 'downhill-dominant' | 'balanced';
  terrainMultiplier: number;
}

/**
 * Calculates distance between two coordinates using Haversine formula
 */
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

/**
 * Adaptive route segmentation based on route complexity and length
 */
function calculateOptimalInterval(totalDistance: number, routeComplexity: number = 1): number {
  // Base interval calculation with adaptive logic
  let interval: number;
  
  if (totalDistance < 50) {
    interval = 2; // 2km for short routes
  } else if (totalDistance < 200) {
    interval = 5; // 5km for medium routes
  } else if (totalDistance < 500) {
    interval = 10; // 10km for long routes
  } else if (totalDistance < 1000) {
    interval = 15; // 15km for very long routes
  } else {
    interval = 25; // 25km for transcontinental routes
  }
  
  // Adjust based on route complexity (curved/winding routes need more points)
  interval = Math.max(2, interval / routeComplexity);
  
  return Math.round(interval);
}

/**
 * Interpolates points along a route with adaptive sampling
 */
function interpolateRoutePoints(routePoints: CoordinatePoint[], targetInterval?: number): CoordinatePoint[] {
  if (routePoints.length < 2) return routePoints;

  // Calculate total distance and route complexity if interval not provided
  if (!targetInterval) {
    let totalDist = 0;
    let totalAngleChange = 0;
    
    for (let i = 1; i < routePoints.length; i++) {
      const segmentDist = calculateDistance(
        routePoints[i-1].lat, routePoints[i-1].lng,
        routePoints[i].lat, routePoints[i].lng
      );
      totalDist += segmentDist;
      
      // Calculate angle change for complexity (simplified)
      if (i > 1) {
        const prevBearing = Math.atan2(
          routePoints[i-1].lng - routePoints[i-2].lng,
          routePoints[i-1].lat - routePoints[i-2].lat
        );
        const currentBearing = Math.atan2(
          routePoints[i].lng - routePoints[i-1].lng,
          routePoints[i].lat - routePoints[i-1].lat
        );
        totalAngleChange += Math.abs(currentBearing - prevBearing);
      }
    }
    
    const routeComplexity = Math.max(1, totalAngleChange / Math.PI); // Normalize complexity
    targetInterval = calculateOptimalInterval(totalDist, routeComplexity);
  }

  const sampledPoints: CoordinatePoint[] = [routePoints[0]];
  let cumulativeDistance = 0;
  let nextSampleDistance = targetInterval;

  for (let i = 1; i < routePoints.length; i++) {
    const segmentDistance = calculateDistance(
      routePoints[i-1].lat, routePoints[i-1].lng,
      routePoints[i].lat, routePoints[i].lng
    );
    
    cumulativeDistance += segmentDistance;

    // Check if we need to sample points in this segment
    while (nextSampleDistance <= cumulativeDistance) {
      const ratio = (nextSampleDistance - (cumulativeDistance - segmentDistance)) / segmentDistance;
      const interpolatedPoint: CoordinatePoint = {
        lat: routePoints[i-1].lat + ratio * (routePoints[i].lat - routePoints[i-1].lat),
        lng: routePoints[i-1].lng + ratio * (routePoints[i].lng - routePoints[i-1].lng),
        cumulativeDistance: nextSampleDistance
      };
      sampledPoints.push(interpolatedPoint);
      nextSampleDistance += targetInterval;
    }
  }

  // Always include the final point
  const lastPoint = routePoints[routePoints.length - 1];
  if (sampledPoints[sampledPoints.length - 1] !== lastPoint) {
    lastPoint.cumulativeDistance = cumulativeDistance;
    sampledPoints.push(lastPoint);
  }

  return sampledPoints;
}

/**
 * Analyzes slope between consecutive elevation points
 */
function analyzeSlopeAndElevation(points: CoordinatePoint[]): CoordinatePoint[] {
  let totalElevationGain = 0;
  let totalElevationLoss = 0;

  for (let i = 1; i < points.length; i++) {
    const prevPoint = points[i-1];
    const currentPoint = points[i];
    
    if (prevPoint.elevation !== undefined && currentPoint.elevation !== undefined) {
      const elevationDiff = currentPoint.elevation - prevPoint.elevation;
      const distance = calculateDistance(
        prevPoint.lat, prevPoint.lng,
        currentPoint.lat, currentPoint.lng
      ) * 1000; // Convert to meters

      // Calculate slope percentage
      const slopePercent = distance > 0 ? (elevationDiff / distance) * 100 : 0;

      // First, always accumulate elevation changes regardless of slope classification
      if (elevationDiff > 0) {
        totalElevationGain += elevationDiff;
      } else if (elevationDiff < 0) {
        totalElevationLoss += Math.abs(elevationDiff);
      }

      // Determine slope type with more realistic threshold (0.1% grade = 1m rise per 1km)
      if (Math.abs(slopePercent) < 0.1) {
        currentPoint.slope = 'flat';
      } else if (slopePercent > 0) {
        currentPoint.slope = 'ascending';
      } else {
        currentPoint.slope = 'descending';
      }

      currentPoint.elevationGain = totalElevationGain;
      currentPoint.elevationLoss = totalElevationLoss;
    }
  }

  return points;
}

/**
 * Calculates a distance-weighted terrain fuel multiplier from route points.
 * Multipliers: flat ×1.0, mild 1-3% ×1.10, moderate 3-6% ×1.22, steep >6% ×1.40
 */
function calculateWeightedTerrainMultiplier(points: CoordinatePoint[]): number {
  let weightedSum = 0;
  let totalDist = 0;

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    if (prev.elevation === undefined || curr.elevation === undefined) continue;

    const segDistKm = calculateDistance(prev.lat, prev.lng, curr.lat, curr.lng);
    if (segDistKm <= 0) continue;

    const segDistM = segDistKm * 1000;
    const elevDiff = Math.abs(curr.elevation - prev.elevation);
    const gradePercent = (elevDiff / segDistM) * 100;

    let multiplier: number;
    if (gradePercent < 1) {
      multiplier = 1.0;
    } else if (gradePercent < 3) {
      multiplier = 1.10;
    } else if (gradePercent < 6) {
      multiplier = 1.22;
    } else {
      multiplier = 1.40;
    }

    weightedSum += multiplier * segDistKm;
    totalDist += segDistKm;
  }

  if (totalDist === 0) return 1.0;
  return Math.round((weightedSum / totalDist) * 1000) / 1000;
}

/**
 * Generate fuel efficiency message based on elevation profile
 */
function generateFuelEfficiencyMessage(analysis: ElevationAnalysis): string {
  const { totalElevationGain, totalElevationLoss, routeProfile } = analysis;
  const netElevation = totalElevationGain - totalElevationLoss;

  if (routeProfile === 'uphill-dominant') {
    return `⛽ FUEL INTENSIVE ROUTE: Net elevation gain of ${Math.round(netElevation)}m. Expect 15-25% higher fuel consumption due to significant uphill sections. Consider route optimization or lighter loads.`;
  } else if (routeProfile === 'downhill-dominant') {
    return `⚡ FUEL EFFICIENT ROUTE: Net elevation loss of ${Math.round(Math.abs(netElevation))}m. Expect 10-15% fuel savings with opportunities for regenerative braking and gravity-assisted coasting.`;
  } else {
    return `⚖️ BALANCED ROUTE: Moderate elevation changes (${Math.round(Math.abs(netElevation))}m net). Standard fuel consumption expected with mixed terrain requiring normal driving techniques.`;
  }
}


// Route for elevation analysis
// GET route for frontend compatibility
router.get('/analyze', requireFeature('elevation_3d'), async (req, res) => {
  const { origin, destination } = req.query;
  
  if (!origin || !destination) {
    return res.status(400).json({ 
      success: false,
      error: 'Origin and destination parameters are required' 
    });
  }
  
  // Check cache first
  const cacheKey = elevationCache.generateKey(origin as string, destination as string);
  const cachedResult = elevationCache.get(cacheKey);
  
  if (cachedResult) {
    console.log('Returning cached elevation analysis');
    return res.json({
      success: true,
      cached: true,
      ...cachedResult
    });
  }
  
  try {
    // Geocode addresses to get coordinates
    const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!googleMapsApiKey) {
      return res.status(500).json({ 
        success: false,
        error: 'Google Maps API key not configured' 
      });
    }

    // Get coordinates for origin and destination
    const [originGeocode, destGeocode] = await Promise.all([
      fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(origin as string)}&key=${googleMapsApiKey}`).then(r => r.json()),
      fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(destination as string)}&key=${googleMapsApiKey}`).then(r => r.json())
    ]);

    if (originGeocode.status !== 'OK' || destGeocode.status !== 'OK') {
      return res.status(200).json({
        success: false,
        unavailable: true,
        message: 'Address could not be located for elevation analysis.',
        details: {
          origin: originGeocode.status !== 'OK' ? 'Invalid origin address' : 'OK',
          destination: destGeocode.status !== 'OK' ? 'Invalid destination address' : 'OK'
        }
      });
    }

    const originCoords = originGeocode.results[0].geometry.location;
    const destCoords = destGeocode.results[0].geometry.location;

    // Call the elevation analysis function with coordinates
    const analysis = await analyzeElevationWithCoords({
      startLat: originCoords.lat,
      startLng: originCoords.lng,
      endLat: destCoords.lat,
      endLng: destCoords.lng
    });
    
    // Cache successful results
    elevationCache.set(cacheKey, analysis);
    
    console.log(`Elevation analysis completed: ${analysis.route.length} points, ${analysis.totalDistance}km`);
    return res.json({
      success: true,
      cached: false,
      ...analysis
    });
  } catch (error: any) {
    console.error('Elevation analysis error:', error);
    
    return res.status(200).json({
      success: false,
      unavailable: true,
      message: error.message || 'Elevation data unavailable for this route.',
      details: 'No driving route available between these locations for elevation analysis.'
    });
  }
});

// Helper function to analyze elevation with coordinates
async function analyzeElevationWithCoords(coords: {startLat: number, startLng: number, endLat: number, endLng: number}) {
  const { startLat, startLng, endLat, endLng } = coords;

  const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!googleMapsApiKey) {
    throw new Error('Google Maps API key not configured. Real worldwide elevation data is required.');
  }

  // Step 1: Get route polyline from Google Directions API
  const directionsUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=${startLat},${startLng}&destination=${endLat},${endLng}&mode=driving&key=${googleMapsApiKey}`;
  const directionsResponse = await fetch(directionsUrl);
  const directionsData = await directionsResponse.json();

  if (directionsData.status !== 'OK' || !directionsData.routes.length) {
    console.warn(`Google Directions API issue: ${directionsData.status}`);
    
    // No driving route available (overseas, impossible route, etc.)
    if (directionsData.status === 'ZERO_RESULTS' || directionsData.status === 'NOT_FOUND') {
      throw new Error(`No driving route available between these locations. Elevation analysis requires a valid driving route.`);
    }
    
    throw new Error(`Unable to get route data from Google Directions API: ${directionsData.status}`);
  }

  // Step 2: Decode step-by-step polylines for accurate terrain sampling
  // Using step polylines instead of overview_polyline captures real road geometry
  // (overview_polyline is simplified and misses elevation peaks/valleys)
  const steps = directionsData.routes[0].legs[0].steps as Array<{ polyline: { points: string } }>;
  const routePoints: CoordinatePoint[] = [];
  for (const step of steps) {
    const stepPoints = decodePolyline(step.polyline.points);
    // Skip first point of each step (duplicate of last point of previous step)
    const startIdx = routePoints.length === 0 ? 0 : 1;
    routePoints.push(...stepPoints.slice(startIdx));
  }
  const totalDistance = directionsData.routes[0].legs[0].distance.value / 1000; // Convert to km

  // Step 3: Sample points with adaptive interval - now uses the enhanced adaptive logic
  const sampledPoints = interpolateRoutePoints(routePoints); // Let it calculate optimal interval

  // Step 4: Get elevation data for sampled points (handle API limits)
  const maxPointsPerRequest = 400; // Google's limit is 512, use 400 for safety
  let allElevationResults: any[] = [];

  // Split into batches if too many points
  if (sampledPoints.length > maxPointsPerRequest) {
    const batches = [];
    for (let i = 0; i < sampledPoints.length; i += maxPointsPerRequest) {
      batches.push(sampledPoints.slice(i, i + maxPointsPerRequest));
    }

    for (const batch of batches) {
      const coordinates = batch.map(p => `${p.lat},${p.lng}`).join('|');
      const elevationUrl = `https://maps.googleapis.com/maps/api/elevation/json?locations=${coordinates}&key=${googleMapsApiKey}`;
      
      const elevationResponse = await fetch(elevationUrl);
      if (!elevationResponse.ok) {
        throw new Error(`Elevation API returned ${elevationResponse.status}: ${elevationResponse.statusText}`);
      }
      
      const responseText = await elevationResponse.text();
      let elevationData;
      
      try {
        elevationData = JSON.parse(responseText);
      } catch (error) {
        console.error('Failed to parse elevation response:', responseText.substring(0, 200));
        throw new Error('Invalid response format from elevation API');
      }

      if (elevationData.status !== 'OK') {
        console.warn(`Elevation API error for batch: ${elevationData.status}`);
        
        // All errors should return proper error response - no fake data
        if (elevationData.status === 'OVER_QUERY_LIMIT') {
          throw new Error('Google Elevation API quota exceeded. Real elevation data is required but temporarily unavailable.');
        }
        if (elevationData.status === 'REQUEST_DENIED') {
          throw new Error('Google Elevation API access denied. Please check API key configuration.');
        }
        
        throw new Error(`Elevation API error: ${elevationData.status} - ${elevationData.error_message || 'Unknown error'}`);
      }

      allElevationResults = allElevationResults.concat(elevationData.results);
      
      // Add small delay between requests to respect rate limits
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  } else {
    // Single request for shorter routes
    const coordinates = sampledPoints.map(p => `${p.lat},${p.lng}`).join('|');
    const elevationUrl = `https://maps.googleapis.com/maps/api/elevation/json?locations=${coordinates}&key=${googleMapsApiKey}`;
    
    const elevationResponse = await fetch(elevationUrl);
    if (!elevationResponse.ok) {
      throw new Error(`Elevation API returned ${elevationResponse.status}: ${elevationResponse.statusText}`);
    }
    
    const responseText = await elevationResponse.text();
    let elevationData;
    
    try {
      elevationData = JSON.parse(responseText);
    } catch (error) {
      console.error('Failed to parse elevation response:', responseText.substring(0, 200));
      throw new Error('Invalid response format from elevation API');
    }

    if (elevationData.status !== 'OK') {
      console.warn(`Single request elevation API error: ${elevationData.status}`);
      
      // All errors should return proper error response - no fake data
      if (elevationData.status === 'OVER_QUERY_LIMIT') {
        throw new Error('Google Elevation API quota exceeded. Real elevation data is required but temporarily unavailable.');
      }
      if (elevationData.status === 'REQUEST_DENIED') {
        throw new Error('Google Elevation API access denied. Please check API key configuration.');
      }
      
      throw new Error(`Elevation API error: ${elevationData.status} - ${elevationData.error_message || 'Unknown error'}`);
    }
    
    allElevationResults = elevationData.results;
  }

  // Step 5: Combine elevation data with route points
  sampledPoints.forEach((point, index) => {
    if (allElevationResults[index]) {
      point.elevation = Math.round(allElevationResults[index].elevation);
    }
  });

  // Calculate maxElevation from actual elevation results
  const maxElevation = allElevationResults.length > 0
    ? Math.round(Math.max(...allElevationResults.map((r: any) => r.elevation)))
    : 0;

  const minElevation = allElevationResults.length > 0
    ? Math.round(Math.min(...allElevationResults.map((r: any) => r.elevation)))
    : 0;

  // Step 6: Analyze slopes and calculate cumulative elevation changes
  const analyzedPoints = analyzeSlopeAndElevation(sampledPoints);

  const totalElevationGain = analyzedPoints[analyzedPoints.length - 1]?.elevationGain || 0;
  const totalElevationLoss = analyzedPoints[analyzedPoints.length - 1]?.elevationLoss || 0;

  // Determine route profile
  let routeProfile: 'uphill-dominant' | 'downhill-dominant' | 'balanced';
  const netElevation = totalElevationGain - totalElevationLoss;
  
  if (netElevation > 200) {
    routeProfile = 'uphill-dominant';
  } else if (netElevation < -200) {
    routeProfile = 'downhill-dominant';
  } else {
    routeProfile = 'balanced';
  }

  const terrainMultiplier = calculateWeightedTerrainMultiplier(analyzedPoints);

  const analysis = {
    route: analyzedPoints,
    totalDistance: Math.round(totalDistance * 10) / 10,
    totalElevationGain: Math.round(totalElevationGain),
    totalElevationLoss: Math.round(totalElevationLoss),
    maxElevation,
    minElevation,
    fuelEfficiencyMessage: '',
    routeProfile,
    terrainMultiplier
  };

  analysis.fuelEfficiencyMessage = generateFuelEfficiencyMessage(analysis);
  return analysis;
}

// Export for direct use in other routes (avoids localhost self-call in production)
export { analyzeElevationWithCoords };

// Cache statistics endpoint for monitoring
router.get('/cache/stats', (req, res) => {
  const stats = elevationCache.getStats();
  res.json({
    success: true,
    cache: stats,
    message: 'Elevation cache statistics'
  });
});

// Clear cache endpoint (for testing/maintenance)
router.delete('/cache', (req, res) => {
  (elevationCache as any).cache.clear();
  res.json({
    success: true,
    message: 'Elevation cache cleared'
  });
});

// Route analysis endpoint
router.post('/analyze', requireFeature('elevation_3d'), async (req, res) => {
  console.log('Elevation analysis route hit:', req.body);
  try {
    const { startLat, startLng, endLat, endLng } = req.body;

    if (!startLat || !startLng || !endLat || !endLng) {
      return res.status(400).json({ 
        error: 'Missing coordinates. Provide startLat, startLng, endLat, endLng' 
      });
    }

    const analysis = await analyzeElevationWithCoords({ startLat, startLng, endLat, endLng });
    res.json(analysis);

  } catch (error) {
    console.error('Elevation analysis error:', error);
    res.status(500).json({ 
      error: 'Internal server error during elevation analysis',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Decode Google Maps polyline encoding
 */
function decodePolyline(encoded: string): CoordinatePoint[] {
  const points: CoordinatePoint[] = [];
  let index = 0, len = encoded.length;
  let lat = 0, lng = 0;

  while (index < len) {
    let b, shift = 0, result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lat += dlat;

    shift = 0;
    result = 0;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lng += dlng;

    points.push({
      lat: lat / 1E5,
      lng: lng / 1E5
    });
  }

  return points;
}

export default router;