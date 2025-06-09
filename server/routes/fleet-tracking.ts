import { Router } from 'express';
import { storage } from '../storage';

const router = Router();

// Get real-time vehicle locations for map tracking
router.get('/locations', async (req, res) => {
  try {
    const vehicles = await storage.getAllVehicles();
    
    // Generate realistic tracking data for demo purposes
    const vehicleLocations = vehicles.map((vehicle: any) => {
      // Generate coordinates around major logistics hubs
      const baseCoordinates = [
        { lat: 40.7128, lng: -74.0060, city: 'New York' },
        { lat: 34.0522, lng: -118.2437, city: 'Los Angeles' },
        { lat: 41.8781, lng: -87.6298, city: 'Chicago' },
        { lat: 29.7604, lng: -95.3698, city: 'Houston' },
        { lat: 33.4484, lng: -112.0740, city: 'Phoenix' },
        { lat: 39.7392, lng: -104.9903, city: 'Denver' },
        { lat: 47.6062, lng: -122.3321, city: 'Seattle' },
        { lat: 25.7617, lng: -80.1918, city: 'Miami' }
      ];
      
      const baseLocation = baseCoordinates[vehicle.id % baseCoordinates.length];
      
      // Add some random offset for realistic positioning
      const latOffset = (Math.random() - 0.5) * 0.1; // ~5.5km max offset
      const lngOffset = (Math.random() - 0.5) * 0.1;
      
      const latitude = baseLocation.lat + latOffset;
      const longitude = baseLocation.lng + lngOffset;
      
      // Generate realistic speed based on vehicle status
      let speed = 0;
      if (vehicle.status === 'active') {
        speed = Math.floor(Math.random() * 40) + 30; // 30-70 km/h
      } else if (vehicle.status === 'idle') {
        speed = Math.floor(Math.random() * 10); // 0-10 km/h
      }
      
      // Generate heading (0-360 degrees)
      const heading = Math.floor(Math.random() * 360);
      
      // Generate fuel level
      const fuelLevel = Math.floor(Math.random() * 40) + 40; // 40-80%
      
      // Determine engine status based on speed
      let engineStatus = 'off';
      if (speed > 10) {
        engineStatus = 'running';
      } else if (speed > 0) {
        engineStatus = 'idle';
      }
      
      return {
        id: vehicle.id,
        vehicleId: vehicle.vehicle_id,
        licensePlate: vehicle.license_plate,
        status: vehicle.status,
        latitude,
        longitude,
        speed,
        heading,
        lastUpdate: new Date().toISOString(),
        driverName: `Driver ${vehicle.id}`,
        currentRoute: vehicle.status === 'active' ? `Route ${baseLocation.city}-${Math.floor(Math.random() * 100)}` : null,
        nextDestination: vehicle.status === 'active' ? `${baseLocation.city} Distribution Center` : null,
        fuelLevel,
        engineStatus
      };
    });
    
    res.json(vehicleLocations);
  } catch (error: any) {
    console.error("Error fetching vehicle locations", error);
    res.status(500).json({ message: "Error fetching vehicle locations" });
  }
});

