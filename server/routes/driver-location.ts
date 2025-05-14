/**
 * Driver location API routes
 * 
 * These routes handle location tracking updates from driver devices
 * and proximity notifications
 */

import express from 'express';
import { isAuthenticated } from '../middleware/auth';
import { z } from 'zod';
import { db } from '../../db';
import { processDriverLocationUpdate, activateDriverLocationTracking } from '../services/driver-location-service';
import { logger } from '../middleware/logger';
import { driverLocations, driverDevices } from '../schemas/driver-locations-schema';
import { and, eq, desc, gte, lte } from 'drizzle-orm';

const router = express.Router();

// Activation schema for tracking verification
const activationSchema = z.object({
  deviceId: z.string(),
  deviceName: z.string(),
  deviceType: z.string(),
  browserName: z.string().optional(),
  osName: z.string()
});

// Location data validation schema
const locationDataSchema = z.object({
  deviceId: z.string(),
  locationData: z.object({
    coords: z.object({
      latitude: z.number(),
      longitude: z.number(),
      accuracy: z.number()
    }).optional(),
    networkInfo: z.object({
      type: z.string(),
      strength: z.number().optional(),
      connected: z.boolean()
    }).optional(),
    cellTowerData: z.object({
      cellId: z.string().optional(),
      locationAreaCode: z.string().optional(),
      mobileCountryCode: z.string().optional(),
      mobileNetworkCode: z.string().optional(),
      signalStrength: z.number().optional()
    }).optional(),
    wifiNetworks: z.array(
      z.object({
        ssid: z.string().optional(),
        bssid: z.string().optional(),
        signalStrength: z.number().optional()
      })
    ).optional(),
    motionData: z.object({
      isMoving: z.boolean(),
      lastMotionTimestamp: z.number(),
      speed: z.number().optional()
    }).optional(),
    timestamp: z.number(),
    accuracy: z.enum(['high', 'medium', 'low'])
  })
});

/**
 * Activate location tracking for a driver
 * This sends a verification email and enables tracking for this device
 */
router.post('/activate-tracking', isAuthenticated, async (req, res) => {
  try {
    // Parse and validate request body
    const data = activationSchema.parse(req.body);
    
    if (!req.user || req.user.id === undefined) {
      return res.status(403).json({ 
        success: false, 
        message: 'Authentication required'
      });
    }
    
    // Only drivers or admins can activate tracking
    if (req.user.role !== 'admin' && req.user.role !== 'driver' && req.user.role !== 'staff') {
      return res.status(403).json({ 
        success: false, 
        message: 'Insufficient permissions' 
      });
    }
    
    // Activate tracking and send verification email
    const success = await activateDriverLocationTracking(
      req.user.id,
      {
        deviceId: data.deviceId,
        deviceName: data.deviceName,
        deviceType: data.deviceType,
        browserName: data.browserName,
        osName: data.osName
      }
    );
    
    if (success) {
      return res.status(200).json({ 
        success: true, 
        message: 'Location tracking activated successfully. Check your email for verification.'
      });
    } else {
      return res.status(500).json({ 
        success: false, 
        message: 'Failed to activate location tracking'
      });
    }
  } catch (error) {
    logger.error('Error activating location tracking:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid request data',
        errors: error.errors
      });
    }
    return res.status(500).json({ 
      success: false, 
      message: 'Server error while activating location tracking'
    });
  }
});

/**
 * Process location update from driver's device
 * Supports both high-accuracy GPS data and approximate location from device signals
 */
router.post('/location', isAuthenticated, async (req, res) => {
  try {
    // Parse and validate request body
    const data = locationDataSchema.parse(req.body);
    
    if (!req.user || req.user.id === undefined) {
      return res.status(403).json({ 
        success: false, 
        message: 'Authentication required'
      });
    }
    
    // Process the location update
    const success = await processDriverLocationUpdate(
      req.user.id,
      data.locationData,
      'api'
    );
    
    if (success) {
      res.status(200).json({ 
        success: true,
        message: 'Location update processed successfully'
      });
    } else {
      res.status(500).json({ 
        success: false,
        message: 'Failed to process location update'
      });
    }
  } catch (error) {
    logger.error('Error processing location update:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid location data',
        errors: error.errors
      });
    }
    return res.status(500).json({ 
      success: false, 
      message: 'Server error while processing location update'
    });
  }
});

/**
 * Get location history for a driver
 * Used for tracking visualizations and reports
 */
router.get('/history', isAuthenticated, async (req, res) => {
  try {
    if (!req.user || req.user.id === undefined) {
      return res.status(403).json({ 
        success: false, 
        message: 'Authentication required'
      });
    }
    
    // Parse query parameters
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : new Date(Date.now() - 24 * 60 * 60 * 1000);
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : new Date();
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
    
    // Query location history (with admin override for any driver)
    const driverId = req.user.role === 'admin' && req.query.driverId 
      ? parseInt(req.query.driverId as string) 
      : req.user.id;
    
    const locationHistory = await db.query.driverLocations.findMany({
      where: (driverLocations, { and, eq, gte, lte }) => and(
        eq(driverLocations.driverId, driverId),
        gte(driverLocations.timestamp, startDate),
        lte(driverLocations.timestamp, endDate)
      ),
      orderBy: (driverLocations, { desc }) => desc(driverLocations.timestamp),
      limit
    });
    
    res.status(200).json({
      success: true,
      locationHistory
    });
  } catch (error) {
    logger.error('Error fetching location history:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching location history'
    });
  }
});

/**
 * Get active tracking devices for the currently logged in driver
 */
router.get('/devices', isAuthenticated, async (req, res) => {
  try {
    if (!req.user || req.user.id === undefined) {
      return res.status(403).json({ 
        success: false, 
        message: 'Authentication required'
      });
    }
    
    // Query devices (with admin override for any driver)
    const driverId = req.user.role === 'admin' && req.query.driverId 
      ? parseInt(req.query.driverId as string) 
      : req.user.id;
    
    const devices = await db.query.driverDevices.findMany({
      where: (driverDevices, { eq }) => eq(driverDevices.driverId, driverId),
      orderBy: (driverDevices, { desc }) => desc(driverDevices.lastActiveAt)
    });
    
    res.status(200).json({
      success: true,
      devices
    });
  } catch (error) {
    logger.error('Error fetching tracking devices:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching tracking devices'
    });
  }
});

/**
 * Deactivate a specific tracking device
 */
router.post('/deactivate-device', isAuthenticated, async (req, res) => {
  try {
    if (!req.user || req.user.id === undefined) {
      return res.status(403).json({ 
        success: false, 
        message: 'Authentication required'
      });
    }
    
    const { deviceId } = req.body;
    if (!deviceId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Device ID is required'
      });
    }
    
    // Query devices (with admin override for any driver)
    const driverId = req.user.role === 'admin' && req.body.driverId 
      ? parseInt(req.body.driverId as string) 
      : req.user.id;
    
    await db.update(driverDevices)
      .set({ 
        isLocationTrackingEnabled: false,
        updatedAt: new Date()
      })
      .where(
        and(
          eq(driverDevices.driverId, driverId),
          eq(driverDevices.deviceId, deviceId)
        )
      );
    
    res.status(200).json({
      success: true,
      message: 'Location tracking disabled for device'
    });
  } catch (error) {
    logger.error('Error deactivating tracking device:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Server error while deactivating tracking device'
    });
  }
});

export default router;