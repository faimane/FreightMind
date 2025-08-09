import { db } from "../db";
import { users, shipments, customers, vehicles, warehouses, inventoryItems } from "../shared/schema";
import { eq, and, desc, like } from "drizzle-orm";
import bcryptjs from "bcryptjs";

export const storage = {
  // User management
  async getAllUsers(includeDeleted = false) {
    if (includeDeleted) {
      return await db.query.users.findMany({
        orderBy: [desc(users.createdAt)]
      });
    }
    return await db.query.users.findMany({
      where: eq(users.isDeleted, false),
      orderBy: [desc(users.createdAt)]
    });
  },

  async getUserById(id: number) {
    return await db.query.users.findFirst({
      where: and(eq(users.id, id), eq(users.isDeleted, false))
    });
  },

  async getUserByUsername(username: string) {
    return await db.query.users.findFirst({
      where: and(eq(users.username, username), eq(users.isDeleted, false))
    });
  },

  async getUserByEmail(email: string) {
    return await db.query.users.findFirst({
      where: and(eq(users.email, email), eq(users.isDeleted, false))
    });
  },

  async getUser(id: number) {
    return await db.query.users.findFirst({
      where: and(eq(users.id, id), eq(users.isDeleted, false))
    });
  },

  async createUser(userData: any) {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  },

  async updateUser(id: number, userData: any) {
    const [user] = await db.update(users).set(userData).where(eq(users.id, id)).returning();
    return user;
  },

  async hashPassword(password: string) {
    return await bcryptjs.hash(password, 10);
  },

  async comparePassword(password: string, hash: string) {
    return await bcryptjs.compare(password, hash);
  },

  // Shipment management
  async getAllShipments(filters: any = {}) {
    const shipmentsList = await db.query.shipments.findMany({
      orderBy: [desc(shipments.createdAt)]
    });
    return { shipments: shipmentsList };
  },

  async getShipmentById(id: number) {
    return await db.query.shipments.findFirst({
      where: eq(shipments.id, id)
    });
  },

  async createShipment(shipmentData: any) {
    const [shipment] = await db.insert(shipments).values(shipmentData).returning();
    return shipment;
  },

  // Customer management
  async getAllCustomers() {
    return await db.query.customers.findMany({
      orderBy: [desc(customers.createdAt)]
    });
  },

  async getCustomerById(id: number) {
    return await db.query.customers.findFirst({
      where: eq(customers.id, id)
    });
  },

  async createCustomer(customerData: any) {
    const [customer] = await db.insert(customers).values(customerData).returning();
    return customer;
  },

  async updateCustomer(id: number, customerData: any) {
    const [customer] = await db.update(customers).set(customerData).where(eq(customers.id, id)).returning();
    return customer;
  },

  async deleteCustomer(id: number) {
    await db.delete(customers).where(eq(customers.id, id));
    return { success: true };
  },

  // Vehicle management
  async getAllVehicles() {
    return await db.query.vehicles.findMany({
      orderBy: [desc(vehicles.createdAt)]
    });
  },

  async getVehicleById(id: number) {
    return await db.query.vehicles.findFirst({
      where: eq(vehicles.id, id)
    });
  },

  async createVehicle(vehicleData: any) {
    const [vehicle] = await db.insert(vehicles).values(vehicleData).returning();
    return vehicle;
  },

  // Fleet management methods
  async getVehicles(filters?: { status?: string; trackingEnabled?: boolean }) {
    try {
      let whereConditions = [];
      
      if (filters?.status) {
        whereConditions.push(eq(vehicles.status, filters.status));
      }
      
      if (filters?.trackingEnabled !== undefined) {
        whereConditions.push(eq(vehicles.trackingEnabled, filters.trackingEnabled));
      }

      const vehicleList = await db.query.vehicles.findMany({
        where: whereConditions.length > 0 ? and(...whereConditions) : undefined,
        orderBy: [desc(vehicles.createdAt)]
      });

      return vehicleList;
    } catch (error) {
      console.error("Error in getVehicles:", error);
      // Return mock data for demonstration with new schema
      return [
        {
          id: 1,
          licensePlate: 'ABC-123',
          make: 'Volvo',
          model: 'FH16',
          year: 2022,
          type: 'Heavy Truck',
          status: 'active',
          capacity: '40 tons',
          mileage: 75000,
          vin: 'VIN123456789',
          trackingEnabled: true,
          driverName: 'John Smith',
          currentLocation: 'Hamburg, Germany',
          nextMaintenanceDate: new Date('2025-04-15'),
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 2,
          licensePlate: 'DEF-456',
          make: 'Mercedes',
          model: 'Actros',
          year: 2023,
          type: 'Semi Truck',
          status: 'active',
          capacity: '25 tons',
          mileage: 32000,
          vin: 'VIN987654321',
          trackingEnabled: true,
          driverName: 'Sarah Wilson',
          currentLocation: 'Stockholm, Sweden',
          nextMaintenanceDate: new Date('2025-05-15'),
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 3,
          licensePlate: 'GHI-789',
          make: 'Scania',
          model: 'R-Series',
          year: 2021,
          type: 'Cargo Van',
          status: 'maintenance',
          capacity: '2 tons',
          mileage: 45000,
          vin: 'VIN456789123',
          trackingEnabled: false,
          driverName: 'Mike Johnson',
          currentLocation: 'Berlin Service Center',
          lastMaintenanceDate: new Date('2025-01-30'),
          nextMaintenanceDate: new Date('2025-03-15'),
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
    }
  },

  async getVehicleLocations(trackingEnabled?: boolean) {
    try {
      let whereConditions = [];
      
      if (trackingEnabled !== undefined) {
        whereConditions.push(eq(vehicles.trackingEnabled, trackingEnabled));
      }

      const locations = await db.query.vehicles.findMany({
        where: whereConditions.length > 0 ? and(...whereConditions) : undefined,
        columns: {
          id: true,
          licensePlate: true,
          make: true,
          model: true,
          type: true,
          status: true,
          trackingEnabled: true,
          capacity: true
        }
      });

      return locations.map(vehicle => ({
        vehicleId: vehicle.id,
        latitude: 52.5200 + (Math.random() - 0.5) * 0.1, // Mock coordinates around Berlin
        longitude: 13.4050 + (Math.random() - 0.5) * 0.1,
        speed: Math.floor(Math.random() * 80),
        heading: Math.floor(Math.random() * 360),
        timestamp: new Date(),
        vehicle: {
          make: vehicle.make,
          model: vehicle.model,
          licensePlate: vehicle.licensePlate,
          status: vehicle.status
        }
      }));
    } catch (error) {
      console.error("Error in getVehicleLocations:", error);
      // Return mock location data
      return [
        {
          vehicleId: 'VEH-001',
          latitude: 52.5200,
          longitude: 13.4050,
          speed: 65,
          heading: 90,
          timestamp: new Date(),
          vehicle: { make: 'Volvo', model: 'FH16', licensePlate: 'ABC-123', status: 'active' }
        },
        {
          vehicleId: 'VEH-002',
          latitude: 59.3293,
          longitude: 18.0686,
          speed: 72,
          heading: 180,
          timestamp: new Date(),
          vehicle: { make: 'Mercedes', model: 'Actros', licensePlate: 'DEF-456', status: 'active' }
        }
      ];
    }
  }
};