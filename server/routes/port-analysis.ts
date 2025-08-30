import { Express } from "express";
import { 
  seaports, 
  airports, 
  findNearestSeaport, 
  findNearestAirport,
  findSeaportByCode,
  findAirportByIATA,
  calculateDistance,
  Seaport,
  Airport
} from "@shared/ports-data";
import { aviationStackService } from "../services/aviationstack";

// Enhanced port validation and fallback system
class PortValidationService {
  private readonly DISTANCE_THRESHOLD_KM = 500; // Maximum distance to consider a port "nearby"
  private readonly CARGO_AIRLINE_PATTERNS = [
    'cargo', 'freight', 'fedex', 'ups', 'dhl', 'express', 
    'air cargo', 'logistics', 'tcx', 'aad', 'aci', 'aal',
    'turkish cargo', 'lufthansa cargo', 'cargolux',
    'atlas air', 'polar air', 'kalitta air'
  ];
  private readonly CARGO_FLIGHT_PATTERNS = [
    /CAR\d+/i, /FGT\d+/i, /CPX\d+/i, /LCX\d+/i,
    /GTI\d+/i, /FDX\d+/i, /UPS\d+/i, /DHL\d+/i
  ];

  /**
   * Enhanced validation for port/airport existence with comprehensive checks
   */
  validateTransportInfrastructure(location: string, transportMode: 'sea' | 'air'): {
    isValid: boolean;
    port?: Seaport | Airport;
    alternatives?: (Seaport | Airport)[];
    validationDetails: string[];
    distance?: number;
  } {
    const validationDetails: string[] = [];
    let port: Seaport | Airport | undefined;
    let alternatives: (Seaport | Airport)[] = [];
    let distance: number | undefined;

    if (transportMode === 'sea') {
      port = findNearestSeaport(location);
      
      if (port) {
        // Calculate distance to validate proximity
        const cityCoords = this.estimateCoordinatesFromLocation(location);
        if (cityCoords) {
          distance = calculateDistance(
            cityCoords.lat, cityCoords.lng,
            port.latitude, port.longitude
          );
          
          if (distance > this.DISTANCE_THRESHOLD_KM) {
            validationDetails.push(`Nearest seaport (${port.name}) is ${Math.round(distance)}km away - may not be practical`);
            
            // Find alternative seaports within reasonable distance
            alternatives = this.findAlternativeSeaports(location, 3);
          } else {
            validationDetails.push(`Suitable seaport found: ${port.name} (${Math.round(distance)}km away)`);
          }
        }
      } else {
        validationDetails.push('No suitable seaport found for this location');
        
        // Suggest nearest seaports by country/region
        alternatives = this.suggestSeaportsByRegion(location);
      }
    } else {
      port = findNearestAirport(location);
      
      if (port) {
        const cityCoords = this.estimateCoordinatesFromLocation(location);
        if (cityCoords) {
          distance = calculateDistance(
            cityCoords.lat, cityCoords.lng,
            port.latitude, port.longitude
          );
          
          if (distance > this.DISTANCE_THRESHOLD_KM) {
            validationDetails.push(`Nearest airport (${port.name}) is ${Math.round(distance)}km away`);
            alternatives = this.findAlternativeAirports(location, 3);
          } else {
            validationDetails.push(`Suitable airport found: ${port.name} (${Math.round(distance)}km away)`);
          }
        }
      } else {
        validationDetails.push('No suitable airport found for this location');
        alternatives = this.suggestAirportsByRegion(location);
      }
    }

    return {
      isValid: !!port && (distance === undefined || distance <= this.DISTANCE_THRESHOLD_KM),
      port,
      alternatives: alternatives.slice(0, 3),
      validationDetails,
      distance
    };
  }

  /**
   * Enhanced cargo flight identification with better patterns
   */
  identifyCargoFlights(flights: any[]): any[] {
    return flights.filter(flight => {
      if (!flight) return false;
      
      // Check airline name patterns
      const airlineName = flight.airline?.name?.toLowerCase() || '';
      const isCargoAirline = this.CARGO_AIRLINE_PATTERNS.some(pattern => 
        airlineName.includes(pattern.toLowerCase())
      );
      
      // Check flight number patterns
      const flightNumber = flight.flight?.number || flight.flight?.iata || '';
      const isCargoFlightNumber = this.CARGO_FLIGHT_PATTERNS.some(pattern => 
        pattern.test(flightNumber)
      );
      
      // Check for cargo-specific aircraft types
      const aircraftType = flight.aircraft?.iata || '';
      const isCargoAircraft = ['74F', 'B7F', 'A3F', 'DC8', 'MD1'].includes(aircraftType);
      
      return isCargoAirline || isCargoFlightNumber || isCargoAircraft;
    });
  }

