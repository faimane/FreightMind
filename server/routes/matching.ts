import { Router } from "express";
import { db } from "../../db/index.js";
import { shipments } from "../../shared/schema.js";
import { eq, and, isNull } from "drizzle-orm";

const router = Router();

// Calculate distance between two coordinates using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Check shipment type compatibility with vehicle
function isTypeCompatible(shipmentType: string, vehicleType: string): boolean {
  const compatibilityMatrix: { [key: string]: string[] } = {
    'truck': ['general', 'fragile', 'hazardous', 'oversized', 'refrigerated'],
    'van': ['general', 'fragile', 'documents', 'small_packages'],
    'refrigerated_truck': ['refrigerated', 'frozen', 'pharmaceutical'],
    'flatbed': ['oversized', 'construction', 'machinery'],
    'tanker': ['liquid', 'hazardous_liquid', 'fuel']
  };
  
  return compatibilityMatrix[vehicleType]?.includes(shipmentType) || false;
}

// Calculate route efficiency score
function calculateRouteScore(vehicleLat: number, vehicleLng: number, originLat: number, originLng: number, destLat: number, destLng: number): number {
  const vehicleToOrigin = calculateDistance(vehicleLat, vehicleLng, originLat, originLng);
  const originToDest = calculateDistance(originLat, originLng, destLat, destLng);
  const totalRoute = vehicleToOrigin + originToDest;
  
  // Better score for shorter pickup distance relative to delivery distance
  return Math.max(0, 1 - (vehicleToOrigin / (originToDest + 1)));
}

// Calculate volume from dimensions string (e.g., "100x50x30 cm")
function calculateVolume(dimensions: string): number {
  try {
    const match = dimensions.match(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)/);
    if (match) {
      const [, length, width, height] = match.map(Number);
      return length * width * height / 1000000; // Convert to cubic meters
    }
  } catch (error) {
    console.error('Error parsing dimensions:', error);
  }
  return 0;
}

// Get available vehicles (mock data for demonstration)
router.get('/vehicles', async (req, res) => {
  try {
    // Mock vehicle data - in a real system this would come from your vehicles table
    const mockVehicles = [
      {
        id: 1,
        name: "Truck Alpha",
        type: "truck",
        driverName: "John Smith",
        currentLocation: "New York, NY",
        latitude: 40.7128,
        longitude: -74.0060,
        maxWeight: 3500,
        maxVolume: 15,
        isAvailable: true
      },
      {
        id: 2,
        name: "Van Beta",
        type: "van",
        driverName: "Sarah Johnson",
        currentLocation: "Philadelphia, PA",
        latitude: 39.9526,
        longitude: -75.1652,
        maxWeight: 1500,
        maxVolume: 8,
        isAvailable: true
      },
      {
        id: 3,
        name: "Refrigerated Gamma",
        type: "refrigerated_truck",
        driverName: "Mike Wilson",
        currentLocation: "Boston, MA",
        latitude: 42.3601,
        longitude: -71.0589,
        maxWeight: 4000,
        maxVolume: 18,
        isAvailable: true
      }
    ];

    res.json(mockVehicles);
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    res.status(500).json({ message: 'Error fetching vehicles' });
  }
});

// Get unassigned shipments
router.get('/unassigned-shipments', async (req, res) => {
  try {
    const unassignedShipments = await db.query.shipments.findMany({
      where: and(
        eq(shipments.isDeleted, false),
        eq(shipments.status, 'pending')
      ),
      with: {
        originLocation: true,
        destinationLocation: true
      }
    });

    // Transform to include coordinates
    const transformedShipments = unassignedShipments.map(shipment => ({
      ...shipment,
      originCoordinates: shipment.originLocation ? 
        `${shipment.originLocation.latitude},${shipment.originLocation.longitude}` : 
        "40.7128,-74.0060", // Default NYC coordinates
      destinationCoordinates: shipment.destinationLocation ? 
        `${shipment.destinationLocation.latitude},${shipment.destinationLocation.longitude}` : 
        "34.0522,-118.2437" // Default LA coordinates
    }));

    res.json(transformedShipments);
  } catch (error) {
    console.error('Error fetching unassigned shipments:', error);
    res.status(500).json({ message: 'Error fetching unassigned shipments' });
  }
});

