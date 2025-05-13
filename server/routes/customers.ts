import { Express, Request, Response } from 'express';
import { db } from "../../db";
import { 
  customers, Customer, InsertCustomer,
  shipments, integrationSystems, externalCustomers, 
  users, activities
} from "@shared/schema";
import { eq, and, not, desc, asc, like, count, sql, inArray, or } from "drizzle-orm";
import { z } from "zod";
import { validateBody, validateParams, validateQuery } from "../middleware/validator";
import logger from "../services/logger";
import { storage } from "../storage";

// Define validation schemas
const customerQuerySchema = z.object({
  page: z.union([
    z.string().transform(val => (val ? parseInt(val) : 1)),
    z.number()
  ]).optional().default(1),
  limit: z.union([
    z.string().transform(val => (val ? parseInt(val) : 25)),
    z.number()
  ]).optional().default(25),
  search: z.string().optional(),
  type: z.string().optional(),
  isActive: z.union([
    z.string().transform(val => val === 'true'),
    z.boolean()
  ]).optional(),
  sort: z.string().optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
});

const customerParamSchema = z.object({
  id: z.string().transform(val => parseInt(val))
});

const importCustomersSchema = z.object({
  systemId: z.number(),
  customers: z.array(z.object({
    externalId: z.string(),
    data: z.any(),
    mappedData: z.object({
      name: z.string().min(2, "Name must be at least 2 characters"),
      email: z.string().email("Invalid email").optional(),
      phone: z.string().optional(),
      company: z.string().optional(),
      address: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      country: z.string().optional(),
      postalCode: z.string().optional(),
      contactPerson: z.string().optional(),
      type: z.string().optional(),
      notes: z.string().optional(),
    })
  }))
});

