import { db } from "../db";
import { warehouses, inventoryItems } from "../shared/schema";

async function seedWarehouseData() {
  try {
    console.log('Seeding warehouse data...');

    // Insert demo warehouses - simplified to match existing schema
    const warehouseData = [
      {
        name: 'Main Distribution Center',
        location: 'New York, NY',
        capacity: 10000.0,
        usedSpace: 6500.0,
        totalCapacity: 1000,
        manager: 'John Smith',
        contact: 'john.smith@freightmind.com',
        status: 'active',
        metadata: {}
      },
      {
        name: 'West Coast Hub',
        location: 'Los Angeles, CA',
        capacity: 8000.0,
        usedSpace: 4200.0,
        totalCapacity: 800,
        manager: 'Sarah Johnson',
        contact: 'sarah.johnson@freightmind.com',
        status: 'active',
        metadata: {}
      },
      {
        name: 'Southeast Regional',
        location: 'Atlanta, GA',
        capacity: 6000.0,
        usedSpace: 3100.0,
        totalCapacity: 600,
        manager: 'Mike Wilson',
        contact: 'mike.wilson@freightmind.com',
        status: 'active',
        metadata: {}
      }
    ];

    const insertedWarehouses = await db.insert(warehouses).values(warehouseData).returning();
    console.log(`Inserted ${insertedWarehouses.length} warehouses`);

    // Insert demo inventory items
    const inventoryData = [
      {
        name: 'Electronic Components',
        description: 'Various electronic components for manufacturing',
        category: 'Electronics',
        quantity: 250,
        sku: 'ELEC-001',
        status: 'in_stock',
        location: JSON.stringify({ zone: 'A', aisle: '1', shelf: 'A', bin: '001' }),
        warehouseId: insertedWarehouses[0].id
      },
      {
        name: 'Automotive Parts',
        description: 'Replacement parts for vehicles',
        category: 'Automotive',
        quantity: 150,
        sku: 'AUTO-002',
        status: 'in_stock',
        location: JSON.stringify({ zone: 'B', aisle: '2', shelf: 'B', bin: '015' }),
        warehouseId: insertedWarehouses[0].id
      },
      {
        name: 'Medical Supplies',
        description: 'Essential medical equipment and supplies',
        category: 'Healthcare',
        quantity: 75,
        sku: 'MED-003',
        status: 'low_stock',
        location: JSON.stringify({ zone: 'C', aisle: '1', shelf: 'A', bin: '008' }),
        warehouseId: insertedWarehouses[1].id
      },
      {
        name: 'Office Furniture',
        description: 'Desks, chairs, and office equipment',
        category: 'Furniture',
        quantity: 45,
        sku: 'FURN-004',
        status: 'in_stock',
        location: JSON.stringify({ zone: 'D', aisle: '3', shelf: 'C', bin: '022' }),
        warehouseId: insertedWarehouses[1].id
      },
      {
        name: 'Textile Materials',
        description: 'Raw materials for textile manufacturing',
        category: 'Textiles',
        quantity: 5,
        sku: 'TEXT-005',
        status: 'low_stock',
        location: JSON.stringify({ zone: 'A', aisle: '2', shelf: 'D', bin: '035' }),
        warehouseId: insertedWarehouses[2].id
      },
      {
        name: 'Construction Tools',
        description: 'Power tools and construction equipment',
        category: 'Construction',
        quantity: 120,
        sku: 'CONST-006',
        status: 'in_stock',
        location: JSON.stringify({ zone: 'E', aisle: '1', shelf: 'B', bin: '012' }),
        warehouseId: insertedWarehouses[2].id
      }
    ];

    const insertedInventory = await db.insert(inventoryItems).values(inventoryData).returning();
    console.log(`Inserted ${insertedInventory.length} inventory items`);

    console.log('Warehouse data seeded successfully!');
    
  } catch (error) {
    console.error('Error seeding warehouse data:', error);
  }
}

createWarehouseData().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});

async function createWarehouseData() {
  await seedWarehouseData();
}