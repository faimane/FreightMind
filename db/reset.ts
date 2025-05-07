import { db } from "./index";
import { 
  shipmentStatusUpdates, 
  shipmentItems, 
  activities, 
  shipments, 
  inventoryItems, 
  warehouses, 
  locations,
  mapRoutes
} from "../shared/schema";
import { generateTrackingNumber } from "../shared/utils";
import { eq, and, sql } from "drizzle-orm";

/**
 * This script resets the database, keeping users but clearing all other data.
 * It preserves the user accounts but removes all shipments, inventory, warehouses, etc.
 */
async function resetDatabase() {
  console.log("Starting database reset...");
  
  try {
    // Use transactions to ensure all operations succeed or fail together
    await db.transaction(async (tx) => {
      console.log("Deleting all shipment status updates...");
      await tx.delete(shipmentStatusUpdates);
      
      console.log("Deleting all shipment items...");
      await tx.delete(shipmentItems);
      
      console.log("Deleting all activities...");
      await tx.delete(activities);
      
      console.log("Deleting all shipments...");
      await tx.delete(shipments);
      
      console.log("Deleting all inventory items...");
      await tx.delete(inventoryItems);
      
      console.log("Deleting all warehouses...");
      await tx.delete(warehouses);
      
      console.log("Deleting all map routes...");
      await tx.delete(mapRoutes);
      
      console.log("Deleting all locations...");
      await tx.delete(locations);
      
      // Optional: Reset all sequences
      await tx.execute(sql`ALTER SEQUENCE shipment_status_updates_id_seq RESTART WITH 1`);
      await tx.execute(sql`ALTER SEQUENCE shipment_items_id_seq RESTART WITH 1`);
      await tx.execute(sql`ALTER SEQUENCE activities_id_seq RESTART WITH 1`);
      await tx.execute(sql`ALTER SEQUENCE shipments_id_seq RESTART WITH 1`);
      await tx.execute(sql`ALTER SEQUENCE inventory_items_id_seq RESTART WITH 1`);
      await tx.execute(sql`ALTER SEQUENCE warehouses_id_seq RESTART WITH 1`);
      await tx.execute(sql`ALTER SEQUENCE map_routes_id_seq RESTART WITH 1`);
      await tx.execute(sql`ALTER SEQUENCE locations_id_seq RESTART WITH 1`);
    });
    
    console.log("Database reset successfully completed!");
  } catch (error) {
    console.error("Error during database reset:", error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Run the reset function
resetDatabase();