import { Express, Request, Response } from 'express';
import { db } from '@db';
import { 
  vehicleCategories, 
  carrierVehicles, 
  shipmentVehicleAssignments, 
  users, 
  shipments 
} from '@shared/schema';
import { eq, and, desc, asc, isNull } from 'drizzle-orm';
import { z } from 'zod';

// Validation schemas
const createVehicleCategorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  maxCapacity: z.coerce.number().optional(),
  maxWeight: z.coerce.number().optional(),
  features: z.string().optional()
});

const createVehicleSchema = z.object({
  type: z.string().min(2, "Type must be at least 2 characters"),
  model: z.string().optional(),
  adminUserId: z.coerce.number().optional().nullable(),
  categoryId: z.coerce.number().optional().nullable(),
  carrierId: z.coerce.number(),
  licensePlate: z.string().min(2, "License plate is required"),
  capacity: z.coerce.number().optional(),
  maxWeight: z.coerce.number().optional(),
  manufacturingYear: z.coerce.number().optional(),
  features: z.string().optional(),
  status: z.enum(['active', 'maintenance', 'inactive']).default('active'),
  trackingEnabled: z.boolean().default(true)
});

const updateVehicleSchema = z.object({
  type: z.string().min(2, "Type must be at least 2 characters"),
  model: z.string().optional(),
  adminUserId: z.coerce.number().optional().nullable(),
  categoryId: z.coerce.number().optional().nullable(),
  licensePlate: z.string().optional(),
  capacity: z.coerce.number().optional(),
  maxWeight: z.coerce.number().optional(),
  manufacturingYear: z.coerce.number().optional(),
  features: z.string().optional(),
  status: z.enum(['active', 'maintenance', 'inactive']).optional(),
  trackingEnabled: z.boolean().optional()
});

const createVehicleAssignmentSchema = z.object({
  shipmentId: z.coerce.number(),
  vehicleId: z.coerce.number(),
  priority: z.coerce.number().optional(),
  status: z.enum(['active', 'completed', 'cancelled']).optional(),
  notes: z.string().optional()
});

const updateVehicleAssignmentSchema = z.object({
  status: z.enum(['active', 'completed', 'cancelled']),
  priority: z.coerce.number().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  notes: z.string().optional()
});

