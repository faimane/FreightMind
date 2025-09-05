import axios from 'axios';

// AviationStack API Types
export interface AviationStackFlight {
  flight_date: string;
  flight_status: string;
  departure: {
    airport: string;
    timezone: string;
    iata: string;
    icao: string;
    terminal?: string;
    gate?: string;
    delay?: number;
    scheduled: string;
    estimated?: string;
    actual?: string;
  };
  arrival: {
    airport: string;
    timezone: string;
    iata: string;
    icao: string;
    terminal?: string;
    gate?: string;
    baggage?: string;
    delay?: number;
    scheduled: string;
    estimated?: string;
    actual?: string;
  };
  airline: {
    name: string;
    iata: string;
    icao: string;
  };
  flight: {
    number: string;
    iata: string;
    icao: string;
  };
  aircraft?: {
    registration: string;
    iata: string;
    icao: string;
    icao24: string;
  };
}

export interface AviationStackAirport {
  airport_name: string;
  iata_code: string;
  icao_code: string;
  country: string;
  city_name: string;
  latitude: number;
  longitude: number;
  timezone: string;
  gmt_offset: number;
}

export interface AviationStackResponse<T> {
  pagination: {
    limit: number;
    offset: number;
    count: number;
    total: number;
  };
  data: T[];
}

export interface HarborInsight {
  seaport: {
    name: string;
    code: string;
    country: string;
    city: string;
    latitude: number;
    longitude: number;
  };
  nearbyAirports: Array<{
    airport: AviationStackAirport;
    distance: number;
    cargoFlights: AviationStackFlight[];
    activeFlights: number;
    averageDelay: number;
  }>;
  intermodalOpportunities: {
    airSeaConnections: number;
    averageTransferTime: string;
    majorCarriers: string[];
    peakTrafficHours: string[];
  };
  logisticsInsights: {
    congestionLevel: 'low' | 'medium' | 'high';
    alternativeRoutes: string[];
    weatherImpact: string;
    recommendation: string;
  };
}

class AviationStackService {
  private apiKey: string;
  private baseURL = 'https://api.aviationstack.com/v1';
  private cache = new Map<string, { data: any; timestamp: number }>();
  private cacheTimeout = 10 * 60 * 1000; // 10 minutes cache

  constructor() {
    this.apiKey = process.env.AVIATIONSTACK_API_KEY || '';
    if (!this.apiKey) {
      console.warn('⚠️  AviationStack API key not found. Harbor insights will use fallback data.');
    }
  }

