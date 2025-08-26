import express from 'express';
import axios from 'axios';

const router = express.Router();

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
  fuelEfficiencyMessage: string;
  routeProfile: 'uphill-dominant' | 'downhill-dominant' | 'balanced';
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
 * Interpolates points along a route to sample every 5km
 */
function interpolateRoutePoints(routePoints: CoordinatePoint[], targetInterval: number = 5): CoordinatePoint[] {
  if (routePoints.length < 2) return routePoints;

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
router.get('/analyze', async (req, res) => {
  const { origin, destination } = req.query;
  
  if (!origin || !destination) {
    return res.status(400).json({ 
      success: false,
      error: 'Origin and destination parameters are required' 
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
      return res.status(400).json({
        error: 'Invalid address',
        message: 'Unable to find coordinates for the provided addresses. Please check the spelling and format.',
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
    
    console.log(`Elevation analysis completed: ${analysis.route.length} points, ${analysis.totalDistance}km`);
    return res.json({
      success: true,
      ...analysis
    });
  } catch (error) {
    console.error('Elevation analysis error:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Elevation analysis failed',
      message: 'Unable to analyze route elevation at this time. Please try again later.',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Helper function to analyze elevation with coordinates
async function analyzeElevationWithCoords(coords: {startLat: number, startLng: number, endLat: number, endLng: number}) {
  const { startLat, startLng, endLat, endLng } = coords;

  const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!googleMapsApiKey) {
    throw new Error('Google Maps API key not configured');
  }

  // Step 1: Get route polyline from Google Directions API
  const directionsUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=${startLat},${startLng}&destination=${endLat},${endLng}&mode=driving&key=${googleMapsApiKey}`;
  const directionsResponse = await fetch(directionsUrl);
  const directionsData = await directionsResponse.json();

  if (directionsData.status !== 'OK' || !directionsData.routes.length) {
    // Handle impossible routes (like Alaska to continental US)
    if (directionsData.status === 'ZERO_RESULTS') {
      throw new Error('No direct driving route available - routes may require ferry or air connections');
    }
    throw new Error(`Unable to get route data: ${directionsData.status}`);
  }

  // Step 2: Decode polyline to get route points
  const polyline = directionsData.routes[0].overview_polyline.points;
  const routePoints = decodePolyline(polyline);
  const totalDistance = directionsData.routes[0].legs[0].distance.value / 1000; // Convert to km

  // Step 3: Sample points with adaptive interval based on route length
  // Use larger intervals for longer routes to stay within API limits
  const sampleInterval = totalDistance > 1500 ? 25 : totalDistance > 800 ? 15 : 10; // km
  const sampledPoints = interpolateRoutePoints(routePoints, sampleInterval);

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

  const analysis = {
    route: analyzedPoints,
    totalDistance: Math.round(totalDistance * 10) / 10,
    totalElevationGain: Math.round(totalElevationGain),
    totalElevationLoss: Math.round(totalElevationLoss),
    fuelEfficiencyMessage: '',
    routeProfile
  };

  analysis.fuelEfficiencyMessage = generateFuelEfficiencyMessage(analysis);
  return analysis;
}

async function analyzeRoute(req: any, res: any) {
  console.log('Elevation analysis route hit:', req.body);
  try {
    const { startLat, startLng, endLat, endLng } = req.body;

    if (!startLat || !startLng || !endLat || !endLng) {
      return res.status(400).json({ 
        error: 'Missing coordinates. Provide startLat, startLng, endLat, endLng' 
      });
    }

    if (!process.env.GOOGLE_MAPS_API_KEY) {
      return res.status(500).json({ 
        success: false,
        error: 'Google Maps API key not configured' 
      });
    }

    // Step 1: Get route from Google Directions API
    const directionsUrl = `https://maps.googleapis.com/maps/api/directions/json?origin=${startLat},${startLng}&destination=${endLat},${endLng}&key=${process.env.GOOGLE_MAPS_API_KEY}`;
    
    const directionsResponse = await axios.get(directionsUrl);
    
    if (directionsResponse.data.status !== 'OK') {
      return res.status(400).json({ 
        error: 'Unable to calculate route', 
        details: directionsResponse.data.status 
      });
    }

    const route = directionsResponse.data.routes[0];
    const totalDistance = route.legs.reduce((sum: number, leg: any) => sum + leg.distance.value, 0) / 1000; // Convert to km

    // Step 2: Extract route points and interpolate every 10km
    const routePoints: CoordinatePoint[] = [];
    
    // Decode polyline to get detailed route points
    route.legs.forEach((leg: any) => {
      leg.steps.forEach((step: any) => {
        const decodedPoints = decodePolyline(step.polyline.points);
        routePoints.push(...decodedPoints);
      });
    });

    // Sample points every 5km for better elevation resolution
    const sampledPoints = interpolateRoutePoints(routePoints, 5);

    // Step 3: Get elevation data for sampled points
    const coordinates = sampledPoints.map(p => `${p.lat},${p.lng}`).join('|');
    const elevationUrl = `https://maps.googleapis.com/maps/api/elevation/json?locations=${coordinates}&key=${process.env.GOOGLE_MAPS_API_KEY}`;
    
    const elevationResponse = await axios.get(elevationUrl);
    
    if (elevationResponse.data.status !== 'OK') {
      return res.status(400).json({ 
        error: 'Unable to get elevation data', 
        details: elevationResponse.data.status 
      });
    }

    // Step 4: Combine elevation data with route points
    const elevationResults = elevationResponse.data.results;
    sampledPoints.forEach((point, index) => {
      if (elevationResults[index]) {
        point.elevation = Math.round(elevationResults[index].elevation);
      }
    });

    // Step 5: Analyze slopes and calculate cumulative elevation changes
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

    const analysis: ElevationAnalysis = {
      route: analyzedPoints,
      totalDistance: Math.round(totalDistance * 10) / 10,
      totalElevationGain: Math.round(totalElevationGain),
      totalElevationLoss: Math.round(totalElevationLoss),
      fuelEfficiencyMessage: '',
      routeProfile
    };

    analysis.fuelEfficiencyMessage = generateFuelEfficiencyMessage(analysis);

    res.json(analysis);

  } catch (error) {
    console.error('Elevation analysis error:', error);
    res.status(500).json({ 
      error: 'Internal server error during elevation analysis',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

router.post('/analyze', analyzeRoute);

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