export function registerVehicleRoutes(app: Express) {
  // Middleware to check if user is admin
  const isAdmin = (req: Request, res: Response, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const user = req.user as any;
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required' });
    }
    
    next();
  };

  /**
   * Get all vehicle categories
   */
  app.get('/api/vehicle-categories', async (req: Request, res: Response) => {
    try {
      const result = await db.query.vehicleCategories.findMany({
        orderBy: asc(vehicleCategories.name)
      });
      
      res.json(result);
    } catch (error) {
      console.error('Error getting vehicle categories:', error);
      res.status(500).json({ error: 'Failed to get vehicle categories' });
    }
  });

  /**
   * Create a vehicle category (admin only)
   */
  app.post('/api/vehicle-categories', isAdmin, async (req: Request, res: Response) => {
    try {
      const validatedData = createVehicleCategorySchema.parse(req.body);
      
      const [category] = await db.insert(vehicleCategories)
        .values({
          name: validatedData.name,
          description: validatedData.description,
          maxCapacity: validatedData.maxCapacity,
          maxWeight: validatedData.maxWeight,
          features: validatedData.features
        })
        .returning();
      
      res.status(201).json(category);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error('Error creating vehicle category:', error);
      res.status(500).json({ error: 'Failed to create vehicle category' });
    }
  });

  /**
   * Create a new vehicle (admin only)
   */
  app.post('/api/vehicles', isAdmin, async (req: Request, res: Response) => {
    try {
      const validatedData = createVehicleSchema.parse(req.body);

      // Check if a vehicle with the same license plate already exists
      const existingVehicle = await db.query.carrierVehicles.findFirst({
        where: eq(carrierVehicles.licensePlate, validatedData.licensePlate)
      });

      if (existingVehicle) {
        return res.status(400).json({ error: 'A vehicle with this license plate already exists' });
      }

      // Create the vehicle
      const [vehicle] = await db.insert(carrierVehicles)
        .values({
          type: validatedData.type,
          model: validatedData.model,
          licensePlate: validatedData.licensePlate,
          capacity: validatedData.capacity,
          maxWeight: validatedData.maxWeight,
          manufacturingYear: validatedData.manufacturingYear,
          features: validatedData.features,
          status: validatedData.status,
          trackingEnabled: validatedData.trackingEnabled,
          carrierId: validatedData.carrierId,
          categoryId: validatedData.categoryId,
          adminUserId: validatedData.adminUserId,
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .returning();

      // Get the vehicle with relationships
      const vehicleWithRelations = await db.query.carrierVehicles.findFirst({
        where: eq(carrierVehicles.id, vehicle.id),
        with: {
          carrier: true,
          category: true,
          adminUser: true
        }
      });

      res.status(201).json(vehicleWithRelations);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error('Error creating vehicle:', error);
      res.status(500).json({ error: 'Failed to create vehicle' });
    }
  });

  /**
   * Get all vehicles with optional filtering
   */
  app.get('/api/vehicles', async (req: Request, res: Response) => {
    try {
      const { status, category, type, admin } = req.query;
      
      let query = db.query.carrierVehicles.findMany({
        with: {
          carrier: true,
          category: true,
          adminUser: true,
          currentLocation: true
        }
      });
      
      // Apply filters if provided
      if (status) {
        query = db.query.carrierVehicles.findMany({
          where: eq(carrierVehicles.status, status as string),
          with: {
            carrier: true,
            category: true,
            adminUser: true,
            currentLocation: true
          }
        });
      }
      
      const result = await query;
      
      // Apply additional filtering that can't be done at the DB level
      let filteredResult = result;
      
      if (category) {
        filteredResult = filteredResult.filter(vehicle => 
          vehicle.category?.name?.toLowerCase().includes((category as string).toLowerCase())
        );
      }
      
      if (type) {
        filteredResult = filteredResult.filter(vehicle => 
          vehicle.type.toLowerCase().includes((type as string).toLowerCase())
        );
      }
      
      if (admin) {
        if (admin === 'unassigned') {
          filteredResult = filteredResult.filter(vehicle => !vehicle.adminUserId);
        } else if (admin === 'assigned') {
          filteredResult = filteredResult.filter(vehicle => !!vehicle.adminUserId);
        } else {
          // Specific admin user ID
          filteredResult = filteredResult.filter(vehicle => 
            vehicle.adminUserId === parseInt(admin as string)
          );
        }
      }
      
      res.json(filteredResult);
    } catch (error) {
      console.error('Error getting vehicles:', error);
      res.status(500).json({ error: 'Failed to get vehicles' });
    }
  });

  /**
   * Get a specific vehicle by ID
   */
  app.get('/api/vehicles/:id', async (req: Request, res: Response) => {
    try {
      const vehicleId = parseInt(req.params.id);
      
      if (isNaN(vehicleId)) {
        return res.status(400).json({ error: 'Invalid vehicle ID' });
      }
      
      const vehicle = await db.query.carrierVehicles.findFirst({
        where: eq(carrierVehicles.id, vehicleId),
        with: {
          carrier: true,
          category: true,
          adminUser: true,
          currentLocation: true,
          shipmentAssignments: {
            with: {
              shipment: true,
              assignedByUser: true
            },
            orderBy: [
              desc(shipmentVehicleAssignments.priority),
              desc(shipmentVehicleAssignments.assignedAt)
            ]
          }
        }
      });
      
      if (!vehicle) {
        return res.status(404).json({ error: 'Vehicle not found' });
      }
      
      res.json(vehicle);
    } catch (error) {
      console.error(`Error getting vehicle with ID ${req.params.id}:`, error);
      res.status(500).json({ error: 'Failed to get vehicle' });
    }
  });

  /**
   * Update a vehicle (admin only)
   */
  app.patch('/api/vehicles/:id', isAdmin, async (req: Request, res: Response) => {
    try {
      const vehicleId = parseInt(req.params.id);
      
      if (isNaN(vehicleId)) {
        return res.status(400).json({ error: 'Invalid vehicle ID' });
      }
      
      const validatedData = updateVehicleSchema.parse(req.body);
      
      // Check if vehicle exists
      const existingVehicle = await db.query.carrierVehicles.findFirst({
        where: eq(carrierVehicles.id, vehicleId)
      });
      
      if (!existingVehicle) {
        return res.status(404).json({ error: 'Vehicle not found' });
      }
      
      // Update vehicle
      const [updatedVehicle] = await db.update(carrierVehicles)
        .set({
          type: validatedData.type || existingVehicle.type,
          model: validatedData.model ?? existingVehicle.model,
          adminUserId: validatedData.adminUserId ?? existingVehicle.adminUserId,
          categoryId: validatedData.categoryId ?? existingVehicle.categoryId,
          licensePlate: validatedData.licensePlate ?? existingVehicle.licensePlate,
          capacity: validatedData.capacity ?? existingVehicle.capacity,
          maxWeight: validatedData.maxWeight ?? existingVehicle.maxWeight,
          manufacturingYear: validatedData.manufacturingYear ?? existingVehicle.manufacturingYear,
          features: validatedData.features ?? existingVehicle.features,
          status: validatedData.status ?? existingVehicle.status,
          trackingEnabled: validatedData.trackingEnabled ?? existingVehicle.trackingEnabled,
          updatedAt: new Date()
        })
        .where(eq(carrierVehicles.id, vehicleId))
        .returning();
      
      // Get the updated vehicle with relationships
      const vehicleWithRelations = await db.query.carrierVehicles.findFirst({
        where: eq(carrierVehicles.id, vehicleId),
        with: {
          carrier: true,
          category: true,
          adminUser: true,
          currentLocation: true
        }
      });
      
      res.json(vehicleWithRelations);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error(`Error updating vehicle with ID ${req.params.id}:`, error);
      res.status(500).json({ error: 'Failed to update vehicle' });
    }
  });

  /**
   * Get all admin users for vehicle assignment
   */
  app.get('/api/vehicle-admin-users', isAdmin, async (req: Request, res: Response) => {
    try {
      const adminUsers = await db.query.users.findMany({
        where: eq(users.role, 'admin'),
        orderBy: asc(users.fullName)
      });
      
      res.json(adminUsers);
    } catch (error) {
      console.error('Error getting admin users:', error);
      res.status(500).json({ error: 'Failed to get admin users' });
    }
  });

  /**
   * Assign a shipment to a vehicle (admin only)
   */
  app.post('/api/shipment-vehicle-assignments', isAdmin, async (req: Request, res: Response) => {
    try {
      const validatedData = createVehicleAssignmentSchema.parse(req.body);
      
      // Check if shipment exists
      const shipment = await db.query.shipments.findFirst({
        where: eq(shipments.id, validatedData.shipmentId)
      });
      
      if (!shipment) {
        return res.status(404).json({ error: 'Shipment not found' });
      }
      
      // Check if vehicle exists
      const vehicle = await db.query.carrierVehicles.findFirst({
        where: eq(carrierVehicles.id, validatedData.vehicleId)
      });
      
      if (!vehicle) {
        return res.status(404).json({ error: 'Vehicle not found' });
      }
      
      // Create assignment
      const [assignment] = await db.insert(shipmentVehicleAssignments)
        .values({
          shipmentId: validatedData.shipmentId,
          vehicleId: validatedData.vehicleId,
          assignedBy: (req.user as any).id,
          priority: validatedData.priority || 0,
          status: validatedData.status || 'active',
          notes: validatedData.notes
        })
        .returning();
      
      // Get the assignment with relationships
      const assignmentWithRelations = await db.query.shipmentVehicleAssignments.findFirst({
        where: eq(shipmentVehicleAssignments.id, assignment.id),
        with: {
          shipment: true,
          vehicle: true,
          assignedByUser: true
        }
      });
      
      res.status(201).json(assignmentWithRelations);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error('Error creating shipment-vehicle assignment:', error);
      res.status(500).json({ error: 'Failed to create assignment' });
    }
  });

  /**
   * Update a shipment-vehicle assignment (admin only)
   */
  app.patch('/api/shipment-vehicle-assignments/:id', isAdmin, async (req: Request, res: Response) => {
    try {
      const assignmentId = parseInt(req.params.id);
      
      if (isNaN(assignmentId)) {
        return res.status(400).json({ error: 'Invalid assignment ID' });
      }
      
      const validatedData = updateVehicleAssignmentSchema.parse(req.body);
      
      // Check if assignment exists
      const existingAssignment = await db.query.shipmentVehicleAssignments.findFirst({
        where: eq(shipmentVehicleAssignments.id, assignmentId)
      });
      
      if (!existingAssignment) {
        return res.status(404).json({ error: 'Assignment not found' });
      }
      
      // Parse dates if provided
      let startTime = existingAssignment.startTime;
      let endTime = existingAssignment.endTime;
      
      if (validatedData.startTime) {
        startTime = new Date(validatedData.startTime);
      }
      
      if (validatedData.endTime) {
        endTime = new Date(validatedData.endTime);
      }
      
      // Update assignment
      const [updatedAssignment] = await db.update(shipmentVehicleAssignments)
        .set({
          status: validatedData.status,
          priority: validatedData.priority ?? existingAssignment.priority,
          startTime,
          endTime,
          notes: validatedData.notes ?? existingAssignment.notes,
          updatedAt: new Date()
        })
        .where(eq(shipmentVehicleAssignments.id, assignmentId))
        .returning();
      
      // Get the updated assignment with relationships
      const assignmentWithRelations = await db.query.shipmentVehicleAssignments.findFirst({
        where: eq(shipmentVehicleAssignments.id, assignmentId),
        with: {
          shipment: true,
          vehicle: true,
          assignedByUser: true
        }
      });
      
      res.json(assignmentWithRelations);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error(`Error updating assignment with ID ${req.params.id}:`, error);
      res.status(500).json({ error: 'Failed to update assignment' });
    }
  });

  /**
   * Get all shipments that are not assigned to any vehicle
   */
  app.get('/api/unassigned-shipments', isAdmin, async (req: Request, res: Response) => {
    try {
      // This is a simplified approach - in a real scenario, you'd need to do a LEFT JOIN
      // and filter for shipments that don't have any entries in the shipmentVehicleAssignments table
      
      // Get all shipments first
      const allShipments = await db.query.shipments.findMany({
        where: and(
          eq(shipments.isDeleted, false),
          eq(shipments.status, 'pending')
        ),
        with: {
          user: true,
          originLocation: true,
          destinationLocation: true
        },
        orderBy: desc(shipments.createdAt)
      });
      
      // Get all assignments
      const allAssignments = await db.query.shipmentVehicleAssignments.findMany({
        where: eq(shipmentVehicleAssignments.status, 'active')
      });
      
      // Filter out shipments that have active assignments
      const assignedShipmentIds = new Set(allAssignments.map(a => a.shipmentId));
      const unassignedShipments = allShipments.filter(s => !assignedShipmentIds.has(s.id));
      
      res.json(unassignedShipments);
    } catch (error) {
      console.error('Error getting unassigned shipments:', error);
      res.status(500).json({ error: 'Failed to get unassigned shipments' });
    }
  });

  /**
   * Get all shipment-vehicle assignments
   */
  app.get('/api/shipment-vehicle-assignments', async (req: Request, res: Response) => {
    try {
      const { status, vehicleId, shipmentId } = req.query;
      
      // Using a type-safe approach without empty objects
      let query = db.query.shipmentVehicleAssignments.findMany({
        with: {
          vehicle: {
            with: {
              carrier: true,
              category: true
            }
          },
          shipment: true,
          assignedByUser: true
        },
        orderBy: [
          desc(shipmentVehicleAssignments.status),
          desc(shipmentVehicleAssignments.priority),
          desc(shipmentVehicleAssignments.assignedAt)
        ]
      });
      
      // Apply filters dynamically if provided
      if (status) {
        query = db.query.shipmentVehicleAssignments.findMany({
          where: eq(shipmentVehicleAssignments.status, status as string),
          with: {
            vehicle: {
              with: {
                carrier: true,
                category: true
              }
            },
            shipment: true,
            assignedByUser: true
          },
          orderBy: [
            desc(shipmentVehicleAssignments.status),
            desc(shipmentVehicleAssignments.priority),
            desc(shipmentVehicleAssignments.assignedAt)
          ]
        });
      }
      
      if (vehicleId) {
        const vehicleIdNum = parseInt(vehicleId as string);
        if (!isNaN(vehicleIdNum)) {
          query = db.query.shipmentVehicleAssignments.findMany({
            where: eq(shipmentVehicleAssignments.vehicleId, vehicleIdNum),
            with: {
              vehicle: {
                with: {
                  carrier: true,
                  category: true
                }
              },
              shipment: true,
              assignedByUser: true
            },
            orderBy: [
              desc(shipmentVehicleAssignments.status),
              desc(shipmentVehicleAssignments.priority),
              desc(shipmentVehicleAssignments.assignedAt)
            ]
          });
        }
      }
      
      if (shipmentId) {
        const shipmentIdNum = parseInt(shipmentId as string);
        if (!isNaN(shipmentIdNum)) {
          query = db.query.shipmentVehicleAssignments.findMany({
            where: eq(shipmentVehicleAssignments.shipmentId, shipmentIdNum),
            with: {
              vehicle: {
                with: {
                  carrier: true,
                  category: true
                }
              },
              shipment: true,
              assignedByUser: true
            },
            orderBy: [
              desc(shipmentVehicleAssignments.status),
              desc(shipmentVehicleAssignments.priority),
              desc(shipmentVehicleAssignments.assignedAt)
            ]
          });
        }
      }
      
      // Execute the query
      const assignments = await query;
      
      res.json(assignments);
    } catch (error) {
      console.error('Error getting vehicle assignments:', error);
      res.status(500).json({ error: 'Failed to get vehicle assignments' });
    }
  });

  /**
   * Get all shipment-vehicle assignments for a shipment
   */
  app.get('/api/shipments/:id/vehicle-assignments', async (req: Request, res: Response) => {
    try {
      const shipmentId = parseInt(req.params.id);
      
      if (isNaN(shipmentId)) {
        return res.status(400).json({ error: 'Invalid shipment ID' });
      }
      
      const assignments = await db.query.shipmentVehicleAssignments.findMany({
        where: eq(shipmentVehicleAssignments.shipmentId, shipmentId),
        with: {
          vehicle: {
            with: {
              carrier: true,
              category: true,
              adminUser: true
            }
          },
          assignedByUser: true
        },
        orderBy: [
          desc(shipmentVehicleAssignments.status),
          desc(shipmentVehicleAssignments.priority),
          desc(shipmentVehicleAssignments.assignedAt)
        ]
      });
      
      res.json(assignments);
    } catch (error) {
      console.error(`Error getting vehicle assignments for shipment ${req.params.id}:`, error);
      res.status(500).json({ error: 'Failed to get vehicle assignments' });
    }
  });

  /**
   * Delete a shipment-vehicle assignment (admin only)
   */
  app.delete('/api/shipment-vehicle-assignments/:id', isAdmin, async (req: Request, res: Response) => {
    try {
      const assignmentId = parseInt(req.params.id);
      
      if (isNaN(assignmentId)) {
        return res.status(400).json({ error: 'Invalid assignment ID' });
      }
      
      // Check if assignment exists
      const existingAssignment = await db.query.shipmentVehicleAssignments.findFirst({
        where: eq(shipmentVehicleAssignments.id, assignmentId)
      });
      
      if (!existingAssignment) {
        return res.status(404).json({ error: 'Assignment not found' });
      }
      
      // Delete assignment
      await db.delete(shipmentVehicleAssignments)
        .where(eq(shipmentVehicleAssignments.id, assignmentId));
      
      res.json({ message: 'Assignment deleted successfully' });
    } catch (error) {
      console.error(`Error deleting assignment with ID ${req.params.id}:`, error);
      res.status(500).json({ error: 'Failed to delete assignment' });
    }
  });
}