// Get active routes for vehicles
router.get('/routes', async (req, res) => {
  try {
    const vehicles = await storage.getAllVehicles();
    const activeVehicles = vehicles.filter((v: any) => v.status === 'active');
    
    const routes = activeVehicles.map((vehicle: any, index: number) => {
      // Generate route waypoints
      const startLat = 40.7128 + (Math.random() - 0.5) * 0.1;
      const startLng = -74.0060 + (Math.random() - 0.5) * 0.1;
      const endLat = startLat + (Math.random() - 0.5) * 0.2;
      const endLng = startLng + (Math.random() - 0.5) * 0.2;
      
      // Generate intermediate waypoints
      const waypoints = [];
      const numWaypoints = Math.floor(Math.random() * 3) + 1;
      
      for (let i = 0; i < numWaypoints; i++) {
        const progress = (i + 1) / (numWaypoints + 1);
        waypoints.push({
          lat: startLat + (endLat - startLat) * progress + (Math.random() - 0.5) * 0.02,
          lng: startLng + (endLng - startLng) * progress + (Math.random() - 0.5) * 0.02
        });
      }
      
      return {
        id: vehicle.id,
        vehicleId: vehicle.vehicle_id,
        startLocation: { lat: startLat, lng: startLng },
        endLocation: { lat: endLat, lng: endLng },
        waypoints,
        estimatedDuration: Math.floor(Math.random() * 120) + 60, // 60-180 minutes
        distance: Math.floor(Math.random() * 200) + 50 // 50-250 km
      };
    });
    
    res.json(routes);
  } catch (error: any) {
    console.error("Error fetching vehicle routes", error);
    res.status(500).json({ message: "Error fetching vehicle routes" });
  }
});

// Update vehicle location (for real GPS device integration)
router.post('/update-location', async (req, res) => {
  try {
    const { vehicleId, latitude, longitude, speed, heading } = req.body;
    
    // In a real implementation, this would update the database
    // For now, we'll just acknowledge the update
    
    console.log(`Location update for vehicle ${vehicleId}:`, {
      latitude,
      longitude,
      speed,
      heading,
      timestamp: new Date().toISOString()
    });
    
    res.json({
      message: "Location updated successfully",
      vehicleId,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error("Error updating vehicle location", error);
    res.status(500).json({ message: "Error updating vehicle location" });
  }
});

// Get vehicle tracking history
router.get('/:vehicleId/history', async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const { hours = 24 } = req.query;
    
    // Generate historical tracking data
    const hoursBack = parseInt(hours as string);
    const history = [];
    const now = new Date();
    
    // Generate data points every 15 minutes for the specified period
    for (let i = 0; i < hoursBack * 4; i++) {
      const timestamp = new Date(now.getTime() - (i * 15 * 60 * 1000));
      
      // Generate realistic coordinates with movement pattern
      const baseTime = i * 0.1;
      const latitude = 40.7128 + Math.sin(baseTime) * 0.05 + (Math.random() - 0.5) * 0.01;
      const longitude = -74.0060 + Math.cos(baseTime) * 0.05 + (Math.random() - 0.5) * 0.01;
      
      history.push({
        timestamp: timestamp.toISOString(),
        latitude,
        longitude,
        speed: Math.floor(Math.random() * 50) + 20,
        heading: Math.floor(Math.random() * 360),
        engineStatus: i % 20 === 0 ? 'idle' : 'running' // Occasional stops
      });
    }
    
    res.json(history.reverse()); // Return chronological order
  } catch (error: any) {
    console.error("Error fetching vehicle history", error);
    res.status(500).json({ message: "Error fetching vehicle history" });
  }
});

// Get fleet analytics for tracking dashboard
router.get('/analytics', async (req, res) => {
  try {
    const vehicles = await storage.getAllVehicles();
    
    const analytics = {
      totalVehicles: vehicles.length,
      activeVehicles: vehicles.filter((v: any) => v.status === 'active').length,
      idleVehicles: vehicles.filter((v: any) => v.status === 'idle').length,
      maintenanceVehicles: vehicles.filter((v: any) => v.status === 'maintenance').length,
      offlineVehicles: vehicles.filter((v: any) => v.status === 'offline').length,
      averageSpeed: 45, // km/h
      totalDistance: 12750, // km today
      fuelEfficiency: 8.2, // L/100km average
      routesOptimized: 24,
      alertsCount: 3,
      geofenceViolations: 1
    };
    
    res.json(analytics);
  } catch (error: any) {
    console.error("Error fetching tracking analytics", error);
    res.status(500).json({ message: "Error fetching tracking analytics" });
  }
});

export { router as fleetTrackingRouter };