import { Express, Request, Response, NextFunction } from "express";
import { db } from "@db";
import { z } from "zod";
import { inventoryItems, shipments, shipmentItems, users } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { sendItemScannedEmail } from "../services/email";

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

  // QR code and barcode scanner functionality removed as requested
  // This endpoint is preserved in comments for reference in AI recommendations
  /*
  app.post("/api/shipment-items/scan", async (req: Request, res: Response) => {
    try {
      // Validate request data
      const scanSchema = z.object({
        code: z.string().min(1, "Code is required"),
        codeType: z.string().optional(),
      });

      const { code, codeType } = scanSchema.parse(req.body);
      
      // Log the received code for debugging
      console.log("[scanner] Received code:", code, "Type:", codeType);
      
      // Try to parse the code - it could be in several formats:
      let shipmentId: number | null = null;
      let shipmentTrackingNumber: string | null = null;
      let itemInfo: { name?: string; description?: string; category?: string; } = {};
      
      // Option 1: Direct tracking number match
      let shipment = await db.query.shipments.findFirst({
        where: eq(shipments.trackingNumber, code),
        with: {
          user: true,
        },
      });
      
      // Option 2: Try to parse JSON if the code is in a structured format
      if (!shipment) {
        try {
          // Check if code is a JSON string we generated
          const parsedCode = JSON.parse(code);
          
          console.log("[scanner] Parsed JSON code:", parsedCode);
          
          // If it has a shipmentId property
          if (parsedCode.shipmentId) {
            shipmentId = parseInt(parsedCode.shipmentId);
            
            if (!isNaN(shipmentId)) {
              shipment = await db.query.shipments.findFirst({
                where: eq(shipments.id, shipmentId),
                with: {
                  user: true,
                },
              });
            }
          }
          
          // If it has a trackingNumber property
          if (!shipment && parsedCode.trackingNumber) {
            shipmentTrackingNumber = parsedCode.trackingNumber;
            
            shipment = await db.query.shipments.findFirst({
              where: eq(shipments.trackingNumber, shipmentTrackingNumber),
              with: {
                user: true,
              },
            });
          }
          
          // Collect any item information
          if (parsedCode.itemName) itemInfo.name = parsedCode.itemName;
          if (parsedCode.itemDescription) itemInfo.description = parsedCode.itemDescription;
          if (parsedCode.itemCategory) itemInfo.category = parsedCode.itemCategory;
          
        } catch (parseError) {
          // If it's not valid JSON, check for URL format or other patterns
          console.log("[scanner] Not JSON format:", parseError.message);
        }
      }
      
      // Option 3: Check if code contains a tracking number in a URL format
      if (!shipment) {
        // Try to extract tracking number from a URL-like format
        const trackingRegex = /tracking[=/]([A-Z0-9-]+)/i;
        const match = code.match(trackingRegex);
        
        if (match && match[1]) {
          shipmentTrackingNumber = match[1];
          
          shipment = await db.query.shipments.findFirst({
            where: eq(shipments.trackingNumber, shipmentTrackingNumber),
            with: {
              user: true,
            },
          });
        }
      }
      
      // If we still don't have a shipment, try a partial match on tracking number
      if (!shipment) {
        // Get all tracking numbers and look for partial matches
        const allShipments = await db.query.shipments.findMany({
          select: {
            id: true,
            trackingNumber: true,
          },
        });
        
        // Find the first tracking number that contains our code
        const partialMatch = allShipments.find(s => 
          s.trackingNumber && s.trackingNumber.includes(code)
        );
        
        if (partialMatch) {
          shipment = await db.query.shipments.findFirst({
            where: eq(shipments.id, partialMatch.id),
            with: {
              user: true,
            },
          });
        }
      }

      if (!shipment) {
        return res.status(404).json({ error: "No shipment found matching the scanned code. Please try again or manually enter the shipment tracking number." });
      }
      
      // Default item name to code if we don't have better info
      const itemName = itemInfo.name || `Item ${code.substring(0, 20)}`;
      
      // Look for an existing inventory item with this name
      const inventoryItem = await db.query.inventoryItems.findFirst({
        where: eq(inventoryItems.name, itemName),
      });
      
      let inventoryItemId: number;
      
      if (!inventoryItem) {
        // Create a new inventory item if not found
        const [newItem] = await db.insert(inventoryItems)
          .values({
            name: itemName,
            description: itemInfo.description || `Item scanned via ${codeType || 'QR/barcode'} - ${new Date().toLocaleString()}`,
            category: itemInfo.category || 'Auto-Scanned',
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
        // Use our dedicated email notification function
        emailSent = await sendItemScannedEmail(
          shipment.user.email,
          shipment.user.fullName || 'Valued Customer',
          shipment.trackingNumber,
          itemName,
          codeType || 'Standard',
          1
        );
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
  */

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