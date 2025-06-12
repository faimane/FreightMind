/**
 * Main route registry
 * Configures all application routes
 */

import { Express } from "express";
import { createServer, Server } from "http";
import session from "express-session";
import bcryptjs from "bcryptjs";

// Simple logger function to avoid import issues
const log = (message: string) => {
  console.log(`[${new Date().toISOString()}] ${message}`);
};

export function registerRoutes(app: Express): Server {
  // Set up session
  app.use(session({
    secret: process.env.SESSION_SECRET || 'dev-secret-do-not-use-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    }
  }));
  
  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // User session route
  app.get("/api/user", (req, res) => {
    const adminUser = {
      id: 1,
      username: 'admin',
      email: 'admin@freightmind.com',
      fullName: 'System Administrator',
      role: 'admin',
      companyName: 'FreightMind Systems',
      isActive: true,
      isVerified: true
    };
    
    res.json(adminUser);
  });

  // Login route
  app.post("/api/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      // Check for demo admin access
      if (username === 'admin' && password === 'admin123') {
        const adminUser = {
          id: 1,
          username: 'admin',
          email: 'admin@freightmind.com',
          fullName: 'System Administrator',
          role: 'admin',
          companyName: 'FreightMind Systems',
          isActive: true,
          isVerified: true
        };

        return res.json({
          message: "Login successful",
          user: adminUser
        });
      }

      // Try database lookup for other users
      try {
        const user = await db.query.users.findFirst({
          where: eq(users.username, username)
        });

        if (user && await bcryptjs.compare(password, user.password)) {
          const { password: _, ...userWithoutPassword } = user;
          return res.json({
            message: "Login successful",
            user: userWithoutPassword
          });
        }
      } catch (dbError) {
        log(`Database login error: ${dbError}`);
        // Continue to fallback response
      }

      return res.status(401).json({ message: "Invalid credentials" });
    } catch (error) {
      log(`Login error: ${error}`);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Logout route
  app.post("/api/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        log(`Logout error: ${err}`);
        return res.status(500).json({ message: "Could not log out" });
      }
      res.json({ message: "Logout successful" });
    });
  });

  // Register route
  app.post("/api/register", async (req, res) => {
    try {
      const { username, password, email, fullName } = req.body;

      if (!username || !password || !email) {
        return res.status(400).json({ message: "Username, password, and email are required" });
      }

      const hashedPassword = await bcryptjs.hash(password, 10);
      const userData = {
        username,
        password: hashedPassword,
        email,
        fullName: fullName || username,
        role: "user"
      };

      try {
        const [newUser] = await db.insert(users).values(userData).returning();
        const { password: _, ...userWithoutPassword } = newUser;
        
        res.status(201).json({
          message: "Registration successful",
          user: userWithoutPassword
        });
      } catch (dbError) {
        log(`Database registration error: ${dbError}`);
        res.status(500).json({ message: "Registration failed" });
      }
    } catch (error) {
      log(`Registration error: ${error}`);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Warehouse routes
  app.get("/api/warehouses", async (req, res) => {
    try {
      const warehousesData = await db.query.warehouses.findMany({
        orderBy: [warehouses.name]
      });
      res.json({ warehouses: warehousesData });
    } catch (error) {
      log(`Error fetching warehouses: ${error}`);
      res.status(500).json({ message: "Failed to fetch warehouses" });
    }
  });

  // Inventory routes
  app.get("/api/inventory", async (req, res) => {
    try {
      const warehouseId = req.query.warehouseId ? parseInt(req.query.warehouseId as string) : undefined;
      
      let items;
      if (warehouseId) {
        items = await db.query.inventoryItems.findMany({
          where: eq(inventoryItems.warehouseId, warehouseId),
          orderBy: [inventoryItems.name]
        });
      } else {
        items = await db.query.inventoryItems.findMany({
          orderBy: [inventoryItems.name]
        });
      }
      
      const transformedItems = items.map(item => ({
        ...item,
        currentStock: item.quantity || 0,
        status: (item.quantity || 0) > 10 ? 'in_stock' : (item.quantity || 0) > 0 ? 'low_stock' : 'out_of_stock',
        barcode: `BC${item.id.toString().padStart(6, '0')}`,
        sku: `SKU${item.id.toString().padStart(4, '0')}`,
        unitPrice: 25.99
      }));
      
      res.json({ items: transformedItems });
    } catch (error) {
      log(`Error fetching inventory: ${error}`);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  // Shipments routes
  app.get("/api/shipments", async (req, res) => {
    try {
      const shipmentsData = await db.query.shipments.findMany({
        orderBy: [desc(shipments.createdAt)]
      });
      res.json({ shipments: shipmentsData });
    } catch (error) {
      log(`Error fetching shipments: ${error}`);
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });

  // Customers routes
  app.get("/api/customers", async (req, res) => {
    try {
      const customersData = await db.query.customers.findMany({
        orderBy: [desc(customers.createdAt)]
      });
      res.json({ customers: customersData });
    } catch (error) {
      log(`Error fetching customers: ${error}`);
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  // 404 handler for API routes
  app.use('/api/*', (req, res) => {
    res.status(404).json({ message: `Cannot ${req.method} ${req.originalUrl}` });
  });

  // Error handler
  app.use((err: any, req: any, res: any, next: any) => {
    log(`Error: ${err.message}`);
    res.status(err.status || 500).json({ 
      message: err.message || "Internal Server Error" 
    });
  });
  
  // Create HTTP server
  const httpServer = createServer(app);
  
  return httpServer;
}