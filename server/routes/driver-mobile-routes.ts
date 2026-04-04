import type { Express } from "express";
import { db } from "@db";
import { eq, and, desc, gte, lte, gt } from "drizzle-orm";
import { 
  users, 
  driverLocationUpdates,
  shipments
} from "../../shared/schema";

export function registerDriverMobileRoutes(app: Express) {
  // Update driver location — supports BOTH auth modes:
  //   1. Driver-link token in body  → token-based (public, no session)
  //   2. Session token in header    → session-based (mobile app)
  app.post("/api/driver/update-location", async (req, res) => {
    try {
      const { token, lat, lng, latitude, longitude, accuracy, speed, heading, batteryLevel } = req.body;

      // ── Mode 1: driver-link token (used by DriverApp PWA) ──────────────
      if (token) {
        const latVal = lat ?? latitude;
        const lngVal = lng ?? longitude;

        if (!latVal || !lngVal) {
          return res.status(400).json({ success: false, message: "lat and lng are required" });
        }

        const shipment = await db.query.shipments.findFirst({
          where: and(
            eq(shipments.driverToken, token),
            gt(shipments.driverTokenExpiresAt, new Date())
          )
        });

        if (!shipment) {
          return res.status(401).json({ success: false, message: "Invalid or expired token" });
        }

        await db.update(shipments)
          .set({
            driverLat: String(latVal),
            driverLng: String(lngVal),
            driverLastSeen: new Date(),
          })
          .where(eq(shipments.id, shipment.id));

        return res.json({ success: true, message: "Location updated" });
      }

      // ── Mode 2: session-token header (mobile driver app) ───────────────
      const sessionToken = req.headers.sessiontoken || req.headers.authorization || req.headers['session-token'];

      if (!sessionToken) {
        return res.status(401).json({ 
          success: false, 
          message: "Session token required" 
        });
      }

      const latVal2 = latitude ?? lat;
      const lngVal2 = longitude ?? lng;

      if (!latVal2 || !lngVal2) {
        return res.status(400).json({ 
          success: false, 
          message: "Latitude and longitude required" 
        });
      }

      // Handle demo session token for testing
      let userId: number | null = null;
      
      if (sessionToken === 'demo-session-token') {
        userId = 1;
      } else {
        return res.status(401).json({ 
          success: false, 
          message: "Invalid session token" 
        });
      }

      const [locationRecord] = await db.insert(driverLocationUpdates).values({
        userId,
        vehicleId: null,
        latitude: parseFloat(String(latVal2)),
        longitude: parseFloat(String(lngVal2)),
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

  // Validate proof URL — only allow data:image/* URIs (captured from camera/file input)
  function isValidProofUrl(url: string): boolean {
    return typeof url === 'string' && url.startsWith('data:image/');
  }

  // Confirm pickup — token-based, no login required
  app.post("/api/driver/confirm-pickup", async (req, res) => {
    try {
      const { token, pickupProofUrl, notes } = req.body;

      if (!token) {
        return res.status(400).json({ success: false, message: "token is required" });
      }
      if (!pickupProofUrl) {
        return res.status(400).json({ success: false, message: "pickupProofUrl is required" });
      }
      if (!isValidProofUrl(pickupProofUrl)) {
        return res.status(400).json({ success: false, message: "Invalid proof image format" });
      }

      const shipment = await db.query.shipments.findFirst({
        where: and(
          eq(shipments.driverToken, token),
          gt(shipments.driverTokenExpiresAt, new Date())
        )
      });

      if (!shipment) {
        return res.status(401).json({ success: false, message: "Invalid or expired token" });
      }

      // Enforce state: pickup only allowed from pending (not already in_transit or delivered)
      if (shipment.status !== 'pending') {
        return res.status(409).json({ success: false, message: "Pickup already confirmed for this shipment" });
      }

      const sanitizedNotes = typeof notes === 'string' ? notes.slice(0, 500) : null;

      await db.update(shipments)
        .set({
          pickupProofUrl,
          pickupConfirmedAt: new Date(),
          pickupNotes: sanitizedNotes,
          status: 'in_transit',
          updatedAt: new Date(),
        })
        .where(eq(shipments.id, shipment.id));

      return res.json({ success: true, message: "Pickup confirmed", status: 'in_transit' });
    } catch (error) {
      console.error("Error confirming pickup:", error);
      res.status(500).json({ success: false, message: "Failed to confirm pickup" });
    }
  });

  // Confirm delivery — token-based, no login required
  app.post("/api/driver/confirm-delivery", async (req, res) => {
    try {
      const { token, deliveryProofUrl, recipientName, notes } = req.body;

      if (!token) {
        return res.status(400).json({ success: false, message: "token is required" });
      }
      if (!deliveryProofUrl) {
        return res.status(400).json({ success: false, message: "deliveryProofUrl is required" });
      }
      if (!isValidProofUrl(deliveryProofUrl)) {
        return res.status(400).json({ success: false, message: "Invalid proof image format" });
      }
      if (!recipientName || !recipientName.trim()) {
        return res.status(400).json({ success: false, message: "recipientName is required" });
      }

      const shipment = await db.query.shipments.findFirst({
        where: and(
          eq(shipments.driverToken, token),
          gt(shipments.driverTokenExpiresAt, new Date())
        )
      });

      if (!shipment) {
        return res.status(401).json({ success: false, message: "Invalid or expired token" });
      }

      // Enforce state: delivery only allowed from in_transit (pickup must have been confirmed first)
      if (shipment.status !== 'in_transit') {
        if (shipment.status === 'delivered') {
          return res.status(409).json({ success: false, message: "Shipment already delivered" });
        }
        return res.status(409).json({ success: false, message: "Pickup must be confirmed before delivery" });
      }

      const sanitizedNotes = typeof notes === 'string' ? notes.slice(0, 500) : null;

      await db.update(shipments)
        .set({
          deliveryProofUrl,
          deliveryConfirmedAt: new Date(),
          deliveryRecipientName: recipientName.trim().slice(0, 200),
          deliveryNotes: sanitizedNotes,
          status: 'delivered',
          updatedAt: new Date(),
        })
        .where(eq(shipments.id, shipment.id));

      return res.json({ success: true, message: "Delivery confirmed", status: 'delivered' });
    } catch (error) {
      console.error("Error confirming delivery:", error);
      res.status(500).json({ success: false, message: "Failed to confirm delivery" });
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