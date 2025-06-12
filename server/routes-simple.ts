import type { Express } from "express";
import { createServer, type Server } from "http";

export function registerSimpleRoutes(app: Express): Server {
  // Simple shipment creation endpoint
  app.post("/api/shipments", async (req, res) => {
    try {
      const { origin, destination, weight, dimensions, shipmentType, customerName, contactPhone, contactEmail } = req.body;
      
      if (!origin || !destination || !weight || !shipmentType) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const trackingNumber = `FM-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      const estimatedCost = calculateShippingCost(weight, shipmentType);
      const estimatedDelivery = calculateDeliveryDate(shipmentType);

      const newShipment = {
        id: Date.now(),
        trackingNumber,
        origin,
        destination,
        status: "pending",
        shipmentType,
        weight: parseFloat(weight),
        dimensions: dimensions || "Not specified",
        estimatedDelivery: estimatedDelivery.toISOString().split('T')[0],
        cost: estimatedCost,
        customerName: customerName || "Unknown Customer",
        contactPhone: contactPhone || "",
        contactEmail: contactEmail || "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      res.status(201).json({ shipment: newShipment, message: "Shipment created successfully" });
    } catch (error) {
      console.error("Error creating shipment:", error);
      res.status(500).json({ message: "Failed to create shipment" });
    }
  });

  // Helper functions for shipment calculations
  function calculateShippingCost(weight: number, shipmentType: string): number {
    const baseRate = shipmentType === "express" ? 8.50 : shipmentType === "overnight" ? 12.00 : 4.25;
    return Math.round((baseRate * weight + 15) * 100) / 100;
  }

  function calculateDeliveryDate(shipmentType: string): Date {
    const now = new Date();
    const days = shipmentType === "express" ? 2 : shipmentType === "overnight" ? 1 : 5;
    return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  }

  const httpServer = createServer(app);
  return httpServer;
}