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
import { randomBytes } from "crypto";

/**
 * Location data interface for tracking driver movements
 */
export interface LocationData {
  // Primary location (may be approximate)
  coords?: {
    latitude: number;
    longitude: number;
    accuracy: number;
    altitude?: number;
    heading?: number;
    speed?: number;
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
  batteryLevel?: number;
  timestamp: number;
  accuracy: 'high' | 'medium' | 'low';
  deviceId: string;
}

/**
 * Device info interface for tracking device registration
 */
export interface DeviceInfo {
  deviceId: string;
  deviceName?: string;
  deviceType?: string;
  browserName?: string;
  osName?: string;
}

/**
 * Process driver location updates coming from various sources
 */
export async function processDriverLocationUpdate(
  userId: number,
  locationData: LocationData,
): Promise<boolean> {
  try {
    // Log the location update
    logger.info(`Processing location update for user ${userId}`, {
      accuracy: locationData.accuracy,
      hasCoords: !!locationData.coords,
      deviceId: locationData.deviceId,
    });

    // Check if device is registered and activated
    const [device] = await db
      .select()
      .from(driverDevices)
      .where(
        and(
          eq(driverDevices.userId, userId),
          eq(driverDevices.deviceId, locationData.deviceId)
        )
      );

    // If device not found or not activated, reject the update
    if (!device || !device.isLocationTrackingEnabled) {
      logger.warn(`Location update rejected - device not activated`, {
        userId,
        deviceId: locationData.deviceId,
      });
      return false;
    }

    // Update device last active timestamp
    await db
      .update(driverDevices)
      .set({
        lastActiveAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(driverDevices.id, device.id));

    // Store location data if coordinates are available
    if (locationData.coords) {
      const { latitude, longitude, accuracy, altitude, heading, speed } = locationData.coords;
      
      await db.insert(driverLocations).values({
        userId,
        latitude,
        longitude,
        accuracy: accuracy || null,
        altitude: altitude || null,
        heading: heading || null,
        speed: speed || null,
        timestamp: new Date(locationData.timestamp),
        batteryLevel: locationData.batteryLevel || null,
        deviceId: locationData.deviceId,
        locationSource: locationData.accuracy === 'high' ? 'gps' : 
                       locationData.accuracy === 'medium' ? 'network' : 'approximate',
        locationConfidence: locationData.accuracy,
        metadataJson: {
          networkInfo: locationData.networkInfo || null,
          cellTowerData: locationData.cellTowerData || null,
          wifiNetworks: locationData.wifiNetworks || null,
          motionData: locationData.motionData || null,
        },
      });

      // Check for nearby shipments
      await checkNearbyShipments(userId, latitude, longitude, locationData.deviceId);
    } else {
      // Store approximate location with metadata only
      await db.insert(driverLocations).values({
        userId,
        // Use 0,0 coordinates for metadata-only updates with low confidence
        latitude: 0,
        longitude: 0,
        timestamp: new Date(locationData.timestamp),
        batteryLevel: locationData.batteryLevel || null,
        deviceId: locationData.deviceId,
        locationSource: 'metadata',
        locationConfidence: 'low',
        metadataJson: {
          networkInfo: locationData.networkInfo || null,
          cellTowerData: locationData.cellTowerData || null,
          wifiNetworks: locationData.wifiNetworks || null,
          motionData: locationData.motionData || null,
        },
      });
    }

    return true;
  } catch (error) {
    logger.error(`Error processing location update`, {
      userId,
      deviceId: locationData.deviceId,
      error: error.message,
    });
    return false;
  }
}

/**
 * Check for shipments near the driver's current location
 */
async function checkNearbyShipments(
  userId: number,
  latitude: number,
  longitude: number,
  deviceId: string
): Promise<void> {
  try {
    // Get all active shipments for this driver
    const userShipments = await db
      .select()
      .from(shipments)
      .where(
        and(
          eq(shipments.assignedDriver, userId),
          eq(shipments.status, 'in_transit')
        )
      );

    // Loop through shipments and check proximity
    for (const shipment of userShipments) {
      // Skip if destination coords aren't available
      // Note: In a real implementation, these would be stored in the shipment record
      // For the sake of our demo, we'll just use placeholders
      if (!shipment.destinationLat || !shipment.destinationLng) continue;

      // Calculate distance to destination
      const distance = calculateDistance(
        latitude,
        longitude,
        shipment.destinationLat,
        shipment.destinationLng
      );

      // If within 500 meters, create proximity event and notify
      if (distance < 0.5) {
        // Log the proximity event
        await db.insert(driverLocationEvents).values({
          userId,
          deviceId,
          eventType: 'destination_proximity',
          latitude,
          longitude,
          shipmentId: shipment.id,
          eventData: {
            distance,
            shipmentId: shipment.id,
            trackingNumber: shipment.trackingNumber,
          },
        });

        // Notify driver about nearby delivery
        await notifyDriverAboutNearbyDelivery(userId, shipment.id, distance);
      }
    }
  } catch (error) {
    logger.error(`Error checking nearby shipments`, {
      userId,
      error: error.message,
    });
  }
}

/**
 * Notify driver about nearby delivery
 */
async function notifyDriverAboutNearbyDelivery(
  userId: number,
  shipmentId: number,
  distance: number
): Promise<void> {
  try {
    // Get user email
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    if (!user?.email) return;

    // Get shipment details
    const [shipment] = await db
      .select()
      .from(shipments)
      .where(eq(shipments.id, shipmentId));

    if (!shipment) return;

    // Send proximity notification email
    await sendDeliveryProximityEmail(
      user.email,
      user.firstName || user.username,
      shipment.trackingNumber,
      shipment.destination,
      distance
    );
  } catch (error) {
    logger.error(`Error notifying driver about nearby delivery`, {
      userId,
      shipmentId,
      error: error.message,
    });
  }
}

/**
 * Send delivery proximity email
 */
async function sendDeliveryProximityEmail(
  email: string,
  name: string,
  trackingNumber: string,
  destination: string,
  distance: number
): Promise<boolean> {
  try {
    const distanceText = distance < 0.1 
      ? 'less than 100 meters' 
      : `approximately ${(distance * 1000).toFixed(0)} meters`;

    const subject = `You're near your delivery destination (${trackingNumber})`;
    const text = `
Hello ${name},

You are now ${distanceText} away from your delivery destination for shipment ${trackingNumber}.

Destination: ${destination}

Please prepare to deliver the shipment. When completed, use the FreightMind app to scan the QR code or mark the delivery as complete.

Thank you for using FreightMind for your shipping needs!

The FreightMind Team
`;

    const html = `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #4a6cf7;">You're Near Your Delivery Destination</h2>
  
  <p>Hello ${name},</p>
  
  <p>You are now <strong>${distanceText}</strong> away from your delivery destination for shipment <strong>${trackingNumber}</strong>.</p>
  
  <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
    <p style="margin: 0;"><strong>Destination:</strong> ${destination}</p>
  </div>
  
  <p>Please prepare to deliver the shipment. When completed, use the FreightMind app to scan the QR code or mark the delivery as complete.</p>
  
  <p>Thank you for using FreightMind for your shipping needs!</p>
  
  <p>The FreightMind Team</p>
</div>
`;

    // Send email notification
    return await sendEmail({
      to: email,
      subject,
      text,
      html,
    });
  } catch (error) {
    logger.error(`Error sending delivery proximity email`, {
      email,
      trackingNumber,
      error: error.message,
    });
    return false;
  }
}

/**
 * Activate location tracking for a driver
 */
export async function activateDriverLocationTracking(
  userId: number,
  deviceInfo: DeviceInfo
): Promise<boolean> {
  try {
    // Generate activation token (valid for 24 hours)
    const activationToken = randomBytes(32).toString('hex');
    const activationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // Check if device already exists
    const [existingDevice] = await db
      .select()
      .from(driverDevices)
      .where(
        and(
          eq(driverDevices.userId, userId),
          eq(driverDevices.deviceId, deviceInfo.deviceId)
        )
      );

    if (existingDevice) {
      // Update existing device
      await db
        .update(driverDevices)
        .set({
          deviceName: deviceInfo.deviceName || existingDevice.deviceName,
          deviceType: deviceInfo.deviceType || existingDevice.deviceType,
          browserName: deviceInfo.browserName || existingDevice.browserName,
          osName: deviceInfo.osName || existingDevice.osName,
          lastActiveAt: new Date(),
          activationToken,
          activationTokenExpiry,
          updatedAt: new Date(),
        })
        .where(eq(driverDevices.id, existingDevice.id));
    } else {
      // Insert new device
      await db.insert(driverDevices).values({
        userId,
        deviceId: deviceInfo.deviceId,
        deviceName: deviceInfo.deviceName || 'Unknown Device',
        deviceType: deviceInfo.deviceType || 'unknown',
        browserName: deviceInfo.browserName || null,
        osName: deviceInfo.osName || null,
        activationToken,
        activationTokenExpiry,
      });
    }

    // Get user details for sending email
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    if (!user?.email) {
      logger.error(`Cannot activate tracking - user has no email`, {
        userId,
      });
      return false;
    }

    // Send activation email
    return await sendLocationTrackingActivationEmail(
      user.email,
      user.firstName || user.username,
      deviceInfo,
      activationToken
    );
  } catch (error) {
    logger.error(`Error activating location tracking`, {
      userId,
      deviceId: deviceInfo.deviceId,
      error: error.message,
    });
    return false;
  }
}

/**
 * Send location tracking activation email
 */
export async function sendLocationTrackingActivationEmail(
  email: string,
  name: string,
  deviceInfo: DeviceInfo,
  activationToken: string
): Promise<boolean> {
  try {
    // Construct activation URL
    // In a production app, this would use an environment variable for the base URL
    const baseUrl = process.env.APP_BASE_URL || 'http://localhost:3000';
    const activationUrl = `${baseUrl}/api/driver/activate-tracking?token=${activationToken}`;

    const deviceName = deviceInfo.deviceName || 'Unknown Device';
    const deviceType = deviceInfo.deviceType || 'Unknown Type';
    const browserName = deviceInfo.browserName || 'Unknown Browser';
    const osName = deviceInfo.osName || 'Unknown OS';

    const subject = 'Activate Location Tracking for FreightMind';
    const text = `
Hello ${name},

You've requested to activate location tracking for FreightMind on your device. To complete the activation, please click the link below:

${activationUrl}

This will enable FreightMind to track your location in the background for delivery purposes only when you're logged in and the app is active.

Device Details:
- Device Name: ${deviceName}
- Device Type: ${deviceType}
- Browser: ${browserName}
- Operating System: ${osName}

This link will expire in 24 hours. If you did not request this activation, please ignore this email.

Thank you for using FreightMind for your shipping needs!

The FreightMind Team
`;

    const html = `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #4a6cf7;">Activate Location Tracking</h2>
  
  <p>Hello ${name},</p>
  
  <p>You've requested to activate location tracking for FreightMind on your device. To complete the activation, please click the button below:</p>
  
  <div style="text-align: center; margin: 30px 0;">
    <a href="${activationUrl}" style="background-color: #4a6cf7; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
      Activate Location Tracking
    </a>
  </div>
  
  <p>This will enable FreightMind to track your location in the background for delivery purposes only when you're logged in and the app is active.</p>
  
  <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
    <h4 style="margin-top: 0;">Device Details:</h4>
    <ul>
      <li><strong>Device Name:</strong> ${deviceName}</li>
      <li><strong>Device Type:</strong> ${deviceType}</li>
      <li><strong>Browser:</strong> ${browserName}</li>
      <li><strong>Operating System:</strong> ${osName}</li>
    </ul>
  </div>
  
  <p style="color: #666; font-size: 0.9em;">This link will expire in 24 hours. If you did not request this activation, please ignore this email.</p>
  
  <p>Thank you for using FreightMind for your shipping needs!</p>
  
  <p>The FreightMind Team</p>
</div>
`;

    // Send email with activation link
    return await sendEmail({
      to: email,
      subject,
      text,
      html,
    });
  } catch (error) {
    logger.error(`Error sending location tracking activation email`, {
      email,
      deviceId: deviceInfo.deviceId,
      error: error.message,
    });
    return false;
  }
}

/**
 * Simple distance calculation between two points
 * In a real app, you'd use a more sophisticated algorithm or service
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in km
  return distance;
}

/**
 * Convert degrees to radians
 */
function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}