// Map coordinates for the sample locations
type Coordinate = {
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

// Calculate a path between two coordinates
export function calculatePath(from: Coordinate, to: Coordinate): { angle: number, width: string } {
  // Simple calculation of angle between two points
  const dx = to.lng - from.lng;
  const dy = to.lat - from.lat;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  // Calculate rotation angle in degrees
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  
  // Calculate width as percentage of container
  // We multiply by a factor to get a reasonable length
  const widthPercentage = distance * 5;
  
  return {
    angle,
    width: `${widthPercentage}%`
  };
}
