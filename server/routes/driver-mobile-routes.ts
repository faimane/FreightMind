import type { Express } from "express";
import { db } from "@db";
import { eq, and, desc, gte, lte } from "drizzle-orm";
import { 
  users, 
  driverLocationUpdates
} from "../../shared/schema";

export function registerDriverMobileRoutes(app: Express) {
  // Update driver location from mobile app
  app.post("/api/driver/update-location", async (req, res) => {
    try {
      // Debug headers
      console.log('Headers received:', req.headers);
      
      const sessionToken = req.headers.sessiontoken || req.headers.authorization || req.headers['session-token'];
      const { 
        latitude, 
        longitude, 
        accuracy, 
        speed, 
        heading, 
        altitude, 
        batteryLevel 
      } = req.body;

      console.log('Session token:', sessionToken);
      
      if (!sessionToken) {
        return res.status(401).json({ 
          success: false, 
          message: "Session token required" 
        });
      }

      // Handle demo session token for testing
      let userId = null;
      
      if (sessionToken === 'demo-session-token') {
        userId = 1; // Use admin user as demo driver
      } else {
        return res.status(401).json({ 
          success: false, 
          message: "Invalid session token" 
        });
      }

      // Validate location data
      if (!latitude || !longitude) {
        return res.status(400).json({ 
          success: false, 
          message: "Latitude and longitude required" 
        });
      }

      // Insert location record
      const [locationRecord] = await db.insert(driverLocationUpdates).values({
        userId,
        vehicleId: null, // Optional for demo
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        accuracy: accuracy ? parseFloat(accuracy) : null,
        speed: speed ? parseFloat(speed) : null,
        heading: heading ? parseFloat(heading) : null,
        timestamp: new Date()
      }).returning();

      res.json({
        success: true,
        message: "Location updated successfully",
        location: locationRecord
      });

    } catch (error) {
      console.error("Error updating location:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to update location" 
      });
    }
  });

  // Get recent driver location updates
  app.get("/api/driver/locations", async (req, res) => {
    try {
      const { limit = 10 } = req.query;
      
      const locations = await db.query.driverLocationUpdates.findMany({
        orderBy: desc(driverLocationUpdates.timestamp),
        limit: parseInt(limit as string),
        with: {
          user: {
            columns: {
              id: true,
              username: true
            }
          }
        }
      });

      res.json({
        success: true,
        locations
      });

    } catch (error) {
      console.error("Error fetching driver locations:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch driver locations" 
      });
    }
  });
}