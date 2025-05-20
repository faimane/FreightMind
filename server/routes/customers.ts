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
  app.get('/api/customers', isAuthenticated, async (req, res) => {
    try {
      const customersList = await db.query.customers.findMany({
        orderBy: [desc(customers.createdAt)],
      });
      
      res.json(customersList);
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
  app.get('/api/customers/:id', isAuthenticated, async (req, res) => {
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
}