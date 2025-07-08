import { db } from "../db/index.js";
import { sql } from 'drizzle-orm';

/**
 * Simple but effective cleanup of all sample data
 */
async function simpleCleanup() {
  try {
    console.log("🧹 Starting simple cleanup of all sample data...");

    // Get current user count before cleanup
    const beforeUsers = await db.execute(sql`SELECT COUNT(*) as count FROM users`);
    console.log(`📊 Current users: ${beforeUsers[0].count}`);

    // List of tables to clean (in order to respect foreign key constraints)
    const cleanupQueries = [
      // Clean dependent tables first
      { name: 'shipment_status_updates', query: sql`DELETE FROM shipment_status_updates` },
      { name: 'shipment_items', query: sql`DELETE FROM shipment_items WHERE true` },
      { name: 'shipment_location_updates', query: sql`DELETE FROM shipment_location_updates` },
      { name: 'activities', query: sql`DELETE FROM activities` },
      { name: 'shipment_proposals', query: sql`DELETE FROM shipment_proposals` },
      { name: 'shipment_bookings', query: sql`DELETE FROM shipment_bookings` },
      
      // Clean main data tables
      { name: 'shipments', query: sql`DELETE FROM shipments` },
      { name: 'customers', query: sql`DELETE FROM customers` },
      { name: 'inventory_items', query: sql`DELETE FROM inventory_items` },
      { name: 'warehouses', query: sql`DELETE FROM warehouses` },
      { name: 'vehicles', query: sql`DELETE FROM vehicles` },
      { name: 'map_routes', query: sql`DELETE FROM map_routes` },
      { name: 'carriers', query: sql`DELETE FROM carriers` },
      { name: 'driver_location_updates', query: sql`DELETE FROM driver_location_updates` },
      
      // Clean sample users (keep real ones)
      { 
        name: 'sample users', 
        query: sql`DELETE FROM users WHERE 
          username IN ('admin', 'sarah', 'john', 'michael') OR 
          email LIKE '%@logitrack.com' OR 
          email LIKE '%@company.com'`
      }
    ];

    let totalDeleted = 0;

    for (const cleanup of cleanupQueries) {
      try {
        const result = await db.execute(cleanup.query);
        const deletedCount = result.rowCount || 0;
        console.log(`✅ Removed ${deletedCount} records from ${cleanup.name}`);
        totalDeleted += deletedCount;
      } catch (error: any) {
        if (error.code === '42P01') {
          console.log(`⚠️  Table ${cleanup.name} does not exist, skipping...`);
        } else {
          console.log(`⚠️  Error cleaning ${cleanup.name}: ${error.message}`);
        }
      }
    }

    // Get final user count
    const afterUsers = await db.execute(sql`SELECT COUNT(*) as count FROM users`);
    console.log(`📊 Remaining users: ${afterUsers[0].count}`);

    // Show remaining real users
    const realUsers = await db.execute(sql`
      SELECT username, email, "fullName" 
      FROM users 
      WHERE username NOT IN ('admin', 'sarah', 'john', 'michael') 
      AND email NOT LIKE '%@logitrack.com' 
      AND email NOT LIKE '%@company.com'
      ORDER BY "createdAt" DESC
    `);

    console.log("\n👥 Remaining real users:");
    realUsers.forEach((user: any) => {
      console.log(`   - ${user.username} (${user.email})`);
    });

    console.log(`\n🎉 Cleanup completed! Removed ${totalDeleted} sample records total.`);
    console.log("✨ Your dashboard is now clean and ready for real data!");

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    throw error;
  }
}

// Run the cleanup
simpleCleanup().then(() => {
  console.log('\n🏁 Simple cleanup completed successfully');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Simple cleanup failed:', error);
  process.exit(1);
});