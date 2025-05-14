/**
 * Driver location service
 * Provides functions for driver location tracking and activation
 */

import { db } from "../../db";
import { driverLocations, driverDevices, driverLocationEvents } from "../schemas/driver-locations-schema";
import { users, shipments } from "@shared/schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import { sendEmail } from "./email";
import { logger } from "../middleware/logger";

/**
 * Location data interface for tracking driver movements
 */
export interface LocationData {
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
 * Process driver location updates coming from various sources
 */
export async function processDriverLocationUpdate(
  driverId: number,
  locationData: LocationData,
  source: 'websocket' | 'api' | 'manual' | 'background'
): Promise<boolean> {
  try {
    // Extract the most reliable location coordinates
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
      logger.info(`Would triangulate location for driver ${driverId} based on network data`);
      confidence = 'medium';
      
      if (locationData.cellTowerData) {
        // Simulated coordinates based on cell tower data (in real implementation this would be from triangulation service)
        latitude = 37.7749;
        longitude = -122.4194;
        accuracy = 500;
      }
    }

    // If we couldn't determine location, just record that we received an update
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

    // Store the location update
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

    // Check for nearby shipments that could be auto-assigned or delivered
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
        
        // Notify driver about nearby delivery
        await notifyDriverAboutNearbyDelivery(driverId, shipment.id, distanceToDestination);
      }
    }
  } catch (error) {
    logger.error(`Error checking nearby shipments: ${error}`);
  }
}

/**
 * Notify driver about nearby delivery
 */
async function notifyDriverAboutNearbyDelivery(
  driverId: number,
  shipmentId: number,
  distance: number
): Promise<void> {
  try {
    // Get driver information
    const driver = await db.query.users.findFirst({
      where: eq(users.id, driverId)
    });

    if (!driver || !driver.email) {
      logger.warn(`Could not notify driver ${driverId} about nearby delivery - email not found`);
      return;
    }

    // Get shipment details
    const shipment = await db.query.shipments.findFirst({
      where: eq(shipments.id, shipmentId)
    });

    if (!shipment) {
      logger.warn(`Could not notify driver ${driverId} about nearby delivery - shipment not found`);
      return;
    }

    // Only send notification if we haven't sent one recently for this shipment
    // This prevents sending multiple notifications when driver stays in the area
    const recentNotifications = await db.query.driverLocationEvents.findFirst({
      where: and(
        eq(driverLocationEvents.driverId, driverId),
        eq(driverLocationEvents.shipmentId, shipmentId),
        eq(driverLocationEvents.eventType, 'delivery_proximity'),
        gte(driverLocationEvents.createdAt, new Date(Date.now() - 30 * 60 * 1000)) // Within last 30 minutes
      )
    });

    if (recentNotifications) {
      logger.info(`Skipping proximity notification for driver ${driverId} and shipment ${shipmentId} - notification already sent recently`);
      return;
    }

    // Record this notification
    await db.insert(driverLocationEvents).values({
      driverId,
      shipmentId,
      eventType: 'delivery_proximity',
      eventData: JSON.stringify({ distance }),
      createdAt: new Date()
    });

    // Send notification email
    await sendDeliveryProximityEmail(
      driver.email,
      driver.fullName || driver.username,
      shipment.id,
      shipment.destination,
      Math.round(distance)
    );
  } catch (error) {
    logger.error(`Error notifying driver about nearby delivery: ${error}`);
  }
}

/**
 * Send delivery proximity email
 */
