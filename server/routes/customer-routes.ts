import { Express, Request, Response } from 'express';
import { db } from "../../db";
import { users, externalCustomers } from "@shared/schema";
import { eq, and, not, desc, asc, like, count } from "drizzle-orm";
import { z } from "zod";
import { validateBody, validateParams, validateQuery } from "../middleware/validator";
import logger from "../services/logger";

// Define validation schemas
const customerQuerySchema = z.object({
  page: z.union([
    z.string().transform(val => (val ? parseInt(val) : 1)),
    z.number()
  ]).optional().default(1),
  limit: z.union([
    z.string().transform(val => (val ? parseInt(val) : 10)),
    z.number()
  ]).optional().default(10),
  search: z.string().optional(),
  status: z.enum(['active', 'inactive', 'all']).optional().default('all'),
  sort: z.enum(['name', 'email', 'city', 'country', 'status']).optional().default('name'),
  order: z.enum(['asc', 'desc']).optional().default('asc'),
});

// Interface for customer object with external data
interface CustomerWithExternalData {
  id: number;
  customerId: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  country?: string;
  status: string;
  shipmentCount: number;
  createdAt: Date;
  updatedAt: Date;
  // External data fields
  externalId?: string;
  externalSystem?: number;
  lastSynced?: Date;
  company?: string;
  address?: string;
}

// Function to map users to customer objects
const mapUserToCustomer = (user: any): CustomerWithExternalData => {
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
      // Safely parse and extract the query parameters
      const validatedParams = customerQuerySchema.safeParse(req.query);
      if (!validatedParams.success) {
        return res.status(400).json({ message: 'Invalid query parameters', errors: validatedParams.error.errors });
      }
      
      const { page = 1, limit = 10, search, status, sort, order } = validatedParams.data;
      
      // Start building the query
      let userQuery = db.select().from(users);
      
      // Restrict to users with customer-like roles (exclude administrators)
      userQuery = userQuery.where(not(eq(users.role, 'admin')));
      
      // Apply status filter
      if (status && status !== 'all') {
        userQuery = userQuery.where(eq(users.isDeleted, status === 'inactive'));
      }
      
      // Apply search filter
      if (search) {
        const searchLike = `%${search}%`;
        userQuery = userQuery.where(
          like(users.fullName, searchLike) ||
          like(users.username, searchLike) ||
          like(users.email, searchLike)
        );
      }
      
      // Calculate pagination
      const offset = (page - 1) * limit;
      
      // Apply sorting
      if (sort === 'name') {
        userQuery = order === 'asc' 
          ? userQuery.orderBy(asc(users.fullName))
          : userQuery.orderBy(desc(users.fullName));
      } else if (sort === 'email') {
        userQuery = order === 'asc'
          ? userQuery.orderBy(asc(users.email))
          : userQuery.orderBy(desc(users.email));
      } else {
        // Default sorting by created date
        userQuery = userQuery.orderBy(desc(users.createdAt));
      }
      
      // Apply pagination
      userQuery = userQuery.limit(limit).offset(offset);
      
      // Execute the query
      let customersData;
      try {
        customersData = await userQuery;
        console.log(`Successfully fetched ${customersData.length} customers from users table`);
      } catch (queryError) {
        console.error('Error executing customer query:', queryError);
        throw new Error('Database query error');
      }
      
      // Map users to customer objects with proper error handling
      const customers = customersData.map(userData => {
        try {
          return mapUserToCustomer(userData);
        } catch (mapError) {
          console.error('Error mapping user to customer:', mapError);
          // Return a basic customer object if mapping fails
          return {
            id: userData.id,
            customerId: `CUST-${userData.id.toString().padStart(4, '0')}`,
            name: userData.username || 'Unknown',
            email: userData.email || 'No email',
            status: userData.isDeleted ? 'inactive' : 'active',
            createdAt: userData.createdAt
          };
        }
      });
      
      // Get total count for pagination
      let total = 0;
      try {
        const countResult = await db.select({ 
          count: count()
        }).from(users).where(not(eq(users.role, 'admin')));
        
        if (countResult && countResult.length > 0) {
          total = Number(countResult[0].count);
        }
      } catch (countError) {
        console.error('Error getting customer count:', countError);
        // If count fails, use the length of fetched results
        total = customers.length;
      }
      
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
      const parsedId = parseInt(id);
      
      if (isNaN(parsedId)) {
        return res.status(400).json({ message: 'Invalid customer ID' });
      }
      
      // Get user by ID
      let userData;
      try {
        [userData] = await db.select().from(users).where(eq(users.id, parsedId));
      } catch (queryError) {
        console.error('Error querying customer by ID:', queryError);
        throw new Error('Database query error');
      }
      
      if (!userData) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      try {
        // Get any external data linked to this customer
        const externalData = await db.query.externalCustomers.findFirst({
          where: eq(externalCustomers.userId, parsedId)
        });
        
        // Map to customer object
        const customer = mapUserToCustomer(userData);
        
        // Add external data info if available
        if (externalData) {
          customer.externalId = externalData.externalId;
          customer.externalSystem = externalData.systemId;
          customer.lastSynced = externalData.lastSyncedAt;
          
          // Add any additional external data that might be useful
          if (externalData.data) {
            // If data is a string, try to parse it
            let parsedData = externalData.data;
            if (typeof parsedData === 'string') {
              try {
                parsedData = JSON.parse(parsedData);
              } catch (e) {
                console.log('Error parsing external customer data:', e);
              }
            }
            
            // Add relevant external data fields
            if (parsedData.company) customer.company = parsedData.company;
            if (parsedData.phone) customer.phone = parsedData.phone;
            if (parsedData.address) customer.address = parsedData.address;
          }
        }
        
        return res.json(customer);
      } catch (processError) {
        console.error('Error processing customer data:', processError);
        // If we can't process the external data, still return the basic customer info
        return res.json(mapUserToCustomer(userData));
      }
    } catch (error) {
      logger.error('Error fetching customer:', { error });
      return res.status(500).json({ message: 'Failed to fetch customer' });
    }
  });
}