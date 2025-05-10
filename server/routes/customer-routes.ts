import { Express, Request, Response } from 'express';
import { db } from "../../db";
import { users } from "@shared/schema";
import { eq, and, not, desc, asc, like } from "drizzle-orm";
import { z } from "zod";
import { validateBody, validateParams, validateQuery } from "../middleware/validator";
import logger from "../services/logger";

// Define validation schemas
const customerQuerySchema = z.object({
  page: z.string().optional().transform(val => (val ? parseInt(val) : 1)),
  limit: z.string().optional().transform(val => (val ? parseInt(val) : 10)),
  search: z.string().optional(),
  status: z.enum(['active', 'inactive', 'all']).optional().default('all'),
  sort: z.enum(['name', 'email', 'city', 'country', 'status']).optional().default('name'),
  order: z.enum(['asc', 'desc']).optional().default('asc'),
});

// Function to map users to customer objects
const mapUserToCustomer = (user: any) => {
  return {
    id: user.id,
    customerId: `CUST-${user.id.toString().padStart(4, '0')}`,
    name: user.fullName || user.username,
    email: user.email,
    phone: user.phone || "(Not provided)",
    city: user.city || "(Not set)",
    country: user.country || "(Not set)",
    status: user.isDeleted ? 'inactive' : 'active',
    shipmentCount: Math.floor(Math.random() * 20), // Temporary until we add the proper relationship
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
};

export function registerCustomerRoutes(app: Express, isAuthenticated: any, isAdmin: any) {
  /**
   * @route GET /api/customers
   * @desc Get list of customers (filtered users)
   * @access Protected
   */
  app.get("/api/customers", isAuthenticated, validateQuery(customerQuerySchema), async (req: Request, res: Response) => {
    try {
      const { page = 1, limit = 10, search, status, sort, order } = req.query as z.infer<typeof customerQuerySchema>;
      
      // Start building the query
      let query = db.select().from(users);
      
      // Restrict to users with customer-like roles (exclude administrators)
      query = query.where(not(eq(users.role, 'admin')));
      
      // Apply status filter
      if (status && status !== 'all') {
        query = query.where(eq(users.isDeleted, status === 'inactive'));
      }
      
      // Apply search filter
      if (search) {
        const searchLike = `%${search}%`;
        query = query.where(
          like(users.fullName, searchLike) ||
          like(users.username, searchLike) ||
          like(users.email, searchLike)
        );
      }
      
      // Calculate pagination
      const offset = (page - 1) * limit;
      
      // Apply sorting
      if (sort === 'name') {
        query = order === 'asc' 
          ? query.orderBy(asc(users.fullName))
          : query.orderBy(desc(users.fullName));
      } else if (sort === 'email') {
        query = order === 'asc'
          ? query.orderBy(asc(users.email))
          : query.orderBy(desc(users.email));
      } else {
        // Default sorting by created date
        query = query.orderBy(desc(users.createdAt));
      }
      
      // Apply pagination
      query = query.limit(limit).offset(offset);
      
      // Execute the query
      const customersData = await query;
      
      // Map users to customer objects
      const customers = customersData.map(mapUserToCustomer);
      
      // Get total count for pagination
      const countQuery = db.select({ count: db.fn.count() }).from(users)
        .where(not(eq(users.role, 'admin')));
      
      // Apply the same filters as the main query
      if (status && status !== 'all') {
        countQuery.where(eq(users.isDeleted, status === 'inactive'));
      }
      
      if (search) {
        const searchLike = `%${search}%`;
        countQuery.where(
          like(users.fullName, searchLike) ||
          like(users.username, searchLike) ||
          like(users.email, searchLike)
        );
      }
      
      const [{ count }] = await countQuery;
      
      // Return the data with pagination info
      return res.json({
        data: customers,
        pagination: {
          total: Number(count),
          page,
          limit,
          pages: Math.ceil(Number(count) / limit)
        }
      });
    } catch (error) {
      logger.error('Error fetching customers:', { error });
      return res.status(500).json({ message: 'Failed to fetch customers' });
    }
  });

  /**
   * @route GET /api/customers/:id
   * @desc Get a single customer by ID
   * @access Protected
   */
  app.get("/api/customers/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      // Get user by ID
      const [userData] = await db.select().from(users).where(eq(users.id, parseInt(id)));
      
      if (!userData) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      // Map to customer object
      const customer = mapUserToCustomer(userData);
      
      return res.json(customer);
    } catch (error) {
      logger.error('Error fetching customer:', { error });
      return res.status(500).json({ message: 'Failed to fetch customer' });
    }
  });
}