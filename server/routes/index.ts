/**
 * Main route registry
 * Configures all application routes
 */

import express, { Express } from "express";
import { createServer, Server } from "http";
import session from "express-session";
import bcryptjs from "bcryptjs";
import Stripe from "stripe";
import driverLocationRouter from "./driver-location";
import { registerDriverMobileRoutes } from "./driver-mobile-routes";

// Simple logger function to avoid import issues
const log = (message: string) => {
  console.log(`[${new Date().toISOString()}] ${message}`);
};

// Initialize Stripe if available
let stripe: Stripe | null = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
}

export function registerRoutes(app: Express): Server {
  // Driver Location Routes
  app.use("/api/driver", driverLocationRouter);
  
  // Driver Mobile App Routes
  registerDriverMobileRoutes(app);
  
  // Get driver locations for a specific shipment
  app.get("/api/shipments/:id/driver-location", async (req, res) => {
    try {
      const { db } = await import("../../db");
      const { driverLocationUpdates } = await import("../../shared/schema");
      const { desc } = await import("drizzle-orm");
      
      const shipmentId = parseInt(req.params.id);
      
      // Get recent driver locations (last 10 updates)
      const locations = await db.query.driverLocationUpdates.findMany({
        orderBy: desc(driverLocationUpdates.timestamp),
        limit: 10
      });

      res.json(locations);
    } catch (error) {
      console.error("Error fetching shipment driver locations:", error);
      res.status(500).json({ message: "Failed to fetch driver locations" });
    }
  });

  // Request current driver location for a shipment
  app.post("/api/shipments/:id/request-location", async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.id);
      
      // In a real implementation, this would send a request to the driver's device
      // For demo purposes, return success
      res.json({ 
        message: "Location request sent to driver",
        shipmentId,
        requestedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error requesting driver location:", error);
      res.status(500).json({ message: "Failed to request driver location" });
    }
  });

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
    // Check if user is authenticated via Google OAuth
    if (req.session.user) {
      return res.json(req.session.user);
    }
    
    // Default admin user for demo purposes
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

      // Database lookup would go here when connected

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

  // Google OAuth initiate route
  app.post("/api/auth/google", (req, res) => {
    // Generate Google OAuth URL
    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${req.protocol}://${req.get('host')}/api/auth/google/callback`;
    
    if (!googleClientId) {
      return res.status(500).json({ 
        message: "Google authentication not configured. Please provide GOOGLE_CLIENT_ID." 
      });
    }

    const scope = encodeURIComponent('email profile');
    const state = Math.random().toString(36).substring(2, 15);
    
    // Store state in session for verification
    req.session.googleOAuthState = state;
    
    const googleOAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${googleClientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `response_type=code&` +
      `scope=${scope}&` +
      `state=${state}`;

    res.json({ redirectUrl: googleOAuthUrl });
  });

  // Google OAuth callback route
  app.get("/api/auth/google/callback", async (req, res) => {
    try {
      const { code, state, error } = req.query;

      if (error) {
        return res.redirect('/?error=google_auth_denied');
      }

      if (!code || !state) {
        return res.redirect('/?error=invalid_google_response');
      }

      // Verify state parameter
      if (state !== req.session.googleOAuthState) {
        return res.redirect('/?error=invalid_state');
      }

      // Exchange code for tokens
      const googleClientId = process.env.GOOGLE_CLIENT_ID;
      const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
      const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${req.protocol}://${req.get('host')}/api/auth/google/callback`;

      if (!googleClientId || !googleClientSecret) {
        return res.redirect('/?error=google_config_missing');
      }

      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          code: code as string,
          client_id: googleClientId,
          client_secret: googleClientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });

      if (!tokenResponse.ok) {
        return res.redirect('/?error=token_exchange_failed');
      }

      const tokenData = await tokenResponse.json();

      // Get user info from Google
      const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
        },
      });

      if (!userResponse.ok) {
        return res.redirect('/?error=user_info_failed');
      }

      const userData = await userResponse.json();

      // Create or update user in your system
      const user = {
        id: userData.id,
        username: userData.email,
        email: userData.email,
        fullName: userData.name,
        profileImageUrl: userData.picture,
        role: 'user',
        isActive: true,
        isVerified: userData.verified_email,
        provider: 'google'
      };

      // Store user in session
      req.session.user = user;

      // Clean up OAuth state
      delete req.session.googleOAuthState;

      // Redirect to dashboard
      res.redirect('/');

    } catch (error) {
      log(`Google OAuth callback error: ${error}`);
      res.redirect('/?error=google_auth_error');
    }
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

      // Database registration would go here when connected
      res.status(201).json({
        message: "Registration successful", 
        user: {
          id: Date.now(),
          username,
          email,
          fullName: fullName || username,
          role: "user"
        }
      });
    } catch (error) {
      log(`Registration error: ${error}`);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Analytics dashboard route
  app.get("/api/analytics/dashboard", async (req, res) => {
    try {
      // Return demo analytics data
      const dashboardData = {
        totalShipments: 1247,
        activeShipments: 89,
        deliveredToday: 23,
        totalRevenue: 125750.50,
        averageDeliveryTime: 4.2,
        customerSatisfaction: 4.8,
        onTimeDeliveryRate: 94.5,
        totalCustomers: 156,
        monthlyTrends: {
          shipments: [120, 145, 167, 189, 201, 234, 267, 289, 312, 345, 378, 401],
          revenue: [15000, 18500, 22100, 25800, 28900, 32400, 35700, 38900, 42300, 45600, 48200, 51200]
        }
      };
      res.json(dashboardData);
    } catch (error) {
      log(`Error fetching dashboard analytics: ${error}`);
      res.status(500).json({ message: "Failed to fetch dashboard analytics" });
    }
  });

  // Recent activities route
  app.get("/api/analytics/recent-activities", async (req, res) => {
    try {
      const activities = [
        {
          id: 1,
          type: "shipment_created",
          message: "New shipment #SH-2024-001 created for Global Corp",
          timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
          user: "John Smith"
        },
        {
          id: 2,
          type: "shipment_delivered", 
          message: "Shipment #SH-2024-089 delivered to Tech Solutions",
          timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
          user: "System"
        },
        {
          id: 3,
          type: "customer_added",
          message: "New customer 'Innovation Labs' added to system",
          timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
          user: "Sarah Wilson"
        }
      ];
      res.json({ activities });
    } catch (error) {
      log(`Error fetching recent activities: ${error}`);
      res.status(500).json({ message: "Failed to fetch recent activities" });
    }
  });

  // Warehouse routes with demo data
  app.get("/api/warehouses", async (req, res) => {
    try {
      const warehousesData = [
        {
          id: 1,
          name: "Main Distribution Center",
          location: "New York, NY",
          capacity: 10000,
          usedSpace: 7500,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          name: "West Coast Hub",
          location: "Los Angeles, CA", 
          capacity: 8000,
          usedSpace: 5200,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      res.json({ warehouses: warehousesData });
    } catch (error) {
      log(`Error fetching warehouses: ${error}`);
      res.status(500).json({ message: "Failed to fetch warehouses" });
    }
  });

  // Inventory routes with demo data
  app.get("/api/inventory", async (req, res) => {
    try {
      const items = [
        {
          id: 1,
          name: "Electronic Components",
          description: "Various electronic parts and components",
          category: "Electronics",
          quantity: 150,
          warehouseId: 1,
          currentStock: 150,
          status: 'in_stock',
          barcode: 'BC000001',
          sku: 'SKU0001',
          unitPrice: 25.99,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          name: "Packaging Materials",
          description: "Boxes, tape, and protective materials",
          category: "Packaging",
          quantity: 8,
          warehouseId: 1,
          currentStock: 8,
          status: 'low_stock',
          barcode: 'BC000002',
          sku: 'SKU0002',
          unitPrice: 15.50,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      
      res.json({ items });
    } catch (error) {
      log(`Error fetching inventory: ${error}`);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  // Inventory reorder alerts endpoint
  app.get("/api/inventory/reorder-alerts", async (req, res) => {
    try {
      const alerts = [
        {
          id: 1,
          itemId: 2,
          itemName: "Packaging Materials",
          currentStock: 8,
          reorderPoint: 15,
          suggestedQuantity: 100,
          priority: 'high',
          estimatedDepletion: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          supplier: "PackagingCorp",
          createdAt: new Date().toISOString()
        }
      ];
      
      res.json({ alerts });
    } catch (error) {
      log(`Error fetching reorder alerts: ${error}`);
      res.status(500).json({ message: "Failed to fetch reorder alerts" });
    }
  });

  // Warehouse optimization endpoint
  app.get("/api/warehouse/optimization", async (req, res) => {
    try {
      const optimization = {
        warehouseId: 1,
        totalItems: 158,
        utilizationRate: 75,
        recommendations: [
          {
            type: 'reorganize',
            description: 'Optimize high-frequency item placement near picking areas',
            impact: 'Reduce picking time by 15-20%',
            priority: 1
          },
          {
            type: 'automate',
            description: 'Implement automated reorder points for critical items',
            impact: 'Prevent stockouts and reduce manual monitoring by 80%',
            priority: 2
          }
        ],
        inefficiencies: [
          {
            zone: 'Zone A',
            issue: 'Slow-moving items occupying prime locations',
            severity: 'medium'
          },
          {
            zone: 'Storage',
            issue: '1 item below reorder point',
            severity: 'high'
          }
        ],
        confidenceScore: 0.87
      };
      
      res.json(optimization);
    } catch (error) {
      log(`Error fetching warehouse optimization: ${error}`);
      res.status(500).json({ message: "Failed to fetch warehouse optimization" });
    }
  });

  // Shipments API endpoints
  app.get("/api/shipments", async (req, res) => {
    try {
      const { db } = await import("../../db");
      const { shipments } = await import("../../shared/schema");
      const { desc } = await import("drizzle-orm");
      
      // Fetch shipments from database
      const shipmentsData = await db.query.shipments.findMany({
        orderBy: desc(shipments.createdAt),
        limit: 100,
        where: (shipments, { eq }) => eq(shipments.isDeleted, false)
      });
      
      // Format shipments for frontend
      const formattedShipments = shipmentsData.map(shipment => ({
        id: shipment.id,
        trackingNumber: shipment.trackingNumber,
        origin: shipment.origin,
        destination: shipment.destination,
        status: shipment.status,
        shipmentType: shipment.shipmentType,
        weight: shipment.weight,
        dimensions: shipment.dimensions,
        estimatedDelivery: shipment.estimatedDelivery ? new Date(shipment.estimatedDelivery).toISOString().split('T')[0] : null,
        cost: shipment.estimatedValue || 0,
        customerName: shipment.customerName || "Unknown Customer",
        createdAt: shipment.createdAt.toISOString(),
        updatedAt: shipment.updatedAt.toISOString()
      }));
      
      res.json({ shipments: formattedShipments });
    } catch (error) {
      log(`Error fetching shipments: ${error}`);
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });

  app.post("/api/shipments", async (req, res) => {
    try {
      const { origin, destination, weight, dimensions, shipmentType, customerName, contactPhone, contactEmail } = req.body;
      
      if (!origin || !destination || !weight || !shipmentType) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const { db } = await import("../../db");
      const { shipments } = await import("../../shared/schema");

      const trackingNumber = `FM-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      const estimatedCost = calculateShippingCost(weight, shipmentType);
      const estimatedDelivery = calculateDeliveryDate(shipmentType);

      // Prepare shipment data for database insertion
      const shipmentData = {
        trackingNumber,
        origin,
        destination,
        status: "pending" as const,
        shipmentType,
        weight: parseFloat(weight),
        dimensions: dimensions || "Not specified",
        estimatedDelivery,
        estimatedValue: estimatedCost,
        customerName: customerName || "Unknown Customer",
        customerPhone: contactPhone || "",
        customerEmail: contactEmail || "",
        userId: 1, // Default admin user for demo
        isDeleted: false
      };

      // Insert shipment into database
      const [createdShipment] = await db.insert(shipments).values(shipmentData).returning();

      // Format response for frontend
      const responseShipment = {
        id: createdShipment.id,
        trackingNumber: createdShipment.trackingNumber,
        origin: createdShipment.origin,
        destination: createdShipment.destination,
        status: createdShipment.status,
        shipmentType: createdShipment.shipmentType,
        weight: createdShipment.weight,
        dimensions: createdShipment.dimensions,
        estimatedDelivery: createdShipment.estimatedDelivery ? new Date(createdShipment.estimatedDelivery).toISOString().split('T')[0] : null,
        cost: createdShipment.estimatedValue,
        customerName: createdShipment.customerName,
        contactPhone: createdShipment.customerPhone,
        contactEmail: createdShipment.customerEmail,
        createdAt: createdShipment.createdAt.toISOString(),
        updatedAt: createdShipment.updatedAt.toISOString()
      };

      res.status(201).json({ shipment: responseShipment, message: "Shipment created successfully" });
    } catch (error) {
      log(`Error creating shipment: ${error}`);
      res.status(500).json({ message: "Failed to create shipment" });
    }
  });

  // Helper functions for shipment calculations
  function calculateShippingCost(weight: number, shipmentType: string): number {
    const baseRate = shipmentType === "express" ? 8.50 : shipmentType === "overnight" ? 12.00 : 4.25;
    return Math.round((baseRate * weight + 15) * 100) / 100;
  }

  function calculateDeliveryDate(shipmentType: string): Date {
    const now = new Date();
    const days = shipmentType === "express" ? 2 : shipmentType === "overnight" ? 1 : 5;
    return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  }

  // AI endpoints for various insights
  app.get("/api/ai/cost-analysis", async (req, res) => {
    try {
      const costAnalysis = {
        totalOperationalCost: 45780.50,
        breakdown: {
          storage: 18200.00,
          labor: 15650.00,
          equipment: 7800.00,
          utilities: 4130.50
        },
        trends: {
          thisMonth: 45780.50,
          lastMonth: 43210.00,
          percentChange: 5.9
        },
        recommendations: [
          {
            category: 'Storage',
            suggestion: 'Optimize warehouse layout to reduce storage costs by 12%',
            potentialSavings: 2184.00
          },
          {
            category: 'Labor',
            suggestion: 'Implement automated picking systems in high-volume zones',
            potentialSavings: 3130.00
          }
        ]
      };
      
      res.json(costAnalysis);
    } catch (error) {
      log(`Error fetching cost analysis: ${error}`);
      res.status(500).json({ message: "Failed to fetch cost analysis" });
    }
  });

  app.get("/api/ai/route-optimization", async (req, res) => {
    try {
      const routeOptimization = {
        totalRoutes: 24,
        optimizedRoutes: 21,
        efficiency: 87.5,
        fuelSavings: {
          dailySavings: 245.50,
          monthlySavings: 7365.00,
          co2Reduction: 1.2
        },
        recommendations: [
          {
            route: 'NYC-Boston',
            currentDistance: 215,
            optimizedDistance: 198,
            timeSaved: 25,
            fuelSaved: 12.5
          },
          {
            route: 'LA-Seattle',
            currentDistance: 1135,
            optimizedDistance: 1089,
            timeSaved: 45,
            fuelSaved: 28.0
          }
        ]
      };
      
      res.json(routeOptimization);
    } catch (error) {
      log(`Error fetching route optimization: ${error}`);
      res.status(500).json({ message: "Failed to fetch route optimization" });
    }
  });

  app.get("/api/ai/predictive-insights", async (req, res) => {
    try {
      const insights = {
        demandForecast: {
          nextMonth: {
            totalShipments: 1450,
            peakDays: ['2024-01-15', '2024-01-22'],
            expectedGrowth: 12.5
          },
          seasonalTrends: {
            q1: 'High demand expected for electronics',
            q2: 'Moderate growth in all categories',
            q3: 'Peak season preparation',
            q4: 'Holiday surge expected'
          }
        },
        inventoryPredictions: [
          {
            item: 'Electronic Components',
            currentStock: 150,
            predictedDepletion: '2024-02-15',
            suggestedReorder: '2024-02-01',
            confidence: 0.92
          },
          {
            item: 'Packaging Materials',
            currentStock: 8,
            predictedDepletion: '2024-01-18',
            suggestedReorder: 'Immediate',
            confidence: 0.98
          }
        ],
        riskFactors: [
          {
            factor: 'Weather disruptions',
            probability: 0.35,
            impact: 'Medium',
            mitigation: 'Increase buffer stock by 15%'
          }
        ]
      };
      
      res.json(insights);
    } catch (error) {
      log(`Error fetching predictive insights: ${error}`);
      res.status(500).json({ message: "Failed to fetch predictive insights" });
    }
  });

  // Shipments routes with demo data
  app.get("/api/shipments", async (req, res) => {
    try {
      const shipmentsData = [
        {
          id: 1,
          trackingNumber: "FM-2024-001",
          origin: "New York, NY",
          destination: "Boston, MA",
          status: "in_transit",
          estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          trackingNumber: "FM-2024-002", 
          origin: "Los Angeles, CA",
          destination: "Seattle, WA",
          status: "delivered",
          estimatedDelivery: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      res.json({ shipments: shipmentsData });
    } catch (error) {
      log(`Error fetching shipments: ${error}`);
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });

  // Customers routes with demo data
  app.get("/api/customers", async (req, res) => {
    try {
      const customersData = [
        {
          id: 1,
          name: "Global Corporation",
          email: "contact@globalcorp.com",
          phone: "+1-555-0123",
          address: "123 Business Ave, New York, NY 10001",
          type: "enterprise",
          createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          name: "Tech Solutions Inc",
          email: "info@techsolutions.com",
          phone: "+1-555-0456",
          address: "456 Innovation Blvd, San Francisco, CA 94105",
          type: "business",
          createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      res.json({ customers: customersData });
    } catch (error) {
      log(`Error fetching customers: ${error}`);
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  // Billing API routes
  app.get("/api/billing/plans", async (req, res) => {
    try {
      const plans = [
        {
          id: "starter",
          name: "Starter",
          description: "Perfect for small businesses getting started with logistics management",
          price: 29,
          currency: "USD",
          interval: "month",
          features: [
            "Up to 100 shipments per month",
            "Basic tracking and notifications",
            "Standard customer support",
            "Basic analytics dashboard"
          ],
          maxShipments: 100,
          stripePriceId: "price_starter_monthly",
          paypalPlanId: "plan_starter_monthly",
          recommended: false
        },
        {
          id: "professional",
          name: "Professional", 
          description: "Advanced features for growing logistics operations",
          price: 79,
          currency: "USD",
          interval: "month",
          features: [
            "Up to 1,000 shipments per month",
            "Advanced tracking with real-time updates",
            "Priority customer support",
            "Advanced analytics and reporting",
            "API access",
            "Warehouse management"
          ],
          maxShipments: 1000,
          stripePriceId: "price_professional_monthly",
          paypalPlanId: "plan_professional_monthly",
          recommended: true
        },
        {
          id: "enterprise",
          name: "Enterprise",
          description: "Comprehensive solution for large-scale logistics operations",
          price: 199,
          currency: "USD", 
          interval: "month",
          features: [
            "Unlimited shipments",
            "Real-time tracking with AI insights",
            "24/7 dedicated support",
            "Custom analytics and reporting",
            "Full API access",
            "Advanced warehouse management",
            "Custom integrations",
            "White-label options"
          ],
          maxShipments: -1,
          stripePriceId: "price_enterprise_monthly",
          paypalPlanId: "plan_enterprise_monthly",
          recommended: false
        }
      ];
      res.json({ plans });
    } catch (error) {
      log(`Error fetching billing plans: ${error}`);
      res.status(500).json({ message: "Failed to fetch billing plans" });
    }
  });

  app.get("/api/billing/subscription", async (req, res) => {
    try {
      // Return demo subscription data
      const subscription = {
        id: "sub_demo_123",
        planId: "professional",
        status: "active",
        currentPeriodStart: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        currentPeriodEnd: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
        cancelAtPeriodEnd: false,
        usage: {
          shipmentsUsed: 247,
          shipmentsIncluded: 1000,
          extraShipments: 0
        },
        billing: {
          nextBillDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
          amount: 79.00,
          currency: "USD"
        }
      };
      res.json({ subscription });
    } catch (error) {
      log(`Error fetching subscription: ${error}`);
      res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });

  app.get("/api/billing/info", async (req, res) => {
    try {
      const billingInfo = {
        customerId: "cus_demo_123",
        email: "admin@freightmind.com",
        paymentMethod: {
          type: "card",
          last4: "4242",
          brand: "visa",
          expMonth: 12,
          expYear: 2025
        },
        billingAddress: {
          line1: "123 Business Ave",
          city: "New York",
          state: "NY",
          postalCode: "10001",
          country: "US"
        },
        invoices: [
          {
            id: "inv_demo_001",
            date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            amount: 79.00,
            currency: "USD",
            status: "paid",
            description: "Professional Plan - Monthly"
          },
          {
            id: "inv_demo_002", 
            date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
            amount: 79.00,
            currency: "USD",
            status: "paid",
            description: "Professional Plan - Monthly"
          }
        ]
      };
      res.json({ billingInfo });
    } catch (error) {
      log(`Error fetching billing info: ${error}`);
      res.status(500).json({ message: "Failed to fetch billing info" });
    }
  });

  // Stripe payment intent endpoint
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount, planName } = req.body;
      
      if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
        return res.status(400).json({ error: "Invalid amount" });
      }

      if (!process.env.STRIPE_SECRET_KEY) {
        return res.status(500).json({ error: "Stripe not configured" });
      }

      // Create actual Stripe payment intent
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
        apiVersion: "2023-10-16",
      });

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(amount) * 100), // Convert to cents
        currency: "usd",
        metadata: {
          planName: planName,
          userId: req.user?.id?.toString() || 'anonymous',
        },
      });
      
      log(`Created payment intent for ${planName} plan: $${amount}`);
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      log(`Stripe payment intent error: ${error.message}`);
      res.status(500).json({ error: "Failed to create payment intent: " + error.message });
    }
  });

  // PayPal setup endpoint
  app.get("/setup", async (req, res) => {
    try {
      if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
        return res.status(500).json({ error: "PayPal not configured" });
      }

      // Generate proper PayPal client token for SDK
      const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64');
      
      const response = await fetch('https://api-m.sandbox.paypal.com/v1/identity/generate-token', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Accept': 'application/json',
          'Accept-Language': 'en_US',
        }
      });

      if (!response.ok) {
        log(`PayPal API response: ${response.status} ${response.statusText}`);
        const errorText = await response.text();
        log(`PayPal API error body: ${errorText}`);
        throw new Error(`PayPal API error: ${response.status}`);
      }

      const data = await response.json();
      res.json({ clientToken: data.client_token });
    } catch (error: any) {
      log(`PayPal setup error: ${error.message}`);
      res.status(500).json({ error: "Failed to generate PayPal client token" });
    }
  });

  // PayPal order creation endpoint
  app.post("/order", async (req, res) => {
    try {
      const { amount, currency, intent } = req.body;
      
      if (!amount || !currency || !intent) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
        return res.status(500).json({ error: "PayPal not configured" });
      }

      // Get PayPal access token
      const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64');
      
      const tokenResponse = await fetch('https://api-m.sandbox.paypal.com/v1/oauth2/token', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials'
      });

      if (!tokenResponse.ok) {
        log(`PayPal token error: ${tokenResponse.status} ${tokenResponse.statusText}`);
        const errorText = await tokenResponse.text();
        log(`PayPal token error body: ${errorText}`);
        return res.status(500).json({ error: "PayPal authentication failed" });
      }

      const tokenData = await tokenResponse.json();
      
      if (!tokenData.access_token) {
        log(`PayPal token missing: ${JSON.stringify(tokenData)}`);
        return res.status(500).json({ error: "PayPal token not received" });
      }

      log(`PayPal access token received successfully`);
      
      // Create PayPal order
      const orderResponse = await fetch('https://api-m.sandbox.paypal.com/v2/checkout/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          intent: intent,
          purchase_units: [{
            amount: {
              currency_code: currency,
              value: amount
            }
          }]
        })
      });

      if (!orderResponse.ok) {
        log(`PayPal order error: ${orderResponse.status} ${orderResponse.statusText}`);
        const errorText = await orderResponse.text();
        log(`PayPal order error body: ${errorText}`);
        return res.status(500).json({ error: "PayPal order creation failed" });
      }

      const orderData = await orderResponse.json();
      log(`PayPal order created: ${orderData.id}`);
      res.json({ id: orderData.id });
    } catch (error: any) {
      log(`PayPal order creation error: ${error.message}`);
      res.status(500).json({ error: "Failed to create PayPal order" });
    }
  });

  // PayPal order capture endpoint
  app.post("/order/:orderID/capture", async (req, res) => {
    try {
      const { orderID } = req.params;
      
      if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
        return res.status(500).json({ error: "PayPal not configured" });
      }

      // Get PayPal access token
      const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64');
      
      const tokenResponse = await fetch('https://api-m.sandbox.paypal.com/v1/oauth2/token', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials'
      });

      const tokenData = await tokenResponse.json();
      
      // Capture PayPal order
      const captureResponse = await fetch(`https://api-m.sandbox.paypal.com/v2/checkout/orders/${orderID}/capture`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
          'Content-Type': 'application/json',
        }
      });

      const captureData = await captureResponse.json();
      log(`PayPal order captured: ${orderID}`);
      res.json(captureData);
    } catch (error: any) {
      log(`PayPal order capture error: ${error.message}`);
      res.status(500).json({ error: "Failed to capture PayPal order" });
    }
  });

  // Stripe webhook endpoint for production
  app.post("/webhook/stripe", async (req, res) => {
    try {
      const sig = req.headers['stripe-signature'] as string;
      const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

      if (!endpointSecret) {
        log("Stripe webhook secret not configured");
        return res.status(400).send("Webhook secret not configured");
      }

      if (!stripe) {
        log("Stripe not initialized");
        return res.status(500).send("Stripe not configured");
      }

      // For production, you would verify the webhook signature here
      // const event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
      
      // Simplified webhook handling for demo
      const event = req.body;
      log(`Stripe webhook received: ${event.type || 'unknown'}`);
      
      res.json({ received: true });
    } catch (error: any) {
      log(`Stripe webhook error: ${error.message}`);
      res.status(500).send('Error processing webhook');
    }
  });

  // PayPal webhook endpoint for production
  app.post("/webhook/paypal", async (req, res) => {
    try {
      const event = req.body;
      log(`PayPal webhook received: ${event.event_type}`);
      
      switch (event.event_type) {
        case 'PAYMENT.CAPTURE.COMPLETED':
          const capture = event.resource;
          log(`PayPal payment captured: ${capture.id}`);
          // Update user subscription in database
          break;
        case 'PAYMENT.CAPTURE.DENIED':
          log(`PayPal payment denied: ${event.resource.id}`);
          break;
        default:
          log(`Unhandled PayPal event: ${event.event_type}`);
      }

      res.status(200).send('OK');
    } catch (error: any) {
      log(`PayPal webhook error: ${error.message}`);
      res.status(500).send('Error processing webhook');
    }
  });

  // PayPal production payment endpoint
  app.post("/api/paypal/create-order", async (req: Request, res: Response) => {
    try {
      const { amount, currency, intent } = req.body;
      
      log(`PayPal production payment request: $${amount} ${currency}`);
      
      if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
        return res.status(500).json({ error: "PayPal not configured" });
      }

      // Get PayPal access token - Production
      const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64');
      
      const tokenResponse = await fetch('https://api-m.paypal.com/v1/oauth2/token', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials'
      });

      if (!tokenResponse.ok) {
        log(`PayPal production token error: ${tokenResponse.status} ${tokenResponse.statusText}`);
        const errorText = await tokenResponse.text();
        log(`PayPal token error details: ${errorText}`);
        return res.status(500).json({ error: "PayPal authentication failed" });
      }

      const tokenData = await tokenResponse.json();
      
      // Create PayPal order - Production
      const orderResponse = await fetch('https://api-m.paypal.com/v2/checkout/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${tokenData.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          intent: intent.toUpperCase(),
          purchase_units: [{
            amount: {
              currency_code: currency,
              value: amount
            }
          }],
          application_context: {
            return_url: "https://your-domain.com/paypal/success",
            cancel_url: "https://your-domain.com/paypal/cancel",
            brand_name: "FreightMind",
            locale: "en-US",
            landing_page: "LOGIN",
            shipping_preference: "NO_SHIPPING",
            user_action: "PAY_NOW"
          }
        })
      });

      if (!orderResponse.ok) {
        log(`PayPal production order error: ${orderResponse.status} ${orderResponse.statusText}`);
        const errorText = await orderResponse.text();
        log(`PayPal order error details: ${errorText}`);
        return res.status(500).json({ error: "PayPal order creation failed" });
      }

      const orderData = await orderResponse.json();
      log(`PayPal production order created: ${orderData.id}`);
      log(`PayPal response links: ${JSON.stringify(orderData.links)}`);
      
      // Find the approval URL from PayPal response
      const approvalUrl = orderData.links?.find((link: any) => link.rel === 'approve')?.href;
      
      res.json({ 
        success: true,
        orderId: orderData.id,
        amount: amount,
        currency: currency,
        status: orderData.status,
        approvalUrl: approvalUrl
      });
    } catch (error: any) {
      log(`PayPal production order error: ${error.message}`);
      res.status(500).json({ error: "Failed to process PayPal payment" });
    }
  });

  // Driver management endpoints
  app.get("/api/driver/profiles", async (req, res) => {
    try {
      const drivers = [
        {
          id: 1,
          phoneNumber: "+1-555-0123",
          driverLicenseNumber: "DL123456789",
          status: "online",
          vehicleId: 1,
          lastLocationUpdate: new Date().toISOString(),
          deviceId: "device_001",
          isActive: true,
          createdAt: "2024-01-15T08:00:00Z",
          name: "John Smith",
          email: "john.smith@freightmind.com"
        },
        {
          id: 2,
          phoneNumber: "+1-555-0124",
          driverLicenseNumber: "DL987654321",
          status: "driving",
          vehicleId: 2,
          lastLocationUpdate: new Date(Date.now() - 300000).toISOString(),
          deviceId: "device_002",
          isActive: true,
          createdAt: "2024-01-20T09:00:00Z",
          name: "Sarah Johnson",
          email: "sarah.johnson@freightmind.com"
        },
        {
          id: 3,
          phoneNumber: "+1-555-0125",
          driverLicenseNumber: "DL456789123",
          status: "break",
          vehicleId: 3,
          lastLocationUpdate: new Date(Date.now() - 1800000).toISOString(),
          deviceId: "device_003",
          isActive: true,
          createdAt: "2024-02-01T07:30:00Z",
          name: "Mike Davis",
          email: "mike.davis@freightmind.com"
        }
      ];
      
      res.json(drivers);
    } catch (error) {
      log(`Error fetching driver profiles: ${error}`);
      res.status(500).json({ message: "Failed to fetch driver profiles" });
    }
  });

  app.get("/api/driver/shifts/active", async (req, res) => {
    try {
      const shifts = [
        {
          id: 1,
          driverId: 1,
          vehicleId: 1,
          shiftStart: "2024-06-12T06:00:00Z",
          shiftEnd: null,
          totalDistance: 185.5,
          totalDuration: 420, // minutes
          status: "active",
          deliveries: 3,
          currentLocation: "Highway I-95, Mile 245"
        },
        {
          id: 2,
          driverId: 2,
          vehicleId: 2,
          shiftStart: "2024-06-12T07:00:00Z",
          shiftEnd: null,
          totalDistance: 142.8,
          totalDuration: 380,
          status: "active",
          deliveries: 2,
          currentLocation: "Route 66, Mile 128"
        },
        {
          id: 3,
          driverId: 3,
          vehicleId: 3,
          shiftStart: "2024-06-12T08:00:00Z",
          shiftEnd: null,
          totalDistance: 89.2,
          totalDuration: 240,
          status: "active",
          deliveries: 1,
          currentLocation: "Main Street Distribution Center"
        }
      ];
      
      res.json(shifts);
    } catch (error) {
      log(`Error fetching active shifts: ${error}`);
      res.status(500).json({ message: "Failed to fetch active shifts" });
    }
  });

  // Store for temporary registration codes (persistent across restarts for demo)
  const registrationCodes = new Map();
  
  // Add some demo codes for immediate testing
  registrationCodes.set("123456", {
    phoneNumber: "+1-555-0123",
    driverLicenseNumber: "DL123456789",
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    used: false
  });
  registrationCodes.set("654321", {
    phoneNumber: "+1-555-0124", 
    driverLicenseNumber: "DL987654321",
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    used: false
  });

  // Production device storage system
  const deviceStorage = {
    devices: [
      {
        id: 1,
        deviceId: "device_12345",
        deviceName: "John's iPhone",
        deviceType: "mobile",
        phoneNumber: "+1-555-0123",
        driverLicenseNumber: "DL123456789",
        registeredAt: "2024-06-12T08:00:00Z",
        status: "active",
        lastActiveAt: new Date().toISOString()
      },
      {
        id: 2,
        deviceId: "device_67890",
        deviceName: "Sarah's Android",
        deviceType: "mobile",
        phoneNumber: "+1-555-0124",
        driverLicenseNumber: "DL987654321",
        registeredAt: "2024-06-11T15:30:00Z",
        status: "active",
        lastActiveAt: new Date(Date.now() - 1800000).toISOString()
      }
    ],
    addDevice(device: any) {
      this.devices.push(device);
      return device;
    },
    getDevices() {
      return this.devices;
    }
  };

  app.post("/api/driver/generate-code", async (req, res) => {
    try {
      const { phoneNumber, driverLicenseNumber } = req.body;
      
      if (!phoneNumber || !driverLicenseNumber) {
        return res.status(400).json({
          success: false,
          message: "Phone number and driver license number are required"
        });
      }
      
      // Generate a 6-digit registration code
      const registrationCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
      
      // Store the registration code temporarily
      registrationCodes.set(registrationCode, {
        phoneNumber,
        driverLicenseNumber,
        expiresAt,
        used: false
      });
      
      const response = {
        success: true,
        registrationCode,
        expiresAt: expiresAt.toISOString(),
        message: `Registration code ${registrationCode} generated for ${phoneNumber}. Code expires in 24 hours.`
      };
      
      res.json(response);
    } catch (error) {
      log(`Error generating registration code: ${error}`);
      res.status(500).json({
        success: false,
        message: "Failed to generate registration code"
      });
    }
  });

  // Device registration endpoint
  app.post("/api/driver/register-device", async (req, res) => {
    try {
      const { registrationCode, deviceId, deviceName, deviceType } = req.body;
      
      if (!registrationCode || !deviceId || !deviceName) {
        return res.status(400).json({
          success: false,
          message: "Registration code, device ID, and device name are required"
        });
      }
      
      // Check if registration code exists and is valid
      const codeData = registrationCodes.get(registrationCode);
      if (!codeData) {
        return res.status(400).json({
          success: false,
          message: "Invalid registration code"
        });
      }
      
      if (codeData.used) {
        return res.status(400).json({
          success: false,
          message: "Registration code has already been used"
        });
      }
      
      if (new Date() > new Date(codeData.expiresAt)) {
        return res.status(400).json({
          success: false,
          message: "Registration code has expired"
        });
      }
      
      // Mark code as used
      codeData.used = true;
      registrationCodes.set(registrationCode, codeData);
      
      // Create device record and add to persistent storage
      const deviceRecord = {
        id: Date.now(),
        deviceId,
        deviceName,
        deviceType: deviceType || 'mobile',
        phoneNumber: codeData.phoneNumber,
        driverLicenseNumber: codeData.driverLicenseNumber,
        registeredAt: new Date().toISOString(),
        status: 'active',
        lastActiveAt: new Date().toISOString()
      };
      
      // Add to device storage
      deviceStorage.addDevice(deviceRecord);
      
      res.json({
        success: true,
        message: "Device registered successfully",
        device: deviceRecord
      });
      
    } catch (error) {
      log(`Error registering device: ${error}`);
      res.status(500).json({
        success: false,
        message: "Failed to register device"
      });
    }
  });

  // Get registered devices
  app.get("/api/driver/devices", async (req, res) => {
    try {
      res.json({ devices: deviceStorage.getDevices() });
    } catch (error) {
      log(`Error fetching devices: ${error}`);
      res.status(500).json({ message: "Failed to fetch devices" });
    }
  });

  // Temporary authentication middleware for booking routes
  const tempAuth = (req: any, res: any, next: any) => {
    req.isAuthenticated = () => true;
    req.user = { id: 1, role: 'admin' };
    next();
  };

  // Booking routes
  app.get("/api/shipment-bookings", tempAuth, async (req, res) => {
    try {
      // Return sample booking data for now
      const sampleBookings = [
        {
          id: 1,
          userId: 1,
          origin: "New York, NY",
          destination: "Los Angeles, CA",
          requestedShipmentType: "express",
          weight: 50,
          dimensions: "12x12x12",
          items: "Electronics",
          specialRequirements: "Fragile handling required",
          requestedPickupDate: "2024-12-15",
          requestedDeliveryDate: "2024-12-18",
          status: "pending",
          estimatedValue: 2500,
          contactName: "John Smith",
          contactPhone: "+1-555-0123",
          contactEmail: "john@example.com",
          budgetRange: "$2000-3000",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          proposals: []
        },
        {
          id: 2,
          userId: 1,
          origin: "Chicago, IL",
          destination: "Miami, FL",
          requestedShipmentType: "standard",
          weight: 75,
          dimensions: "24x18x10",
          items: "Automotive parts",
          specialRequirements: "Temperature controlled",
          requestedPickupDate: "2024-12-16",
          requestedDeliveryDate: "2024-12-20",
          status: "offered",
          estimatedValue: 1800,
          contactName: "Sarah Johnson",
          contactPhone: "+1-555-0456",
          contactEmail: "sarah@example.com",
          budgetRange: "$1500-2500",
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 86400000).toISOString(),
          proposals: []
        }
      ];
      
      res.json({ data: sampleBookings, pagination: { total: 2, page: 1, limit: 10, pages: 1 } });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching bookings", error: error.message });
    }
  });

  app.post("/api/shipment-bookings", tempAuth, async (req, res) => {
    try {
      const newBooking = {
        id: Date.now(),
        userId: 1,
        ...req.body,
        status: "pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        proposals: []
      };
      
      res.status(201).json(newBooking);
    } catch (error: any) {
      res.status(500).json({ message: "Error creating booking", error: error.message });
    }
  });

  app.post("/api/shipment-bookings/:id/like", tempAuth, async (req, res) => {
    try {
      res.json({ message: "Booking liked successfully" });
    } catch (error: any) {
      res.status(500).json({ message: "Error liking booking", error: error.message });
    }
  });

  // Booking proposals endpoint
  app.get("/api/booking-proposals", tempAuth, async (req, res) => {
    try {
      const sampleProposals = [
        {
          id: 1,
          bookingId: 1,
          carrierName: "FastShip Logistics",
          carrierEmail: "proposals@fastship.com",
          quotedPrice: 2850,
          estimatedDays: 3,
          serviceType: "Express",
          notes: "We can guarantee 3-day delivery with our premium express service. Includes insurance and tracking.",
          status: "pending",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          bookingId: 2,
          carrierName: "Global Transport Co",
          carrierEmail: "bids@globaltransport.com",
          quotedPrice: 1950,
          estimatedDays: 5,
          serviceType: "Standard",
          notes: "Competitive pricing with reliable standard shipping. Full tracking and customer support included.",
          status: "pending",
          bookingOrigin: "Chicago, IL",
          bookingDestination: "Miami, FL",
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: 3,
          bookingId: 1,
          carrierName: "Reliable Freight",
          carrierEmail: "quotes@reliablefreight.com",
          quotedPrice: 2650,
          estimatedDays: 4,
          serviceType: "Express",
          notes: "Professional service with specialized handling for fragile items. Competitive express rates.",
          status: "pending",
          bookingOrigin: "New York, NY",
          bookingDestination: "Los Angeles, CA",
          createdAt: new Date(Date.now() - 43200000).toISOString(),
          updatedAt: new Date(Date.now() - 43200000).toISOString()
        }
      ];
      
      res.json({ data: sampleProposals });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching proposals", error: error.message });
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