async function sendDeliveryProximityEmail(
  email: string,
  driverName: string,
  shipmentId: number,
  destination: string,
  distance: number
): Promise<boolean> {
  const subject = `Delivery Alert - You're near shipment #${shipmentId}`;
  
  const text = `Hello ${driverName},

You are currently ${distance} meters away from your delivery location for shipment #${shipmentId} to ${destination}.

Ready to complete this delivery? Open the FreightMind app to:
1. Confirm your arrival
2. Scan the delivery QR code
3. Mark the shipment as delivered

Thank you for using FreightMind's intelligent location tracking!

The FreightMind Team`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #2563eb;">Delivery Alert</h1>
      </div>
      <div style="margin-bottom: 20px;">
        <p>Hello ${driverName},</p>
        <p>You are currently <strong>${distance} meters</strong> away from your delivery location for shipment <strong>#${shipmentId}</strong> to <strong>${destination}</strong>.</p>
        <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p style="font-weight: bold; margin-top: 0;">Ready to complete this delivery? Open the FreightMind app to:</p>
          <ol style="margin-bottom: 0;">
            <li>Confirm your arrival</li>
            <li>Scan the delivery QR code</li>
            <li>Mark the shipment as delivered</li>
          </ol>
        </div>
        <p>Thank you for using FreightMind's intelligent location tracking!</p>
      </div>
      <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; color: #6b7280; font-size: 12px;">
        <p>This is an automated message from the FreightMind location tracking system. Please do not reply to this email.</p>
      </div>
    </div>
  `;

  return await sendEmail({ to: email, subject, text, html });
}

/**
 * Activate location tracking for a driver
 */
export async function activateDriverLocationTracking(
  driverId: number, 
  deviceInfo: {
    deviceId: string;
    deviceName: string;
    deviceType: string;
    browserName?: string;
    osName: string;
  }
): Promise<boolean> {
  try {
    // Get driver information
    const driver = await db.query.users.findFirst({
      where: eq(users.id, driverId)
    });

    if (!driver || !driver.email) {
      logger.warn(`Could not activate location tracking for driver ${driverId} - email not found`);
      return false;
    }

    // Record activation in database
    await db.insert(driverDevices).values({
      driverId,
      deviceId: deviceInfo.deviceId,
      deviceName: deviceInfo.deviceName,
      deviceType: deviceInfo.deviceType,
      browserName: deviceInfo.browserName || null,
      osName: deviceInfo.osName,
      isLocationTrackingEnabled: true,
      lastActiveAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Send activation email
    return await sendLocationTrackingActivationEmail(
      driver.email,
      driver.fullName || driver.username,
      deviceInfo
    );
  } catch (error) {
    logger.error(`Error activating location tracking for driver ${driverId}: ${error}`);
    return false;
  }
}

/**
 * Send location tracking activation email
 */
export async function sendLocationTrackingActivationEmail(
  email: string,
  driverName: string,
  deviceInfo: {
    deviceId: string;
    deviceName: string;
    deviceType: string;
    browserName?: string;
    osName: string;
  }
): Promise<boolean> {
  const subject = `Location Tracking Activated - FreightMind`;
  
  const deviceInfoText = `
Device Name: ${deviceInfo.deviceName}
Device Type: ${deviceInfo.deviceType}
Browser: ${deviceInfo.browserName || 'Unknown'}
Operating System: ${deviceInfo.osName}
Device ID: ${deviceInfo.deviceId}
`;

  const text = `Hello ${driverName},

Location tracking has been successfully activated on your device for FreightMind.

${deviceInfoText}

This feature will help:
- Optimize your delivery routes
- Send automatic delivery notifications when you're near destinations
- Provide proof of delivery with location data
- Reduce battery usage compared to continuous GPS tracking

Privacy Notice:
- Location data is only collected when the app is in use
- In power saving mode, precise location is only used when necessary
- You can pause tracking at any time from the app settings

If you did not authorize this activation or have questions, please contact support immediately.

Thank you for using FreightMind!

The FreightMind Team`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #2563eb;">Location Tracking Activated</h1>
      </div>
      <div style="margin-bottom: 20px;">
        <p>Hello ${driverName},</p>
        <p>Location tracking has been successfully activated on your device for FreightMind.</p>
        
        <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <p style="font-weight: bold; margin-top: 0;">Device Information:</p>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e0e0e0;"><strong>Device Name:</strong></td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e0e0e0;">${deviceInfo.deviceName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e0e0e0;"><strong>Device Type:</strong></td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e0e0e0;">${deviceInfo.deviceType}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e0e0e0;"><strong>Browser:</strong></td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e0e0e0;">${deviceInfo.browserName || 'Unknown'}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #e0e0e0;"><strong>Operating System:</strong></td>
              <td style="padding: 8px 0; border-bottom: 1px solid #e0e0e0;">${deviceInfo.osName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0;"><strong>Device ID:</strong></td>
              <td style="padding: 8px 0; font-family: monospace; font-size: 12px;">${deviceInfo.deviceId}</td>
            </tr>
          </table>
        </div>
        
        <p>This feature will help:</p>
        <ul>
          <li>Optimize your delivery routes</li>
          <li>Send automatic delivery notifications when you're near destinations</li>
          <li>Provide proof of delivery with location data</li>
          <li>Reduce battery usage compared to continuous GPS tracking</li>
        </ul>
        
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 5px; border-left: 4px solid #64748b; margin: 20px 0;">
          <p style="font-weight: bold; margin-top: 0;">Privacy Notice:</p>
          <ul style="margin-bottom: 0;">
            <li>Location data is only collected when the app is in use</li>
            <li>In power saving mode, precise location is only used when necessary</li>
            <li>You can pause tracking at any time from the app settings</li>
          </ul>
        </div>
        
        <p>If you did not authorize this activation or have questions, please contact support immediately.</p>
        <p>Thank you for using FreightMind!</p>
      </div>
      <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; color: #6b7280; font-size: 12px;">
        <p>This is an automated message. Please do not reply to this email.</p>
      </div>
    </div>
  `;

  return await sendEmail({ to: email, subject, text, html });
}

/**
 * Simple distance calculation between two points
 * In a real app, you'd use a more sophisticated algorithm or service
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c; // Distance in meters
}