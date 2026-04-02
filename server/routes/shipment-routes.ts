import { Router, Request, Response } from "express";
import { computeAndStoreRouteSegments, getRouteSegments } from "../services/routeService";
import { db } from "@db";
import { shipments, routeSegments, driverAssignments } from "@shared/schema";
import { eq, and, gt, isNotNull, sql } from "drizzle-orm";
import crypto from "crypto";
import * as postmarkEmail from "../services/postmark-email";
import { z } from "zod";

export const shipmentRoutesRouter = Router();

// Recompute route segments for a shipment
shipmentRoutesRouter.post("/shipments/:id/route/recompute", async (req: Request, res: Response) => {
  try {
    const shipmentId = parseInt(req.params.id);
    
    if (isNaN(shipmentId)) {
      return res.status(400).json({ error: "Invalid shipment ID" });
    }

    // Get shipment details
    const shipment = await db.query.shipments.findFirst({
      where: eq(shipments.id, shipmentId)
    });

    if (!shipment) {
      return res.status(404).json({ error: "Shipment not found" });
    }

    // Parse coordinates from shipment data
    const originLat = shipment.originLat || parseFloat(shipment.origin?.split(',')[0] || "0");
    const originLng = shipment.originLng || parseFloat(shipment.origin?.split(',')[1] || "0");
    const destLat = shipment.destinationLat || parseFloat(shipment.destination?.split(',')[0] || "0");
    const destLng = shipment.destinationLng || parseFloat(shipment.destination?.split(',')[1] || "0");

    if (!originLat || !originLng || !destLat || !destLng) {
      return res.status(400).json({ error: "Shipment missing valid coordinates" });
    }

    // Compute and store route segments
    const result = await computeAndStoreRouteSegments(
      shipmentId,
      { lat: originLat, lng: originLng },
      { lat: destLat, lng: destLng }
    );

    res.json({ 
      success: true,
      message: "Route segments recomputed successfully",
      ...result
    });
  } catch (error) {
    console.error("Error recomputing route:", error);
    res.status(500).json({ error: "Failed to recompute route segments" });
  }
});

// Get route segments for a shipment
shipmentRoutesRouter.get("/shipments/:id/route", async (req: Request, res: Response) => {
  try {
    const shipmentId = parseInt(req.params.id);
    
    if (isNaN(shipmentId)) {
      return res.status(400).json({ error: "Invalid shipment ID" });
    }

    const segments = await getRouteSegments(shipmentId);
    
    // Calculate totals
    const totalDistance = segments.reduce((sum, seg) => sum + seg.distanceM, 0);
    const totalDuration = segments.reduce((sum, seg) => sum + seg.durationS, 0);
    const totalTrafficDelay = segments.reduce((sum, seg) => sum + (seg.trafficDelayS || 0), 0);
    const totalElevationGain = segments.reduce((sum, seg) => sum + (seg.elevationGainM || 0), 0);
    const totalElevationLoss = segments.reduce((sum, seg) => sum + (seg.elevationLossM || 0), 0);

    res.json({
      segments,
      summary: {
        segmentCount: segments.length,
        totalDistanceM: totalDistance,
        totalDistanceKm: (totalDistance / 1000).toFixed(2),
        totalDurationS: totalDuration,
        totalDurationHours: (totalDuration / 3600).toFixed(2),
        totalTrafficDelayS: totalTrafficDelay,
        totalElevationGainM: totalElevationGain,
        totalElevationLossM: totalElevationLoss,
        weather: segments[0]?.weather || null
      }
    });
  } catch (error) {
    console.error("Error fetching route segments:", error);
    res.status(500).json({ error: "Failed to fetch route segments" });
  }
});

