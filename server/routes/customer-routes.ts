import { Express, Request, Response } from 'express';
import { db } from "../../db";
import { users, externalCustomers, shipments, customerMetadata } from "@shared/schema";
import { eq, and, not, desc, asc, like, count, sql, inArray } from "drizzle-orm";
import { z } from "zod";
import { validateBody, validateParams, validateQuery } from "../middleware/validator";
import logger from "../services/logger";
import { sendWelcomeEmail } from "../services/email-service";
import { requireFeature } from "../middleware/featureGuard";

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

// Function to map users to customer objects and handle metadata
const mapUserToCustomer = async (user: any, externalData: any = null): Promise<CustomerWithExternalData> => {
  // Fetch customer metadata if available
  const metadata = await db.query.customerMetadata.findFirst({
    where: eq(customerMetadata.userId, user.id)
  });

  // Create a customer object from the user record and metadata
  const baseCustomer = {
    id: user.id,
    customerId: `CUST-${user.id.toString().padStart(4, '0')}`,
    name: user.fullName || user.username,
    email: user.email,
    phone: metadata?.phone || "(Not provided)",  // Use metadata if available
    city: metadata?.city || "(Not set)",         // Use metadata if available
    country: metadata?.country || "(Not set)",   // Use metadata if available
    status: user.isDeleted ? 'inactive' : 'active',
    shipmentCount: 0, // Will be populated with real data
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
  
  // Add external data if available
  if (externalData) {
    return {
      ...baseCustomer,
      externalId: externalData.externalId,
      externalSystem: externalData.externalSystem,
      lastSynced: externalData.lastSyncedAt,
      company: externalData.data?.company || metadata?.companyName || "",
      address: externalData.data?.address || metadata?.address || ""
    };
  }
  
  return baseCustomer;
};

// Define validation schema for customer creation
// Create a schema specific to the customer form which may have fields that don't exist in users table
const customerCreateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  status: z.enum(["active", "inactive", "new"]).default("new"),
});

// Define validation schema for delete
const customerDeleteSchema = z.object({
  id: z.number({ required_error: "Customer ID is required" })
});

import { NextFunction } from 'express';

type MiddlewareFunction = (req: Request, res: Response, next: NextFunction) => void;

