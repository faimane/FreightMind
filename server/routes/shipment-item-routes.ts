import { Express, Request, Response, NextFunction } from "express";
import { db } from "@db";
import { z } from "zod";
import { inventoryItems, shipments, shipmentItems, users } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { sendEmail } from "../services/email";

export function setupShipmentItemRoutes(app: Express) {
  // Get all shipment items
  app.get("/api/shipment-items", async (req: Request, res: Response) => {
    try {
      const items = await db.query.shipmentItems.findMany({
        with: {
          shipment: true,
          inventoryItem: true,
        },
      });
      res.json(items);
    } catch (error) {
      console.error("Error fetching shipment items:", error);
      res.status(500).json({ error: "Failed to fetch shipment items" });
    }
  });

  // Get shipment items by shipment ID
  app.get("/api/shipments/:shipmentId/items", async (req: Request, res: Response) => {
    try {
      const shipmentId = parseInt(req.params.shipmentId);
      if (isNaN(shipmentId)) {
        return res.status(400).json({ error: "Invalid shipment ID" });
      }

      const items = await db.query.shipmentItems.findMany({
        where: eq(shipmentItems.shipmentId, shipmentId),
        with: {
          inventoryItem: true,
        },
      });
      res.json(items);
    } catch (error) {
      console.error("Error fetching shipment items:", error);
      res.status(500).json({ error: "Failed to fetch shipment items" });
    }
  });

  // Add a shipment item by QR code or barcode
  app.post("/api/shipment-items/scan", async (req: Request, res: Response) => {
    try {
      // Validate request data
      const scanSchema = z.object({
        code: z.string().min(1, "Code is required"),
        codeType: z.string().optional(),
      });

      const { code, codeType } = scanSchema.parse(req.body);
      
      // Find the shipment based on the code (assuming code might be a tracking number or SKU)
      // This is a simplified example - in a real app, the code might need to be parsed
      // to determine which shipment it belongs to
      
      // For demo, let's try to match the code with a shipment tracking number
      const shipment = await db.query.shipments.findFirst({
        where: eq(shipments.trackingNumber, code),
        with: {
          user: true,
        },
      });

      if (!shipment) {
        return res.status(404).json({ error: "No shipment found with the given code" });
      }
      
      // Look for an inventory item with this code
      // In a real app, you might have a separate table for product codes/SKUs
      const inventoryItem = await db.query.inventoryItems.findFirst({
        where: eq(inventoryItems.name, code),
      });
      
      let inventoryItemId: number;
      
      if (!inventoryItem) {
        // Create a new inventory item if not found
        const [newItem] = await db.insert(inventoryItems)
          .values({
            name: code,
            description: `Item scanned via QR/barcode (${codeType || 'UNKNOWN'})`,
            category: 'Auto-Scanned',
            quantity: 1,
            warehouseId: 1, // Default warehouse - in a real app, this would be determined dynamically
          })
          .returning();
        
        inventoryItemId = newItem.id;
      } else {
        inventoryItemId = inventoryItem.id;
        
        // Update the inventory item quantity
        await db.update(inventoryItems)
          .set({ 
            quantity: (inventoryItem.quantity || 0) + 1,
            updatedAt: new Date(),
          })
          .where(eq(inventoryItems.id, inventoryItem.id));
      }
      
      // Create the shipment item
      const [newShipmentItem] = await db.insert(shipmentItems)
        .values({
          shipmentId: shipment.id,
          inventoryItemId: inventoryItemId,
          quantity: 1,
        })
        .returning();
      
      // Send email notification to the shipment owner
      let emailSent = false;
      
      if (shipment.user?.email) {
        const emailText = `
          Hello ${shipment.user.fullName},
          
          A new item has been added to your shipment (${shipment.trackingNumber}).
          
          Item Code: ${code}
          Type: ${codeType || 'Standard'}
          Quantity: 1
          
          You can view your shipment details on the LogiTrack platform.
          
          Best regards,
          The LogiTrack Team
        `;
        
        const emailHtml = `
          <p>Hello ${shipment.user.fullName},</p>
          
          <p>A new item has been added to your shipment <strong>(${shipment.trackingNumber})</strong>.</p>
          
          <ul>
            <li><strong>Item Code:</strong> ${code}</li>
            <li><strong>Type:</strong> ${codeType || 'Standard'}</li>
            <li><strong>Quantity:</strong> 1</li>
          </ul>
          
          <p>You can view your shipment details on the LogiTrack platform.</p>
          
          <p>Best regards,<br>
          The LogiTrack Team</p>
        `;
        
        emailSent = await sendEmail({
          to: shipment.user.email,
          subject: `New Item Added to Shipment ${shipment.trackingNumber}`,
          text: emailText,
          html: emailHtml,
        });
      }
      
      res.status(201).json({
        success: true,
        shipmentItemId: newShipmentItem.id,
        shipmentId: shipment.id,
        shipmentTrackingNumber: shipment.trackingNumber,
        code,
        codeType,
        emailSent,
      });
    } catch (error) {
      console.error("Error adding shipment item from scan:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to process scan" });
    }
  });

  // Delete a shipment item
  app.delete("/api/shipment-items/:itemId", async (req: Request, res: Response) => {
    try {
      const itemId = parseInt(req.params.itemId);
      if (isNaN(itemId)) {
        return res.status(400).json({ error: "Invalid item ID" });
      }

      // Get the shipment item to update inventory
      const shipmentItem = await db.query.shipmentItems.findFirst({
        where: eq(shipmentItems.id, itemId),
        with: {
          inventoryItem: true,
        },
      });

      if (!shipmentItem) {
        return res.status(404).json({ error: "Shipment item not found" });
      }

      // Delete the shipment item
      await db.delete(shipmentItems).where(eq(shipmentItems.id, itemId));

      // Update inventory item quantity if needed
      if (shipmentItem.inventoryItem) {
        const newQuantity = (shipmentItem.inventoryItem.quantity || 0) - shipmentItem.quantity;
        await db.update(inventoryItems)
          .set({ 
            quantity: newQuantity >= 0 ? newQuantity : 0,
            updatedAt: new Date(),
          })
          .where(eq(inventoryItems.id, shipmentItem.inventoryItemId));
      }

      res.status(200).json({ success: true });
    } catch (error) {
      console.error("Error deleting shipment item:", error);
      res.status(500).json({ error: "Failed to delete shipment item" });
    }
  });
}