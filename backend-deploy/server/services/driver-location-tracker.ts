import { db } from '../../db';
import { carrierVehicles, locations, shipmentLocationUpdates, shipmentVehicleAssignments, users, driverLocationUpdates } from '../../shared/schema';
import { eq, and, desc } from 'drizzle-orm';
import { WebSocketServer } from 'ws';
import crypto from 'crypto';

// Map to store active driver connections
const activeDrivers: Map<string, {
  userId: number,
  vehicleId: number,
  connection: any,
  lastUpdate: Date
}> = new Map();

// Map to store admin connections
const adminConnections: Map<string, any> = new Map();

// Generate a configuration token for a driver
export async function generateDriverConfig(userId: number, vehicleId: number): Promise<string> {
  // Check if user and vehicle exists and user has permission to drive this vehicle
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId)
  });
  
  if (!user) {
    throw new Error('User not found');
  }
  
  // Check if user is a driver
  if (user.role !== 'driver') {
    throw new Error('User must have driver role');
  }
  
  // Check if vehicle exists
  const vehicle = await db.query.carrierVehicles.findFirst({
    where: eq(carrierVehicles.id, vehicleId)
  });
  
  if (!vehicle) {
    throw new Error('Vehicle not found');
  }
  
  // Generate a unique token
  const data = {
    userId,
    vehicleId,
    timestamp: Date.now(),
    secret: process.env.SESSION_SECRET || 'logitrack-secret'
  };
  
  // Create HMAC signature for verification
  const hmac = crypto.createHmac('sha256', process.env.SESSION_SECRET || 'logitrack-secret');
  hmac.update(JSON.stringify(data));
  const signature = hmac.digest('hex');
  
  // Create the configuration object
  const config = {
    userId,
    vehicleId,
    timestamp: Date.now(),
    signature,
    interval: 120000, // 2 minutes in milliseconds
    endpoint: '/ws/driver-location'
  };
  
  return JSON.stringify(config);
}

// Verify a driver configuration token
export function verifyDriverConfig(configStr: string): { 
  userId: number, 
  vehicleId: number,
  interval: number
} | null {
  try {
    const config = JSON.parse(configStr);
    
    // Recreate the data for verification
    const data = {
      userId: config.userId,
      vehicleId: config.vehicleId,
      timestamp: config.timestamp,
      secret: process.env.SESSION_SECRET || 'logitrack-secret'
    };
    
    // Create HMAC signature for verification
    const hmac = crypto.createHmac('sha256', process.env.SESSION_SECRET || 'logitrack-secret');
    hmac.update(JSON.stringify(data));
    const expectedSignature = hmac.digest('hex');
    
    // Verify signature
    if (expectedSignature !== config.signature) {
      console.error('Invalid configuration signature');
      return null;
    }
    
    // Check if config is not older than 7 days
    const configAge = Date.now() - config.timestamp;
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
    
    if (configAge > maxAge) {
      console.error('Configuration has expired');
      return null;
    }
    
    return {
      userId: config.userId,
      vehicleId: config.vehicleId,
      interval: config.interval || 120000 // Default to 2 minutes
    };
  } catch (error) {
    console.error('Error verifying driver configuration:', error);
    return null;
  }
}

// Update driver location
export async function updateDriverLocation(
  userId: number, 
  vehicleId: number, 
  latitude: number, 
  longitude: number,
  accuracy?: number,
  heading?: number,
  speed?: number,
  altitude?: number
): Promise<boolean> {
  try {
    // Get current timestamp
    const timestamp = new Date();
    
    // Update the location in the database
    await db.insert(driverLocationUpdates).values({
      vehicleId: vehicleId,
      userId: userId,
      latitude,
      longitude,
      accuracy: accuracy || null,
      heading: heading || null,
      speed: speed || null,
      altitude: altitude || null,
      timestamp
    });
    
    // Get current shipments assigned to this vehicle
    const vehicleAssignments = await db.query.shipmentVehicleAssignments.findMany({
      where: eq(shipmentVehicleAssignments.vehicleId, vehicleId),
      with: {
        shipment: true
      }
    });
    
    // Update shipment locations for all assigned shipments
    for (const assignment of vehicleAssignments) {
      if (assignment.shipment && assignment.shipment.status !== 'delivered') {
        await db.insert(shipmentLocationUpdates).values({
          shipmentId: assignment.shipmentId,
          latitude,
          longitude,
          timestamp,
          userId: userId,
          vehicleId: vehicleId,
          locationSource: 'device_gps'
        });
      }
    }
    
    // Broadcast location update to all connected admins
    broadcastLocationUpdate(userId, vehicleId, latitude, longitude, timestamp);
    
    return true;
  } catch (error) {
    console.error('Error updating driver location:', error);
    return false;
  }
}

