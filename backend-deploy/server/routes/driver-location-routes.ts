/**
 * Driver location routes registration
 * 
 * This file exports the function to register all driver location related routes
 */

import express, { Express } from 'express';
import { isAuthenticated } from '../middleware/auth';
import { z } from 'zod';
import { db } from '../../db';
import { driverLocations, driverDevices, driverLocationEvents } from '../schemas/driver-locations-schema';
import { processDriverLocationUpdate, activateDriverLocationTracking, type LocationData, type DeviceInfo } from '../services/driver-location-service';
import { logger } from '../middleware/logger';
import { eq, and, desc, gte, lte } from 'drizzle-orm';

/**
 * Register all driver location related routes
 */
export function registerDriverLocationRoutes(app: Express) {
  const router = express.Router();

  // Middleware to check if the user is authenticated
  router.use(isAuthenticated);

  /**
   * Get all location tracking devices for a user
   */
  router.get('/devices', async (req, res) => {
    try {
      // Get user ID from session
      const userId = req.user.id;

      // Get all devices for this user
      const devices = await db
        .select()
        .from(driverDevices)
        .where(eq(driverDevices.userId, userId))
        .orderBy(desc(driverDevices.lastActiveAt));

      return res.status(200).json({ devices });
    } catch (error) {
      logger.error('Error getting devices', { error: error.message });
      return res.status(500).json({ message: 'Error getting devices' });
    }
  });

  /**
   * Report a location update
   */
  router.post('/update-location', async (req, res) => {
    try {
      // Get user ID from session
      const userId = req.user.id;

      // Validate request body
      const schema = z.object({
        coords: z.object({
          latitude: z.number(),
          longitude: z.number(),
          accuracy: z.number().optional(),
          altitude: z.number().optional(),
          heading: z.number().optional(),
          speed: z.number().optional(),
        }).optional(),
        networkInfo: z.object({
          type: z.string(),
          strength: z.number().optional(),
          connected: z.boolean(),
        }).optional(),
        cellTowerData: z.object({
          cellId: z.string().optional(),
          locationAreaCode: z.string().optional(),
          mobileCountryCode: z.string().optional(),
          mobileNetworkCode: z.string().optional(),
          signalStrength: z.number().optional(),
        }).optional(),
        wifiNetworks: z.array(
          z.object({
            ssid: z.string().optional(),
            bssid: z.string().optional(),
            signalStrength: z.number().optional(),
          })
        ).optional(),
        motionData: z.object({
          isMoving: z.boolean(),
          lastMotionTimestamp: z.number(),
          speed: z.number().optional(),
        }).optional(),
        batteryLevel: z.number().optional(),
        timestamp: z.number(),
        accuracy: z.enum(['high', 'medium', 'low']),
        deviceId: z.string(),
      });

      const locationData = schema.parse(req.body) as LocationData;

      // Process the location update
      const success = await processDriverLocationUpdate(userId, locationData);

      if (success) {
        return res.status(200).json({ message: 'Location updated successfully' });
      } else {
        return res.status(400).json({ message: 'Failed to update location' });
      }
    } catch (error) {
      logger.error('Error updating location', { error: error.message });
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Invalid location data',
          errors: error.errors
        });
      }

      return res.status(500).json({ message: 'Error updating location' });
    }
  });

  /**
   * Get location history for a date range
   */
  router.get('/history', async (req, res) => {
    try {
      // Get user ID from session
      const userId = req.user.id;

      // Validate and parse query parameters
      const schema = z.object({
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        deviceId: z.string().optional(),
      });

      const { startDate, endDate, deviceId } = schema.parse(req.query);

      // Build the query
      let query = db.select().from(driverLocations).where(eq(driverLocations.userId, userId));

      // Add date range filters if provided
      if (startDate) {
        query = query.where(gte(driverLocations.timestamp, new Date(startDate)));
      }

      if (endDate) {
        query = query.where(lte(driverLocations.timestamp, new Date(endDate)));
      }

      // Add device filter if provided
      if (deviceId) {
        query = query.where(eq(driverLocations.deviceId, deviceId));
      }

      // Execute the query with ordering
      const locationHistory = await query.orderBy(desc(driverLocations.timestamp)).limit(500);

      return res.status(200).json({ locationHistory });
    } catch (error) {
      logger.error('Error getting location history', { error: error.message });
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Invalid query parameters',
          errors: error.errors
        });
      }

      return res.status(500).json({ message: 'Error getting location history' });
    }
  });

  /**
   * Get all registered devices
   */
  router.get('/devices', async (req, res) => {
    try {
      // Get user ID from session
      const userId = req.user.id;

      // Get all devices for this user
      const devices = await db
        .select()
        .from(driverDevices)
        .where(eq(driverDevices.userId, userId))
        .orderBy(desc(driverDevices.lastActiveAt));

      return res.status(200).json({ devices });
    } catch (error) {
      logger.error('Error getting devices', { error: error.message });
      return res.status(500).json({ message: 'Error getting devices' });
    }
  });

  /**
   * Deactivate a device
   */
  router.post('/deactivate-device', async (req, res) => {
    try {
      // Get user ID from session
      const userId = req.user.id;

      // Validate request body
      const schema = z.object({
        deviceId: z.string(),
      });

      const { deviceId } = schema.parse(req.body);

      // Check if device exists and belongs to the user
      const [device] = await db
        .select()
        .from(driverDevices)
        .where(
          and(
            eq(driverDevices.userId, userId),
            eq(driverDevices.deviceId, deviceId)
          )
        );

      if (!device) {
        return res.status(404).json({ message: 'Device not found' });
      }

      // Deactivate the device
      await db
        .update(driverDevices)
        .set({
          isLocationTrackingEnabled: false,
          updatedAt: new Date(),
        })
        .where(eq(driverDevices.id, device.id));

      // Log the deactivation event
      await db.insert(driverLocationEvents).values({
        userId,
        deviceId,
        eventType: 'device_deactivated',
        eventData: {
          deviceId,
          deviceName: device.deviceName,
        },
      });

      return res.status(200).json({ message: 'Device deactivated successfully' });
    } catch (error) {
      logger.error('Error deactivating device', { error: error.message });
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Invalid request data',
          errors: error.errors
        });
      }

      return res.status(500).json({ message: 'Error deactivating device' });
    }
  });

  /**
   * Register and activate a new device
   */
  router.post('/activate-tracking', async (req, res) => {
    try {
      // Get user ID from session
      const userId = req.user.id;

      // Validate request body
      const schema = z.object({
        deviceId: z.string(),
        deviceName: z.string().optional(),
        deviceType: z.string().optional(),
        browserName: z.string().optional(),
        osName: z.string().optional(),
      });

      const deviceInfo = schema.parse(req.body) as DeviceInfo;

      // Activate the device
      const success = await activateDriverLocationTracking(userId, deviceInfo);

      if (success) {
        return res.status(200).json({ 
          message: 'Device activation initiated',
          info: 'Please check your email to complete activation'
        });
      } else {
        return res.status(400).json({ message: 'Failed to initiate device activation' });
      }
    } catch (error) {
      logger.error('Error registering device', { error: error.message });
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Invalid device information',
          errors: error.errors
        });
      }

      return res.status(500).json({ message: 'Error activating tracking' });
    }
  });

  /**
   * Activate a device with activation token (via email link)
   */
  router.get('/activate-tracking', async (req, res) => {
    try {
      // Validate query parameters
      const schema = z.object({
        token: z.string(),
      });

      const { token } = schema.parse(req.query);

      // Find the device by activation token
      const [device] = await db
        .select()
        .from(driverDevices)
        .where(eq(driverDevices.activationToken, token));

      if (!device) {
        return res.status(404).send(`
          <html>
            <head>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  text-align: center;
                  padding: 50px;
                  max-width: 600px;
                  margin: 0 auto;
                }
                h1 { color: #e53e3e; }
                p { margin: 20px 0; }
                a {
                  display: inline-block;
                  margin-top: 20px;
                  background-color: #4a6cf7;
                  color: white;
                  padding: 10px 20px;
                  text-decoration: none;
                  border-radius: 4px;
                }
              </style>
              <title>Activation Failed</title>
            </head>
            <body>
              <h1>Activation Failed</h1>
              <p>The activation link is invalid or has expired. Please try activating your device again through the app.</p>
              <a href="/">Return to Homepage</a>
            </body>
          </html>
        `);
      }

      // Check if token has expired
      if (device.activationTokenExpiry && new Date() > device.activationTokenExpiry) {
        return res.status(400).send(`
          <html>
            <head>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  text-align: center;
                  padding: 50px;
                  max-width: 600px;
                  margin: 0 auto;
                }
                h1 { color: #e53e3e; }
                p { margin: 20px 0; }
                a {
                  display: inline-block;
                  margin-top: 20px;
                  background-color: #4a6cf7;
                  color: white;
                  padding: 10px 20px;
                  text-decoration: none;
                  border-radius: 4px;
                }
              </style>
              <title>Activation Expired</title>
            </head>
            <body>
              <h1>Activation Link Expired</h1>
              <p>The activation link has expired. Please try activating your device again through the app.</p>
              <a href="/">Return to Homepage</a>
            </body>
          </html>
        `);
      }

      // Activate the device
      await db
        .update(driverDevices)
        .set({
          isLocationTrackingEnabled: true,
          activatedAt: new Date(),
          updatedAt: new Date(),
          // Clear the activation token
          activationToken: null,
          activationTokenExpiry: null,
        })
        .where(eq(driverDevices.id, device.id));

      // Log the activation event
      await db.insert(driverLocationEvents).values({
        userId: device.userId,
        deviceId: device.deviceId,
        eventType: 'device_activated',
        eventData: {
          deviceId: device.deviceId,
          deviceName: device.deviceName,
        },
      });

      // Return success page
      return res.status(200).send(`
        <html>
          <head>
            <style>
              body {
                font-family: Arial, sans-serif;
                text-align: center;
                padding: 50px;
                max-width: 600px;
                margin: 0 auto;
              }
              h1 { color: #38a169; }
              p { margin: 20px 0; }
              .device-info {
                background-color: #f9f9f9;
                padding: 15px;
                border-radius: 5px;
                margin: 20px 0;
                text-align: left;
              }
              .device-info p {
                margin: 5px 0;
              }
              a {
                display: inline-block;
                margin-top: 20px;
                background-color: #4a6cf7;
                color: white;
                padding: 10px 20px;
                text-decoration: none;
                border-radius: 4px;
              }
            </style>
            <title>Activation Successful</title>
          </head>
          <body>
            <h1>Device Activated Successfully!</h1>
            <p>Your device has been activated and can now be used for location tracking with FreightMind.</p>
            
            <div class="device-info">
              <p><strong>Device Name:</strong> ${device.deviceName || 'Unknown Device'}</p>
              <p><strong>Device Type:</strong> ${device.deviceType || 'Unknown'}</p>
              <p><strong>Browser:</strong> ${device.browserName || 'Unknown'}</p>
              <p><strong>Operating System:</strong> ${device.osName || 'Unknown'}</p>
            </div>
            
            <p>You can now return to the app and start using the location tracking features.</p>
            <a href="/">Return to Homepage</a>
          </body>
        </html>
      `);
    } catch (error) {
      logger.error('Error activating device', { error: error.message });
      
      if (error instanceof z.ZodError) {
        return res.status(400).send(`
          <html>
            <head>
              <style>
                body {
                  font-family: Arial, sans-serif;
                  text-align: center;
                  padding: 50px;
                  max-width: 600px;
                  margin: 0 auto;
                }
                h1 { color: #e53e3e; }
                p { margin: 20px 0; }
                a {
                  display: inline-block;
                  margin-top: 20px;
                  background-color: #4a6cf7;
                  color: white;
                  padding: 10px 20px;
                  text-decoration: none;
                  border-radius: 4px;
                }
              </style>
              <title>Activation Failed</title>
            </head>
            <body>
              <h1>Activation Failed</h1>
              <p>The activation link is missing required information. Please try activating your device again through the app.</p>
              <a href="/">Return to Homepage</a>
            </body>
          </html>
        `);
      }

      return res.status(500).send(`
        <html>
          <head>
            <style>
              body {
                font-family: Arial, sans-serif;
                text-align: center;
                padding: 50px;
                max-width: 600px;
                margin: 0 auto;
              }
              h1 { color: #e53e3e; }
              p { margin: 20px 0; }
              a {
                display: inline-block;
                margin-top: 20px;
                background-color: #4a6cf7;
                color: white;
                padding: 10px 20px;
                text-decoration: none;
                border-radius: 4px;
              }
            </style>
            <title>Activation Error</title>
          </head>
          <body>
            <h1>Activation Error</h1>
            <p>An error occurred while activating your device. Please try activating your device again through the app.</p>
            <a href="/">Return to Homepage</a>
          </body>
        </html>
      `);
    }
  });

  // Mount the router
  app.use('/api/driver', router);
}