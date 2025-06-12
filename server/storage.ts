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
  }
};