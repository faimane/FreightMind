import fetch from "node-fetch";
import { db } from "@db";
import { routeSegments } from "@shared/schema";
import { eq, and } from "drizzle-orm";

type LatLng = { lat: number; lng: number };

interface HereRouteSection {
  departure: { place: { location: { lat: number; lng: number } } };
  arrival: { place: { location: { lat: number; lng: number } } };
  summary: {
    length: number; // meters
    duration: number; // seconds (base travel time)
    baseDuration: number; // seconds (without traffic)
    typicalDuration?: number; // seconds (typical travel time)
  };
  polyline?: string;
}

interface HereRoute {
  sections: HereRouteSection[];
}

export async function computeAndStoreRouteSegments(
  shipmentId: number,
  origin: LatLng,
  destination: LatLng,
  waypoints: LatLng[] = []
) {
  try {
    const hereApiKey = process.env.HERE_API_KEY;
    
    if (hereApiKey) {
      // Use HERE Routing API for accurate travel times
      return await computeWithHereApi(shipmentId, origin, destination, waypoints, hereApiKey);
    }
    
    // Fallback to Google Maps if HERE API not available
    const googleKey = process.env.GOOGLE_MAPS_API_KEY || process.env.BACKEND_GOOGLE_MAPS_API_KEY;
    if (googleKey) {
      return await computeWithGoogleApi(shipmentId, origin, destination, waypoints, googleKey);
    }
    
    throw new Error("No routing API key configured (HERE_API_KEY or GOOGLE_MAPS_API_KEY required)");
  } catch (error) {
    console.error("Error computing route segments:", error);
    throw error;
  }
}

async function computeWithHereApi(
  shipmentId: number,
  origin: LatLng,
  destination: LatLng,
  waypoints: LatLng[],
  apiKey: string
) {
  // Build HERE Routing API v8 URL
  const originStr = `${origin.lat},${origin.lng}`;
  const destStr = `${destination.lat},${destination.lng}`;
  
  // Build via points for waypoints
  let viaParams = '';
  waypoints.forEach((wp, index) => {
    viaParams += `&via=${wp.lat},${wp.lng}`;
  });
  
  // Use truck routing for freight with traffic
  const departureTime = new Date().toISOString();
  const url = `https://router.hereapi.com/v8/routes?transportMode=truck&origin=${originStr}&destination=${destStr}${viaParams}&return=summary,polyline&departureTime=${departureTime}&apiKey=${apiKey}`;
  
  console.log("HERE API Request:", url.replace(apiKey, 'HIDDEN'));
  
  const res = await fetch(url);
  const data = await res.json() as any;
  
  if (data.error || !data.routes?.[0]) {
    console.error("HERE API Error:", JSON.stringify(data));
    throw new Error(data.error?.message || "No route found from HERE Routing API");
  }
  
  const route = data.routes[0] as HereRoute;
  
  // Get weather snapshot at origin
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
    }
  }

  // Delete existing segments for this shipment
  await db.delete(routeSegments).where(eq(routeSegments.shipmentId, shipmentId));

  // Insert new segments from HERE sections
  let seq = 1;
  const segmentsToInsert = [];
  
  for (const section of route.sections) {
    const baseDuration = section.summary.baseDuration || section.summary.duration;
    const trafficDuration = section.summary.duration; // HERE returns traffic-aware duration by default
    const trafficDelay = Math.max(0, trafficDuration - baseDuration);
    
    segmentsToInsert.push({
      shipmentId,
      seq: seq++,
      startLat: section.departure.place.location.lat,
      startLng: section.departure.place.location.lng,
      endLat: section.arrival.place.location.lat,
      endLng: section.arrival.place.location.lng,
      distanceM: section.summary.length,
      durationS: trafficDuration, // Traffic-aware duration
      trafficDelayS: trafficDelay,
      elevationGainM: 0,
      elevationLossM: 0,
      weather: seq === 2 ? weather : null, // Add weather data to first segment (seq is already incremented)
      polyline: section.polyline ?? null
    });
  }

  if (segmentsToInsert.length > 0) {
    await db.insert(routeSegments).values(segmentsToInsert);
  }

  const totalDistance = segmentsToInsert.reduce((sum, seg) => sum + seg.distanceM, 0);
  const totalDuration = segmentsToInsert.reduce((sum, seg) => sum + seg.durationS, 0);
  const totalTrafficDelay = segmentsToInsert.reduce((sum, seg) => sum + seg.trafficDelayS, 0);
  
  console.log(`HERE Route computed: ${totalDistance}m, ${totalDuration}s (${Math.round(totalDuration/60)} min)`);
  
  return {
    success: true,
    segmentCount: segmentsToInsert.length,
    totalDistance,
    totalDuration,
    totalTrafficDelay,
    elevationGain: 0,
    elevationLoss: 0,
    weather,
    source: 'HERE'
  };
}