// Enhanced shipment creation with email notification
shipmentRoutesRouter.post("/shipments/create-with-notification", async (req: Request, res: Response) => {
  try {
    const shipmentData = req.body;
    
    // Create the shipment (assuming this is handled by existing endpoint)
    // This is a placeholder - integrate with your existing shipment creation logic
    const newShipment = await db.insert(shipments).values({
      ...shipmentData,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();

    const created = newShipment[0];

    // Send shipment creation email
    if (created.customerEmail) {
      setImmediate(async () => {
        try {
          await postmarkEmail.sendShipmentNotification(
            created.customerEmail!,
            {
              trackingNumber: created.trackingNumber,
              status: created.status,
              origin: created.origin,
              destination: created.destination,
              estimatedDelivery: created.estimatedDelivery?.toISOString()
            }
          );
          console.log(`Shipment notification sent to ${created.customerEmail}`);
        } catch (emailError) {
          console.error("Failed to send shipment notification:", emailError);
        }
      });

      // Also send internal notification if configured
      const internalEmail = process.env.INTERNAL_NOTIFICATIONS_EMAIL;
      if (internalEmail) {
        setImmediate(async () => {
          try {
            await postmarkEmail.sendEmail(
              internalEmail,
              `[Internal] New Shipment: ${created.trackingNumber}`,
              `New shipment created:\nTracking: ${created.trackingNumber}\nCustomer: ${created.customerName} (${created.customerEmail})\nRoute: ${created.origin} → ${created.destination}`,
              `<h3>New Shipment Created</h3>
              <p><strong>Tracking:</strong> ${created.trackingNumber}</p>
              <p><strong>Customer:</strong> ${created.customerName} (${created.customerEmail})</p>
              <p><strong>Route:</strong> ${created.origin} → ${created.destination}</p>`
            );
          } catch (err) {
            console.error("Failed to send internal notification:", err);
          }
        });
      }
    }

    // Compute route segments in background
    if (created.originLat && created.originLng && created.destinationLat && created.destinationLng) {
      setImmediate(async () => {
        try {
          await computeAndStoreRouteSegments(
            created.id,
            { lat: created.originLat!, lng: created.originLng! },
            { lat: created.destinationLat!, lng: created.destinationLng! }
          );
          console.log(`Route segments computed for shipment ${created.id}`);
        } catch (err) {
          console.error("Failed to compute route segments:", err);
        }
      });
    }

    res.status(201).json({
      success: true,
      shipment: created,
      message: "Shipment created successfully"
    });
  } catch (error) {
    console.error("Error creating shipment:", error);
    res.status(500).json({ error: "Failed to create shipment" });
  }
});

// GET /api/shipments/assigned — returns active shipments assigned to the authenticated driver
shipmentRoutesRouter.get("/shipments/assigned", async (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const assignments = await db.query.driverAssignments.findMany({
      where: eq(driverAssignments.driverId, user.id),
      with: { shipment: true },
    });

    const activeShipments = assignments
      .map((a) => a.shipment)
      .filter((s) => s && !["delivered", "cancelled"].includes(s.status));

    return res.json(activeShipments);
  } catch (error) {
    console.error("Error fetching assigned shipments:", error);
    return res.status(500).json({ error: "Failed to fetch assigned shipments" });
  }
});

// POST /api/shipments/:id/delivery-proof — driver submits proof of delivery
const deliveryProofSchema = z.object({
  deliveryProofUrl: z.string().min(1, "Proof of delivery is required"),
});

shipmentRoutesRouter.post("/shipments/:id/delivery-proof", async (req: Request, res: Response) => {
  try {
    const shipmentId = parseInt(req.params.id);
    if (isNaN(shipmentId)) {
      return res.status(400).json({ error: "Invalid shipment ID" });
    }

    const parsed = deliveryProofSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0]?.message || "Invalid data" });
    }

    const shipment = await db.query.shipments.findFirst({
      where: eq(shipments.id, shipmentId),
    });

    if (!shipment) {
      return res.status(404).json({ error: "Shipment not found" });
    }

    const [updated] = await db
      .update(shipments)
      .set({
        status: "delivered",
        actualDelivery: new Date().toISOString().split("T")[0],
        deliveryProofUrl: parsed.data.deliveryProofUrl,
        deliveryConfirmedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(shipments.id, shipmentId))
      .returning();

    res.json({ success: true, shipment: updated });
  } catch (error) {
    console.error("Error saving delivery proof:", error);
    res.status(500).json({ error: "Failed to save delivery proof" });
  }
});

