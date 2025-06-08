import type { Express, Request, Response } from "express";
import { db } from "../../db";
import { sql } from "drizzle-orm";

// Fleet Management API Routes
export function registerFleetRoutes(app: Express) {
  const apiPrefix = "/api/fleet";

  // Get all vehicles
  app.get(`${apiPrefix}/vehicles`, async (req: Request, res: Response) => {
    try {
      const vehicles = await db.execute(sql`
        SELECT 
          v.*,
          d.name as driver_name,
          CASE 
            WHEN v.next_maintenance_date < CURRENT_DATE THEN 'maintenance_due'
            WHEN v.next_maintenance_date < CURRENT_DATE + INTERVAL '7 days' THEN 'maintenance_soon'
            ELSE v.status
          END as computed_status
        FROM vehicles v
        LEFT JOIN drivers d ON v.driver_id = d.id
        ORDER BY v.created_at DESC
      `);

      res.json(vehicles.rows || []);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      res.status(500).json({ error: 'Failed to fetch vehicles' });
    }
  });

  // Create new vehicle
  app.post(`${apiPrefix}/vehicles`, async (req: Request, res: Response) => {
    try {
      const {
        licensePlate,
        make,
        model,
        year,
        type,
        capacity,
        fuelType,
        status,
        mileage,
        fuelEfficiency,
        insuranceExpiry,
        registrationExpiry
      } = req.body;

      // Generate vehicle ID
      const vehicleId = `VEH-${Date.now()}`;

      const result = await db.execute(sql`
        INSERT INTO vehicles (
          vehicle_id, license_plate, make, model, year, type, 
          capacity, fuel_type, status, mileage, fuel_efficiency,
          insurance_expiry, registration_expiry, created_at, updated_at
        ) VALUES (
          ${vehicleId}, ${licensePlate}, ${make}, ${model}, ${year}, ${type},
          ${capacity}, ${fuelType}, ${status}, ${mileage}, ${fuelEfficiency},
          ${insuranceExpiry || null}, ${registrationExpiry || null}, 
          CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        ) RETURNING *
      `);

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Error creating vehicle:', error);
      res.status(500).json({ error: 'Failed to create vehicle' });
    }
  });

  // Update vehicle
  app.put(`${apiPrefix}/vehicles/:id`, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updateFields = Object.keys(updates)
        .filter(key => updates[key] !== undefined)
        .map(key => `${key} = $${key}`)
        .join(', ');

      if (!updateFields) {
        return res.status(400).json({ error: 'No valid fields to update' });
      }

      const result = await db.execute(sql`
        UPDATE vehicles 
        SET ${sql.raw(updateFields)}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
        RETURNING *
      `);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Vehicle not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Error updating vehicle:', error);
      res.status(500).json({ error: 'Failed to update vehicle' });
    }
  });

  // Get all drivers
  app.get(`${apiPrefix}/drivers`, async (req: Request, res: Response) => {
    try {
      const drivers = await db.execute(sql`
        SELECT 
          d.*,
          v.license_plate as current_vehicle,
          COALESCE(d.total_miles, 0) as total_miles,
          COALESCE(d.safety_score, 100) as safety_score,
          COALESCE(d.performance_rating, 5) as performance_rating
        FROM drivers d
        LEFT JOIN vehicles v ON d.current_vehicle_id = v.id
        ORDER BY d.created_at DESC
      `);

      res.json(drivers.rows || []);
    } catch (error) {
      console.error('Error fetching drivers:', error);
      res.status(500).json({ error: 'Failed to fetch drivers' });
    }
  });

  // Create new driver
  app.post(`${apiPrefix}/drivers`, async (req: Request, res: Response) => {
    try {
      const {
        name,
        email,
        phone,
        licenseNumber,
        licenseClass,
        licenseExpiry,
        dateOfBirth,
        address,
        status,
        medicalCertExpiry,
        emergencyContact,
        emergencyPhone
      } = req.body;

      // Generate driver ID
      const driverId = `DRV-${Date.now()}`;

      const result = await db.execute(sql`
        INSERT INTO drivers (
          driver_id, name, email, phone, license_number, license_class,
          license_expiry, date_of_birth, address, status, medical_cert_expiry,
          emergency_contact, emergency_phone, total_miles, safety_score,
          performance_rating, created_at, updated_at
        ) VALUES (
          ${driverId}, ${name}, ${email}, ${phone}, ${licenseNumber}, ${licenseClass},
          ${licenseExpiry}, ${dateOfBirth}, ${address}, ${status}, ${medicalCertExpiry || null},
          ${emergencyContact}, ${emergencyPhone}, 0, 100, 5,
          CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        ) RETURNING *
      `);

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Error creating driver:', error);
      res.status(500).json({ error: 'Failed to create driver' });
    }
  });

  // Update driver
  app.put(`${apiPrefix}/drivers/:id`, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updateFields = Object.keys(updates)
        .filter(key => updates[key] !== undefined)
        .map(key => `${key} = $${key}`)
        .join(', ');

      if (!updateFields) {
        return res.status(400).json({ error: 'No valid fields to update' });
      }

      const result = await db.execute(sql`
        UPDATE drivers 
        SET ${sql.raw(updateFields)}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
        RETURNING *
      `);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Driver not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Error updating driver:', error);
      res.status(500).json({ error: 'Failed to update driver' });
    }
  });

  // Get maintenance records
  app.get(`${apiPrefix}/maintenance`, async (req: Request, res: Response) => {
    try {
      const { vehicleId, status, type } = req.query;
      
      let query = sql`
        SELECT 
          m.*,
          v.license_plate,
          v.make,
          v.model
        FROM maintenance_records m
        JOIN vehicles v ON m.vehicle_id = v.id
      `;

      const conditions = [];
      if (vehicleId) conditions.push(sql`m.vehicle_id = ${vehicleId}`);
      if (status) conditions.push(sql`m.status = ${status}`);
      if (type) conditions.push(sql`m.type = ${type}`);

      if (conditions.length > 0) {
        query = sql`${query} WHERE ${sql.join(conditions, sql` AND `)}`;
      }

      query = sql`${query} ORDER BY m.performed_date DESC`;

      const maintenance = await db.execute(query);
      res.json(maintenance.rows || []);
    } catch (error) {
      console.error('Error fetching maintenance records:', error);
      res.status(500).json({ error: 'Failed to fetch maintenance records' });
    }
  });

  // Create maintenance record
  app.post(`${apiPrefix}/maintenance`, async (req: Request, res: Response) => {
    try {
      const {
        vehicleId,
        type,
        description,
        cost,
        performedBy,
        performedDate,
        nextServiceDate,
        partsReplaced,
        laborHours
      } = req.body;

      const result = await db.execute(sql`
        INSERT INTO maintenance_records (
          vehicle_id, type, description, cost, performed_by,
          performed_date, next_service_date, parts_replaced, labor_hours,
          status, created_at
        ) VALUES (
          ${vehicleId}, ${type}, ${description}, ${cost}, ${performedBy},
          ${performedDate}, ${nextServiceDate || null}, ${partsReplaced || null}, ${laborHours},
          'completed', CURRENT_TIMESTAMP
        ) RETURNING *
      `);

      // Update vehicle's next maintenance date
      if (nextServiceDate) {
        await db.execute(sql`
          UPDATE vehicles 
          SET next_maintenance_date = ${nextServiceDate}, last_maintenance_date = ${performedDate}
          WHERE id = ${vehicleId}
        `);
      }

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Error creating maintenance record:', error);
      res.status(500).json({ error: 'Failed to create maintenance record' });
    }
  });

  // Get fleet analytics
  app.get(`${apiPrefix}/analytics`, async (req: Request, res: Response) => {
    try {
      const analytics = await db.execute(sql`
        SELECT 
          (SELECT COUNT(*) FROM vehicles) as total_vehicles,
          (SELECT COUNT(*) FROM vehicles WHERE status = 'active') as active_vehicles,
          (SELECT COUNT(*) FROM vehicles WHERE status = 'maintenance') as maintenance_vehicles,
          (SELECT COUNT(*) FROM vehicles WHERE status = 'available') as available_vehicles,
          (SELECT COUNT(*) FROM drivers) as total_drivers,
          (SELECT COUNT(*) FROM drivers WHERE status = 'active') as active_drivers,
          (SELECT COALESCE(AVG(fuel_efficiency), 0) FROM vehicles WHERE fuel_efficiency > 0) as avg_fuel_efficiency,
          (SELECT COALESCE(SUM(cost), 0) FROM maintenance_records WHERE performed_date >= CURRENT_DATE - INTERVAL '30 days') as total_maintenance_cost,
          (SELECT COALESCE(AVG(safety_score), 100) FROM drivers) as safety_score
      `);

      const data = analytics.rows[0] as any;
      const utilizationRate = data.total_vehicles > 0 
        ? Math.round((data.active_vehicles / data.total_vehicles) * 100)
        : 0;

      res.json({
        ...data,
        utilization_rate: utilizationRate
      });
    } catch (error) {
      console.error('Error fetching fleet analytics:', error);
      res.status(500).json({ error: 'Failed to fetch fleet analytics' });
    }
  });

  // Update vehicle location (GPS tracking)
  app.put(`${apiPrefix}/vehicles/:id/location`, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { latitude, longitude, currentLocation } = req.body;

      const result = await db.execute(sql`
        UPDATE vehicles 
        SET 
          latitude = ${latitude},
          longitude = ${longitude},
          current_location = ${currentLocation},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
        RETURNING *
      `);

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Vehicle not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      console.error('Error updating vehicle location:', error);
      res.status(500).json({ error: 'Failed to update vehicle location' });
    }
  });

  // Get vehicle location history
  app.get(`${apiPrefix}/vehicles/:id/location-history`, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { startDate, endDate } = req.query;

      let query = sql`
        SELECT * FROM vehicle_location_history 
        WHERE vehicle_id = ${id}
      `;

      if (startDate && endDate) {
        query = sql`${query} AND recorded_at BETWEEN ${startDate} AND ${endDate}`;
      }

      query = sql`${query} ORDER BY recorded_at DESC LIMIT 100`;

      const locations = await db.execute(query);
      res.json(locations.rows || []);
    } catch (error) {
      console.error('Error fetching location history:', error);
      res.status(500).json({ error: 'Failed to fetch location history' });
    }
  });

  // Assign driver to vehicle
  app.post(`${apiPrefix}/assign`, async (req: Request, res: Response) => {
    try {
      const { vehicleId, driverId } = req.body;

      // Update vehicle with driver assignment
      await db.execute(sql`
        UPDATE vehicles 
        SET driver_id = ${driverId}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${vehicleId}
      `);

      // Update driver with vehicle assignment
      await db.execute(sql`
        UPDATE drivers 
        SET current_vehicle_id = ${vehicleId}, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${driverId}
      `);

      res.json({ message: 'Driver assigned to vehicle successfully' });
    } catch (error) {
      console.error('Error assigning driver to vehicle:', error);
      res.status(500).json({ error: 'Failed to assign driver to vehicle' });
    }
  });

  // Unassign driver from vehicle
  app.delete(`${apiPrefix}/assign/:vehicleId`, async (req: Request, res: Response) => {
    try {
      const { vehicleId } = req.params;

      // Get current driver
      const vehicle = await db.execute(sql`
        SELECT driver_id FROM vehicles WHERE id = ${vehicleId}
      `);

      if (vehicle.rows.length === 0) {
        return res.status(404).json({ error: 'Vehicle not found' });
      }

      const driverId = vehicle.rows[0].driver_id;

      // Remove assignment
      await db.execute(sql`
        UPDATE vehicles 
        SET driver_id = NULL, updated_at = CURRENT_TIMESTAMP
        WHERE id = ${vehicleId}
      `);

      if (driverId) {
        await db.execute(sql`
          UPDATE drivers 
          SET current_vehicle_id = NULL, updated_at = CURRENT_TIMESTAMP
          WHERE id = ${driverId}
        `);
      }

      res.json({ message: 'Driver unassigned from vehicle successfully' });
    } catch (error) {
      console.error('Error unassigning driver from vehicle:', error);
      res.status(500).json({ error: 'Failed to unassign driver from vehicle' });
    }
  });

  // Get maintenance schedule
  app.get(`${apiPrefix}/maintenance-schedule`, async (req: Request, res: Response) => {
    try {
      const schedule = await db.execute(sql`
        SELECT 
          v.id,
          v.vehicle_id,
          v.license_plate,
          v.make,
          v.model,
          v.next_maintenance_date,
          v.last_maintenance_date,
          v.mileage,
          CASE 
            WHEN v.next_maintenance_date < CURRENT_DATE THEN 'overdue'
            WHEN v.next_maintenance_date < CURRENT_DATE + INTERVAL '7 days' THEN 'due_soon'
            WHEN v.next_maintenance_date < CURRENT_DATE + INTERVAL '30 days' THEN 'upcoming'
            ELSE 'scheduled'
          END as maintenance_status
        FROM vehicles v
        WHERE v.next_maintenance_date IS NOT NULL
        ORDER BY v.next_maintenance_date ASC
      `);

      res.json(schedule.rows || []);
    } catch (error) {
      console.error('Error fetching maintenance schedule:', error);
      res.status(500).json({ error: 'Failed to fetch maintenance schedule' });
    }
  });
}