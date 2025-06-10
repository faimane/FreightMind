import { db } from "../db/index.js";
import { inventoryItems } from "../shared/schema.js";

async function seedInventoryData() {
  try {
    console.log('Seeding inventory data...');

    // Check if inventory already exists
    const existingInventory = await db.query.inventoryItems.findMany();
    if (existingInventory.length > 0) {
      console.log(`${existingInventory.length} inventory items already exist, skipping...`);
      return;
    }

    // Get warehouses to link inventory items
    const warehouses = await db.query.warehouses.findMany();
    if (warehouses.length === 0) {
      console.log('No warehouses found, cannot create inventory items');
      return;
    }

    // Insert demo inventory items - only using columns that exist
    const inventoryData = [
      {
        name: 'Electronic Components',
        description: 'Various electronic components for manufacturing',
        category: 'Electronics',
        quantity: 250,
        unitWeight: 0.5,
        dimensions: '10x5x3',
        warehouseId: warehouses[0].id
      },
      {
        name: 'Automotive Parts',
        description: 'Replacement parts for vehicles',
        category: 'Automotive',
        quantity: 150,
        unitWeight: 2.5,
        dimensions: '30x20x15',
        warehouseId: warehouses[0].id
      },
      {
        name: 'Medical Supplies',
        description: 'Essential medical equipment and supplies',
        category: 'Healthcare',
        quantity: 75,
        unitWeight: 0.8,
        dimensions: '15x10x8',
        warehouseId: warehouses[1] ? warehouses[1].id : warehouses[0].id
      },
      {
        name: 'Office Furniture',
        description: 'Desks, chairs, and office equipment',
        category: 'Furniture',
        quantity: 45,
        unitWeight: 25.0,
        dimensions: '120x60x75',
        warehouseId: warehouses[1] ? warehouses[1].id : warehouses[0].id
      },
      {
        name: 'Textile Materials',
        description: 'Raw materials for textile manufacturing',
        category: 'Textiles',
        quantity: 5,
        unitWeight: 1.2,
        dimensions: '50x30x20',
        warehouseId: warehouses[2] ? warehouses[2].id : warehouses[0].id
      },
      {
        name: 'Construction Tools',
        description: 'Power tools and construction equipment',
        category: 'Construction',
        quantity: 120,
        unitWeight: 3.5,
        dimensions: '40x25x15',
        warehouseId: warehouses[2] ? warehouses[2].id : warehouses[0].id
      }
    ];

    const insertedInventory = await db.insert(inventoryItems).values(inventoryData).returning();
    console.log(`Inserted ${insertedInventory.length} inventory items successfully!`);
    
  } catch (error) {
    console.error('Error seeding inventory data:', error);
  }
}

seedInventoryData().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});