// Map coordinates for the sample locations
export type Coordinate = {
  lat: number;
  lng: number;
  name: string;
};

// Sample city coordinates (for demo purposes)
export const cityCoordinates: Record<string, Coordinate> = {
  "San Francisco, CA": { lat: 37.7749, lng: -122.4194, name: "San Francisco" },
  "Chicago, IL": { lat: 41.8781, lng: -87.6298, name: "Chicago" },
  "New York, NY": { lat: 40.7128, lng: -74.0060, name: "New York" },
  "Atlanta, GA": { lat: 33.7490, lng: -84.3880, name: "Atlanta" },
  "Los Angeles, CA": { lat: 34.0522, lng: -118.2437, name: "Los Angeles" },
  "Houston, TX": { lat: 29.7604, lng: -95.3698, name: "Houston" },
  "Denver, CO": { lat: 39.7392, lng: -104.9903, name: "Denver" },
  "Seattle, WA": { lat: 47.6062, lng: -122.3321, name: "Seattle" },
  "Boston, MA": { lat: 42.3601, lng: -71.0589, name: "Boston" },
  "Miami, FL": { lat: 25.7617, lng: -80.1918, name: "Miami" },
  "Dallas, TX": { lat: 32.7767, lng: -96.7970, name: "Dallas" }
};

// Get coordinates for a city, or fallback to a random position if not found
export function getCoordinates(city: string): Coordinate {
  const coordinate = cityCoordinates[city];
  if (coordinate) return coordinate;
  
  // If not found, make a simple approximation by parsing the city name
  // This is just for demonstration - in a real app, use a geocoding service
  const parts = city.split(',');
  if (parts.length >= 2) {
    const cityName = parts[0].trim();
    // Pick the first found city that starts with the same letter
    const matchingCities = Object.values(cityCoordinates)
      .filter(c => c.name.startsWith(cityName[0]));
    
    if (matchingCities.length > 0) {
      return {
        ...matchingCities[0],
        name: cityName
      };
    }
  }
  
  // Fallback to a random US coordinate if nothing matched
  return {
    lat: 37.0902 + (Math.random() * 10 - 5),
    lng: -95.7129 + (Math.random() * 10 - 5),
    name: city.split(',')[0].trim()
  };
}

// Get a shipment route for Google Maps
export function getShipmentRoute(
  origin: string,
  destination: string
): { 
  origin: Coordinate | null; 
  destination: Coordinate | null;
  waypoints?: Coordinate[];
} {
  try {
    const originCoords = getCoordinates(origin);
    const destinationCoords = getCoordinates(destination);
    
    // Generate intermediate waypoints for a more realistic route display
    // This creates waypoints that form a curved path between origin and destination
    const waypoints = generateRouteWaypoints(originCoords, destinationCoords);
    
    return {
      origin: originCoords,
      destination: destinationCoords,
      waypoints: waypoints
    };
  } catch (error) {
    console.error("Error getting shipment route:", error);
    return {
      origin: null,
      destination: null
    };
  }
}

// Generate intermediate waypoints to simulate a route path
function generateRouteWaypoints(origin: Coordinate, destination: Coordinate): Coordinate[] {
  // Calculate midpoint between origin and destination
  const midLat = (origin.lat + destination.lat) / 2;
  const midLng = (origin.lng + destination.lng) / 2;
  
  // Calculate distance between points (rough approximation)
  const distance = Math.sqrt(
    Math.pow(destination.lat - origin.lat, 2) + 
    Math.pow(destination.lng - origin.lng, 2)
  );
  
  // If points are very close, don't add waypoints
  if (distance < 0.1) return [];
  
  // For longer routes, add more waypoints
  const numWaypoints = Math.min(Math.ceil(distance * 10), 5);
  const waypoints: Coordinate[] = [];
  
  // Create a slight curve to simulate a realistic route
  // We'll create a perpendicular offset from the direct line
  const perpFactor = distance * 0.2; // 20% of the distance
  
  // Get perpendicular vector
  const dx = destination.lng - origin.lng;
  const dy = destination.lat - origin.lat;
  const perpX = -dy;
  const perpY = dx;
  const perpLength = Math.sqrt(perpX * perpX + perpY * perpY);
  const normalizedPerpX = perpX / perpLength;
  const normalizedPerpY = perpY / perpLength;
  
  for (let i = 1; i <= numWaypoints; i++) {
    // Position along the line (0 to 1)
    const t = i / (numWaypoints + 1);
    
    // Parabolic curve weight (maximum at the middle)
    const curveWeight = 4 * t * (1 - t);
    
    // Calculate offset from straight line
    const offsetX = normalizedPerpX * perpFactor * curveWeight;
    const offsetY = normalizedPerpY * perpFactor * curveWeight;
    
    // Interpolate between points and add the offset
    const lat = origin.lat + (destination.lat - origin.lat) * t + offsetY;
    const lng = origin.lng + (destination.lng - origin.lng) * t + offsetX;
    
    waypoints.push({
      lat,
      lng,
      name: `Waypoint ${i}`
    });
  }
  
  return waypoints;
}
