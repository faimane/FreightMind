import { db } from "../db/index.js";
import { warehouses } from "../shared/schema.js";

async function seedWarehouseData() {
  try {
    console.log('Seeding warehouse data...');

    // Check if warehouses already exist
    const existingWarehouses = await db.query.warehouses.findMany();
    if (existingWarehouses.length > 0) {
      console.log(`${existingWarehouses.length} warehouses already exist, skipping...`);
      return;
    }

    // Insert demo warehouses - only using columns that exist
    const warehouseData = [
      {
        name: 'Main Distribution Center',
        location: 'New York, NY',
        capacity: 10000.0,
        usedSpace: 6500.0
      },
      {
        name: 'West Coast Hub',
        location: 'Los Angeles, CA',
        capacity: 8000.0,
        usedSpace: 4200.0
      },
      {
        name: 'Southeast Regional',
        location: 'Atlanta, GA',
        capacity: 6000.0,
        usedSpace: 3100.0
      }
    ];

    const insertedWarehouses = await db.insert(warehouses).values(warehouseData).returning();
    console.log(`Inserted ${insertedWarehouses.length} warehouses successfully!`);
    
  } catch (error) {
    console.error('Error seeding warehouse data:', error);
  }
}

seedWarehouseData().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});