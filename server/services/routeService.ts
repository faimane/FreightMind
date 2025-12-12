import fetch from "node-fetch";
import { db } from "@db";
import { routeSegments } from "@shared/schema";
import { eq, and } from "drizzle-orm";

type LatLng = { lat: number; lng: number };

interface GoogleDirectionsStep {
  start_location: { lat: number; lng: number };
  end_location: { lat: number; lng: number };
  distance?: { value: number };
  duration?: { value: number };
  duration_in_traffic?: { value: number };
  polyline?: { points: string };
}

interface GoogleDirectionsRoute {
  legs: Array<{
    steps: GoogleDirectionsStep[];
  }>;
  overview_polyline?: { points: string };
}

export async function computeAndStoreRouteSegments(
  shipmentId: number,
  origin: LatLng,
  destination: LatLng,
  waypoints: LatLng[] = []
) {
  try {
    // 1) Get Google Directions with traffic
    const key = process.env.GOOGLE_MAPS_API_KEY || process.env.BACKEND_GOOGLE_MAPS_API_KEY;
    if (!key) {
      throw new Error("Google Maps API key not configured");
    }

    const originStr = `${origin.lat},${origin.lng}`;
    const destStr = `${destination.lat},${destination.lng}`;
    const wpStr = waypoints.length 
      ? "&waypoints=" + waypoints.map(w => `${w.lat},${w.lng}`).join("|") 
      : "";
    
    // Use Unix timestamp for departure_time to get accurate traffic data
    const departureTime = Math.floor(Date.now() / 1000);
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${originStr}&destination=${destStr}${wpStr}&departure_time=${departureTime}&traffic_model=best_guess&key=${key}`;

    const res = await fetch(url);
    const data = await res.json() as any;
    
    if (!data.routes?.[0]) {
      throw new Error("No route found from Google Directions API");
    }

    const route = data.routes[0] as GoogleDirectionsRoute;
    
    // Flatten all steps from all legs
    const allSteps: GoogleDirectionsStep[] = route.legs.reduce((acc: GoogleDirectionsStep[], leg) => {
      return acc.concat(leg.steps);
    }, []);

    // 2) Get elevation data (sample a limited number of points to avoid quota issues)
    let elevationGain = 0;
    let elevationLoss = 0;
    
    // Use the overview polyline for elevation sampling if available
    const overviewPolyline = route.overview_polyline?.points;
    if (overviewPolyline && key) {
      try {
        // Decode polyline to get path points
        const decodedPath = decodePolyline(overviewPolyline);
        
        // Sample up to 100 points for elevation
        const sampleEvery = Math.max(1, Math.floor(decodedPath.length / 100));
        const samples = decodedPath.filter((_, i) => i % sampleEvery === 0);
        
        if (samples.length > 0) {
          const locations = samples.map(p => `${p.lat},${p.lng}`).join("|");
          const elevUrl = `https://maps.googleapis.com/maps/api/elevation/json?locations=${locations}&key=${key}`;
          
          const elevRes = await fetch(elevUrl);
          const elevData = await elevRes.json() as any;
          
          const heights = elevData.results?.map((r: any) => r.elevation) || [];
          for (let i = 1; i < heights.length; i++) {
            const delta = heights[i] - heights[i - 1];
            if (delta > 0) {
              elevationGain += Math.round(delta);
            } else {
              elevationLoss += Math.round(Math.abs(delta));
            }
          }
        }
      } catch (elevError) {
        console.error("Error fetching elevation data:", elevError);
        // Continue without elevation data
      }
    }

    // 3) Get weather snapshot at origin
    let weather = null;
    const openWeatherKey = process.env.OPENWEATHER_API_KEY;
    if (openWeatherKey) {
      try {
        const weatherRes = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${origin.lat}&lon=${origin.lng}&appid=${openWeatherKey}`
        );
        const weatherData = await weatherRes.json() as any;
        
        weather = {
          tempK: weatherData.main?.temp,
          wind: weatherData.wind?.speed,
          precip: weatherData.rain?.["1h"] ?? weatherData.snow?.["1h"] ?? 0,
          description: weatherData.weather?.[0]?.description
        };
      } catch (weatherError) {
        console.error("Error fetching weather data:", weatherError);
        // Continue without weather data
      }
    }

    // 4) Delete existing segments for this shipment
    await db.delete(routeSegments).where(eq(routeSegments.shipmentId, shipmentId));

    // 5) Insert new segments
    let seq = 1;
    const segmentsToInsert = [];
    
    for (const step of allSteps) {
      // Use duration_in_traffic if available for accurate travel time
      const baseDuration = step.duration?.value ?? 0;
      const trafficDuration = step.duration_in_traffic?.value ?? baseDuration;
      const trafficDelay = Math.max(0, trafficDuration - baseDuration);
      
      segmentsToInsert.push({
        shipmentId,
        seq: seq++,
        startLat: step.start_location.lat,
        startLng: step.start_location.lng,
        endLat: step.end_location.lat,
        endLng: step.end_location.lng,
        distanceM: step.distance?.value ?? 0,
        durationS: trafficDuration, // Store traffic-aware duration as the primary value
        trafficDelayS: trafficDelay,
        elevationGainM: seq === 1 ? elevationGain : 0, // Add elevation data to first segment
        elevationLossM: seq === 1 ? elevationLoss : 0,
        weather: seq === 1 ? weather : null, // Add weather data to first segment
        polyline: step.polyline?.points ?? null
      });
    }

    if (segmentsToInsert.length > 0) {
      await db.insert(routeSegments).values(segmentsToInsert);
    }

    const totalDuration = segmentsToInsert.reduce((sum, seg) => sum + seg.durationS, 0);
    const totalTrafficDelay = segmentsToInsert.reduce((sum, seg) => sum + seg.trafficDelayS, 0);
    
    return {
      success: true,
      segmentCount: segmentsToInsert.length,
      totalDistance: segmentsToInsert.reduce((sum, seg) => sum + seg.distanceM, 0),
      totalDuration, // Now includes traffic delay
      totalTrafficDelay, // Separate traffic delay for display
      elevationGain,
      elevationLoss,
      weather
    };
  } catch (error) {
    console.error("Error computing route segments:", error);
    throw error;
  }
}

// Helper function to decode polyline
function decodePolyline(encoded: string): LatLng[] {
  const poly: LatLng[] = [];
  let index = 0;
  const len = encoded.length;
  let lat = 0;
  let lng = 0;

  while (index < len) {
    let b;
    let shift = 0;
    let result = 0;
    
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

    poly.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }

  return poly;
}

export async function getRouteSegments(shipmentId: number) {
  const segments = await db.query.routeSegments.findMany({
    where: eq(routeSegments.shipmentId, shipmentId),
    orderBy: (routeSegments, { asc }) => [asc(routeSegments.seq)]
  });
  
  return segments;
}