// ---------------------------------------------------------------------------
// POST /api/shipments/:id/driver-link — generate a secure driver sharing link
// ---------------------------------------------------------------------------
shipmentRoutesRouter.post("/shipments/:id/driver-link", async (req: Request, res: Response) => {
  try {
    const userId = (req.session as any)?.userId;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const shipmentId = parseInt(req.params.id);
    if (isNaN(shipmentId)) {
      return res.status(400).json({ error: "Invalid shipment ID" });
    }

    const shipment = await db.query.shipments.findFirst({
      where: and(eq(shipments.id, shipmentId), eq(shipments.userId, userId))
    });

    if (!shipment) {
      return res.status(404).json({ error: "Shipment not found" });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await db
      .update(shipments)
      .set({ driverToken: token, driverTokenExpiresAt: expiresAt, updatedAt: new Date() })
      .where(eq(shipments.id, shipmentId));

    const baseUrl = process.env.APP_URL || "https://freightmind.co";
    const driverUrl = `${baseUrl}/driver?token=${token}`;

    const waMessage = [
      "🚛 FreightMind — Shipment Assignment",
      "You have a new delivery assigned.",
      `📦 Shipment: ${shipment.trackingNumber}`,
      `📍 Pickup: ${shipment.origin}`,
      `📍 Delivery: ${shipment.destination}`,
      "Open your driver app here:",
      driverUrl,
      "Valid for 7 days."
    ].join("\n");

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(waMessage)}`;

    return res.json({ driverUrl, expiresAt, whatsappUrl });
  } catch (error) {
    console.error("Error generating driver link:", error);
    return res.status(500).json({ error: "Failed to generate driver link" });
  }
});

// ---------------------------------------------------------------------------
// POST /api/driver/update-location — public, token-based GPS update (no auth)
// ---------------------------------------------------------------------------
shipmentRoutesRouter.post("/driver/update-location", async (req: Request, res: Response) => {
  try {
    const { token, lat, lng } = req.body;

    if (!token || lat === undefined || lng === undefined) {
      return res.status(400).json({ error: "Missing fields: token, lat, lng required" });
    }

    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);
    if (isNaN(parsedLat) || isNaN(parsedLng)) {
      return res.status(400).json({ error: "lat and lng must be valid numbers" });
    }

    const now = new Date();
    const result = await db
      .update(shipments)
      .set({
        driverLat: String(parsedLat),
        driverLng: String(parsedLng),
        driverLastSeen: now,
        updatedAt: now,
      })
      .where(
        and(
          eq(shipments.driverToken, token),
          isNotNull(shipments.driverTokenExpiresAt),
          gt(shipments.driverTokenExpiresAt, now)
        )
      )
      .returning({ id: shipments.id });

    if (result.length === 0) {
      return res.status(401).json({ error: "Token expired or invalid" });
    }

    return res.json({ success: true });
  } catch (error) {
    console.error("Error updating driver location:", error);
    return res.status(500).json({ error: "Failed to update driver location" });
  }
});

// ---------------------------------------------------------------------------
// GET /api/driver/shipment — public token-based shipment lookup (no auth)
// ---------------------------------------------------------------------------
shipmentRoutesRouter.get("/driver/shipment", async (req: Request, res: Response) => {
  try {
    const token = (req.query.token as string) || "";
    if (!token) {
      return res.status(400).json({ error: "Token is required" });
    }

    const now = new Date();
    const shipment = await db.query.shipments.findFirst({
      where: and(
        eq(shipments.driverToken, token),
        isNotNull(shipments.driverTokenExpiresAt),
        gt(shipments.driverTokenExpiresAt, now)
      )
    });

    if (!shipment) {
      return res.status(401).json({ error: "Link expired or invalid" });
    }

    return res.json({
      id: shipment.id,
      shipmentNumber: shipment.trackingNumber,
      trackingNumber: shipment.trackingNumber,
      status: shipment.status,
      origin: shipment.origin,
      destination: shipment.destination,
      cargo: shipment.description || shipment.shipmentType,
      weight: shipment.weight,
      estimatedDelivery: shipment.estimatedDelivery,
      driverName: shipment.driverName,
      customerName: shipment.customerName,
      deliveryInstructions: shipment.deliveryInstructions,
      specialInstructions: shipment.specialInstructions,
    });
  } catch (error) {
    console.error("Error fetching shipment by driver token:", error);
    return res.status(500).json({ error: "Failed to fetch shipment" });
  }
});