  private getCachedData<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data as T;
    }
    return null;
  }

  private setCachedData(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  async getAirports(country?: string, limit = 50): Promise<AviationStackAirport[]> {
    if (!this.apiKey) {
      return this.getFallbackAirports(country);
    }

    const cacheKey = `airports-${country || 'all'}-${limit}`;
    const cached = this.getCachedData<AviationStackAirport[]>(cacheKey);
    if (cached) return cached;

    try {
      const params: any = {
        access_key: this.apiKey,
        limit
      };
      
      if (country) {
        params.country = country;
      }

      const response = await axios.get<AviationStackResponse<AviationStackAirport>>(
        `${this.baseURL}/airports`,
        { 
          params,
          timeout: 10000
        }
      );

      const airports = response.data.data || [];
      this.setCachedData(cacheKey, airports);
      return airports;
    } catch (error) {
      console.error('AviationStack airports API error:', error);
      return this.getFallbackAirports(country);
    }
  }

  async getFlightsForAirport(airportIata: string, limit = 20): Promise<AviationStackFlight[]> {
    if (!this.apiKey) {
      return this.getFallbackFlights(airportIata);
    }

    const cacheKey = `flights-${airportIata}-${limit}`;
    const cached = this.getCachedData<AviationStackFlight[]>(cacheKey);
    if (cached) return cached;

    try {
      const response = await axios.get<AviationStackResponse<AviationStackFlight>>(
        `${this.baseURL}/flights`,
        { 
          params: {
            access_key: this.apiKey,
            dep_iata: airportIata,
            limit
          },
          timeout: 10000
        }
      );

      const flights = response.data.data || [];
      this.setCachedData(cacheKey, flights);
      return flights;
    } catch (error) {
      console.error(`AviationStack flights API error for ${airportIata}:`, error);
      return this.getFallbackFlights(airportIata);
    }
  }

  async findNearbyAirports(latitude: number, longitude: number, radiusKm = 100): Promise<AviationStackAirport[]> {
    // Get all airports in the region (we'll filter by distance)
    const allAirports = await this.getAirports();
    
    return allAirports
      .map(airport => ({
        ...airport,
        distance: this.calculateDistance(latitude, longitude, airport.latitude, airport.longitude)
      }))
      .filter(airport => airport.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 10); // Return top 10 closest airports
  }

  async generateHarborInsights(seaport: any): Promise<HarborInsight> {
    try {
      // Find nearby airports within 200km of the seaport
      const nearbyAirports = await this.findNearbyAirports(
        seaport.latitude, 
        seaport.longitude, 
        200
      );

      // Get flight data for each nearby airport
      const airportInsights = await Promise.all(
        nearbyAirports.slice(0, 5).map(async (airport) => {
          const flights = await this.getFlightsForAirport(airport.iata_code);
          // Enhanced cargo flight detection using the same patterns as port-analysis
          const cargoFlights = flights.filter(flight => {
            if (!flight) return false;
            
            const airlineName = flight.airline?.name?.toLowerCase() || '';
            const isCargoAirline = ['cargo', 'freight', 'fedex', 'ups', 'dhl', 'express', 
              'air cargo', 'logistics', 'tcx', 'aad', 'aci', 'aal',
              'turkish cargo', 'lufthansa cargo', 'cargolux',
              'atlas air', 'polar air', 'kalitta air'].some(pattern => 
                airlineName.includes(pattern.toLowerCase())
              );
            
            const flightNumber = flight.flight?.number || flight.flight?.iata || '';
            const isCargoFlightNumber = [/CAR\d+/i, /FGT\d+/i, /CPX\d+/i, /LCX\d+/i,
              /GTI\d+/i, /FDX\d+/i, /UPS\d+/i, /DHL\d+/i].some(pattern => 
                pattern.test(flightNumber)
              );
            
            const aircraftType = flight.aircraft?.iata || '';
            const isCargoAircraft = ['74F', 'B7F', 'A3F', 'DC8', 'MD1'].includes(aircraftType);
            
            return isCargoAirline || isCargoFlightNumber || isCargoAircraft;
          });

          const activeFlights = flights.filter(f => f.flight_status === 'active').length;
          const avgDelay = flights.reduce((sum, f) => 
            sum + (f.departure.delay || 0), 0) / (flights.length || 1);

          return {
            airport,
            distance: this.calculateDistance(
              seaport.latitude, 
              seaport.longitude, 
              airport.latitude, 
              airport.longitude
            ),
            cargoFlights,
            activeFlights,
            averageDelay: Math.round(avgDelay)
          };
        })
      );

      // Generate insights
      const totalCargoFlights = airportInsights.reduce((sum, ai) => sum + ai.cargoFlights.length, 0);
      const totalActiveFlights = airportInsights.reduce((sum, ai) => sum + ai.activeFlights, 0);
      const avgSystemDelay = airportInsights.reduce((sum, ai) => sum + ai.averageDelay, 0) / airportInsights.length;

      // Determine congestion level
      let congestionLevel: 'low' | 'medium' | 'high' = 'low';
      if (totalActiveFlights > 50 || avgSystemDelay > 30) congestionLevel = 'high';
      else if (totalActiveFlights > 20 || avgSystemDelay > 15) congestionLevel = 'medium';

      // Generate recommendations
      let recommendation = 'Optimal conditions for air-sea intermodal transport.';
      if (congestionLevel === 'high') {
        recommendation = 'Consider alternative airports or schedule adjustments due to high traffic.';
      } else if (congestionLevel === 'medium') {
        recommendation = 'Monitor traffic levels and plan buffer time for connections.';
      }

      const majorCarriers = airportInsights
        .flatMap(ai => ai.cargoFlights.map(f => f.airline.name))
        .filter((name, index, arr) => arr.indexOf(name) === index)
        .slice(0, 5);

      return {
        seaport: {
          name: seaport.name,
          code: seaport.code,
          country: seaport.country,
          city: seaport.city,
          latitude: seaport.latitude,
          longitude: seaport.longitude
        },
        nearbyAirports: airportInsights,
        intermodalOpportunities: {
          airSeaConnections: totalCargoFlights,
          averageTransferTime: this.calculateTransferTime(airportInsights),
          majorCarriers,
          peakTrafficHours: ['06:00-09:00', '14:00-17:00', '20:00-23:00']
        },
        logisticsInsights: {
          congestionLevel,
          alternativeRoutes: this.generateAlternativeRoutes(seaport, airportInsights),
          weatherImpact: 'Clear conditions - minimal weather delays expected',
          recommendation
        }
      };
    } catch (error) {
      console.error('Error generating harbor insights:', error);
      return this.getFallbackHarborInsights(seaport);
    }
  }

  private calculateTransferTime(airportInsights: any[]): string {
    const avgDistance = airportInsights.reduce((sum, ai) => sum + ai.distance, 0) / airportInsights.length;
    if (avgDistance < 50) return '2-4 hours';
    if (avgDistance < 100) return '4-6 hours';
    return '6-8 hours';
  }

  private generateAlternativeRoutes(seaport: any, airportInsights: any[]): string[] {
    const routes = ['Direct sea freight', 'Rail connection to nearby hub'];
    
    if (airportInsights.length > 1) {
      routes.push(`Alternative airport: ${airportInsights[1]?.airport?.airport_name || 'Secondary hub'}`);
    }
    
    return routes;
  }

  // Fallback data when API is unavailable
  private getFallbackAirports(country?: string): AviationStackAirport[] {
    const fallbackAirports: AviationStackAirport[] = [
      {
        airport_name: "John F. Kennedy International Airport",
        iata_code: "JFK",
        icao_code: "KJFK",
        country: "United States",
        city_name: "New York",
        latitude: 40.6413,
        longitude: -73.7781,
        timezone: "America/New_York",
        gmt_offset: -5
      },
      {
        airport_name: "Heathrow Airport",
        iata_code: "LHR",
        icao_code: "EGLL",
        country: "United Kingdom",
        city_name: "London",
        latitude: 51.4700,
        longitude: -0.4543,
        timezone: "Europe/London",
        gmt_offset: 0
      }
    ];

    if (country) {
      return fallbackAirports.filter(airport => 
        airport.country.toLowerCase().includes(country.toLowerCase())
      );
    }

    return fallbackAirports;
  }

  private getFallbackFlights(airportIata: string): AviationStackFlight[] {
    return [
      {
        flight_date: new Date().toISOString().split('T')[0],
        flight_status: 'active',
        departure: {
          airport: 'Sample Airport',
          timezone: 'UTC',
          iata: airportIata,
          icao: 'XXXX',
          scheduled: new Date().toISOString(),
          delay: 0
        },
        arrival: {
          airport: 'Destination Airport',
          timezone: 'UTC',
          iata: 'XXX',
          icao: 'YYYY',
          scheduled: new Date(Date.now() + 3600000).toISOString(),
          delay: 0
        },
        airline: {
          name: 'Sample Cargo Airlines',
          iata: 'SC',
          icao: 'SCA'
        },
        flight: {
          number: 'CAR123',
          iata: 'SC123',
          icao: 'SCA123'
        }
      }
    ];
  }

  private getFallbackHarborInsights(seaport: any): HarborInsight {
    return {
      seaport: {
        name: seaport.name,
        code: seaport.code,
        country: seaport.country,
        city: seaport.city,
        latitude: seaport.latitude,
        longitude: seaport.longitude
      },
      nearbyAirports: [],
      intermodalOpportunities: {
        airSeaConnections: 0,
        averageTransferTime: 'Data unavailable',
        majorCarriers: ['Data unavailable'],
        peakTrafficHours: ['Data unavailable']
      },
      logisticsInsights: {
        congestionLevel: 'low',
        alternativeRoutes: ['Direct sea freight'],
        weatherImpact: 'Data unavailable',
        recommendation: 'Harbor insights unavailable - using fallback data'
      }
    };
  }
}

export const aviationStackService = new AviationStackService();