export function registerCustomerRoutes(app: Express, isAuthenticated: any, isAdmin: any) {
  /**
   * @route GET /api/standalone-customers
   * @desc Get list of standalone customers
   * @access Protected - Admin or warehouse staff
   */
  app.get("/api/standalone-customers", isAuthenticated, validateQuery(customerQuerySchema), async (req: Request, res: Response) => {
    try {
      const { search, type, isActive, page, limit, sort, order } = req.query as any;
      
      // Use the storage function to get customers with pagination
      const result = await storage.getAllCustomers({
        search,
        type,
        isActive: isActive === 'true',
        page: parseInt(page || '1'),
        limit: parseInt(limit || '25')
      });
      
      return res.json({
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page || '1'),
          limit: parseInt(limit || '25'),
          pages: Math.ceil(result.total / parseInt(limit || '25'))
        }
      });
    } catch (error) {
      logger.error('Error fetching standalone customers:', { error });
      return res.status(500).json({ message: 'Failed to fetch customers' });
    }
  });

  /**
   * @route GET /api/standalone-customers/:id
   * @desc Get a single standalone customer by ID
   * @access Protected - Admin or warehouse staff
   */
  app.get("/api/standalone-customers/:id", isAuthenticated, validateParams(customerParamSchema), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const parsedId = parseInt(id);
      
      // Get customer by ID
      const customer = await storage.getCustomerById(parsedId);
      
      if (!customer) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      return res.json(customer);
    } catch (error) {
      logger.error('Error fetching customer:', { error });
      return res.status(500).json({ message: 'Failed to fetch customer' });
    }
  });

  /**
   * @route GET /api/standalone-customers/:id/shipments
   * @desc Get shipments for a customer
   * @access Protected - Admin or warehouse staff
   */
  app.get("/api/standalone-customers/:id/shipments", isAuthenticated, validateParams(customerParamSchema), validateQuery(z.object({
    status: z.string().optional(),
    page: z.string().transform(val => parseInt(val || '1')).optional(),
    limit: z.string().transform(val => parseInt(val || '25')).optional()
  })), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status, page, limit } = req.query as any;
      const parsedId = parseInt(id);
      
      // Get customer's shipments
      const result = await storage.getCustomerShipments(parsedId, {
        status,
        page: parseInt(page || '1'),
        limit: parseInt(limit || '25')
      });
      
      return res.json({
        data: result.data,
        pagination: {
          total: result.total,
          page: parseInt(page || '1'),
          limit: parseInt(limit || '25'),
          pages: Math.ceil(result.total / parseInt(limit || '25'))
        }
      });
    } catch (error) {
      logger.error('Error fetching customer shipments:', { error });
      return res.status(500).json({ message: 'Failed to fetch customer shipments' });
    }
  });

  /**
   * @route POST /api/standalone-customers
   * @desc Create a new standalone customer
   * @access Protected - Admin only
   */
  app.post("/api/standalone-customers", isAuthenticated, isAdmin, async (req: Request, res: Response) => {
    try {
      const customerData = req.body as InsertCustomer;
      
      // Create the customer
      const newCustomer = await storage.createCustomer(customerData);
      
      // Log activity
      if (req.session.userId) {
        await db.insert(storage.activities).values({
          userId: req.session.userId,
          entityType: 'customer',
          entityId: newCustomer.id,
          action: 'create',
          details: { customer: newCustomer.name },
          createdAt: new Date()
        });
      }
      
      return res.status(201).json(newCustomer);
    } catch (error) {
      logger.error('Error creating customer:', { error });
      return res.status(500).json({ message: 'Failed to create customer' });
    }
  });

  /**
   * @route PUT /api/standalone-customers/:id
   * @desc Update a standalone customer
   * @access Protected - Admin only
   */
  app.put("/api/standalone-customers/:id", isAuthenticated, isAdmin, validateParams(customerParamSchema), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const parsedId = parseInt(id);
      const customerData = req.body as Partial<InsertCustomer>;
      
      // Update the customer
      const updatedCustomer = await storage.updateCustomer(parsedId, customerData);
      
      if (!updatedCustomer) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      // Log activity
      if (req.session.userId) {
        await db.insert(storage.activities).values({
          userId: req.session.userId,
          entityType: 'customer',
          entityId: updatedCustomer.id,
          action: 'update',
          details: { customer: updatedCustomer.name },
          createdAt: new Date()
        });
      }
      
      return res.json(updatedCustomer);
    } catch (error) {
      logger.error('Error updating customer:', { error });
      return res.status(500).json({ message: 'Failed to update customer' });
    }
  });

  /**
   * @route DELETE /api/standalone-customers/:id
   * @desc Delete a standalone customer (mark as inactive)
   * @access Protected - Admin only
   */
  app.delete("/api/standalone-customers/:id", isAuthenticated, isAdmin, validateParams(customerParamSchema), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const parsedId = parseInt(id);
      
      // Delete the customer (mark as inactive)
      const deletedCustomer = await storage.deleteCustomer(parsedId);
      
      if (!deletedCustomer) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      // Log activity
      if (req.session.userId) {
        await db.insert(storage.activities).values({
          userId: req.session.userId,
          entityType: 'customer',
          entityId: deletedCustomer.id,
          action: 'delete',
          details: { customer: deletedCustomer.name },
          createdAt: new Date()
        });
      }
      
      return res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
      logger.error('Error deleting customer:', { error });
      return res.status(500).json({ message: 'Failed to delete customer' });
    }
  });

  /**
   * @route POST /api/standalone-customers/import
   * @desc Import customers from external systems
   * @access Protected - Admin only
   */
  app.post("/api/standalone-customers/import", isAuthenticated, isAdmin, validateBody(importCustomersSchema), async (req: Request, res: Response) => {
    try {
      const { systemId, customers: customersData } = req.body;
      
      // Check if the integration system exists
      const system = await db.query.integrationSystems.findFirst({
        where: eq(integrationSystems.id, systemId)
      });
      
      if (!system) {
        return res.status(404).json({ message: 'Integration system not found' });
      }
      
      // Import customers
      const result = await storage.importCustomersFromExternalSystem(
        systemId, 
        customersData
      );
      
      // Log activity
      if (req.session.userId) {
        await db.insert(storage.activities).values({
          userId: req.session.userId,
          entityType: 'customer',
          entityId: 0, // No specific customer ID
          action: 'import',
          details: { 
            systemId,
            systemName: system.name,
            created: result.created,
            updated: result.updated,
            errors: result.errors.length
          },
          createdAt: new Date()
        });
      }
      
      return res.json(result);
    } catch (error) {
      logger.error('Error importing customers:', { error });
      return res.status(500).json({ message: 'Failed to import customers' });
    }
  });
}