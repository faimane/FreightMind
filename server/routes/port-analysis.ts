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
        return res.status(404).json({ success: false, error: "No nearby seaport found" });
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
        return res.status(404).json({ success: false, error: "No nearby airport found" });
      }

      res.json({ success: true, data: airport });
    } catch (error) {
      console.error("Error finding nearest airport:", error);
      res.status(500).json({ success: false, error: "Failed to find nearest airport" });
    }
  });

  // Analyze route between ports/airports
  app.get("/api/ports/analyze", (req, res) => {
    try {
      const { origin, destination, transportMode } = req.query;
      
      if (!origin || !destination || !transportMode) {
        return res.status(400).json({ 
          success: false, 
          error: "Origin, destination, and transportMode parameters are required" 
        });
      }

      let originPort: Seaport | Airport | undefined;
      let destinationPort: Seaport | Airport | undefined;
      let analysis: any = {};

      if (transportMode === 'sea') {
        // Find seaports
        originPort = findNearestSeaport(origin as string);
        destinationPort = findNearestSeaport(destination as string);
        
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
        const nauticaDistance = Math.ceil(distance * 0.54); // Convert km to nautical miles
        const avgSpeedKnots = 22; // Average container ship speed
        const avgSpeedKmh = avgSpeedKnots * 1.852; // Convert knots to km/h
        const transitHours = distance / avgSpeedKmh;
        const transitDays = Math.ceil(transitHours / 24);
        const minDays = Math.max(1, Math.ceil(distance / 600)); // Minimum transit time
        const maxDays = Math.ceil(distance / 400); // Maximum transit time

        analysis = {
          transportMode: 'sea',
          originPort: {
            name: originPort.name,
            code: (originPort as Seaport).code,
            city: originPort.city,
            country: originPort.country
          },
          destinationPort: {
            name: destinationPort.name,
            code: (destinationPort as Seaport).code,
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
          route: `${originPort.name} (${(originPort as Seaport).code}) → ${destinationPort.name} (${(destinationPort as Seaport).code})`
        };

      } else if (transportMode === 'air') {
        // Find airports
        originPort = findNearestAirport(origin as string);
        destinationPort = findNearestAirport(destination as string);
        
        if (!originPort || !destinationPort) {
          return res.status(404).json({ 
            success: false, 
            error: "Could not find suitable airports for the specified locations" 
          });
        }

        const distance = calculateDistance(
          originPort.latitude, originPort.longitude,
          destinationPort.latitude, destinationPort.longitude
        );

        // Air freight calculations
        const avgSpeedKmh = 850; // Average commercial aircraft speed
        const flightHours = distance / avgSpeedKmh;
        const hours = Math.floor(flightHours);
        const minutes = Math.round((flightHours - hours) * 60);

        analysis = {
          transportMode: 'air',
          originAirport: {
            name: originPort.name,
            iata: (originPort as Airport).iata,
            city: originPort.city,
            country: originPort.country
          },
          destinationAirport: {
            name: destinationPort.name,
            iata: (destinationPort as Airport).iata,
            city: destinationPort.city,
            country: destinationPort.country
          },
          distance: {
            kilometers: distance
          },
          estimatedFlightTime: {
            hours,
            minutes,
            total: `${hours}h ${minutes}m`
          },
          route: `${originPort.name} (${(originPort as Airport).iata}) → ${destinationPort.name} (${(destinationPort as Airport).iata})`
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

  // Harbor Insights - Get insights for a specific seaport by code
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
        return res.status(404).json({ 
          success: false, 
          error: `Seaport with code ${portCode} not found` 
        });
      }

      console.log(`🚢 Generating harbor insights for ${seaport.name} (${portCode})`);
      const harborInsights = await aviationStackService.generateHarborInsights(seaport);

      res.json({ 
        success: true, 
        data: harborInsights,
        message: "Harbor insights generated successfully"
      });
    } catch (error) {
      console.error(`Error generating harbor insights for ${req.params.portCode}:`, error);
      res.status(500).json({ 
        success: false, 
        error: "Failed to generate harbor insights" 
      });
    }
  });

  // Harbor Insights - Get insights for seaport by location
  app.get("/api/ports/harbor-insights", async (req, res) => {
    try {
      const { city, country } = req.query;
      
      if (!city || typeof city !== 'string') {
        return res.status(400).json({ 
          success: false, 
          error: "City parameter is required" 
        });
      }

      const seaport = findNearestSeaport(city, country as string);
      
      if (!seaport) {
        return res.status(404).json({ 
          success: false, 
          error: `No seaport found near ${city}${country ? `, ${country}` : ''}` 
        });
      }

      console.log(`🚢 Generating harbor insights for ${seaport.name} near ${city}`);
      const harborInsights = await aviationStackService.generateHarborInsights(seaport);

      res.json({ 
        success: true, 
        data: harborInsights,
        message: `Harbor insights for ${seaport.name} near ${city}`
      });
    } catch (error) {
      console.error(`Error generating harbor insights for location ${req.query.city}:`, error);
      res.status(500).json({ 
        success: false, 
        error: "Failed to generate harbor insights" 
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
        return res.status(404).json({ 
          success: false, 
          error: "No valid seaports found for comparison",
          details: failed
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
          return res.status(404).json({ 
            success: false, 
            error: "Could not find suitable airports for the specified locations" 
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