import WebSocket, { WebSocketServer } from 'ws';
import { Server } from 'http';
import { log } from '../static';
import logger from './logger';
import { parse } from 'cookie';
import { storage } from '../storage';

// Define more structured client connection type
interface WebSocketClient {
  ws: WebSocket;
  userId: number | null;
  username: string | null;
  role: string | null;
  subscriptions: Set<string>;
  authenticated: boolean;
  sessionId?: string;
}

export class WebSocketService {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, WebSocketClient> = new Map();
  private channelSubscribers: Map<string, Set<string>> = new Map();
  
  // Method to get the WebSocket server for external services to use
  getWebSocketServer(): WebSocketServer {
    if (!this.wss) {
      throw new Error('WebSocket server not initialized');
    }
    return this.wss;
  }

  initialize(server: Server) {
    try {
      this.wss = new WebSocketServer({ 
        server,
        path: '/ws' 
      });

      this.wss.on('connection', (ws, req) => {
        const clientId = this.generateClientId(req);
        
        // Extract session ID from cookies if available
        let sessionId = undefined;
        const cookieHeader = req.headers.cookie;
        
        if (cookieHeader) {
          const cookies = parse(cookieHeader);
          sessionId = cookies['logitrack.sid'];
        }

        // Create new client entry with initial state
        this.clients.set(clientId, {
          ws,
          userId: null,
          username: null,
          role: null,
          subscriptions: new Set(),
          authenticated: false,
          sessionId
        });
        
        logger.info(`WebSocket client connected`, { 
          clientId,
          ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
          hasSession: !!sessionId
        });
        
        ws.on('message', async (message) => {
          try {
            const data = JSON.parse(message.toString());
            
            // Avoid logging sensitive auth data
            const logSafeData = { ...data };
            if (logSafeData.token) logSafeData.token = '[REDACTED]';
            if (logSafeData.sessionId) logSafeData.sessionId = '[REDACTED]';
            
            logger.debug(`WebSocket message received`, { 
              clientId, 
              type: data.type,
              data: logSafeData 
            });
            
            await this.handleMessage(clientId, data);
          } catch (error) {
            logger.error(`WebSocket message parse error`, { 
              clientId, 
              error: (error as Error).message 
            });
          }
        });
        
        ws.on('close', () => {
          logger.info(`WebSocket client disconnected`, { clientId });
          
          // Clean up client subscriptions
          const client = this.clients.get(clientId);
          if (client) {
            for (const channel of client.subscriptions) {
              const subscribers = this.channelSubscribers.get(channel);
              if (subscribers) {
                subscribers.delete(clientId);
                
                // Clean up empty channel
                if (subscribers.size === 0) {
                  this.channelSubscribers.delete(channel);
                }
              }
            }
          }
          
          this.clients.delete(clientId);
        });
        
        // Send initial connection confirmation
        ws.send(JSON.stringify({
          type: 'connection_established',
          clientId,
          timestamp: Date.now()
        }));
      });
      
      logger.info('WebSocket server initialized');
    } catch (error) {
      logger.error(`Failed to initialize WebSocket server`, { 
        error: (error as Error).message 
      });
    }
  }
  
  private generateClientId(req: any): string {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `client_${random}_${timestamp}`;
  }
  