export function registerCustomerRoutes(app: Express, isAuthenticated: MiddlewareFunction, adminRoleMiddleware: MiddlewareFunction) {
  /**
   * @route GET /api/customers
   * @desc Get list of customers (filtered users)
   * @access Protected
   */
  app.get("/api/customers", isAuthenticated, requireFeature('crm'), validateQuery(customerQuerySchema), async (req: Request, res: Response) => {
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
      
      // Also get external customer data for each user
      // We'll do a separate query to get this data since it's a left join
      // (not all users have external customer data)
      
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
      
      // Get external customer data for all users
      const userIds = customersData.map(user => user.id);
      
      // Only get external data if we have users
      const externalCustomerMap = new Map();
      
      if (userIds.length > 0) {
        try {
          // Use proper Drizzle ORM query instead of raw SQL
          const externalData = await db.select()
            .from(externalCustomers)
            .where(inArray(externalCustomers.userId, userIds));
            
          // Create a map for quick lookup
          externalData.forEach(ext => {
            externalCustomerMap.set(ext.userId, ext);
          });
          
          console.log(`Found ${externalData.length} external customer records`);
        } catch (extError) {
          console.error('Error fetching external customer data:', extError);
        }
      }
      
      // Get shipment counts for each customer
      const shipmentCountMap = new Map();
      if (userIds.length > 0) {
        try {
          // Use Drizzle ORM query with SQL count function
          const shipmentCounts = await db
            .select({
              userId: shipments.userId,
              count: count()
            })
            .from(shipments)
            .where(inArray(shipments.userId, userIds))
            .groupBy(shipments.userId);
            
          shipmentCounts.forEach(row => {
            shipmentCountMap.set(row.userId, row.count || 0);
          });
          console.log(`Found shipment counts for ${shipmentCounts.length} customers`);
        } catch (countError) {
          console.error('Error fetching shipment counts:', countError);
        }
      }
      
      // Map users to customer objects with proper error handling
      const customerPromises = customersData.map(async (userData) => {
        try {
          const externalData = externalCustomerMap.get(userData.id);
          const shipmentCount = shipmentCountMap.get(userData.id) || 0;
          
          // Create the customer with external data if available
          const customer = await mapUserToCustomer(userData, externalData);
          
          // Set the real shipment count
          customer.shipmentCount = shipmentCount;
          
          return customer;
        } catch (mapError) {
          console.error('Error mapping user to customer:', mapError);
          // Return a basic customer object if mapping fails
          return {
            id: userData.id,
            customerId: `CUST-${userData.id.toString().padStart(4, '0')}`,
            name: userData.username || 'Unknown',
            email: userData.email || 'No email',
            phone: "(Not provided)",
            city: "(Not set)",
            country: "(Not set)",
            status: userData.isDeleted ? 'inactive' : 'active',
            createdAt: userData.createdAt,
            updatedAt: userData.updatedAt || userData.createdAt,
            shipmentCount: shipmentCountMap.get(userData.id) || 0
          };
        }
      });
      
      // Resolve all promises
      const customers = await Promise.all(customerPromises);
      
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
  app.get("/api/customers/:id", isAuthenticated, requireFeature('crm'), async (req: Request, res: Response) => {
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
        const customer = await mapUserToCustomer(userData, externalData);
        
        // Get shipment count
        const [shipmentResult] = await db.select({
          count: sql`count(*)`.mapWith(Number)
        })
        .from(shipments)
        .where(eq(shipments.userId, parsedId));
        
        customer.shipmentCount = shipmentResult.count || 0;
        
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
  
  /**
   * @route POST /api/customers
   * @desc Create a new customer
   * @access Protected
   */
  app.post("/api/customers", isAuthenticated, requireFeature('crm'), validateBody(customerCreateSchema), async (req: Request, res: Response) => {
    try {
      const customerData = req.body;
      
      // Check if email is already in use by a non-admin user
      const existingUser = await db.query.users.findFirst({
        where: eq(users.email, customerData.email)
      });
      
      // If the user exists but is not an admin, don't allow creating a customer with the same email
      if (existingUser && existingUser.role !== 'admin') {
        return res.status(400).json({ message: 'Email address is already in use by another user' });
      }
      
      // Initialize the user variable
      let newUser: any;
      
      if (!existingUser) {
        // Generate a random password for the customer
        const randomPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-4);
        
        // Create a username from the email
        const username = customerData.email.split('@')[0] + Date.now().toString().slice(-4);
        
        // Convert customer data to user record format based on the schema
        const userData = {
          username,
          password: randomPassword, // In a real app, this should be hashed
          email: customerData.email,
          fullName: customerData.name,
          role: "customer", // Set role to customer
          isDeleted: customerData.status === 'inactive',
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        // Insert the new user
        [newUser] = await db.insert(users).values(userData).returning();
        
        // Store additional customer metadata
        await db.insert(customerMetadata).values({
          userId: newUser.id,
          phone: customerData.phone || null,
          city: customerData.city || null,
          country: customerData.country || null,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        // Send welcome email
        try {
          await sendWelcomeEmail(newUser.email, {
            name: newUser.fullName,
            username: newUser.username,
            password: randomPassword
          });
          logger.info(`Welcome email sent to ${newUser.email}`);
        } catch (emailError) {
          logger.error(`Failed to send welcome email to ${newUser.email}:`, emailError);
          // Continue execution, don't block customer creation due to email failure
        }
      } else {
        // If the user already exists (admin), update their role to include customer role
        [newUser] = await db.update(users)
          .set({
            role: "admin_customer", // Create a dual role
            updatedAt: new Date()
          })
          .where(eq(users.id, existingUser.id))
          .returning();
          
        // Check if customer metadata exists, if not create it
        const existingMetadata = await db.query.customerMetadata.findFirst({
          where: eq(customerMetadata.userId, existingUser.id)
        });
        
        if (!existingMetadata) {
          // Store additional customer metadata
          await db.insert(customerMetadata).values({
            userId: existingUser.id,
            phone: customerData.phone || null,
            city: customerData.city || null,
            country: customerData.country || null,
            createdAt: new Date(),
            updatedAt: new Date()
          });
        } else {
          // Update existing metadata
          await db.update(customerMetadata)
            .set({
              phone: customerData.phone || existingMetadata.phone,
              city: customerData.city || existingMetadata.city,
              country: customerData.country || existingMetadata.country,
              updatedAt: new Date()
            })
            .where(eq(customerMetadata.userId, existingUser.id));
        }
      }
      
      // Map user to customer format for response
      const customer = await mapUserToCustomer(newUser);
      
      // We no longer need to send a welcome email here as it's handled in the user creation section
      
      // Return the newly created customer 
      return res.status(201).json(customer);
    } catch (error) {
      console.error('Error creating customer:', error);
      return res.status(500).json({ message: 'Failed to create customer' });
    }
  });

  /**
   * @route DELETE /api/customers/:id
   * @desc Hard delete a customer by ID (removes from database)
   * @access Admin only
   */
  app.delete("/api/customers/:id", isAuthenticated, adminRoleMiddleware, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: 'Invalid customer ID' });
      }
      
      // Check if customer exists
      const [existingUser] = await db.select().from(users).where(eq(users.id, id));
      
      if (!existingUser) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      // Skip if user is an admin
      if (existingUser.role === 'admin') {
        return res.status(403).json({ message: 'Cannot delete admin users' });
      }
      
      // First delete any external customer associations
      await db.delete(externalCustomers)
        .where(eq(externalCustomers.userId, id));
        
      // Delete the customer from the users table
      await db.delete(users)
        .where(eq(users.id, id));
      
      logger.info('Customer permanently deleted:', { userId: id });
      
      // Return success response
      return res.status(200).json({ 
        message: 'Customer permanently deleted from database',
        id: id
      });
    } catch (error) {
      logger.error('Error deleting customer:', { error });
      return res.status(500).json({ message: 'Failed to delete customer' });
    }
  });

  /**
   * @route POST /api/customers/bulk-import
   * @desc Bulk import customers from Excel
   * @access Protected
   */
  app.post("/api/customers/bulk-import", isAuthenticated, requireFeature('crm'), async (req: Request, res: Response) => {
    try {
      const { customers: customersData } = req.body;
      
      if (!customersData || !Array.isArray(customersData)) {
        return res.status(400).json({ message: "Invalid customers data" });
      }

      const results = {
        success: 0,
        errors: [],
        total: customersData.length
      };

      for (let i = 0; i < customersData.length; i++) {
        try {
          const customerData = customersData[i];
          
          // Check if email already exists
          const existingUser = await db.query.users.findFirst({
            where: eq(users.email, customerData.email)
          });

          if (existingUser) {
            (results.errors as any[]).push({
              row: i + 2,
              error: 'Email already exists',
              data: customerData
            });
            continue;
          }

          // Generate unique username
          const baseUsername = customerData.email.split('@')[0];
          let username = baseUsername;
          let counter = 1;
          
          while (await db.query.users.findFirst({ where: eq(users.username, username) })) {
            username = `${baseUsername}${counter}`;
            counter++;
          }

          // Create user account
          const [newUser] = await db.insert(users).values({
            username,
            email: customerData.email,
            password: 'temp123', // Temporary password - should be reset
            fullName: customerData.name,
            role: 'customer',
            companyName: customerData.company || null,
            phoneNumber: customerData.phone || null,
            emailVerified: false,
            isDeleted: false
          }).returning();

          // Create external customer record
          await db.insert(externalCustomers).values({
            userId: newUser.id,
            externalId: `CUST-${String(newUser.id).padStart(4, '0')}`,
            name: customerData.name,
            email: customerData.email,
            phone: customerData.phone || '',
            address: customerData.address || '',
            city: customerData.city || '',
            country: customerData.country || '',
            contactPerson: customerData.contactPerson || '',
            isActive: true
          });

          results.success++;
          
        } catch (error) {
          (results.errors as any[]).push({
            row: i + 2,
            error: `Failed to create customer: ${(error as Error).message}`,
            data: customersData[i]
          });
        }
      }

      res.json(results);
    } catch (error) {
      logger.error("Error in bulk customer import:", error);
      res.status(500).json({ message: "Error processing bulk import" });
    }
  });
}