// Broadcast location update to all connected admins
function broadcastLocationUpdate(
  userId: number, 
  vehicleId: number, 
  latitude: number, 
  longitude: number,
  timestamp: Date
) {
  const updateData = JSON.stringify({
    type: 'location_update',
    data: {
      userId,
      vehicleId,
      latitude,
      longitude,
      timestamp: timestamp.toISOString()
    }
  });
  
  // Send to all connected admins
  for (const connection of adminConnections.values()) {
    if (connection.readyState === 1) { // OPEN
      connection.send(updateData);
    }
  }
}

// Set up WebSocket handlers for the driver location tracking
export function setupDriverLocationWebSocket(wss: WebSocketServer) {
  wss.on('connection', (ws, req) => {
    // Extract the URL path from the request
    const urlPath = req.url || '';
    
    // Handle driver location updates
    if (urlPath.startsWith('/ws/driver-location')) {
      handleDriverConnection(ws, req);
    }
    
    // Handle admin connections for real-time updates
    else if (urlPath.startsWith('/ws/admin-location-updates')) {
      handleAdminConnection(ws, req);
    }
  });
}

// Handle driver WebSocket connections
function handleDriverConnection(ws: any, req: any) {
  console.log('Driver connected to location tracking WebSocket');
  
  // Generate a unique ID for this connection
  const connectionId = crypto.randomUUID();
  
  // Set up message handler
  ws.on('message', async (message: string) => {
    try {
      const data = JSON.parse(message);
      
      // Handle initial configuration message
      if (data.type === 'config') {
        const config = verifyDriverConfig(data.config);
        
        if (!config) {
          ws.send(JSON.stringify({ type: 'error', message: 'Invalid configuration' }));
          ws.close();
          return;
        }
        
        // Store the connection with user and vehicle info
        activeDrivers.set(connectionId, {
          userId: config.userId,
          vehicleId: config.vehicleId,
          connection: ws,
          lastUpdate: new Date()
        });
        
        // Send confirmation
        ws.send(JSON.stringify({ 
          type: 'config_accepted', 
          interval: config.interval,
          message: 'Location tracking started'
        }));
        
        console.log(`Driver ${config.userId} registered for vehicle ${config.vehicleId}`);
      }
      
      // Handle location update
      else if (data.type === 'location' && activeDrivers.has(connectionId)) {
        const driverInfo = activeDrivers.get(connectionId);
        
        if (!driverInfo) {
          return;
        }
        
        // Update the last update timestamp
        driverInfo.lastUpdate = new Date();
        activeDrivers.set(connectionId, driverInfo);
        
        // Process the location update
        const { latitude, longitude, accuracy, heading, speed, altitude } = data;
        
        if (typeof latitude !== 'number' || typeof longitude !== 'number') {
          ws.send(JSON.stringify({ type: 'error', message: 'Invalid location data' }));
          return;
        }
        
        // Update the location in the database
        const success = await updateDriverLocation(
          driverInfo.userId,
          driverInfo.vehicleId,
          latitude,
          longitude,
          accuracy,
          heading,
          speed,
          altitude
        );
        
        // Send confirmation
        ws.send(JSON.stringify({ 
          type: 'location_accepted', 
          success,
          timestamp: new Date().toISOString()
        }));
      }
    } catch (error) {
      console.error('Error processing driver WebSocket message:', error);
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
    }
  });
  
  // Handle disconnection
  ws.on('close', () => {
    console.log('Driver disconnected from location tracking WebSocket');
    activeDrivers.delete(connectionId);
  });
}

// Handle admin WebSocket connections
function handleAdminConnection(ws: any, req: any) {
  console.log('Admin connected to location updates WebSocket');
  
  // Generate a unique ID for this connection
  const connectionId = crypto.randomUUID();
  
  // Add to admin connections
  adminConnections.set(connectionId, ws);
  
  // Send initial connected message
  ws.send(JSON.stringify({ 
    type: 'connected', 
    message: 'Connected to driver location updates',
    activeDrivers: activeDrivers.size
  }));
  
  // Handle disconnection
  ws.on('close', () => {
    console.log('Admin disconnected from location updates WebSocket');
    adminConnections.delete(connectionId);
  });
}

// Clean up inactive connections periodically
export function startConnectionCleanup() {
  // Run every 5 minutes
  const interval = 5 * 60 * 1000;
  
  setInterval(() => {
    const now = new Date();
    
    // Check for inactive drivers
    for (const [connectionId, driverInfo] of activeDrivers.entries()) {
      const timeSinceLastUpdate = now.getTime() - driverInfo.lastUpdate.getTime();
      
      // If no update for 10 minutes, consider inactive
      if (timeSinceLastUpdate > 10 * 60 * 1000) {
        console.log(`Removing inactive driver ${driverInfo.userId} for vehicle ${driverInfo.vehicleId}`);
        
        // Close the connection
        if (driverInfo.connection && driverInfo.connection.readyState === 1) {
          driverInfo.connection.close();
        }
        
        // Remove from active drivers
        activeDrivers.delete(connectionId);
      }
    }
    
    // Check for closed admin connections
    for (const [connectionId, connection] of adminConnections.entries()) {
      if (connection.readyState !== 1) { // Not OPEN
        adminConnections.delete(connectionId);
      }
    }
  }, interval);
}