import axios from 'axios';

/**
 * Google Places API integration for finding airports and ports
 */

interface PlaceResult {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    }
  };
  types: string[];
  rating?: number;
}

interface PlacesResponse {
  results: PlaceResult[];
  status: string;
  next_page_token?: string;
}

class GooglePlacesService {
  private apiKey: string;
  private baseUrl = 'https://maps.googleapis.com/maps/api/place';

  constructor() {
    this.apiKey = process.env.GOOGLE_MAPS_API_KEY!;
    if (!this.apiKey) {
      throw new Error('GOOGLE_MAPS_API_KEY is required for Google Places service');
    }
  }

  /**
   * Find airports near a location
   */
  async findAirportsNear(location: string, radius: number = 50000): Promise<PlaceResult[]> {
    try {
      // First geocode the location to get coordinates
      const geocodeResponse = await axios.get(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(location)}&key=${this.apiKey}`
      );

      if (geocodeResponse.data.status !== 'OK' || !geocodeResponse.data.results.length) {
        console.error(`Geocoding failed for ${location}`);
        return [];
      }

      const { lat, lng } = geocodeResponse.data.results[0].geometry.location;

      // Search for airports nearby
      const placesResponse = await axios.get(
        `${this.baseUrl}/nearbysearch/json?location=${lat},${lng}&radius=${radius}&type=airport&key=${this.apiKey}`
      );

      if (placesResponse.data.status === 'OK') {
        return placesResponse.data.results.slice(0, 3); // Return top 3 airports
      }

      return [];
    } catch (error) {
      console.error('Error finding airports:', error);
      return [];
    }
  }

  /**
   * Find seaports near a location
   */
  async findPortsNear(location: string, radius: number = 100000): Promise<PlaceResult[]> {
    try {
      // First geocode the location to get coordinates
      const geocodeResponse = await axios.get(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(location)}&key=${this.apiKey}`
      );

      if (geocodeResponse.data.status !== 'OK' || !geocodeResponse.data.results.length) {
        console.error(`Geocoding failed for ${location}`);
        return [];
      }

      const { lat, lng } = geocodeResponse.data.results[0].geometry.location;

      // Search for ports/harbors nearby using multiple queries
      const searchQueries = [
        `${this.baseUrl}/nearbysearch/json?location=${lat},${lng}&radius=${radius}&keyword=port&key=${this.apiKey}`,
        `${this.baseUrl}/nearbysearch/json?location=${lat},${lng}&radius=${radius}&keyword=harbor&key=${this.apiKey}`,
        `${this.baseUrl}/nearbysearch/json?location=${lat},${lng}&radius=${radius}&keyword=seaport&key=${this.apiKey}`
      ];

      const portResults: PlaceResult[] = [];
      
      for (const query of searchQueries) {
        try {
          const response = await axios.get(query);
          if (response.data.status === 'OK') {
            portResults.push(...response.data.results);
          }
        } catch (error) {
          console.error('Port search query failed:', error);
        }
      }

      // Remove duplicates and return top 3
      const uniquePorts = portResults.filter((port, index, self) => 
        index === self.findIndex(p => p.place_id === port.place_id)
      );

      return uniquePorts.slice(0, 3);
    } catch (error) {
      console.error('Error finding ports:', error);
      return [];
    }
  }

  /**
   * Get the best airport for a location (largest/most important)
   */
  async getBestAirportFor(location: string): Promise<string> {
    const airports = await this.findAirportsNear(location);
    
    if (airports.length > 0) {
      // Prefer airports with "International" in the name or higher rating
      const international = airports.find(airport => 
        airport.name.toLowerCase().includes('international')
      );
      
      if (international) {
        return `${this.extractAirportCode(international.name)} - ${international.name}`;
      }
      
      // Return the first airport found
      return `${this.extractAirportCode(airports[0].name)} - ${airports[0].name}`;
    }
    
    // Fallback to the manual mapping
    return this.getFallbackAirport(location);
  }

  /**
   * Get the best port for a location
   */
  async getBestPortFor(location: string): Promise<string> {
    const ports = await this.findPortsNear(location);
    
    if (ports.length > 0) {
      // Prefer larger ports (those with higher ratings or "Port of" in name)
      const majorPort = ports.find(port => 
        port.name.toLowerCase().includes('port of') ||
        (port.rating && port.rating > 4.0)
      );
      
      if (majorPort) {
        return majorPort.name;
      }
      
      // Return the first port found
      return ports[0].name;
    }
    
    // Fallback to manual mapping
    return this.getFallbackPort(location);
  }

  /**
   * Extract airport code from airport name (simple heuristic)
   */
  private extractAirportCode(airportName: string): string {
    // Look for 3-letter codes in parentheses or at the start
    const codeMatch = airportName.match(/\b([A-Z]{3})\b/);
    if (codeMatch) {
      return codeMatch[1];
    }
    
    // Generate code from first letters of words
    const words = airportName.split(' ').filter(word => 
      word.length > 2 && !['the', 'and', 'airport', 'international'].includes(word.toLowerCase())
    );
    
    if (words.length >= 2) {
      return (words[0][0] + words[1][0] + words[1][1]).toUpperCase();
    }
    
    return 'INT'; // Default
  }

  /**
   * Fallback airport mapping
   */
  private getFallbackAirport(location: string): string {
    const airportMap: { [key: string]: string } = {
      'new york': 'JFK - John F. Kennedy International',
      'london': 'LHR - Heathrow Airport',
      'paris': 'CDG - Charles de Gaulle',
      'tokyo': 'NRT - Narita International',
      'dubai': 'DXB - Dubai International',
      'singapore': 'SIN - Changi Airport',
      'frankfurt': 'FRA - Frankfurt Airport',
      'amsterdam': 'AMS - Schiphol Airport',
      'madrid': 'MAD - Madrid-Barajas',
      'rome': 'FCO - Fiumicino Airport',
      'barcelona': 'BCN - Barcelona-El Prat',
      'casablanca': 'CMN - Mohammed V International',
      'boston': 'BOS - Logan International',
      'washington': 'IAD - Dulles International',
      'chicago': 'ORD - O\'Hare International',
      'detroit': 'DTW - Detroit Metro Wayne County',
      'denver': 'DEN - Denver International',
      'las vegas': 'LAS - McCarran International'
    };
    
    const key = location.toLowerCase().split(',')[0];
    for (const city in airportMap) {
      if (key.includes(city)) {
        return airportMap[city];
      }
    }
    return `${location} International Airport`;
  }

  /**
   * Fallback port mapping
   */
  private getFallbackPort(location: string): string {
    const portMap: { [key: string]: string } = {
      'new york': 'Port of New York and New Jersey',
      'london': 'Port of London',
      'hamburg': 'Port of Hamburg',
      'rotterdam': 'Port of Rotterdam',
      'casablanca': 'Port of Casablanca',
      'valencia': 'Port of Valencia',
      'barcelona': 'Port of Barcelona',
      'dubai': 'Port Jebel Ali',
      'singapore': 'Port of Singapore',
      'shanghai': 'Port of Shanghai',
      'los angeles': 'Port of Los Angeles',
      'boston': 'Port of Boston',
      'miami': 'Port of Miami'
    };
    
    const key = location.toLowerCase().split(',')[0];
    for (const city in portMap) {
      if (key.includes(city)) {
        return portMap[city];
      }
    }
    return `Port of ${location.split(',')[0]}`;
  }
}

export const googlePlacesService = new GooglePlacesService();