  private async handleMessage(clientId: string, data: any) {
    if (!data.type) {
      return;
    }
    
    const client = this.clients.get(clientId);
    if (!client) {
      return;
    }
    
    switch (data.type) {
      case 'ping':
        this.sendToClient(clientId, {
          type: 'pong',
          timestamp: Date.now()
        });
        break;
      
      case 'authenticate':
        await this.handleAuthentication(clientId, data);
        break;
      
      case 'subscribe':
        if (!data.channel) {
          this.sendToClient(clientId, {
            type: 'error',
            error: 'Missing channel name',
            originalType: data.type
          });
          return;
        }
        
        // Set up channel if it doesn't exist
        if (!this.channelSubscribers.has(data.channel)) {
          this.channelSubscribers.set(data.channel, new Set());
        }
        
        // Subscribe client to channel
        this.channelSubscribers.get(data.channel)!.add(clientId);
        client.subscriptions.add(data.channel);
        
        logger.debug(`Client subscribed to channel`, { 
          clientId, 
          channel: data.channel,
          username: client.username 
        });
        
        this.sendToClient(clientId, {
          type: 'subscribed',
          channel: data.channel,
          timestamp: Date.now()
        });
        break;
        
      case 'unsubscribe':
        if (!data.channel) {
          this.sendToClient(clientId, {
            type: 'error',
            error: 'Missing channel name',
            originalType: data.type
          });
          return;
        }
        
        // Remove client from channel
        const subscribers = this.channelSubscribers.get(data.channel);
        if (subscribers) {
          subscribers.delete(clientId);
          client.subscriptions.delete(data.channel);
          
          // Clean up empty channel
          if (subscribers.size === 0) {
            this.channelSubscribers.delete(data.channel);
          }
          
          logger.debug(`Client unsubscribed from channel`, { 
            clientId, 
            channel: data.channel 
          });
        }
        
        this.sendToClient(clientId, {
          type: 'unsubscribed',
          channel: data.channel,
          timestamp: Date.now()
        });
        break;
        
      case 'shipment_location_update':
        // Only accept location updates from authenticated clients
        if (!client.authenticated) {
          this.sendToClient(clientId, {
            type: 'error',
            error: 'Authentication required',
            originalType: data.type
          });
          return;
        }
        
        // Relay the shipment location update to subscribers
        // For security, add the verified user info
        if (data.shipmentId && data.latitude && data.longitude) {
          const updatedData = {
            ...data,
            authenticatedUser: {
              id: client.userId,
              username: client.username,
              role: client.role
            },
            timestamp: Date.now()
          };
          
          // Broadcast to shipment-specific channel
          this.broadcastToChannel(`shipment.${data.shipmentId}`, updatedData);
          
          // Also broadcast to all shipments channel
          this.broadcastToChannel('shipments.location', updatedData);
          
          logger.info(`Shipment location update received`, {
            shipmentId: data.shipmentId,
            userId: client.userId,
            username: client.username,
            lat: data.latitude,
            lng: data.longitude
          });
        } else {
          this.sendToClient(clientId, {
            type: 'error',
            error: 'Invalid location data',
            originalType: data.type
          });
        }
        break;
        
      default:
        logger.warn(`Unknown message type`, { 
          clientId, 
          type: data.type 
        });
        
        this.sendToClient(clientId, {
          type: 'error',
          error: 'Unknown message type',
          originalType: data.type
        });
    }
  }
  
  private async handleAuthentication(clientId: string, data: any) {
    const client = this.clients.get(clientId);
    if (!client) return;
    
    // Already authenticated
    if (client.authenticated) {
      this.sendToClient(clientId, {
        type: 'authenticated',
        userId: client.userId,
        username: client.username,
        role: client.role
      });
      return;
    }
    
    try {
      // Authenticate using userId
      if (data.userId) {
        const user = await storage.getUserById(data.userId);
        
        if (user) {
          // Update client with user info
          client.userId = user.id;
          client.username = user.username;
          client.role = user.role;
          client.authenticated = true;
          
          logger.info(`WebSocket client authenticated by userId`, { 
            clientId, 
            userId: user.id,
            username: user.username
          });
          
          this.sendToClient(clientId, {
            type: 'authenticated',
            userId: user.id,
            username: user.username,
            role: user.role
          });
          return;
        }
      }
      
      // Authentication failed
      client.authenticated = false;
      
      this.sendToClient(clientId, {
        type: 'auth_failed',
        error: 'Invalid authentication credentials'
      });
    } catch (error) {
      logger.error(`Authentication error`, { 
        clientId, 
        error: (error as Error).message 
      });
      
      this.sendToClient(clientId, {
        type: 'auth_failed',
        error: 'Authentication error'
      });
    }
  }
  
  sendToClient(clientId: string, data: any) {
    const client = this.clients.get(clientId);
    
    if (client && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(data));
      return true;
    }
    
