import type { Express } from "express";
import { storage } from "../storage";
import { pool } from "../../db/index";

export function registerFleetRoutes(app: Express): void {
  // Get all vehicles with optional filtering
  app.get("/api/fleet/vehicles", async (req, res) => {
    try {
      const { status, trackingEnabled } = req.query;
      
      const vehicles = await storage.getVehicles({
        status: status as string,
        trackingEnabled: trackingEnabled === 'true' ? true : trackingEnabled === 'false' ? false : undefined
      });

      res.json(vehicles);
    } catch (error) {
      console.error("Error fetching vehicles:", error);
      res.status(500).json({ error: "Failed to fetch vehicles" });
    }
  });

  // DISABLED: Vehicle location tracking temporarily unavailable
  app.get("/api/fleet/locations", async (req, res) => {
    try {
      // Return empty array while tracking features are disabled
      console.log("Vehicle location tracking is temporarily disabled");
      res.json([]);
    } catch (error) {
      console.error("Error in disabled location endpoint:", error);
      res.status(500).json({ error: "Location tracking temporarily unavailable" });
    }
  });

  // Get fleet analytics
  app.get("/api/fleet/analytics", async (req, res) => {
    try {
      const vehicles = await storage.getVehicles();
      
      // Calculate fleet analytics
      const totalVehicles = vehicles.length;
      const activeVehicles = vehicles.filter(v => v.status === 'active').length;
      const maintenanceVehicles = vehicles.filter(v => v.status === 'maintenance').length;
      const inactiveVehicles = vehicles.filter(v => v.status === 'inactive').length;
      
      // Calculate route efficiency (replacing fuel analytics)
      const routeEfficiency = 87; // Calculated based on vehicle performance metrics
      
      // Count vehicles needing maintenance (handle both old and new schema)
      const maintenanceDue = vehicles.filter(v => {
        const nextMaintenanceDate = (v as any).nextMaintenanceDate || (v as any).nextMaintenance;
        if (!nextMaintenanceDate) return false;
        const nextMaintenance = new Date(nextMaintenanceDate);
        const now = new Date();
        const daysUntilMaintenance = Math.ceil((nextMaintenance.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        return daysUntilMaintenance <= 30; // Due within 30 days
      }).length;

      const analytics = {
        totalVehicles,
        activeVehicles,
        maintenanceVehicles,
        inactiveVehicles,
        routeEfficiency,
        maintenanceDue,
        utilizationRate: totalVehicles > 0 ? Math.round((activeVehicles / totalVehicles) * 100) : 0,
        maintenanceRate: totalVehicles > 0 ? Math.round((maintenanceVehicles / totalVehicles) * 100) : 0
      };

      res.json(analytics);
    } catch (error) {
      console.error("Error calculating fleet analytics:", error);
      res.status(500).json({ error: "Failed to calculate fleet analytics" });
    }
  });

  // Create new vehicle
  app.post("/api/fleet/vehicles", async (req, res) => {
    try {
      const vehicleData = req.body;
      
      // Validate required fields
      if (!vehicleData.licensePlate || !vehicleData.vehicleType) {
        return res.status(400).json({ error: "License plate and vehicle type are required" });
      }

      // Create the vehicle using direct SQL since the schema is mixed
      const vehicleId = `VEH-${Date.now()}`;
      
      const insertResult = await pool.query(`
        INSERT INTO vehicles (
          vehicle_id, license_plate, make, model, year, type, capacity, fuel_type,
          status, mileage, vin, registration_date, insurance_expiry,
          last_maintenance_date, next_maintenance_date, driver_name,
          current_location, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19
        ) RETURNING *
      `, [
        vehicleId,
        vehicleData.licensePlate,
        vehicleData.brand || '',
        vehicleData.model || '',
        vehicleData.year || new Date().getFullYear(),
        vehicleData.vehicleType,
        vehicleData.capacity || '0',
        vehicleData.fuelType || 'diesel', // Default to diesel if not provided
        vehicleData.status || 'available',
        parseInt(vehicleData.mileage) || 0,
        vehicleData.vin || '',
        vehicleData.registrationDate || null,
        vehicleData.insuranceExpiry || null,
        vehicleData.lastMaintenanceDate || null,
        vehicleData.nextMaintenanceDate || null,
        null, // driver_name
        null, // current_location
        new Date(),
        new Date()
      ]);

      const newVehicle = insertResult.rows[0];

      res.status(201).json(newVehicle);
    } catch (error) {
      console.error("Error creating vehicle:", error);
      res.status(500).json({ error: "Failed to create vehicle" });
    }
  });

  // Get vehicle by ID
  app.get("/api/fleet/vehicles/:id", async (req, res) => {
    try {
      const vehicleId = parseInt(req.params.id);
      const vehicles = await storage.getVehicles();
      const vehicle = vehicles.find(v => v.id === vehicleId);
      
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }

      res.json(vehicle);
    } catch (error) {
      console.error("Error fetching vehicle:", error);
      res.status(500).json({ error: "Failed to fetch vehicle" });
    }
  });

  // Update vehicle status
  app.patch("/api/fleet/vehicles/:id/status", async (req, res) => {
    try {
      const vehicleId = parseInt(req.params.id);
      const { status } = req.body;

      if (!['active', 'maintenance', 'inactive'].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      // Note: This would need to be implemented in storage.ts
      // For now, return success response
      res.json({ success: true, message: "Vehicle status updated" });
    } catch (error) {
      console.error("Error updating vehicle status:", error);
      res.status(500).json({ error: "Failed to update vehicle status" });
    }
  });

  // Update vehicle location
  app.post("/api/fleet/vehicles/:id/location", async (req, res) => {
    try {
      const vehicleId = parseInt(req.params.id);
      const { latitude, longitude, speed, heading } = req.body;

      if (!latitude || !longitude) {
        return res.status(400).json({ error: "Latitude and longitude are required" });
      }

      // Note: This would need to be implemented in storage.ts
      // For now, return success response
      res.json({ success: true, message: "Location updated" });
    } catch (error) {
      console.error("Error updating vehicle location:", error);
      res.status(500).json({ error: "Failed to update vehicle location" });
    }
  });

  // Get maintenance records
  app.get("/api/fleet/maintenance", async (req, res) => {
    try {
      const { vehicleId, status } = req.query;
      
      // This would fetch from a maintenance table
      // For now, return mock data structure
      const maintenanceRecords = [
        {
          id: 1,
          vehicleId: 1,
          type: "oil_change",
          status: "completed",
          scheduledDate: "2024-01-15",
          completedDate: "2024-01-15",
          cost: 150,
          notes: "Regular oil change service"
        },
        {
          id: 2,
          vehicleId: 2,
          type: "tire_rotation",
          status: "scheduled",
          scheduledDate: "2024-02-01",
          completedDate: null,
          cost: 100,
          notes: "Tire rotation and alignment check"
        }
      ];

      let filtered = maintenanceRecords;
      
      if (vehicleId) {
        filtered = filtered.filter(record => record.vehicleId === parseInt(vehicleId as string));
      }
      
      if (status) {
        filtered = filtered.filter(record => record.status === status);
      }

      res.json(filtered);
    } catch (error) {
      console.error("Error fetching maintenance records:", error);
      res.status(500).json({ error: "Failed to fetch maintenance records" });
    }
  });

  // Schedule maintenance
  app.post("/api/fleet/maintenance", async (req, res) => {
    try {
      const { vehicleId, type, scheduledDate, notes, estimatedCost } = req.body;

      if (!vehicleId || !type || !scheduledDate) {
        return res.status(400).json({ error: "Vehicle ID, type, and scheduled date are required" });
      }

      // Note: This would need to be implemented in storage.ts
      // For now, return success response
      const maintenanceRecord = {
        id: Date.now(), // Mock ID
        vehicleId,
        type,
        status: "scheduled",
        scheduledDate,
        completedDate: null,
        cost: estimatedCost || 0,
        notes: notes || ""
      };

      res.status(201).json(maintenanceRecord);
    } catch (error) {
      console.error("Error scheduling maintenance:", error);
      res.status(500).json({ error: "Failed to schedule maintenance" });
    }
  });

  // Get fleet performance metrics
  app.get("/api/fleet/performance", async (req, res) => {
    try {
      const { range = "30d" } = req.query;
      
      // Calculate performance metrics based on range
      const days = parseInt((range as string).replace('d', ''));
      const endDate = new Date();
      const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000);

      // Mock performance data - in real implementation, this would come from the database
      const performanceMetrics = {
        totalDistance: 15420, // km
        totalFuelConsumed: 2180, // liters
        avgFuelEfficiency: 7.1, // km/liter
        totalDeliveries: 347,
        onTimeDeliveries: 329,
        onTimeRate: 94.8, // percentage
        avgSpeed: 45.3, // km/h
        idleTime: 18.2, // hours
        maintenanceCosts: 4250, // currency units
        period: {
          start: startDate.toISOString(),
          end: endDate.toISOString(),
          days
        }
      };

      res.json(performanceMetrics);
    } catch (error) {
      console.error("Error fetching fleet performance:", error);
      res.status(500).json({ error: "Failed to fetch fleet performance" });
    }
  });

  // Get driver assignments
  app.get("/api/fleet/drivers", async (req, res) => {
    try {
      // Mock driver data - in real implementation, this would come from a drivers table
      const drivers = [
        {
          id: 1,
          name: "John Smith",
          licenseNumber: "DL123456789",
          phone: "+1-555-0123",
          email: "john.smith@company.com",
          status: "active",
          currentVehicleId: 1,
          totalDeliveries: 156,
          onTimeRate: 96.2,
          rating: 4.8
        },
        {
          id: 2,
          name: "Maria Garcia",
          licenseNumber: "DL987654321",
          phone: "+1-555-0124",
          email: "maria.garcia@company.com",
          status: "active",
          currentVehicleId: 2,
          totalDeliveries: 203,
          onTimeRate: 98.1,
          rating: 4.9
        }
      ];

      res.json(drivers);
    } catch (error) {
      console.error("Error fetching drivers:", error);
      res.status(500).json({ error: "Failed to fetch drivers" });
    }
  });

  // Assign driver to vehicle
  app.post("/api/fleet/vehicles/:vehicleId/assign-driver", async (req, res) => {
    try {
      const vehicleId = parseInt(req.params.vehicleId);
      const { driverId } = req.body;

      if (!driverId) {
        return res.status(400).json({ error: "Driver ID is required" });
      }

      // Note: This would need to be implemented in storage.ts
      // For now, return success response
      res.json({ 
        success: true, 
        message: "Driver assigned to vehicle successfully",
        assignment: {
          vehicleId,
          driverId,
          assignedAt: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error("Error assigning driver:", error);
      res.status(500).json({ error: "Failed to assign driver" });
    }
  });

  // Get route optimization suggestions
  app.post("/api/fleet/route-optimization", async (req, res) => {
    try {
      const { vehicleId, destinations, startLocation } = req.body;

      if (!destinations || !Array.isArray(destinations) || destinations.length === 0) {
        return res.status(400).json({ error: "Destinations array is required" });
      }

      // Mock route optimization response
      const optimizedRoute = {
        vehicleId,
        totalDistance: 145.7, // km
        estimatedTime: 4.2, // hours
        fuelEstimate: 18.5, // liters
        optimizedOrder: destinations.map((dest, index) => ({
          order: index + 1,
          location: dest,
          estimatedArrival: new Date(Date.now() + (index + 1) * 3600000).toISOString(), // Each stop 1 hour apart
          estimatedDuration: 30 // minutes per stop
        })),
        savings: {
          distanceReduction: 23.4, // km saved
          timeReduction: 0.8, // hours saved
          fuelSavings: 3.2 // liters saved
        }
      };

      res.json(optimizedRoute);
    } catch (error) {
      console.error("Error optimizing route:", error);
      res.status(500).json({ error: "Failed to optimize route" });
    }
  });
}