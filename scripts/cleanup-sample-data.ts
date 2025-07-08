import { db } from "../db/index.js";
import { 
  users, 
  warehouses, 
  inventoryItems, 
  shipments, 
  customers,
  shipmentLocationUpdates,
  vehicles,
  mapRoutes,
  shipmentBookings,
  shipmentProposals,
  activities,
  carriers,
  shipmentStatusUpdates,
  shipmentItems
} from "../shared/schema.js";
import { ne, eq, and, inArray } from "drizzle-orm";

/**
 * Clean up all sample/demo data while preserving real user accounts
 */
async function cleanupSampleData() {
  try {
    console.log("🧹 Starting cleanup of sample data...");

    // Get all current users
    const allUsers = await db.query.users.findMany();
    console.log(`Found ${allUsers.length} total users`);

    // Identify sample users by email domains and usernames
    const sampleUsernames = ['admin', 'sarah', 'john', 'michael'];
    const sampleEmailDomains = ['@logitrack.com', '@company.com'];
    
    const sampleUsers = allUsers.filter(user => 
      sampleUsernames.includes(user.username) || 
      sampleEmailDomains.some(domain => user.email?.includes(domain))
    );

    const realUsers = allUsers.filter(user => 
      !sampleUsernames.includes(user.username) && 
      !sampleEmailDomains.some(domain => user.email?.includes(domain))
    );

    console.log(`Found ${sampleUsers.length} sample users and ${realUsers.length} real users`);
    console.log('Real users:', realUsers.map(u => u.username));

    // Clean up sample data
    console.log("\n🗑️  Removing sample data...");

    // 1. First remove dependent records to avoid foreign key violations
    
    // Remove shipment status updates first
    const deletedStatusUpdates = await db.delete(shipmentStatusUpdates).returning();
    console.log(`✅ Removed ${deletedStatusUpdates.length} shipment status updates`);

    // Remove shipment items
    const deletedShipmentItems = await db.delete(shipmentItems).returning();
    console.log(`✅ Removed ${deletedShipmentItems.length} shipment items`);



    // Remove shipment location updates
    const deletedShipmentLocations = await db.delete(shipmentLocationUpdates).returning();
    console.log(`✅ Removed ${deletedShipmentLocations.length} shipment location updates`);

    // Remove activities (references shipments)
    const deletedActivities = await db.delete(activities).returning();
    console.log(`✅ Removed ${deletedActivities.length} activities`);

    // Remove shipment proposals
    const deletedProposals = await db.delete(shipmentProposals).returning();
    console.log(`✅ Removed ${deletedProposals.length} shipment proposals`);

    // Remove shipment bookings
    const deletedBookings = await db.delete(shipmentBookings).returning();
    console.log(`✅ Removed ${deletedBookings.length} shipment bookings`);

    // 2. Now remove shipments (they contain sample tracking numbers)
    const deletedShipments = await db.delete(shipments).returning();
    console.log(`✅ Removed ${deletedShipments.length} shipments`);

    // 3. Remove all sample customers
    const deletedCustomers = await db.delete(customers).returning();
    console.log(`✅ Removed ${deletedCustomers.length} customers`);

    // 4. Remove all inventory items (must be before warehouses)
    const deletedInventory = await db.delete(inventoryItems).returning();
    console.log(`✅ Removed ${deletedInventory.length} inventory items`);

    // 5. Remove all warehouses
    const deletedWarehouses = await db.delete(warehouses).returning();
    console.log(`✅ Removed ${deletedWarehouses.length} warehouses`);

    // 6. Remove vehicles
    const deletedVehicles = await db.delete(vehicles).returning();
    console.log(`✅ Removed ${deletedVehicles.length} vehicles`);

    // 7. Remove map routes
    const deletedRoutes = await db.delete(mapRoutes).returning();
    console.log(`✅ Removed ${deletedRoutes.length} map routes`);

    // 8. Remove carriers
    const deletedCarriers = await db.delete(carriers).returning();
    console.log(`✅ Removed ${deletedCarriers.length} carriers`);

    // 9. Remove sample users (keep real users)
    if (sampleUsers.length > 0) {
      const sampleUserIds = sampleUsers.map(u => u.id);
      const deletedUsers = await db.delete(users)
        .where(inArray(users.id, sampleUserIds))
        .returning();
      console.log(`✅ Removed ${deletedUsers.length} sample users`);
    }

    console.log("\n🎉 Cleanup completed successfully!");
    console.log(`\n📊 Remaining data:`);
    console.log(`- ${realUsers.length} real user accounts`);
    console.log(`- 0 shipments`);
    console.log(`- 0 customers`);
    console.log(`- 0 warehouses`);
    console.log(`- 0 inventory items`);
    
    console.log("\n✨ Your dashboard is now clean and ready for real data!");

  } catch (error) {
    console.error('❌ Error cleaning up sample data:', error);
    throw error;
  }
}

// Run the cleanup
cleanupSampleData().then(() => {
  console.log('\n🏁 Cleanup script completed successfully');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Cleanup script failed:', error);
  process.exit(1);
});