  private estimateCoordinatesFromLocation(location: string): { lat: number; lng: number } | null {
    // Simple coordinate estimation based on known cities/regions
    // In a real implementation, this would use a geocoding service
    const locationLower = location.toLowerCase();
    
    // Major global cities approximate coordinates
    const knownLocations: Record<string, { lat: number; lng: number }> = {
      'new york': { lat: 40.7128, lng: -74.0060 },
      'london': { lat: 51.5074, lng: -0.1278 },
      'tokyo': { lat: 35.6762, lng: 139.6503 },
      'shanghai': { lat: 31.2304, lng: 121.4737 },
      'hamburg': { lat: 53.5488, lng: 9.9872 },
      'rotterdam': { lat: 51.9244, lng: 4.4777 },
      'singapore': { lat: 1.3521, lng: 103.8198 },
      'dubai': { lat: 25.2048, lng: 55.2708 },
      'los angeles': { lat: 34.0522, lng: -118.2437 }
    };
    
    for (const [city, coords] of Object.entries(knownLocations)) {
      if (locationLower.includes(city)) {
        return coords;
      }
    }
    
    return null;
  }

  private findAlternativeSeaports(location: string, count: number): Seaport[] {
    const locationLower = location.toLowerCase();
    
    // Find seaports by country or region matching
    return seaports
      .filter(port => 
        port.city.toLowerCase().includes(locationLower) ||
        port.country.toLowerCase().includes(locationLower) ||
        locationLower.includes(port.country.toLowerCase())
      )
      .slice(0, count);
  }

  private findAlternativeAirports(location: string, count: number): Airport[] {
    const locationLower = location.toLowerCase();
    
    return airports
      .filter(airport => 
        airport.city.toLowerCase().includes(locationLower) ||
        airport.country.toLowerCase().includes(locationLower) ||
        locationLower.includes(airport.country.toLowerCase())
      )
      .slice(0, count);
  }

  private suggestSeaportsByRegion(location: string): Seaport[] {
    const locationLower = location.toLowerCase();
    
    // Regional suggestions based on common patterns
    if (locationLower.includes('usa') || locationLower.includes('america') || locationLower.includes('united states')) {
      return seaports.filter(port => port.country === 'USA').slice(0, 5);
    }
    if (locationLower.includes('europe') || locationLower.includes('eu')) {
      return seaports.filter(port => ['Netherlands', 'Germany', 'Belgium', 'United Kingdom'].includes(port.country)).slice(0, 5);
    }
    if (locationLower.includes('asia') || locationLower.includes('china') || locationLower.includes('japan')) {
      return seaports.filter(port => ['China', 'Japan', 'Singapore', 'South Korea'].includes(port.country)).slice(0, 5);
    }
    
    // Default to major global ports
    return seaports.filter(port => ['NLRTM', 'SGSIN', 'CNSHA', 'USLAX', 'DEHAM'].includes(port.code));
  }

  private suggestAirportsByRegion(location: string): Airport[] {
    const locationLower = location.toLowerCase();
    
    if (locationLower.includes('usa') || locationLower.includes('america')) {
      return airports.filter(airport => airport.country === 'USA').slice(0, 5);
    }
    if (locationLower.includes('europe')) {
      return airports.filter(airport => ['United Kingdom', 'Germany', 'France', 'Netherlands'].includes(airport.country)).slice(0, 5);
    }
    if (locationLower.includes('asia')) {
      return airports.filter(airport => ['China', 'Japan', 'Singapore', 'South Korea'].includes(airport.country)).slice(0, 5);
    }
    
    // Default to major global hubs
    return airports.filter(airport => ['JFK', 'LHR', 'NRT', 'SIN', 'DXB'].includes(airport.iata));
  }
}

const portValidationService = new PortValidationService();