async function computeWithGoogleApi(
  shipmentId: number,
  origin: LatLng,
  destination: LatLng,
  waypoints: LatLng[],
  apiKey: string
) {
  const originStr = `${origin.lat},${origin.lng}`;
  const destStr = `${destination.lat},${destination.lng}`;
  const wpStr = waypoints.length 
    ? "&waypoints=" + waypoints.map(w => `${w.lat},${w.lng}`).join("|") 
    : "";
  
  const departureTime = Math.floor(Date.now() / 1000);
  const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${originStr}&destination=${destStr}${wpStr}&departure_time=${departureTime}&traffic_model=best_guess&key=${apiKey}`;

  const res = await fetch(url);
  const data = await res.json() as any;
  
  if (!data.routes?.[0]) {
    throw new Error("No route found from Google Directions API");
  }

  const route = data.routes[0];
  
  // Flatten all steps from all legs
  const allSteps = route.legs.reduce((acc: any[], leg: any) => {
    return acc.concat(leg.steps);
  }, []);

  // Get elevation data
  let elevationGain = 0;
  let elevationLoss = 0;
  
  const overviewPolyline = route.overview_polyline?.points;
  if (overviewPolyline) {
    try {
      const decodedPath = decodePolyline(overviewPolyline);
      const sampleEvery = Math.max(1, Math.floor(decodedPath.length / 100));
      const samples = decodedPath.filter((_: any, i: number) => i % sampleEvery === 0);
      
      if (samples.length > 0) {
        const locations = samples.map((p: LatLng) => `${p.lat},${p.lng}`).join("|");
        const elevUrl = `https://maps.googleapis.com/maps/api/elevation/json?locations=${locations}&key=${apiKey}`;
        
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
    }
  }

  // Get weather snapshot at origin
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
    }
  }

  // Delete existing segments for this shipment
  await db.delete(routeSegments).where(eq(routeSegments.shipmentId, shipmentId));

  // Insert new segments
  let seq = 1;
  const segmentsToInsert = [];
  
  for (const step of allSteps) {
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
      durationS: trafficDuration,
      trafficDelayS: trafficDelay,
      elevationGainM: seq === 1 ? elevationGain : 0,
      elevationLossM: seq === 1 ? elevationLoss : 0,
      weather: seq === 1 ? weather : null,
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
    totalDuration,
    totalTrafficDelay,
    elevationGain,
    elevationLoss,
    weather,
    source: 'Google'
  };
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

// HERE API based route calculation for AI recommendations
export async function calculateRouteWithHere(
  origin: LatLng,
  destination: LatLng,
  transportMode: 'car' | 'truck' = 'truck'
): Promise<{ distanceKm: number; durationMinutes: number; trafficDelayMinutes: number }> {
  const hereApiKey = process.env.HERE_API_KEY;
  
  if (!hereApiKey) {
    throw new Error("HERE_API_KEY not configured");
  }
  
  const originStr = `${origin.lat},${origin.lng}`;
  const destStr = `${destination.lat},${destination.lng}`;
  const departureTime = new Date().toISOString();
  
  const url = `https://router.hereapi.com/v8/routes?transportMode=${transportMode}&origin=${originStr}&destination=${destStr}&return=summary&departureTime=${departureTime}&apiKey=${hereApiKey}`;
  
  const res = await fetch(url);
  const data = await res.json() as any;
  
  if (data.error || !data.routes?.[0]) {
    console.error("HERE API Error:", JSON.stringify(data));
    throw new Error(data.error?.message || "No route found");
  }
  
  const section = data.routes[0].sections[0];
  const distanceKm = Math.round(section.summary.length / 1000 * 10) / 10;
  const durationMinutes = Math.round(section.summary.duration / 60);
  const baseDurationMinutes = Math.round((section.summary.baseDuration || section.summary.duration) / 60);
  const trafficDelayMinutes = Math.max(0, durationMinutes - baseDurationMinutes);
  
  return {
    distanceKm,
    durationMinutes,
    trafficDelayMinutes
  };
}
