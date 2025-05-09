import { Express } from 'express';
import { db } from '../../db';
import { users, carrier_vehicles } from '../../shared/schema';
import { eq, and } from 'drizzle-orm';
import { generateDriverConfig, verifyDriverConfig } from '../services/driver-location-tracker';

export function registerDriverLocationRoutes(app: Express) {
  const apiPrefix = '/api/driver-location';

  // Admin route: Generate driver location tracking configuration
  app.post(`${apiPrefix}/generate-config`, async (req, res) => {
    try {
      // Verify admin role
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      const { driverId, vehicleId } = req.body;

      if (!driverId || !vehicleId) {
        return res.status(400).json({ error: 'Driver ID and Vehicle ID are required' });
      }

      // Verify driver exists and has driver role
      const driver = await db.query.users.findFirst({
        where: eq(users.id, driverId)
      });

      if (!driver) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      // For security, we only check if the driver role is driver or not
      // If not, we update it to be a driver
      if (driver.role !== 'driver') {
        await db.update(users)
          .set({ role: 'driver' })
          .where(eq(users.id, driverId));
      }

      // Verify vehicle exists
      const vehicle = await db.query.carrier_vehicles.findFirst({
        where: eq(carrier_vehicles.id, vehicleId)
      });

      if (!vehicle) {
        return res.status(404).json({ error: 'Vehicle not found' });
      }

      // Generate the configuration
      const configStr = await generateDriverConfig(driverId, vehicleId);

      // Return the configuration as file download
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="driver-config-${driverId}-${vehicleId}.json"`);
      res.send(configStr);
    } catch (error) {
      console.error('Error generating driver configuration:', error);
      res.status(500).json({ error: 'Failed to generate driver configuration' });
    }
  });

  // Admin route: Check active drivers
  app.get(`${apiPrefix}/active-drivers`, async (req, res) => {
    try {
      // Verify admin role
      if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin access required' });
      }

      // In a real implementation, we would get active drivers from our WebSocket connections
      // For now, we'll just return a placeholder
      res.json({
        activeDrivers: [],
        message: 'Connect to WebSocket for real-time driver location updates'
      });
    } catch (error) {
      console.error('Error checking active drivers:', error);
      res.status(500).json({ error: 'Failed to check active drivers' });
    }
  });

  // Driver route: Verify configuration
  app.post(`${apiPrefix}/verify-config`, async (req, res) => {
    try {
      const { config } = req.body;

      if (!config) {
        return res.status(400).json({ error: 'Configuration is required' });
      }

      // Verify the configuration
      const result = verifyDriverConfig(config);

      if (!result) {
        return res.status(400).json({ error: 'Invalid configuration' });
      }

      // Get driver and vehicle details for the response
      const driver = await db.query.users.findFirst({
        where: eq(users.id, result.userId)
      });

      const vehicle = await db.query.carrier_vehicles.findFirst({
        where: eq(carrier_vehicles.id, result.vehicleId)
      });

      res.json({
        valid: true,
        driver: {
          id: driver?.id,
          username: driver?.username,
          email: driver?.email
        },
        vehicle: {
          id: vehicle?.id,
          licensePlate: vehicle?.license_plate,
          model: vehicle?.model
        },
        updateInterval: result.interval
      });
    } catch (error) {
      console.error('Error verifying driver configuration:', error);
      res.status(500).json({ error: 'Failed to verify driver configuration' });
    }
  });

  console.log('[driver-location] Driver location routes registered');
}