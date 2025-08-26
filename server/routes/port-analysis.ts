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
}