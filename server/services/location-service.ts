/**
 * Location tracking service
 * Handles processing driver location updates and proximity analysis
 */

import { db } from "../db";
import { drivers, driverLocations, shipments } from "@shared/schema";
import { eq, and, gte, lte } from "drizzle-orm";
import { logger } from "../middleware/logger";

interface LocationData {
  // Primary location (may be approximate)
  coords?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
  // Device context signals
  networkInfo?: {
    type: string;
    strength?: number;
    connected: boolean;
  };
  cellTowerData?: {
    cellId?: string;
    locationAreaCode?: string;
    mobileCountryCode?: string;
    mobileNetworkCode?: string;
    signalStrength?: number;
  };
  wifiNetworks?: {
    ssid?: string;
    bssid?: string;
    signalStrength?: number;
  }[];
  motionData?: {
    isMoving: boolean;
    lastMotionTimestamp: number;
    speed?: number;
  };
  timestamp: number;
  accuracy: 'high' | 'medium' | 'low';
}

/**
 * Process driver location updates coming from various sources (WebSocket, API, etc.)
 */
export async function processDriverLocationUpdate(
  driverId: number,
  locationData: LocationData,
  source: 'websocket' | 'api' | 'manual' | 'background'
): Promise<boolean> {
  try {
    // 1. Extract the most reliable location coordinates
    let latitude: number | null = null;
    let longitude: number | null = null;
    let accuracy: number | null = null;
    let confidence = 'low';

    // If GPS coordinates are available and fresh, use them
    if (locationData.coords) {
      latitude = locationData.coords.latitude;
      longitude = locationData.coords.longitude;
      accuracy = locationData.coords.accuracy;
      confidence = 'high';
    } 
    // Otherwise attempt to triangulate based on cell tower/wifi data
    else if (locationData.cellTowerData || locationData.wifiNetworks?.length) {
      // In a real implementation, this would call a cell tower/wifi triangulation service
      // For demo purposes, we'll just log that we would do this
      logger.info(`Would triangulate location for driver ${driverId} based on network data`);
      confidence = 'medium';
      
      // This would actually come from the triangulation service
      // Simulated data for testing
      if (locationData.cellTowerData) {
        // Simulated coordinates that would come from cell tower lookup
        latitude = 37.7749; // Example lat
        longitude = -122.4194; // Example long
        accuracy = 500; // Accuracy in meters (cell tower accuracy is lower)
      }
    }

    // If we couldn't determine location, just record that we received an update
    // but couldn't determine location
    if (latitude === null || longitude === null) {
      logger.warn(`Received location update for driver ${driverId} but couldn't determine coordinates`);
      
      // Store the raw data for debug purposes
      await db.insert(driverLocations).values({
        driverId,
        latitude: null,
        longitude: null,
        accuracy: null,
        rawData: JSON.stringify(locationData),
        source,
        confidence,
        timestamp: new Date(locationData.timestamp || Date.now())
      });
      
      return false;
    }

    // 2. Store the location update
    const [locationRecord] = await db.insert(driverLocations).values({
      driverId,
      latitude,
      longitude,
      accuracy,
      rawData: JSON.stringify(locationData),
      source,
      confidence,
      timestamp: new Date(locationData.timestamp || Date.now())
    }).returning();

    // 3. Check for nearby shipments that could be auto-assigned or delivered
    await checkNearbyShipments(driverId, latitude, longitude, accuracy || 100);

    return true;
  } catch (error) {
    logger.error(`Error processing driver location update: ${error}`, {
      driverId,
      error
    });
    return false;
  }
}

/**
 * Check for shipments near the driver's current location
 */
async function checkNearbyShipments(
  driverId: number,
  latitude: number,
  longitude: number,
  accuracy: number
): Promise<void> {
  try {
    // Find all active shipments assigned to this driver
    const driverShipments = await db.query.shipments.findMany({
      where: and(
        eq(shipments.driverId, driverId),
        eq(shipments.status, 'in_transit')
      )
    });

    // Find all active shipments near current location that could be picked up
    // This would use a geospatial query in production
    const nearbyPickups = await db.query.shipments.findMany({
      where: and(
        eq(shipments.status, 'ready_for_pickup'),
        eq(shipments.driverId, null)
        // In a real implementation, you would add a condition for shipments
        // within X distance of the current coordinates
      )
    });

    // Process driver's current shipments to see if they're at delivery location
    for (const shipment of driverShipments) {
      // Skip shipments without location data
      if (!shipment.destinationLat || !shipment.destinationLng) continue;

      // Calculate distance to destination
      const distanceToDestination = calculateDistance(
        latitude, longitude,
        shipment.destinationLat, shipment.destinationLng
      );

      // If driver is close to destination, log a potential delivery event
      if (distanceToDestination < Math.max(100, accuracy * 2)) {
        logger.info(`Driver ${driverId} is near delivery location for shipment ${shipment.id}`, {
          distance: distanceToDestination,
          shipmentId: shipment.id,
          driverId
        });
        
        // Here you could trigger a notification to the driver to confirm delivery
        // or auto-transition the shipment status if accuracy is high enough
      }
    }

    // Process nearby pickups
    for (const pickup of nearbyPickups) {
      // Skip shipments without location data
      if (!pickup.originLat || !pickup.originLng) continue;

      // Calculate distance to pickup location
      const distanceToPickup = calculateDistance(
        latitude, longitude,
        pickup.originLat, pickup.originLng
      );

      // If driver is close to pickup and accuracy is good enough, suggest pickup
      if (distanceToPickup < Math.max(200, accuracy * 3)) {
        logger.info(`Driver ${driverId} is near pickup location for shipment ${pickup.id}`, {
          distance: distanceToPickup,
          shipmentId: pickup.id,
          driverId
        });
        
        // Here you could send a notification to driver about nearby pickup
      }
    }
  } catch (error) {
    logger.error(`Error checking nearby shipments: ${error}`);
  }
}

/**
 * Simple distance calculation between two points
 * In a real app, you'd use a more sophisticated algorithm or service
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  // Haversine formula implementation would go here
  // This is a placeholder returning a simulated distance in meters
  return Math.sqrt(Math.pow(lat2 - lat1, 2) + Math.pow(lon2 - lon1, 2)) * 111000;
}