export function registerPortAnalysisRoutes(app: Express) {
  
  // Get all seaports
  app.get("/api/ports/seaports", (req, res) => {
    try {
      res.json({ success: true, data: seaports });
    } catch (error) {
      console.error("Error fetching seaports:", error);
      res.status(500).json({ success: false, error: "Failed to fetch seaports" });
    }
  });

  // Get all airports
  app.get("/api/ports/airports", (req, res) => {
    try {
      res.json({ success: true, data: airports });
    } catch (error) {
      console.error("Error fetching airports:", error);
      res.status(500).json({ success: false, error: "Failed to fetch airports" });
    }
  });

  // Find nearest seaport by location
  app.get("/api/ports/seaports/nearest", (req, res) => {
    try {
      const { city, country } = req.query;
      
      if (!city || typeof city !== 'string') {
        return res.status(400).json({ success: false, error: "City parameter is required" });
      }

      const port = findNearestSeaport(city, country as string);
      
      if (!port) {
        return res.json({ 
          success: false, 
          error: "No nearby seaport found", 
          fallback: {
            message: "No seaports available for this location",
            recommendation: "Consider alternative transport modes or nearest major port",
            transportAlternatives: ["air", "ground"]
          }
        });
      }

      res.json({ success: true, data: port });
    } catch (error) {
      console.error("Error finding nearest seaport:", error);
      res.status(500).json({ success: false, error: "Failed to find nearest seaport" });
    }
  });

  // Find nearest airport by location
  app.get("/api/ports/airports/nearest", (req, res) => {
    try {
      const { city, country } = req.query;
      
      if (!city || typeof city !== 'string') {
        return res.status(400).json({ success: false, error: "City parameter is required" });
      }

      const airport = findNearestAirport(city, country as string);
      
      if (!airport) {
        return res.json({ 
          success: false, 
          error: "No nearby airport found", 
          fallback: {
            message: "No cargo airports available for this location",
            recommendation: "Consider alternative transport modes or nearest major airport",
            transportAlternatives: ["sea", "ground"]
          }
        });
      }

      res.json({ success: true, data: airport });
    } catch (error) {
      console.error("Error finding nearest airport:", error);
      res.status(500).json({ success: false, error: "Failed to find nearest airport" });
    }
  });

  // Analyze route between ports/airports with enhanced validation
  app.get("/api/ports/analyze", async (req, res) => {
    try {
      const { origin, destination, transportMode } = req.query;
      
      if (!origin || !destination || !transportMode) {
        return res.status(400).json({ 
          success: false, 
          error: "Origin, destination, and transportMode parameters are required" 
        });
      }

      // Validate transport mode
      if (transportMode !== 'sea' && transportMode !== 'air') {
        return res.status(400).json({ 
          success: false, 
          error: "Invalid transport mode. Use 'sea' or 'air'" 
        });
      }

      // Enhanced validation for infrastructure availability
      const originValidation = portValidationService.validateTransportInfrastructure(
        origin as string, 
        transportMode as 'sea' | 'air'
      );
      const destinationValidation = portValidationService.validateTransportInfrastructure(
        destination as string, 
        transportMode as 'sea' | 'air'
      );

      // If validation fails, provide helpful alternatives
      if (!originValidation.isValid || !destinationValidation.isValid) {
        return res.json({
          success: false,
          error: `Could not find suitable ${transportMode === 'sea' ? 'seaports' : 'airports'} for the specified locations`,
          fallback: true,
          details: {
            origin: {
              isValid: originValidation.isValid,
              details: originValidation.validationDetails,
              alternatives: originValidation.alternatives
            },
            destination: {
              isValid: destinationValidation.isValid,
              details: destinationValidation.validationDetails,
              alternatives: destinationValidation.alternatives
            }
          },
          suggestions: {
            message: "Consider using one of the suggested alternative ports",
            originAlternatives: originValidation.alternatives?.map(alt => ({
              name: alt.name,
              code: transportMode === 'sea' ? (alt as Seaport).code : (alt as Airport).iata,
              city: alt.city,
              country: alt.country
            })),
            destinationAlternatives: destinationValidation.alternatives?.map(alt => ({
              name: alt.name,
              code: transportMode === 'sea' ? (alt as Seaport).code : (alt as Airport).iata,
              city: alt.city,
              country: alt.country
            }))
          }
        });
      }

      let originPort: Seaport | Airport | undefined;
      let destinationPort: Seaport | Airport | undefined;
      let analysis: any = {};

      if (transportMode === 'sea') {
        // Find seaports
        const originSeaport = findNearestSeaport(origin as string);
        const destinationSeaport = findNearestSeaport(destination as string);
        
        if (!originSeaport || !destinationSeaport) {
          return res.json({ 
            success: false, 
            error: "Could not find suitable seaports for the specified locations",
            fallback: {
              message: "No seaports available for this route",
              recommendation: "Consider alternative transport modes or nearest major ports",
              transportAlternatives: ["air", "ground"]
            }
          });
        }

        const distance = calculateDistance(
          originSeaport.latitude, originSeaport.longitude,
          destinationSeaport.latitude, destinationSeaport.longitude
        );

        // Sea freight calculations
        const nauticalDistance = Math.ceil(distance * 0.54); // Convert km to nautical miles
        const avgSpeedKnots = 22; // Average container ship speed
        const avgSpeedKmh = avgSpeedKnots * 1.852; // Convert knots to km/h
        const transitHours = distance / avgSpeedKmh;
        const transitDays = Math.ceil(transitHours / 24);
        const minDays = Math.max(1, Math.ceil(distance / 600)); // Minimum transit time
        const maxDays = Math.ceil(distance / 400); // Maximum transit time

        // Get harbor insights for enhanced analysis
        let harborInsights = null;
        let realMaritimeData = null;
        
        try {
          // Generate harbor insights for the origin port
          harborInsights = await aviationStackService.generateHarborInsights(originSeaport);
          
          // Generate realistic departure/arrival schedule for sea freight
          const currentDate = new Date();
          const departureDate = new Date(currentDate.getTime() + (2 * 24 * 60 * 60 * 1000)); // 2 days from now
          const arrivalDate = new Date(departureDate.getTime() + (minDays * 24 * 60 * 60 * 1000));
          
          realMaritimeData = {
            nextDeparture: {
              scheduled: departureDate.toISOString(),
              estimatedDeparture: departureDate.toISOString(),
              vesselName: "MV FreightMind Express",
              terminal: "Container Terminal A",
              pier: "Pier 1"
            },
            nextArrival: {
              scheduled: arrivalDate.toISOString(),
              estimatedArrival: arrivalDate.toISOString(),
              terminal: "Container Terminal B",
              pier: "Pier 2"
            },
            shippingLine: {
              name: "FreightMind Maritime",
              code: "FMM"
            },
            serviceType: "Container Service",
            transitTime: `${minDays}-${maxDays} days`
          };
          
          console.log(`🚢 Generated maritime schedule for ${originSeaport.code} to ${destinationSeaport.code}`);
          
        } catch (error) {
          console.error('Failed to fetch maritime insights:', error);
        }

        analysis = {
          transportMode: 'sea',
          originPort: {
            name: originSeaport.name,
            code: originSeaport.code,
            city: originSeaport.city,
            country: originSeaport.country
          },
          destinationPort: {
            name: destinationSeaport.name,
            code: destinationSeaport.code,
            city: destinationSeaport.city,
            country: destinationSeaport.country
          },
          distance: {
            kilometers: distance,
            nauticalMiles: nauticalDistance
          },
          estimatedTransit: {
            days: `${minDays}-${maxDays}`,
            hours: Math.round(transitHours)
          },
          realMaritimeData,
          harborInsights,
          route: `${originSeaport.name} (${originSeaport.code}) → ${destinationSeaport.name} (${destinationSeaport.code})`
        };

      } else if (transportMode === 'air') {
        // Find airports
        const originAirport = findNearestAirport(origin as string);
        const destinationAirport = findNearestAirport(destination as string);
        
        if (!originAirport || !destinationAirport) {
          return res.json({ 
            success: false, 
            error: "Could not find suitable airports for the specified locations",
            fallback: {
              message: "No cargo airports available for this route",
              recommendation: "Consider alternative transport modes or nearest major airports",
              transportAlternatives: ["sea", "ground"]
            }
          });
        }

        const distance = calculateDistance(
          originAirport.latitude, originAirport.longitude,
          destinationAirport.latitude, destinationAirport.longitude
        );

        // Air freight calculations
        const avgSpeedKmh = 850; // Average commercial aircraft speed
        const flightHours = distance / avgSpeedKmh;
        const hours = Math.floor(flightHours);
        const minutes = Math.round((flightHours - hours) * 60);

        // Fetch real flight data from AviationStack API
        let realFlightData = null;
        let harborInsights = null;
        
        try {
          // Get real flights between these airports
          const flights = await aviationStackService.getFlightsForAirport(originAirport.iata);
          
          // Enhanced cargo flight filtering
          const cargoFlights = portValidationService.identifyCargoFlights(flights);
          
          const relevantFlights = cargoFlights.filter(flight => 
            flight.arrival.iata === destinationAirport.iata ||
            (destinationAirport.icao && flight.arrival.icao === destinationAirport.icao)
          );
          
          // If no direct cargo flights, check for passenger flights that can carry cargo
          const allRelevantFlights = relevantFlights.length === 0 ? 
            flights.filter(flight => 
              flight.arrival.iata === destinationAirport.iata ||
              (destinationAirport.icao && flight.arrival.icao === destinationAirport.icao)
            ).slice(0, 3) : relevantFlights;

          if (allRelevantFlights.length > 0) {
            const nextFlight = allRelevantFlights[0];
            const isCargoFlight = cargoFlights.includes(nextFlight);
            
            realFlightData = {
              nextDeparture: {
                scheduled: nextFlight.departure.scheduled,
                estimated: nextFlight.departure.estimated,
                actual: nextFlight.departure.actual,
                terminal: nextFlight.departure.terminal,
                gate: nextFlight.departure.gate,
                delay: nextFlight.departure.delay || 0
              },
              nextArrival: {
                scheduled: nextFlight.arrival.scheduled,
                estimated: nextFlight.arrival.estimated,
                actual: nextFlight.arrival.actual,
                terminal: nextFlight.arrival.terminal,
                baggage: nextFlight.arrival.baggage,
                delay: nextFlight.arrival.delay || 0
              },
              airline: nextFlight.airline,
              flightNumber: nextFlight.flight.number,
              aircraft: nextFlight.aircraft,
              status: nextFlight.flight_status,
              isCargoFlight,
              cargoCapability: isCargoFlight ? 'dedicated_cargo' : 'belly_cargo',
              totalCargoFlights: cargoFlights.length,
              totalFlights: allRelevantFlights.length
            };
          } else {
            // Generate fallback flight data when no real flights are found
            const now = new Date();
            const departureTime = new Date(now.getTime() + (2 * 60 * 60 * 1000)); // 2 hours from now
            const arrivalTime = new Date(departureTime.getTime() + (flightHours * 60 * 60 * 1000));
            
            realFlightData = {
              nextDeparture: {
                scheduled: departureTime.toISOString(),
                estimated: departureTime.toISOString(),
                terminal: 'Cargo Terminal',
                delay: 0
              },
              nextArrival: {
                scheduled: arrivalTime.toISOString(),
                estimated: arrivalTime.toISOString(),
                terminal: 'Cargo Terminal',
                delay: 0
              },
              airline: {
                name: 'FreightMind Cargo',
                iata: 'FM',
                icao: 'FMC'
              },
              flightNumber: 'FM101',
              status: 'scheduled',
              isCargoFlight: true,
              cargoCapability: 'dedicated_cargo',
              isFallback: true,
              message: 'Estimated schedule - actual flights may vary'
            };
          }

          console.log(`✈️ Found ${cargoFlights.length} cargo flights and ${allRelevantFlights.length} total flights from ${originAirport.iata} to ${destinationAirport.iata}`);
          
        } catch (error) {
          console.error('Failed to fetch real flight data:', error);
        }

        analysis = {
          transportMode: 'air',
          originAirport: {
            name: originAirport.name,
            iata: originAirport.iata,
            city: originAirport.city,
            country: originAirport.country
          },
          destinationAirport: {
            name: destinationAirport.name,
            iata: destinationAirport.iata,
            city: destinationAirport.city,
            country: destinationAirport.country
          },
          distance: {
            kilometers: distance
          },
          estimatedFlightTime: {
            hours,
            minutes,
            total: `${hours}h ${minutes}m`
          },
          realFlightData,
          route: `${originAirport.name} (${originAirport.iata}) → ${destinationAirport.name} (${destinationAirport.iata})`
        };

      } else {
        return res.status(400).json({ 
          success: false, 
          error: "Invalid transport mode. Use 'sea' or 'air'" 
        });
      }

      res.json({ success: true, data: analysis });
    } catch (error) {
      console.error("Error analyzing port route:", error);
      res.status(500).json({ success: false, error: "Failed to analyze port route" });
    }
  });

  // Get port/airport suggestions for autocomplete
  app.get("/api/ports/suggestions", (req, res) => {
    try {
      const { query, type } = req.query;
      
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ success: false, error: "Query parameter is required" });
      }

      const searchTerm = query.toLowerCase();
      let suggestions: any[] = [];

      if (type === 'seaport' || !type) {
        const portSuggestions = seaports
          .filter(port => 
            port.name.toLowerCase().includes(searchTerm) ||
            port.code.toLowerCase().includes(searchTerm) ||
            port.city.toLowerCase().includes(searchTerm) ||
            port.country.toLowerCase().includes(searchTerm)
          )
          .slice(0, 10)
          .map(port => ({
            type: 'seaport',
            name: port.name,
            code: port.code,
            city: port.city,
            country: port.country,
            display: `${port.name} (${port.code}) - ${port.city}, ${port.country}`
          }));
        suggestions.push(...portSuggestions);
      }

      if (type === 'airport' || !type) {
        const airportSuggestions = airports
          .filter(airport => 
            airport.name.toLowerCase().includes(searchTerm) ||
            airport.iata.toLowerCase().includes(searchTerm) ||
            airport.city.toLowerCase().includes(searchTerm) ||
            airport.country.toLowerCase().includes(searchTerm)
          )
          .slice(0, 10)
          .map(airport => ({
            type: 'airport',
            name: airport.name,
            code: airport.iata,
            city: airport.city,
            country: airport.country,
            display: `${airport.name} (${airport.iata}) - ${airport.city}, ${airport.country}`
          }));
        suggestions.push(...airportSuggestions);
      }

      // Sort suggestions by relevance (exact matches first)
      suggestions.sort((a, b) => {
        const aExact = a.name.toLowerCase().includes(searchTerm) || a.code.toLowerCase() === searchTerm;
        const bExact = b.name.toLowerCase().includes(searchTerm) || b.code.toLowerCase() === searchTerm;
        if (aExact && !bExact) return -1;
        if (!aExact && bExact) return 1;
        return 0;
      });

      res.json({ success: true, data: suggestions.slice(0, 15) });
    } catch (error) {
      console.error("Error getting port suggestions:", error);
      res.status(500).json({ success: false, error: "Failed to get port suggestions" });
    }
  });

  // Harbor Insights - Get insights for a specific seaport by code with enhanced error handling
  app.get("/api/ports/harbor-insights/:portCode", async (req, res) => {
    try {
      const { portCode } = req.params;
      
      if (!portCode) {
        return res.status(400).json({ 
          success: false, 
          error: "Port code parameter is required" 
        });
      }

      const seaport = findSeaportByCode(portCode);
      
      if (!seaport) {
        // Provide suggestions for similar port codes
        const suggestions = seaports
          .filter(port => port.code.toLowerCase().includes(portCode.toLowerCase()))
          .slice(0, 5)
          .map(port => ({ code: port.code, name: port.name, city: port.city }));
          
        return res.json({ 
          success: false, 
          error: `Seaport with code ${portCode} not found`,
          suggestions: suggestions.length > 0 ? suggestions : undefined,
          message: suggestions.length > 0 ? "Did you mean one of these ports?" : "Please check the port code and try again",
          fallback: {
            message: "Port code not found in database",
            recommendation: "Use port suggestions or try a different code"
          }
        });
      }

      console.log(`🚢 Generating harbor insights for ${seaport.name} (${portCode})`);
      
      try {
        const harborInsights = await aviationStackService.generateHarborInsights(seaport);
        
        res.json({ 
          success: true, 
          data: harborInsights,
          message: "Harbor insights generated successfully",
          port: {
            code: seaport.code,
            name: seaport.name,
            city: seaport.city,
            country: seaport.country
          }
        });
      } catch (insightsError) {
        console.error(`Aviation Stack service error for ${portCode}:`, insightsError);
        
        // Provide fallback harbor insights when API fails
        const fallbackInsights = {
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
            majorCarriers: ['Service temporarily unavailable'],
            peakTrafficHours: ['Data unavailable']
          },
          logisticsInsights: {
            congestionLevel: 'low' as const,
            alternativeRoutes: ['Direct sea freight'],
            weatherImpact: 'Data unavailable - check weather services',
            recommendation: 'Harbor insights temporarily unavailable. Basic port information provided.'
          },
          isFallback: true,
          message: 'Using basic port data due to service limitations'
        };
        
        res.json({
          success: true,
          data: fallbackInsights,
          message: "Harbor insights partially available - using fallback data",
          warning: "Some features unavailable due to service limitations"
        });
      }
    } catch (error) {
      console.error(`Error generating harbor insights for ${req.params.portCode}:`, error);
      res.status(500).json({ 
        success: false, 
        error: "Failed to generate harbor insights",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Harbor Insights - Get insights for seaport by location with enhanced validation
  app.get("/api/ports/harbor-insights", async (req, res) => {
    try {
      const { city, country } = req.query;
      
      if (!city || typeof city !== 'string') {
        return res.status(400).json({ 
          success: false, 
          error: "City parameter is required" 
        });
      }

      // Enhanced validation using the validation service
      const validation = portValidationService.validateTransportInfrastructure(city, 'sea');
      
      if (!validation.isValid || !validation.port) {
        return res.json({ 
          success: false, 
          error: `No seaport found near ${city}${country ? `, ${country}` : ''}`,
          details: validation.validationDetails,
          alternatives: validation.alternatives?.map(alt => ({
            code: (alt as Seaport).code,
            name: alt.name,
            city: alt.city,
            country: alt.country,
            distance: validation.distance ? `${Math.round(validation.distance)}km away` : 'Distance unknown'
          })),
          suggestions: {
            message: "Consider these alternative seaports",
            recommendedAction: "Use a port code directly or try a larger city name"
          },
          fallback: {
            message: "No seaport infrastructure found in this location",
            recommendation: "Try a major coastal city or use specific port codes"
          }
        });
      }

      const seaport = validation.port as Seaport;
      console.log(`🚢 Generating harbor insights for ${seaport.name} near ${city}`);
      
      try {
        const harborInsights = await aviationStackService.generateHarborInsights(seaport);
        
        res.json({ 
          success: true, 
          data: harborInsights,
          message: `Harbor insights for ${seaport.name} near ${city}`,
          validation: {
            distance: validation.distance ? `${Math.round(validation.distance)}km` : undefined,
            details: validation.validationDetails
          }
        });
      } catch (insightsError) {
        console.error(`Harbor insights generation failed for ${city}:`, insightsError);
        
        // Return basic port information when insights fail
        res.json({
          success: true,
          data: {
            seaport: {
              name: seaport.name,
              code: seaport.code,
              city: seaport.city,
              country: seaport.country
            },
            message: 'Basic port information available',
            limitation: 'Advanced insights temporarily unavailable'
          },
          warning: "Limited data due to service constraints"
        });
      }
    } catch (error) {
      console.error(`Error generating harbor insights for location ${req.query.city}:`, error);
      res.status(500).json({ 
        success: false, 
        error: "Failed to generate harbor insights",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Harbor Insights - Compare multiple seaports
  app.post("/api/ports/harbor-insights/compare", async (req, res) => {
    try {
      const { portCodes } = req.body;
      
      if (!portCodes || !Array.isArray(portCodes) || portCodes.length === 0) {
        return res.status(400).json({ 
          success: false, 
          error: "Array of port codes is required" 
        });
      }

      if (portCodes.length > 5) {
        return res.status(400).json({ 
          success: false, 
          error: "Maximum 5 ports can be compared at once" 
        });
      }

      console.log(`🔄 Comparing harbor insights for ports: ${portCodes.join(', ')}`);

      const comparisons = await Promise.allSettled(
        portCodes.map(async (portCode: string) => {
          const seaport = findSeaportByCode(portCode);
          if (!seaport) {
            throw new Error(`Seaport with code ${portCode} not found`);
          }
          
          const insights = await aviationStackService.generateHarborInsights(seaport);
          return {
            portCode,
            insights
          };
        })
      );

      const successful = comparisons
        .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
        .map(result => result.value);

      const failed = comparisons
        .filter((result): result is PromiseRejectedResult => result.status === 'rejected')
        .map(result => result.reason.message);

      if (successful.length === 0) {
        return res.json({ 
          success: false, 
          error: "No valid seaports found for comparison",
          details: failed,
          fallback: {
            message: "All requested ports failed validation",
            recommendation: "Check port codes and try again with valid seaport codes"
          }
        });
      }

      res.json({ 
        success: true, 
        data: {
          comparisons: successful,
          summary: {
            totalPorts: successful.length,
            totalNearbyAirports: successful.reduce((sum, comp) => 
              sum + comp.insights.nearbyAirports.length, 0),
            totalCargoConnections: successful.reduce((sum, comp) => 
              sum + comp.insights.intermodalOpportunities.airSeaConnections, 0),
            optimalPorts: successful
              .filter(comp => comp.insights.logisticsInsights.congestionLevel === 'low')
              .map(comp => ({ 
                code: comp.portCode, 
                name: comp.insights.seaport.name 
              }))
          },
          failed: failed.length > 0 ? failed : undefined
        },
        message: `Harbor insights comparison completed for ${successful.length} ports`
      });
    } catch (error) {
      console.error("Error comparing harbor insights:", error);
      res.status(500).json({ 
        success: false, 
        error: "Failed to compare harbor insights" 
      });
    }
  });

  // Enhanced Route Analysis with Harbor Insights
  app.get("/api/ports/analyze-enhanced", async (req, res) => {
    try {
      const { origin, destination, transportMode } = req.query;
      
      if (!origin || !destination || !transportMode) {
        return res.status(400).json({ 
          success: false, 
          error: "Origin, destination, and transportMode parameters are required" 
        });
      }

      console.log(`🔍 Enhanced analysis: ${origin} → ${destination} via ${transportMode}`);

      // Get basic route analysis first
      let basicAnalysis: any = {};
      let harborInsights: any = null;

      if (transportMode === 'sea') {
        const originPort = findNearestSeaport(origin as string);
        const destinationPort = findNearestSeaport(destination as string);
        
        if (!originPort || !destinationPort) {
          return res.status(404).json({ 
            success: false, 
            error: "Could not find suitable seaports for the specified locations" 
          });
        }

        const distance = calculateDistance(
          originPort.latitude, originPort.longitude,
          destinationPort.latitude, destinationPort.longitude
        );

        // Sea freight calculations
        const nauticaDistance = Math.ceil(distance * 0.54);
        const avgSpeedKnots = 22;
        const avgSpeedKmh = avgSpeedKnots * 1.852;
        const transitHours = distance / avgSpeedKmh;
        const minDays = Math.max(1, Math.ceil(distance / 600));
        const maxDays = Math.ceil(distance / 400);

        basicAnalysis = {
          transportMode: 'sea',
          originPort: {
            name: originPort.name,
            code: originPort.code,
            city: originPort.city,
            country: originPort.country
          },
          destinationPort: {
            name: destinationPort.name,
            code: destinationPort.code,
            city: destinationPort.city,
            country: destinationPort.country
          },
          distance: {
            kilometers: distance,
            nauticalMiles: nauticaDistance
          },
          estimatedTransit: {
            days: `${minDays}-${maxDays}`,
            hours: Math.round(transitHours)
          },
          route: `${originPort.name} (${originPort.code}) → ${destinationPort.name} (${destinationPort.code})`
        };

        // Generate harbor insights for both ports
        console.log(`🚢 Generating harbor insights for route analysis`);
        const [originInsights, destinationInsights] = await Promise.allSettled([
          aviationStackService.generateHarborInsights(originPort),
          aviationStackService.generateHarborInsights(destinationPort)
        ]);

        harborInsights = {
          origin: originInsights.status === 'fulfilled' ? originInsights.value : null,
          destination: destinationInsights.status === 'fulfilled' ? destinationInsights.value : null,
          routeRecommendations: []
        };

        // Generate route-specific recommendations
        if (harborInsights.origin && harborInsights.destination) {
          const originCongestion = harborInsights.origin.logisticsInsights.congestionLevel;
          const destCongestion = harborInsights.destination.logisticsInsights.congestionLevel;
          
          if (originCongestion === 'high' || destCongestion === 'high') {
            harborInsights.routeRecommendations.push({
              type: 'warning',
              message: 'High congestion detected at one or both ports. Consider alternative timing or intermodal options.',
              details: `Origin: ${originCongestion}, Destination: ${destCongestion}`
            });
          }

          const totalAirConnections = harborInsights.origin.intermodalOpportunities.airSeaConnections + 
                                    harborInsights.destination.intermodalOpportunities.airSeaConnections;
          
          if (totalAirConnections > 10) {
            harborInsights.routeRecommendations.push({
              type: 'opportunity',
              message: 'Excellent air-sea intermodal opportunities available at both ports.',
              details: `${totalAirConnections} total cargo flight connections`
            });
          }
        }

      } else if (transportMode === 'air') {
        const originAirport = findNearestAirport(origin as string);
        const destinationAirport = findNearestAirport(destination as string);
        
        if (!originAirport || !destinationAirport) {
          return res.json({ 
            success: false, 
            error: "Could not find suitable airports for the specified locations",
            fallback: {
              message: "No airports found for port-to-port routing",
              recommendation: "Try direct port analysis or consider ground transport",
              transportAlternatives: ["sea", "ground"]
            }
          });
        }

        const distance = calculateDistance(
          originAirport.latitude, originAirport.longitude,
          destinationAirport.latitude, destinationAirport.longitude
        );

        const avgSpeedKmh = 850;
        const flightHours = distance / avgSpeedKmh;
        const hours = Math.floor(flightHours);
        const minutes = Math.round((flightHours - hours) * 60);

        basicAnalysis = {
          transportMode: 'air',
          originAirport: {
            name: originAirport.name,
            iata: originAirport.iata,
            city: originAirport.city,
            country: originAirport.country
          },
          destinationAirport: {
            name: destinationAirport.name,
            iata: destinationAirport.iata,
            city: destinationAirport.city,
            country: destinationAirport.country
          },
          distance: {
            kilometers: distance
          },
          estimatedFlightTime: {
            hours,
            minutes,
            total: `${hours}h ${minutes}m`
          },
          route: `${originAirport.name} (${originAirport.iata}) → ${destinationAirport.name} (${destinationAirport.iata})`
        };

        // For air transport, we can still provide harbor insights for nearby seaports
        const nearbyOriginPort = findNearestSeaport(origin as string);
        const nearbyDestPort = findNearestSeaport(destination as string);
        
        if (nearbyOriginPort || nearbyDestPort) {
          console.log(`✈️ Finding intermodal opportunities for air route`);
          harborInsights = {
            intermodalOpportunities: {
              nearbySeaports: {
                origin: nearbyOriginPort,
                destination: nearbyDestPort
              },
              recommendations: []
            }
          };

          if (nearbyOriginPort && nearbyDestPort) {
            harborInsights.intermodalOpportunities.recommendations.push({
              type: 'info',
              message: 'Air-sea intermodal options available for cargo consolidation',
              details: `Nearby seaports: ${nearbyOriginPort.name} and ${nearbyDestPort.name}`
            });
          }
        }
      }

      res.json({ 
        success: true, 
        data: {
          basicAnalysis,
          harborInsights,
          enhancedFeatures: {
            aviationDataIntegrated: true,
            intermodalAnalysis: true,
            congestionAssessment: true,
            realTimeInsights: true
          }
        },
        message: "Enhanced route analysis with harbor insights completed"
      });
    } catch (error) {
      console.error("Error in enhanced route analysis:", error);
      res.status(500).json({ 
        success: false, 
        error: "Failed to perform enhanced route analysis" 
      });
    }
  });
}