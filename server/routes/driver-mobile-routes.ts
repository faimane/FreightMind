import type { Express } from "express";
import { db } from "@db";
import { eq, and, desc, gte, lte } from "drizzle-orm";
import { 
  driverProfiles, 
  driverLocationHistory, 
  driverShifts, 
  driverSessions,
  driverNotifications,
  driverProfileInsertSchema,
  driverLocationInsertSchema
} from "../../shared/driver-tracking-schema";
import { users, vehicles } from "../../shared/schema";

export function registerDriverMobileRoutes(app: Express) {
  // Generate registration code for driver to pair mobile app
  app.post("/api/driver/generate-code", async (req, res) => {
    try {
      const { phoneNumber, driverLicenseNumber } = req.body;
      
      if (!phoneNumber || !driverLicenseNumber) {
        return res.status(400).json({ 
          success: false, 
          message: "Phone number and driver license required" 
        });
      }

      // Generate 6-digit code
      const registrationCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiryTime = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

      // Check if driver profile exists
      const existingDriver = await db.query.driverProfiles.findFirst({
        where: eq(driverProfiles.phoneNumber, phoneNumber)
      });

      if (existingDriver) {
        // Update existing profile with new code
        await db.update(driverProfiles)
          .set({
            registrationCode,
            registrationCodeExpiry: expiryTime,
            updatedAt: new Date()
          })
          .where(eq(driverProfiles.id, existingDriver.id));
      } else {
        // Create new driver profile
        await db.insert(driverProfiles).values({
          phoneNumber,
          driverLicenseNumber,
          registrationCode,
          registrationCodeExpiry: expiryTime,
          status: 'offline'
        });
      }

      res.json({
        success: true,
        registrationCode,
        expiresAt: expiryTime,
        message: "Registration code generated. Valid for 30 minutes."
      });

    } catch (error) {
      console.error("Error generating registration code:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to generate registration code" 
      });
    }
  });

  // Mobile app registration with code verification
  app.post("/api/driver/register-mobile", async (req, res) => {
    try {
      const { registrationCode, deviceId, fcmToken, deviceInfo, appVersion } = req.body;

      if (!registrationCode || !deviceId) {
        return res.status(400).json({ 
          success: false, 
          message: "Registration code and device ID required" 
        });
      }

      // Find driver with valid registration code
      const driver = await db.query.driverProfiles.findFirst({
        where: and(
          eq(driverProfiles.registrationCode, registrationCode),
          gte(driverProfiles.registrationCodeExpiry, new Date())
        )
      });

      if (!driver) {
        return res.status(400).json({ 
          success: false, 
          message: "Invalid or expired registration code" 
        });
      }

      // Generate session token
      const sessionToken = `mob_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Update driver profile with mobile app details
      await db.update(driverProfiles)
        .set({
          deviceId,
          fcmToken,
          registrationCode: null,
          registrationCodeExpiry: null,
          status: 'online',
          updatedAt: new Date()
        })
        .where(eq(driverProfiles.id, driver.id));

      // Create session record
      await db.insert(driverSessions).values({
        driverId: driver.id,
        sessionToken,
        deviceInfo: JSON.stringify(deviceInfo),
        appVersion,
        loginTime: new Date(),
        lastActivity: new Date(),
        ipAddress: req.ip
      });

      res.json({
        success: true,
        sessionToken,
        driverProfile: {
          id: driver.id,
          phoneNumber: driver.phoneNumber,
          vehicleId: driver.vehicleId,
          status: 'online'
        },
        message: "Mobile app registered successfully"
      });

    } catch (error) {
      console.error("Error registering mobile app:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to register mobile app" 
      });
    }
  });

  // Update driver location from mobile app
  app.post("/api/driver/update-location", async (req, res) => {
    try {
      const { sessionToken } = req.headers;
      const { 
        latitude, 
        longitude, 
        accuracy, 
        speed, 
        heading, 
        altitude, 
        batteryLevel 
      } = req.body;

      if (!sessionToken) {
        return res.status(401).json({ 
          success: false, 
          message: "Session token required" 
        });
      }

      // Handle demo session token for testing
      let driverId = null;
      let sessionInfo = null;
      
      if (sessionToken === 'demo-session-token') {
        driverId = 1; // Use admin user as demo driver
      } else {
        // Verify actual session
        sessionInfo = await db.query.driverSessions.findFirst({
          where: and(
            eq(driverSessions.sessionToken, sessionToken as string),
            eq(driverSessions.isActive, true)
          ),
          with: {
            driver: true
          }
        });

        if (!sessionInfo) {
          return res.status(401).json({ 
            success: false, 
            message: "Invalid session" 
          });
        }
        driverId = sessionInfo.driverId;
      }

      // Validate location data
      if (!latitude || !longitude) {
        return res.status(400).json({ 
          success: false, 
          message: "Latitude and longitude required" 
        });
      }

      // Insert location record
      await db.insert(driverLocationHistory).values({
        driverId,
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        accuracy: accuracy ? accuracy.toString() : null,
        speed: speed ? speed.toString() : null,
        heading: heading ? heading.toString() : null,
        altitude: altitude ? altitude.toString() : null,
        batteryLevel,
        timestamp: new Date()
      });

      // Update driver's last location update (skip for demo mode)
      if (sessionToken !== 'demo-session-token') {
        await db.update(driverProfiles)
          .set({
            lastLocationUpdate: new Date(),
            updatedAt: new Date()
          })
          .where(eq(driverProfiles.id, driverId));

        // Update session activity
        const session = await db.query.driverSessions.findFirst({
          where: eq(driverSessions.sessionToken, sessionToken as string)
        });
        if (session) {
          await db.update(driverSessions)
            .set({
              lastActivity: new Date()
            })
            .where(eq(driverSessions.id, session.id));
        }
      }

      res.json({
        success: true,
        message: "Location updated successfully"
      });

    } catch (error) {
      console.error("Error updating location:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to update location" 
      });
    }
  });

  // Start driver shift
  app.post("/api/driver/start-shift", async (req, res) => {
    try {
      const { sessionToken } = req.headers;
      const { vehicleId } = req.body;

      if (!sessionToken) {
        return res.status(401).json({ 
          success: false, 
          message: "Session token required" 
        });
      }

      // Verify session
      const session = await db.query.driverSessions.findFirst({
        where: and(
          eq(driverSessions.sessionToken, sessionToken as string),
          eq(driverSessions.isActive, true)
        )
      });

      if (!session) {
        return res.status(401).json({ 
          success: false, 
          message: "Invalid session" 
        });
      }

      // Check for active shift
      const activeShift = await db.query.driverShifts.findFirst({
        where: and(
          eq(driverShifts.driverId, session.driverId),
          eq(driverShifts.status, 'active')
        )
      });

      if (activeShift) {
        return res.status(400).json({ 
          success: false, 
          message: "Active shift already exists" 
        });
      }

      // Create new shift
      const [newShift] = await db.insert(driverShifts).values({
        driverId: session.driverId,
        vehicleId,
        shiftStart: new Date(),
        status: 'active'
      }).returning();

      // Update driver status
      await db.update(driverProfiles)
        .set({
          status: 'driving',
          vehicleId,
          updatedAt: new Date()
        })
        .where(eq(driverProfiles.id, session.driverId));

      res.json({
        success: true,
        shift: newShift,
        message: "Shift started successfully"
      });

    } catch (error) {
      console.error("Error starting shift:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to start shift" 
      });
    }
  });

  // End driver shift
  app.post("/api/driver/end-shift", async (req, res) => {
    try {
      const { sessionToken } = req.headers;
      const { notes } = req.body;

      if (!sessionToken) {
        return res.status(401).json({ 
          success: false, 
          message: "Session token required" 
        });
      }

      // Verify session
      const session = await db.query.driverSessions.findFirst({
        where: and(
          eq(driverSessions.sessionToken, sessionToken as string),
          eq(driverSessions.isActive, true)
        )
      });

      if (!session) {
        return res.status(401).json({ 
          success: false, 
          message: "Invalid session" 
        });
      }

      // Find active shift
      const activeShift = await db.query.driverShifts.findFirst({
        where: and(
          eq(driverShifts.driverId, session.driverId),
          eq(driverShifts.status, 'active')
        )
      });

      if (!activeShift) {
        return res.status(400).json({ 
          success: false, 
          message: "No active shift found" 
        });
      }

      const shiftEnd = new Date();
      const totalDuration = Math.floor((shiftEnd.getTime() - activeShift.shiftStart.getTime()) / (1000 * 60));

      // Calculate total distance from location history
      const locations = await db.query.driverLocationHistory.findMany({
        where: and(
          eq(driverLocationHistory.driverId, session.driverId),
          gte(driverLocationHistory.timestamp, activeShift.shiftStart),
          lte(driverLocationHistory.timestamp, shiftEnd)
        ),
        orderBy: [driverLocationHistory.timestamp]
      });

      let totalDistance = 0;
      for (let i = 1; i < locations.length; i++) {
        const prev = locations[i - 1];
        const curr = locations[i];
        
        // Simple distance calculation (in km)
        const lat1 = parseFloat(prev.latitude);
        const lon1 = parseFloat(prev.longitude);
        const lat2 = parseFloat(curr.latitude);
        const lon2 = parseFloat(curr.longitude);
        
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const distance = R * c;
        
        totalDistance += distance;
      }

      // Update shift
      await db.update(driverShifts)
        .set({
          shiftEnd,
          totalDistance: totalDistance.toString(),
          totalDuration,
          status: 'completed',
          notes,
          updatedAt: new Date()
        })
        .where(eq(driverShifts.id, activeShift.id));

      // Update driver status
      await db.update(driverProfiles)
        .set({
          status: 'online',
          updatedAt: new Date()
        })
        .where(eq(driverProfiles.id, session.driverId));

      res.json({
        success: true,
        shiftSummary: {
          duration: totalDuration,
          distance: totalDistance,
          startTime: activeShift.shiftStart,
          endTime: shiftEnd
        },
        message: "Shift ended successfully"
      });

    } catch (error) {
      console.error("Error ending shift:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to end shift" 
      });
    }
  });

  // Get driver notifications
  app.get("/api/driver/notifications", async (req, res) => {
    try {
      const { sessionToken } = req.headers;

      if (!sessionToken) {
        return res.status(401).json({ 
          success: false, 
          message: "Session token required" 
        });
      }

      // Verify session
      const session = await db.query.driverSessions.findFirst({
        where: and(
          eq(driverSessions.sessionToken, sessionToken as string),
          eq(driverSessions.isActive, true)
        )
      });

      if (!session) {
        return res.status(401).json({ 
          success: false, 
          message: "Invalid session" 
        });
      }

      // Get unread notifications
      const notifications = await db.query.driverNotifications.findMany({
        where: and(
          eq(driverNotifications.driverId, session.driverId),
          eq(driverNotifications.isRead, false)
        ),
        orderBy: [desc(driverNotifications.createdAt)],
        limit: 50
      });

      res.json({
        success: true,
        notifications
      });

    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to fetch notifications" 
      });
    }
  });

  // Update driver status
  app.post("/api/driver/update-status", async (req, res) => {
    try {
      const { sessionToken } = req.headers;
      const { status } = req.body;

      if (!sessionToken) {
        return res.status(401).json({ 
          success: false, 
          message: "Session token required" 
        });
      }

      if (!['online', 'driving', 'break', 'offline'].includes(status)) {
        return res.status(400).json({ 
          success: false, 
          message: "Invalid status" 
        });
      }

      // Verify session
      const session = await db.query.driverSessions.findFirst({
        where: and(
          eq(driverSessions.sessionToken, sessionToken as string),
          eq(driverSessions.isActive, true)
        )
      });

      if (!session) {
        return res.status(401).json({ 
          success: false, 
          message: "Invalid session" 
        });
      }

      // Update driver status
      await db.update(driverProfiles)
        .set({
          status,
          updatedAt: new Date()
        })
        .where(eq(driverProfiles.id, session.driverId));

      res.json({
        success: true,
        message: "Status updated successfully"
      });

    } catch (error) {
      console.error("Error updating status:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to update status" 
      });
    }
  });

  // Logout and end session
  app.post("/api/driver/logout", async (req, res) => {
    try {
      const { sessionToken } = req.headers;

      if (!sessionToken) {
        return res.status(401).json({ 
          success: false, 
          message: "Session token required" 
        });
      }

      // Find and deactivate session
      const session = await db.query.driverSessions.findFirst({
        where: eq(driverSessions.sessionToken, sessionToken as string)
      });

      if (session) {
        await db.update(driverSessions)
          .set({
            isActive: false,
            logoutTime: new Date()
          })
          .where(eq(driverSessions.id, session.id));

        // Update driver status to offline
        await db.update(driverProfiles)
          .set({
            status: 'offline',
            updatedAt: new Date()
          })
          .where(eq(driverProfiles.id, session.driverId));
      }

      res.json({
        success: true,
        message: "Logged out successfully"
      });

    } catch (error) {
      console.error("Error logging out:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to logout" 
      });
    }
  });
}