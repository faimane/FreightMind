import { Express } from 'express';
import { db } from '../../db/index';
import { customers } from '@shared/schema';
import { eq, desc } from 'drizzle-orm';

import { Request, Response, NextFunction } from 'express';

type MiddlewareFunction = (req: Request, res: Response, next: NextFunction) => void;

export function registerStandaloneCustomerRoutes(app: Express, isAuthenticated: MiddlewareFunction, adminRoleMiddleware: MiddlewareFunction) {
  /**
   * @route GET /api/customers
   * @desc Get all customers
   * @access Private
   */
  app.get('/api/customers', async (req, res) => {
    try {
      const customersList = await db.query.customers.findMany({
        orderBy: [desc(customers.createdAt)],
      });
      
      // Add customerId and status fields for frontend compatibility
      const enhancedCustomers = customersList.map(customer => ({
        ...customer,
        customerId: customer.id.toString(),
        status: customer.isActive ? 'active' : 'inactive'
      }));
      
      res.json({ data: enhancedCustomers });
    } catch (error) {
      console.error('Error fetching customers:', error);
      res.status(500).json({ message: 'Failed to fetch customers' });
    }
  });

  /**
   * @route GET /api/customers/:id
   * @desc Get customer by ID
   * @access Private
   */
  app.get('/api/customers/:id', async (req, res) => {
    try {
      const { id } = req.params;
      
      const customer = await db.query.customers.findFirst({
        where: eq(customers.id, parseInt(id)),
      });
      
      if (!customer) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      res.json(customer);
    } catch (error) {
      console.error('Error fetching customer:', error);
      res.status(500).json({ message: 'Failed to fetch customer' });
    }
  });

  /**
   * @route PUT /api/customers/:id
   * @desc Update customer by ID
   * @access Private
   */
  app.put('/api/customers/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { name, email, phone, address, company, contactPerson } = req.body;
      
      // Check if customer exists
      const existingCustomer = await db.query.customers.findFirst({
        where: eq(customers.id, parseInt(id)),
      });
      
      if (!existingCustomer) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      // Update customer
      const [updatedCustomer] = await db.update(customers)
        .set({
          name: name || company || contactPerson,
          email,
          phone,
          address,
          updatedAt: new Date(),
        })
        .where(eq(customers.id, parseInt(id)))
        .returning();
      
      res.json(updatedCustomer);
    } catch (error) {
      console.error('Error updating customer:', error);
      res.status(500).json({ message: 'Failed to update customer' });
    }
  });

  /**
   * @route DELETE /api/customers/:id
   * @desc Delete customer by ID
   * @access Private
   */
  app.delete('/api/customers/:id', async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if customer exists
      const existingCustomer = await db.query.customers.findFirst({
        where: eq(customers.id, parseInt(id)),
      });
      
      if (!existingCustomer) {
        return res.status(404).json({ message: 'Customer not found' });
      }
      
      // Delete customer
      await db.delete(customers).where(eq(customers.id, parseInt(id)));
      
      res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
      console.error('Error deleting customer:', error);
      res.status(500).json({ message: 'Failed to delete customer' });
    }
  });

  /**
   * @route POST /api/customers
   * @desc Create new customer
   * @access Public
   */
  app.post('/api/customers', async (req, res) => {
    try {
      const { name, email, phone, address, company, contactPerson } = req.body;
      
      // Create new customer
      const [newCustomer] = await db.insert(customers)
        .values({
          name: name || company || contactPerson,
          email,
          phone,
          address,
          company,
          contactPerson,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();
      
      res.status(201).json(newCustomer);
    } catch (error) {
      console.error('Error creating customer:', error);
      res.status(500).json({ message: 'Failed to create customer' });
    }
  });
}