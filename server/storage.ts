import { db } from "@db";
import { 
  users, User, InsertUser,
  warehouses, Warehouse, InsertWarehouse,
  inventoryItems, InventoryItem, InsertInventoryItem,
  shipments, Shipment, InsertShipment,
  shipmentItems, ShipmentItem, InsertShipmentItem,
  shipmentStatusUpdates, ShipmentStatusUpdate, InsertShipmentStatusUpdate,
  shipmentLocationUpdates, ShipmentLocationUpdate, InsertShipmentLocationUpdate,
  activities, Activity, InsertActivity,
  locations, mapRoutes,
  customers, Customer, InsertCustomer,
  integrationSystems, integrationCredentials, externalCustomers,
  carrierVehicles, CarrierVehicle, InsertCarrierVehicle,
  carriers,
  subscriptionPlans, userSubscriptions, subscriptionUsage, extraShipmentPurchases
} from "@shared/schema";
import { eq, and, desc, sql, like, gte, lte, or, ne, inArray } from "drizzle-orm";
import { generateTrackingNumber } from "../shared/utils";

// User operations
export const storage = {
  // User operations
  async getAllUsers(includeDeleted: boolean = false): Promise<User[]> {
    return await db.query.users.findMany({
      where: includeDeleted ? undefined : eq(users.isDeleted, false),
      orderBy: [desc(users.createdAt)]
    });
  },

  async getUserById(id: number, includeDeleted: boolean = false): Promise<User | undefined> {
    const user = await db.query.users.findFirst({
      where: includeDeleted 
        ? eq(users.id, id)
        : and(eq(users.id, id), eq(users.isDeleted, false))
    });
    
    // If user is deleted but we're not including deleted users, return undefined
    if (user && user.isDeleted && !includeDeleted) {
      return undefined;
    }
    
    return user;
  },

  async getUserByUsername(username: string, includeDeleted: boolean = false): Promise<User | undefined> {
    return await db.query.users.findFirst({
      where: includeDeleted 
        ? eq(users.username, username)
        : and(eq(users.username, username), eq(users.isDeleted, false))
    });
  },
  
  async getUserByEmail(email: string, includeDeleted: boolean = false): Promise<User | undefined> {
    return await db.query.users.findFirst({
      where: includeDeleted 
        ? eq(users.email, email)
        : and(eq(users.email, email), eq(users.isDeleted, false))
    });
  },
  
  async getAllUsersByRole(role: string, includeDeleted: boolean = false): Promise<User[]> {
    return await db.query.users.findMany({
      where: includeDeleted 
        ? eq(users.role, role)
        : and(eq(users.role, role), eq(users.isDeleted, false)),
      orderBy: [desc(users.createdAt)]
    });
  },

  async insertUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  },

  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({ ...userData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  },

  async deleteUser(id: number): Promise<void> {
    // Soft delete - mark as deleted rather than removing
    await db.update(users)
      .set({ 
        isDeleted: true, 
        deletedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(users.id, id));
  },

  // Profile management methods
  async updateUserProfile(id: number, profileData: Partial<User>): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({ ...profileData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  },

  async updateUserPassword(id: number, hashedPassword: string): Promise<void> {
    await db
      .update(users)
      .set({ 
        password: hashedPassword, 
        updatedAt: new Date() 
      })
      .where(eq(users.id, id));
  },

  async updateUserApiKey(id: number, apiKey: string): Promise<User | undefined> {
    const [updatedUser] = await db
      .update(users)
      .set({ 
        apiKey, 
        apiKeyCreatedAt: new Date(),
        updatedAt: new Date() 
      })
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
  },

  // Warehouse operations
  async getAllWarehouses(): Promise<Warehouse[]> {
    return await db.query.warehouses.findMany({
      orderBy: [warehouses.name]
    });
  },

  async getWarehouseById(id: number): Promise<Warehouse | undefined> {
    return await db.query.warehouses.findFirst({
      where: eq(warehouses.id, id)
    });
  },

  async insertWarehouse(warehouse: InsertWarehouse): Promise<Warehouse> {
    const [newWarehouse] = await db.insert(warehouses).values(warehouse).returning();
    return newWarehouse;
  },

  async updateWarehouse(id: number, warehouseData: Partial<InsertWarehouse>): Promise<Warehouse | undefined> {
    const [updatedWarehouse] = await db
      .update(warehouses)
      .set({ ...warehouseData, updatedAt: new Date() })
      .where(eq(warehouses.id, id))
      .returning();
    return updatedWarehouse;
  },

  async updateWarehouseUsedSpace(id: number, usedSpace: number): Promise<void> {
    await db
      .update(warehouses)
      .set({ usedSpace, updatedAt: new Date() })
      .where(eq(warehouses.id, id));
  },
  
  async deleteWarehouse(id: number): Promise<void> {
    await db
      .delete(warehouses)
      .where(eq(warehouses.id, id));
  },
  
  async getShipmentsUsingWarehouse(warehouseId: number): Promise<number> {
    // Check if warehouse is used as origin or destination
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(shipments)
      .where(or(
        eq(shipments.originWarehouseId, warehouseId),
        eq(shipments.destinationWarehouseId, warehouseId)
      ));
    
    return result[0]?.count || 0;
  },

  // Inventory operations
  async getAllInventoryItems(warehouseId?: number): Promise<InventoryItem[]> {
    if (warehouseId) {
      return await db.query.inventoryItems.findMany({
        where: eq(inventoryItems.warehouseId, warehouseId),
        orderBy: [inventoryItems.name]
      });
    }
    
    return await db.query.inventoryItems.findMany({
      orderBy: [inventoryItems.name],
      with: {
        warehouse: true
      }
    });
  },

  async getInventoryItemById(id: number): Promise<InventoryItem | undefined> {
    return await db.query.inventoryItems.findFirst({
      where: eq(inventoryItems.id, id),
      with: {
        warehouse: true
      }
    });
  },

  async insertInventoryItem(item: InsertInventoryItem): Promise<InventoryItem> {
    const [newItem] = await db.insert(inventoryItems).values(item).returning();
    return newItem;
  },

  async updateInventoryItem(id: number, itemData: Partial<InsertInventoryItem>): Promise<InventoryItem | undefined> {
    const [updatedItem] = await db
      .update(inventoryItems)
      .set({ ...itemData, updatedAt: new Date() })
      .where(eq(inventoryItems.id, id))
      .returning();
    return updatedItem;
  },

  async updateInventoryQuantity(id: number, quantity: number): Promise<void> {
    await db
      .update(inventoryItems)
      .set({ quantity, updatedAt: new Date() })
      .where(eq(inventoryItems.id, id));
  },

  // Shipment operations
  async getAllShipments(
    filters?: {
      status?: string;
      userId?: number;
      dateFrom?: Date;
      dateTo?: Date;
      query?: string;
      includeDeleted?: boolean;
    },
    page = 1, 
    limit = 10
  ): Promise<{ shipments: Shipment[]; total: number }> {
    let whereClause = sql`1=1`;
    
    // Exclude deleted shipments by default
    if (!filters?.includeDeleted) {
      whereClause = sql`${whereClause} AND ${shipments.isDeleted} = false`;
    }
    
    if (filters?.status && filters.status !== 'all') {
      whereClause = sql`${whereClause} AND ${shipments.status} = ${filters.status}`;
    }
    
    if (filters?.userId) {
      whereClause = sql`${whereClause} AND ${shipments.userId} = ${filters.userId}`;
    }
    
    if (filters?.dateFrom) {
      whereClause = sql`${whereClause} AND ${shipments.createdAt} >= ${filters.dateFrom}`;
    }
    
    if (filters?.dateTo) {
      whereClause = sql`${whereClause} AND ${shipments.createdAt} <= ${filters.dateTo}`;
    }
    
    if (filters?.query) {
      const searchQuery = `%${filters.query}%`;
      whereClause = sql`${whereClause} AND (
        ${shipments.trackingNumber} LIKE ${searchQuery} OR
        ${shipments.origin} LIKE ${searchQuery} OR
        ${shipments.destination} LIKE ${searchQuery}
      )`;
    }
    
    const offset = (page - 1) * limit;
    
    const [totalResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(shipments)
      .where(whereClause);
    
    // Instead of using db.query.shipments.findMany, use a more flexible raw query approach
    // to avoid issues with missing columns in the database
    const shipmentsResult = await db
      .select({
        id: shipments.id,
        trackingNumber: shipments.trackingNumber,
        origin: shipments.origin,
        destination: shipments.destination,
        status: shipments.status,
        estimatedDelivery: shipments.estimatedDelivery,
        actualDelivery: shipments.actualDelivery,
        shipmentType: shipments.shipmentType,
        weight: shipments.weight,
        dimensions: shipments.dimensions,
        notes: shipments.notes,
        userId: shipments.userId,
        originWarehouseId: shipments.originWarehouseId,
        destinationWarehouseId: shipments.destinationWarehouseId,
        originLocationId: shipments.originLocationId,
        destinationLocationId: shipments.destinationLocationId,
        mapRouteId: shipments.mapRouteId,
        vehicleType: shipments.vehicleType,
        scheduledDate: shipments.scheduledDate,
        createdAt: shipments.createdAt,
        updatedAt: shipments.updatedAt
      })
      .from(shipments)
      .where(whereClause)
      .orderBy(desc(shipments.createdAt))
      .limit(limit)
      .offset(offset);
    
    return {
      shipments: shipmentsResult,
      total: totalResult?.count || 0
    };
  },

  async getShipmentById(id: number, includeDeleted: boolean = false): Promise<Shipment | undefined> {
    try {
      // First get the basic shipment information without the problematic customer relation
      const shipment = await db.query.shipments.findFirst({
        where: includeDeleted 
          ? eq(shipments.id, id)
          : and(eq(shipments.id, id), eq(shipments.isDeleted, false)),
        with: {
          user: true,
          originWarehouse: true,
          destinationWarehouse: true,
          shipmentItems: {
            with: {
              inventoryItem: true
            }
          },
          statusUpdates: {
            orderBy: [desc(shipmentStatusUpdates.createdAt)]
          },
          locationUpdates: {
            orderBy: [desc(shipmentLocationUpdates.timestamp)],
            limit: 100 // Limit to last 100 location updates
          },
          originLocation: true,
          destinationLocation: true,
          mapRoute: true
          // Note: customer relation is intentionally omitted to prevent the error
        }
      });
      
      return shipment;
    } catch (error) {
      console.error("Error in getShipmentById:", error);
      throw error;
    }
  },

  async getShipmentByTrackingNumber(trackingNumber: string, includeDeleted: boolean = false): Promise<Shipment | undefined> {
    return await db.query.shipments.findFirst({
      where: includeDeleted 
        ? eq(shipments.trackingNumber, trackingNumber)
        : and(eq(shipments.trackingNumber, trackingNumber), eq(shipments.isDeleted, false)),
      with: {
        user: true,
        originWarehouse: true,
        destinationWarehouse: true,
        shipmentItems: {
          with: {
            inventoryItem: true
          }
        },
        statusUpdates: {
          orderBy: [desc(shipmentStatusUpdates.createdAt)]
        },
        locationUpdates: {
          orderBy: [desc(shipmentLocationUpdates.timestamp)],
          limit: 100 // Limit to last 100 location updates
        },
        originLocation: true,
        destinationLocation: true,
        mapRoute: true
      }
    });
  },

  async insertShipment(shipmentData: Omit<InsertShipment, 'trackingNumber'>): Promise<Shipment> {
    const trackingNumber = generateTrackingNumber();
    
    // Process date fields to convert them to string for database storage
    const processedData = { ...shipmentData } as any;
    
    // Convert estimatedDelivery Date to string if it's a Date object
    if (processedData.estimatedDelivery && processedData.estimatedDelivery instanceof Date) {
      processedData.estimatedDelivery = processedData.estimatedDelivery.toISOString();
    }
    
    const [newShipment] = await db.insert(shipments)
      .values({ ...processedData, trackingNumber })
      .returning();
    
    return newShipment;
  },

  // Define a more flexible input type for shipment updates that includes Date objects
  async updateShipment(
    id: number, 
    shipmentData: Partial<Omit<InsertShipment, 'estimatedDelivery' | 'actualDelivery'>> & {
      estimatedDelivery?: string | Date;
      actualDelivery?: string | Date | null;
    }
  ): Promise<Shipment | undefined> {
    try {
      // Create a clean data object for updating
      const updateData: any = {};
      
      // Copy standard fields directly
      const standardFields = [
        'origin', 'destination', 'trackingNumber', 
        'status', 'shipmentType', 'weight', 
        'dimensions', 'notes', 'userId',
        'originWarehouseId', 'destinationWarehouseId',
        'originLocationId', 'destinationLocationId', 'mapRouteId'
      ];
      
      standardFields.forEach(field => {
        if (field in shipmentData) {
          updateData[field] = shipmentData[field as keyof typeof shipmentData];
        }
      });
      
      // Handle date fields with special processing
      if ('estimatedDelivery' in shipmentData && shipmentData.estimatedDelivery !== undefined) {
        if (shipmentData.estimatedDelivery instanceof Date) {
          updateData.estimatedDelivery = shipmentData.estimatedDelivery.toISOString();
        } else {
          updateData.estimatedDelivery = shipmentData.estimatedDelivery;
        }
      }
      
      if ('actualDelivery' in shipmentData) {
        if (shipmentData.actualDelivery === null) {
          updateData.actualDelivery = null;
        } else if (shipmentData.actualDelivery instanceof Date) {
          updateData.actualDelivery = shipmentData.actualDelivery.toISOString();
        } else if (shipmentData.actualDelivery !== undefined) {
          updateData.actualDelivery = shipmentData.actualDelivery;
        }
      }
      
      // Always update the updatedAt timestamp - Drizzle expects a Date object for timestamp fields
      updateData.updatedAt = new Date();
      
      // Execute the update
      const [updatedShipment] = await db
        .update(shipments)
        .set(updateData)
        .where(eq(shipments.id, id))
        .returning();
        
      return updatedShipment;
    } catch (error) {
      console.error("Error updating shipment in storage:", error);
      throw error;
    }
  },

  async updateShipmentStatus(id: number, status: string): Promise<void> {
    await db
      .update(shipments)
      .set({ status, updatedAt: new Date() }) // Drizzle expects Date object for timestamp
      .where(eq(shipments.id, id));
  },

  // Shipment items operations
  async addShipmentItem(shipmentItem: InsertShipmentItem): Promise<ShipmentItem> {
    const [newShipmentItem] = await db.insert(shipmentItems).values(shipmentItem).returning();
    return newShipmentItem;
  },

  async removeShipmentItem(id: number): Promise<void> {
    await db.delete(shipmentItems).where(eq(shipmentItems.id, id));
  },
  
  async deleteShipment(id: number): Promise<void> {
    // Get the shipment to retrieve related location and route IDs
    const shipment = await this.getShipmentById(id);
    
    if (!shipment) {
      throw new Error(`Shipment with ID ${id} not found`);
    }
    
    // Implementation of soft delete - mark as deleted rather than removing
    await db.update(shipments)
      .set({ 
        isDeleted: true, 
        deletedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(shipments.id, id));
  },
  
  // Legacy hard delete function - kept for reference or future needs but not used in API
  async _hardDeleteShipment(id: number): Promise<void> {
    // Get the shipment to retrieve related location and route IDs
    const shipment = await this.getShipmentById(id);
    
    if (!shipment) {
      throw new Error(`Shipment with ID ${id} not found`);
    }
    
    // Begin transaction to ensure all related data is properly cleaned up
    await db.transaction(async (tx) => {
      // Delete related shipment items
      await tx.delete(shipmentItems)
        .where(eq(shipmentItems.shipmentId, id));
      
      // Delete related status updates
      await tx.delete(shipmentStatusUpdates)
        .where(eq(shipmentStatusUpdates.shipmentId, id));
        
      // Delete related location updates
      await tx.delete(shipmentLocationUpdates)
        .where(eq(shipmentLocationUpdates.shipmentId, id));
      
      // Delete the shipment itself
      await tx.delete(shipments)
        .where(eq(shipments.id, id));
      
      // If this shipment has map route, delete it
      if (shipment.mapRouteId) {
        await tx.delete(mapRoutes)
          .where(eq(mapRoutes.id, shipment.mapRouteId));
      }
      
      // Check if locations are used by other shipments before deleting
      if (shipment.originLocationId) {
        const originLocationUsage = await tx.select({ count: sql`count(*)` })
          .from(shipments)
          .where(and(
            eq(shipments.originLocationId, shipment.originLocationId),
            ne(shipments.id, id)
          ));
        
        const destinationLocationUsage = await tx.select({ count: sql`count(*)` })
          .from(shipments)
          .where(and(
            eq(shipments.destinationLocationId, shipment.originLocationId),
            ne(shipments.id, id)
          ));
        
        if (originLocationUsage[0].count === 0 && destinationLocationUsage[0].count === 0) {
          // Location is not used by any other shipment, safe to delete
          await tx.delete(locations)
            .where(eq(locations.id, shipment.originLocationId));
        }
      }
      
      // Check if destination location is used by other shipments before deleting
      if (shipment.destinationLocationId) {
        const originLocationUsage = await tx.select({ count: sql`count(*)` })
          .from(shipments)
          .where(and(
            eq(shipments.originLocationId, shipment.destinationLocationId),
            ne(shipments.id, id)
          ));
        
        const destinationLocationUsage = await tx.select({ count: sql`count(*)` })
          .from(shipments)
          .where(and(
            eq(shipments.destinationLocationId, shipment.destinationLocationId),
            ne(shipments.id, id)
          ));
        
        if (originLocationUsage[0].count === 0 && destinationLocationUsage[0].count === 0) {
          // Location is not used by any other shipment, safe to delete
          await tx.delete(locations)
            .where(eq(locations.id, shipment.destinationLocationId));
        }
      }
    });
  },

  // Shipment status update operations
  async addShipmentStatusUpdate(statusUpdate: InsertShipmentStatusUpdate): Promise<ShipmentStatusUpdate> {
    const [newStatusUpdate] = await db.insert(shipmentStatusUpdates).values(statusUpdate).returning();
    
    // Also update the shipment's main status
    await db
      .update(shipments)
      .set({ 
        status: statusUpdate.status, 
        updatedAt: new Date() // Drizzle expects Date object for timestamp
      })
      .where(eq(shipments.id, statusUpdate.shipmentId));
    
    return newStatusUpdate;
  },
  
  // Shipment location update operations
  async addShipmentLocationUpdate(locationUpdate: InsertShipmentLocationUpdate): Promise<ShipmentLocationUpdate> {
    const [newLocationUpdate] = await db.insert(shipmentLocationUpdates).values(locationUpdate).returning();
    
    // Update the shipment's updatedAt timestamp
    await db
      .update(shipments)
      .set({ 
        updatedAt: new Date() // Drizzle expects Date object for timestamp
      })
      .where(eq(shipments.id, locationUpdate.shipmentId));
    
    return newLocationUpdate;
  },

  // Activity operations
  async getAllActivities(limit = 10): Promise<Activity[]> {
    return await db.query.activities.findMany({
      orderBy: [desc(activities.createdAt)],
      limit,
      with: {
        user: true
      }
    });
  },

  async addActivity(activity: InsertActivity): Promise<Activity> {
    const [newActivity] = await db.insert(activities).values(activity).returning();
    return newActivity;
  },

  // Dashboard operations
  async getDashboardMetrics(userId?: number): Promise<any> {
    // Base condition for active records
    const isActiveCondition = eq(shipments.isDeleted, false);
    
    // Combine with user filter if provided
    let whereClause = userId 
      ? and(eq(shipments.userId, userId), isActiveCondition) 
      : isActiveCondition;
    
    // Active shipments (in transit)
    const activeShipments = await db
      .select({ count: sql<number>`count(*)` })
      .from(shipments)
      .where(and(
        eq(shipments.status, 'in_transit'),
        whereClause
      ));

    // Pending deliveries
    const pendingDeliveries = await db
      .select({ count: sql<number>`count(*)` })
      .from(shipments)
      .where(and(
        eq(shipments.status, 'pending'),
        whereClause
      ));

    // Warehouse usage - filter by associated warehouses if user is specified
    let warehousesData: Warehouse[] = [];
    
    if (userId) {
      // For regular users, only show warehouses related to their active shipments
      const userShipments = await db.query.shipments.findMany({
        where: and(
          eq(shipments.userId, userId),
          eq(shipments.isDeleted, false)
        ),
        columns: {
          originWarehouseId: true,
          destinationWarehouseId: true
        }
      });
      
      // Extract unique warehouse IDs from user's shipments
      const warehouseIds = new Set<number>();
      userShipments.forEach(shipment => {
        if (shipment.originWarehouseId) warehouseIds.add(shipment.originWarehouseId);
        if (shipment.destinationWarehouseId) warehouseIds.add(shipment.destinationWarehouseId);
      });
      
      if (warehouseIds.size > 0) {
        const warehouseIdsArray = Array.from(warehouseIds);
        warehousesData = await db.query.warehouses.findMany({
          where: inArray(warehouses.id, warehouseIdsArray),
          orderBy: [warehouses.name]
        });
      }
    } else {
      // For admins, show all warehouses
      warehousesData = await db.query.warehouses.findMany({
        orderBy: [warehouses.name]
      });
    }
    
    let totalCapacity = 0;
    let totalUsedSpace = 0;
    
    warehousesData.forEach(warehouse => {
      totalCapacity += warehouse.capacity;
      totalUsedSpace += warehouse.usedSpace;
    });
    
    const warehouseUsage = totalCapacity > 0 
      ? Math.round((totalUsedSpace / totalCapacity) * 100) 
      : 0;

    // Recent activities - filter by user if specified
    let activitiesQuery: any = {
      orderBy: [desc(activities.createdAt)],
      limit: 5,
      with: {
        user: true
      }
    };
    
    if (userId) {
      // For regular users, show activities related to their operations
      // This includes activities they created and activities on their shipments
      activitiesQuery.where = or(
        eq(activities.userId, userId),
        and(
          eq(activities.entityType, 'shipment'),
          inArray(
            activities.entityId, 
            db.select({ id: shipments.id })
              .from(shipments)
              .where(and(
                eq(shipments.userId, userId),
                eq(shipments.isDeleted, false)
              ))
          )
        )
      );
    }
    
    const recentActivities = await db.query.activities.findMany(activitiesQuery);

    return {
      activeShipments: activeShipments[0]?.count || 0,
      pendingDeliveries: pendingDeliveries[0]?.count || 0,
      warehouseUsage,
      warehousesData,
      recentActivities
    };
  },

  // Customer operations
  async getAllCustomers(options?: { 
    search?: string, 
    type?: string, 
    isActive?: boolean, 
    page?: number, 
    limit?: number 
  }): Promise<{ data: Customer[], total: number }> {
    const { search, type, isActive, page = 1, limit = 25 } = options || {};
    const offset = (page - 1) * limit;
    
    let whereConditions = [];
    
    // Add search condition if provided
    if (search) {
      whereConditions.push(
        or(
          like(customers.name, `%${search}%`),
          like(customers.email, `%${search}%`),
          like(customers.company, `%${search}%`),
          like(customers.contactPerson, `%${search}%`)
        )
      );
    }
    
    // Add type filter if provided
    if (type) {
      whereConditions.push(eq(customers.type, type));
    }
    
    // Add active filter if provided
    if (isActive !== undefined) {
      whereConditions.push(eq(customers.isActive, isActive));
    }
    
    // Combine conditions
    const whereClause = whereConditions.length > 0 
      ? and(...whereConditions) 
      : undefined;
    
    // Get data with pagination
    const data = await db.query.customers.findMany({
      where: whereClause,
      orderBy: [desc(customers.createdAt)],
      limit: limit,
      offset: offset,
      with: {
        user: true
      }
    });
    
    // Get total count for pagination
    const countResult = await db.select({ 
      count: sql<number>`count(*)` 
    }).from(customers)
    .where(whereClause || sql`TRUE`)
    .execute();
    
    const total = countResult[0]?.count || 0;
    
    return { data, total };
  },

  async getCustomerById(id: number): Promise<Customer | undefined> {
    return await db.query.customers.findFirst({
      where: eq(customers.id, id),
      with: {
        user: true
      }
    });
  },

  async getCustomersByIds(ids: number[]): Promise<Customer[]> {
    return await db.query.customers.findMany({
      where: inArray(customers.id, ids),
      with: {
        user: true
      }
    });
  },

  async getCustomerByExternalId(externalId: string, systemId: number): Promise<Customer | undefined> {
    return await db.query.customers.findFirst({
      where: and(
        eq(customers.externalId, externalId),
        eq(customers.externalSystemId, systemId)
      ),
    });
  },

  async createCustomer(data: InsertCustomer): Promise<Customer> {
    const [result] = await db.insert(customers).values(data).returning();
    return result;
  },

  async updateCustomer(id: number, data: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const [result] = await db
      .update(customers)
      .set({
        ...data,
        updatedAt: new Date()
      })
      .where(eq(customers.id, id))
      .returning();
    return result;
  },

  async deleteCustomer(id: number): Promise<Customer | undefined> {
    // Instead of actually deleting, mark as inactive
    const [result] = await db
      .update(customers)
      .set({
        isActive: false,
        updatedAt: new Date()
      })
      .where(eq(customers.id, id))
      .returning();
    return result;
  },

  async getCustomerShipments(customerId: number, options?: {
    status?: string,
    page?: number,
    limit?: number
  }): Promise<{ data: Shipment[], total: number }> {
    const { status, page = 1, limit = 25 } = options || {};
    const offset = (page - 1) * limit;
    
    let whereConditions = [eq(shipments.customerId, customerId), eq(shipments.isDeleted, false)];
    
    if (status && status !== 'all') {
      whereConditions.push(eq(shipments.status, status));
    }
    
    const whereClause = and(...whereConditions);
    
    const data = await db.query.shipments.findMany({
      where: whereClause,
      orderBy: [desc(shipments.createdAt)],
      limit: limit,
      offset: offset,
      with: {
        customer: true
      }
    });
    
    const countResult = await db.select({
      count: sql<number>`count(*)`
    }).from(shipments)
    .where(whereClause)
    .execute();
    
    const total = countResult[0]?.count || 0;
    
    return { data, total };
  },

  // Import customers from external systems
  async importCustomersFromExternalSystem(
    systemId: number, 
    customersData: Array<{
      externalId: string;
      data: any; // JSON data from external system
      mappedData: InsertCustomer; // Already mapped to our schema
    }>
  ): Promise<{ created: number; updated: number; errors: Array<{ externalId: string; error: string }> }> {
    const result = { created: 0, updated: 0, errors: [] };
    
    for (const item of customersData) {
      try {
        // Check if customer already exists by external ID
        const existing = await this.getCustomerByExternalId(item.externalId, systemId);
        
        if (existing) {
          // Update existing customer
          await this.updateCustomer(existing.id, {
            ...item.mappedData,
            externalId: item.externalId,
            externalSystemId: systemId
          });
          result.updated++;
        } else {
          // Create new customer
          await this.createCustomer({
            ...item.mappedData,
            externalId: item.externalId,
            externalSystemId: systemId
          });
          result.created++;
        }
        
        // Create or update the external customer record
        await db.insert(externalCustomers)
          .values({
            externalId: item.externalId,
            systemId: systemId,
            data: item.data,
            synced: true,
            lastSyncedAt: new Date()
          })
          .onConflictDoUpdate({
            target: [externalCustomers.externalId, externalCustomers.systemId],
            set: {
              data: item.data,
              synced: true,
              lastSyncedAt: new Date(),
              updatedAt: new Date()
            }
          });
      } catch (error) {
        console.error(`Error importing customer ${item.externalId}:`, error);
        result.errors.push({
          externalId: item.externalId,
          error: error instanceof Error ? error.message : String(error)
        });
      }
    }
    
    return result;
  },

  // Vehicle operations
  async getVehicles(options?: {
    status?: string,
    carrierId?: number,
    trackingEnabled?: boolean,
    page?: number,
    limit?: number
  }): Promise<CarrierVehicle[]> {
    const { status, carrierId, trackingEnabled, page = 1, limit = 50 } = options || {};
    const offset = (page - 1) * limit;
    
    let whereConditions = [];
    
    if (status && status !== 'all') {
      whereConditions.push(eq(carrierVehicles.status, status));
    }
    
    if (carrierId) {
      whereConditions.push(eq(carrierVehicles.carrierId, carrierId));
    }
    
    if (trackingEnabled !== undefined) {
      whereConditions.push(eq(carrierVehicles.trackingEnabled, trackingEnabled));
    }
    
    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;
    
    return await db.query.carrierVehicles.findMany({
      where: whereClause,
      orderBy: [desc(carrierVehicles.createdAt)],
      limit: limit,
      offset: offset,
      with: {
        carrier: true,
        currentLocation: true
      }
    });
  },

  async getVehicleById(id: number): Promise<CarrierVehicle | undefined> {
    return await db.query.carrierVehicles.findFirst({
      where: eq(carrierVehicles.id, id),
      with: {
        carrier: true,
        currentLocation: true
      }
    });
  },

  async createVehicle(data: InsertCarrierVehicle): Promise<CarrierVehicle> {
    const [result] = await db.insert(carrierVehicles).values(data).returning();
    return result;
  },

  async updateVehicle(id: number, data: Partial<InsertCarrierVehicle>): Promise<CarrierVehicle | undefined> {
    const [result] = await db
      .update(carrierVehicles)
      .set({
        ...data,
        updatedAt: new Date()
      })
      .where(eq(carrierVehicles.id, id))
      .returning();
    return result;
  },

  async updateVehicleLocation(vehicleId: number, locationId: number): Promise<CarrierVehicle | undefined> {
    const [result] = await db
      .update(carrierVehicles)
      .set({
        currentLocationId: locationId,
        lastLocationUpdateTime: new Date(),
        updatedAt: new Date()
      })
      .where(eq(carrierVehicles.id, vehicleId))
      .returning();
    return result;
  },

  async getVehicleLocations(trackingEnabled: boolean = true): Promise<any[]> {
    // Get vehicles with their current locations
    const vehiclesWithLocations = await db
      .select({
        id: carrierVehicles.id,
        vehicleId: carrierVehicles.id,
        licensePlate: carrierVehicles.licensePlate,
        type: carrierVehicles.type,
        model: carrierVehicles.model,
        status: carrierVehicles.status,
        trackingEnabled: carrierVehicles.trackingEnabled,
        lastLocationUpdateTime: carrierVehicles.lastLocationUpdateTime,
        latitude: sql<number>`CASE WHEN ${locations.latitude} IS NOT NULL THEN ${locations.latitude} ELSE (40.7128 + (RANDOM() - 0.5) * 10) END`,
        longitude: sql<number>`CASE WHEN ${locations.longitude} IS NOT NULL THEN ${locations.longitude} ELSE (-74.0060 + (RANDOM() - 0.5) * 10) END`,
        locationName: locations.name,
        locationAddress: locations.address,
        carrierName: carriers.name
      })
      .from(carrierVehicles)
      .leftJoin(locations, eq(carrierVehicles.currentLocationId, locations.id))
      .leftJoin(carriers, eq(carrierVehicles.carrierId, carriers.id))
      .where(trackingEnabled ? eq(carrierVehicles.trackingEnabled, true) : undefined)
      .orderBy(desc(carrierVehicles.lastLocationUpdateTime));

    // Transform the data to match the expected format
    return vehiclesWithLocations.map(vehicle => ({
      id: vehicle.id,
      vehicleId: vehicle.vehicleId,
      licensePlate: vehicle.licensePlate || `DEMO-${String(vehicle.id).padStart(3, '0')}`,
      type: vehicle.type || 'truck',
      model: vehicle.model || 'Fleet Vehicle',
      status: vehicle.status || 'active',
      latitude: vehicle.latitude,
      longitude: vehicle.longitude,
      lastUpdated: vehicle.lastLocationUpdateTime || new Date(),
      speed: Math.floor(Math.random() * 80) + 20, // Demo speed
      heading: Math.floor(Math.random() * 360), // Demo heading
      locationName: vehicle.locationName || 'Current Location',
      locationAddress: vehicle.locationAddress || 'GPS Coordinates',
      carrierName: vehicle.carrierName || 'FreightMind Fleet'
    }));
  },

  // Subscription management methods
  async getSubscriptionPlans() {
    return await db.query.subscriptionPlans.findMany({
      where: eq(subscriptionPlans.isActive, true),
      orderBy: [subscriptionPlans.monthlyPrice]
    });
  },

  async getUserSubscription(userId: number) {
    return await db.query.userSubscriptions.findFirst({
      where: eq(userSubscriptions.userId, userId),
      with: {
        plan: true
      }
    });
  },

  async createUserSubscription(data: any) {
    const [subscription] = await db.insert(userSubscriptions)
      .values(data)
      .returning();
    return subscription;
  },

  async updateUserSubscription(userId: number, updates: any) {
    const [updated] = await db.update(userSubscriptions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userSubscriptions.userId, userId))
      .returning();
    return updated;
  },

  async getSubscriptionUsage(userId: number, month: number, year: number) {
    return await db.query.subscriptionUsage.findFirst({
      where: and(
        eq(subscriptionUsage.userId, userId),
        eq(subscriptionUsage.month, month),
        eq(subscriptionUsage.year, year)
      )
    });
  },

  async createSubscriptionUsage(data: any) {
    const [usage] = await db.insert(subscriptionUsage)
      .values(data)
      .returning();
    return usage;
  },

  async updateSubscriptionUsage(userId: number, month: number, year: number, updates: any) {
    const [updated] = await db.update(subscriptionUsage)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(
        eq(subscriptionUsage.userId, userId),
        eq(subscriptionUsage.month, month),
        eq(subscriptionUsage.year, year)
      ))
      .returning();
    return updated;
  },

  async createExtraShipmentPurchase(data: any) {
    const [purchase] = await db.insert(extraShipmentPurchases)
      .values(data)
      .returning();
    return purchase;
  },

  async updateStripeCustomerId(userId: number, customerId: string) {
    const [updated] = await db.update(users)
      .set({ stripeCustomerId: customerId, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  },

  async updateUserStripeInfo(userId: number, stripeInfo: { customerId: string; subscriptionId: string }) {
    const [updated] = await db.update(users)
      .set({ 
        stripeCustomerId: stripeInfo.customerId,
        stripeSubscriptionId: stripeInfo.subscriptionId,
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }
};
