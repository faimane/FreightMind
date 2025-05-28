import { Router } from 'express';
import { db } from '../../db/index.js';
import { shipments, vehicles, users } from '../../shared/schema.js';
import { eq, and, isNull } from 'drizzle-orm';

const router = Router();

// Helper function to calculate distance between two coordinates using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Check shipment type compatibility with vehicle
function isTypeCompatible(shipmentType: string, vehicleType: string): boolean {
  const compatibility: Record<string, string[]> = {
    'van': ['standard', 'express', 'fragile'],
    'truck': ['standard', 'express', 'heavy', 'bulk'],
    'refrigerated': ['perishable', 'frozen', 'temperature_controlled'],
    'flatbed': ['oversized', 'construction', 'machinery'],
    'container': ['bulk', 'international', 'standard'],
  };
  
  return compatibility[vehicleType]?.includes(shipmentType) || false;
}

// Calculate route efficiency score
function calculateRouteScore(vehicleLat: number, vehicleLng: number, originLat: number, originLng: number, destLat: number, destLng: number): number {
  const pickupDistance = calculateDistance(vehicleLat, vehicleLng, originLat, originLng);
  const deliveryDistance = calculateDistance(originLat, originLng, destLat, destLng);
  
  // Calculate efficiency based on total route distance vs direct delivery distance
  const totalDistance = pickupDistance + deliveryDistance;
  const directDistance = calculateDistance(vehicleLat, vehicleLng, destLat, destLng);
  
  // Higher score for more efficient routes
  const efficiency = Math.max(0, 100 - ((totalDistance - directDistance) / directDistance * 100));
  return Math.min(100, Math.max(0, efficiency));
}

// GET /api/matching/analyze - Analyze matches for a specific shipment
router.post('/analyze', async (req, res) => {
  try {
    const { shipmentId } = req.body;

    if (!shipmentId) {
      return res.status(400).json({ error: 'Shipment ID is required' });
    }

    // Get the shipment details
    const shipment = await db.query.shipments.findFirst({
      where: eq(shipments.id, shipmentId),
    });

    if (!shipment) {
      return res.status(404).json({ error: 'Shipment not found' });
    }

    // Get available vehicles with driver information
    const availableVehicles = await db.query.vehicles.findMany({
      where: eq(vehicles.isAvailable, true),
      with: {
        driver: true,
      },
    });

    if (availableVehicles.length === 0) {
      return res.json({ matches: [] });
    }

    const matches = [];

    for (const vehicle of availableVehicles) {
      // Parse coordinates - handle missing coordinates gracefully
      const shipOriginCoords = shipment.originCoordinates?.split(',').map(Number) || [0, 0];
      const shipDestCoords = shipment.destinationCoordinates?.split(',').map(Number) || [0, 0];
      const vehicleCoords = vehicle.currentLocation?.split(',').map(Number) || [0, 0];

      const [shipOriginLat, shipOriginLng] = shipOriginCoords;
      const [shipDestLat, shipDestLng] = shipDestCoords;
      const [vehicleLat, vehicleLng] = vehicleCoords;

      // Calculate proximity (distance from vehicle to pickup point)
      const proximity = calculateDistance(vehicleLat, vehicleLng, shipOriginLat, shipOriginLng);

      // Check capacity compatibility
      const weightCapacityOk = !vehicle.maxWeight || (shipment.weight <= vehicle.maxWeight);
      const volumeCapacityOk = !vehicle.maxVolume || (calculateVolume(shipment.dimensions) <= vehicle.maxVolume);

      // Check type compatibility
      const typeCompatible = isTypeCompatible(shipment.shipmentType, vehicle.type || 'van');

      // Calculate route efficiency
      const routeScore = calculateRouteScore(vehicleLat, vehicleLng, shipOriginLat, shipOriginLng, shipDestLat, shipDestLng);

      // Calculate scores
      const proximityScore = Math.max(0, 100 - proximity); // Closer = higher score
      const capacityScore = (weightCapacityOk && volumeCapacityOk) ? 100 : 0;
      const typeScore = typeCompatible ? 100 : 0;

      // Overall matching score with weighted factors
      const overallScore = (proximityScore * 0.3) + (capacityScore * 0.3) + (typeScore * 0.25) + (routeScore * 0.15);

      // Determine recommendation level
      let recommendation = 'Poor';
      if (overallScore >= 85) recommendation = 'Excellent';
      else if (overallScore >= 70) recommendation = 'Good';
      else if (overallScore >= 50) recommendation = 'Fair';

      // Estimate time (simplified - based on distance and average speed)
      const estimatedTime = Math.round(proximity / 0.8); // Assuming 48 km/h average speed

      matches.push({
        vehicle: {
          id: vehicle.id,
          name: vehicle.name,
          type: vehicle.type,
          driverName: vehicle.driver?.fullName || 'Unknown Driver',
          currentLocation: vehicle.currentLocation,
          maxWeight: vehicle.maxWeight,
          maxVolume: vehicle.maxVolume,
          isAvailable: vehicle.isAvailable,
        },
        shipment: {
          id: shipment.id,
          trackingNumber: shipment.trackingNumber,
          origin: shipment.origin,
          destination: shipment.destination,
          weight: shipment.weight,
          dimensions: shipment.dimensions,
          shipmentType: shipment.shipmentType,
          status: shipment.status,
          originCoordinates: shipment.originCoordinates,
          destinationCoordinates: shipment.destinationCoordinates,
        },
        overallScore: Math.round(overallScore * 10) / 10,
        proximity: Math.round(proximity * 10) / 10,
        capacityScore,
        typeScore,
        routeScore: Math.round(routeScore * 10) / 10,
        recommendation,
        estimatedDistance: Math.round(proximity * 10) / 10,
        estimatedTime,
      });
    }

    // Sort by overall score (best matches first)
    matches.sort((a, b) => b.overallScore - a.overallScore);

    res.json({ matches });

  } catch (error) {
    console.error('Error analyzing shipment matches:', error);
    res.status(500).json({ error: 'Failed to analyze matches' });
  }
});

// Helper function to calculate volume from dimensions string
function calculateVolume(dimensions: string): number {
  if (!dimensions) return 0;
  
  const dims = dimensions.split(',').map(d => parseFloat(d.trim()));
  if (dims.length !== 3) return 0;
  
  // Convert from cm to m³ (assuming dimensions are in cm)
  return (dims[0] * dims[1] * dims[2]) / 1000000;
}

export default router;