    return false;
  }
  
  broadcastToChannel(channel: string, data: any) {
    const subscribers = this.channelSubscribers.get(channel);
    if (!subscribers || subscribers.size === 0) {
      return;
    }
    
    const message = JSON.stringify({
      ...data,
      channel
    });
    
    let sent = 0;
    let failed = 0;
    
    for (const clientId of subscribers) {
      const client = this.clients.get(clientId);
      if (client && client.ws.readyState === WebSocket.OPEN) {
        try {
          client.ws.send(message);
          sent++;
        } catch (error) {
          failed++;
          logger.error(`Failed to send to client`, { 
            clientId, 
            channel,
            error: (error as Error).message 
          });
        }
      } else {
        // Clean up stale clients
        subscribers.delete(clientId);
        if (client) {
          client.subscriptions.delete(channel);
        }
      }
    }
    
    // Log only if interesting (has subscribers or failures)
    if (sent > 0 || failed > 0) {
      logger.debug(`Broadcast to channel complete`, { 
        channel, 
        subscribers: subscribers.size,
        sent,
        failed
      });
    }
  }
  
  broadcastToAll(data: any, excludeClientId?: string) {
    // Convert Map to array and iterate
    let sent = 0;
    let skipped = 0;
    
    Array.from(this.clients.entries()).forEach(([clientId, client]) => {
      if (excludeClientId && clientId === excludeClientId) {
        skipped++;
        return; // Skip this client
      }
      
      if (client.ws.readyState === WebSocket.OPEN) {
        try {
          client.ws.send(JSON.stringify(data));
          sent++;
        } catch (error) {
          logger.error(`Failed to broadcast to client`, { 
            clientId, 
            error: (error as Error).message 
          });
        }
      }
    });
    
    logger.debug(`Broadcast to all complete`, { 
      clients: this.clients.size,
      sent,
      skipped,
      messageType: data.type
    });
  }
  
  broadcastToRole(role: string, data: any) {
    Array.from(this.clients.values())
      .filter(client => client.authenticated && client.role === role)
      .forEach(client => {
        if (client.ws.readyState === WebSocket.OPEN) {
          try {
            client.ws.send(JSON.stringify(data));
          } catch (error) {
            logger.error(`Failed to broadcast to role ${role}`, {
              error: (error as Error).message
            });
          }
        }
      });
  }
  
  broadcastToUser(userId: number, data: any) {
    Array.from(this.clients.values())
      .filter(client => client.authenticated && client.userId === userId)
      .forEach(client => {
        if (client.ws.readyState === WebSocket.OPEN) {
          try {
            client.ws.send(JSON.stringify(data));
          } catch (error) {
            logger.error(`Failed to broadcast to user ${userId}`, {
              error: (error as Error).message
            });
          }
        }
      });
  }
  
  // Notification methods for different events
  
  notifyShipmentStatusUpdate(shipmentId: number, status: string, updatedAt: Date, shipmentData?: any) {
    // Broadcast to shipment-specific channel
    this.broadcastToChannel(`shipment.${shipmentId}`, {
      type: 'shipment_status_update',
      shipmentId,
      status,
      updatedAt,
      shipmentData
    });
    
    // Also broadcast to all shipments status channel
    this.broadcastToChannel('shipments.status', {
      type: 'shipment_status_update',
      shipmentId,
      status,
      updatedAt
    });
  }
  
  notifyShipmentLocationUpdate(shipmentId: number, lat: number, lng: number, updatedAt: Date) {
    const data = {
      type: 'shipment_location_update',
      shipmentId,
      latitude: lat,
      longitude: lng,
      updatedAt
    };
    
    // Broadcast to shipment-specific channel
    this.broadcastToChannel(`shipment.${shipmentId}`, data);
    
    // Also broadcast to all shipments location channel
    this.broadcastToChannel('shipments.location', data);
  }
  
  notifyInventoryUpdate(warehouseId: number, itemId: number, quantity: number) {
    const data = {
      type: 'inventory_update',
      warehouseId,
      itemId,
      quantity,
      timestamp: Date.now()
    };
    
    // Broadcast to warehouse-specific channel
    this.broadcastToChannel(`warehouse.${warehouseId}`, data);
    
    // Also broadcast to all warehouses channel
    this.broadcastToChannel('warehouses.inventory', data);
  }
  
  notifyWarehouseCapacityUpdate(warehouseId: number, capacity: number, usedSpace: number) {
    const data = {
      type: 'warehouse_capacity_update',
      warehouseId,
      capacity,
      usedSpace,
      usagePercentage: Math.round((usedSpace / capacity) * 100),
      timestamp: Date.now()
    };
    
    // Broadcast to warehouse-specific channel
    this.broadcastToChannel(`warehouse.${warehouseId}`, data);
    
    // Also broadcast to all warehouses channel
    this.broadcastToChannel('warehouses.capacity', data);
  }
  
  // Dashboard live updates
  notifyDashboardUpdate(metrics: any) {
    this.broadcastToChannel('dashboard', {
      type: 'dashboard_update',
      metrics,
      timestamp: Date.now()
    });
  }
}

// Export a singleton instance
export const wsService = new WebSocketService();