// Smart matching algorithm
router.post('/analyze', async (req, res) => {
  try {
    const { shipmentId } = req.body;
    
    if (!shipmentId) {
      return res.status(400).json({ message: 'Shipment ID is required' });
    }

    // Get shipment details
    const shipment = await db.query.shipments.findFirst({
      where: eq(shipments.id, shipmentId),
      with: {
        originLocation: true,
        destinationLocation: true
      }
    });

    if (!shipment) {
      return res.status(404).json({ message: 'Shipment not found' });
    }

    // Mock vehicle data for matching
    const availableVehicles = [
      {
        id: 1,
        name: "Truck Alpha",
        type: "truck",
        driverName: "John Smith",
        currentLocation: "New York, NY",
        latitude: 40.7128,
        longitude: -74.0060,
        maxWeight: 3500,
        maxVolume: 15,
        isAvailable: true
      },
      {
        id: 2,
        name: "Van Beta", 
        type: "van",
        driverName: "Sarah Johnson",
        currentLocation: "Philadelphia, PA",
        latitude: 39.9526,
        longitude: -75.1652,
        maxWeight: 1500,
        maxVolume: 8,
        isAvailable: true
      },
      {
        id: 3,
        name: "Refrigerated Gamma",
        type: "refrigerated_truck",
        driverName: "Mike Wilson",
        currentLocation: "Boston, MA",
        latitude: 42.3601,
        longitude: -71.0589,
        maxWeight: 4000,
        maxVolume: 18,
        isAvailable: true
      }
    ];

    // Get coordinates
    const originLat = shipment.originLocation?.latitude || 40.7128;
    const originLng = shipment.originLocation?.longitude || -74.0060;
    const destLat = shipment.destinationLocation?.latitude || 34.0522;
    const destLng = shipment.destinationLocation?.longitude || -118.2437;

    // Calculate matches for each vehicle
    const matches = availableVehicles.map(vehicle => {
      const distance = calculateDistance(vehicle.latitude, vehicle.longitude, originLat, originLng);
      const proximityScore = Math.max(0, 1 - (distance / 500)); // Normalize to 500km max
      
      const shipmentWeight = shipment.weight || 0;
      const capacityScore = shipmentWeight <= vehicle.maxWeight ? 1 : 0;
      
      const shipmentVolume = calculateVolume(shipment.dimensions || "100x50x30");
      const volumeScore = shipmentVolume <= vehicle.maxVolume ? 1 : 0;
      
      const typeScore = isTypeCompatible(shipment.shipmentType || 'general', vehicle.type) ? 1 : 0;
      const routeScore = calculateRouteScore(vehicle.latitude, vehicle.longitude, originLat, originLng, destLat, destLng);
      
      const overallScore = (proximityScore * 0.3 + capacityScore * 0.25 + volumeScore * 0.2 + typeScore * 0.15 + routeScore * 0.1);
      
      let recommendation = "Poor match";
      if (overallScore >= 0.8) recommendation = "Excellent match";
      else if (overallScore >= 0.6) recommendation = "Good match";
      else if (overallScore >= 0.4) recommendation = "Fair match";
      
      return {
        vehicle,
        shipment: {
          ...shipment,
          originCoordinates: `${originLat},${originLng}`,
          destinationCoordinates: `${destLat},${destLng}`
        },
        overallScore: Math.round(overallScore * 100) / 100,
        proximity: Math.round(proximityScore * 100) / 100,
        capacityScore: Math.round(capacityScore * 100) / 100,
        typeScore: Math.round(typeScore * 100) / 100,
        routeScore: Math.round(routeScore * 100) / 100,
        recommendation,
        estimatedDistance: Math.round(distance),
        estimatedTime: Math.round(distance / 60) // Assuming 60 km/h average speed
      };
    });

    // Sort by overall score
    matches.sort((a, b) => b.overallScore - a.overallScore);

    res.json({ matches });
  } catch (error) {
    console.error('Error in matching analysis:', error);
    res.status(500).json({ message: 'Error analyzing matches' });
  }
});

export default router;