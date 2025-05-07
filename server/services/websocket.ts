import WebSocket, { Server as WebSocketServer } from 'ws';
import http from 'http';
import { log } from '../vite';

interface Client {
  id: string;
  ws: WebSocket;
  userId?: number;
  role?: string;
}

class WebSocketService {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, Client> = new Map();

  initialize(server: http.Server) {
    // Create WebSocket server with a distinct path to avoid conflicts with Vite
    this.wss = new WebSocketServer({ server, path: '/ws' });
    
    log('WebSocket server initialized', 'websocket');
    
    this.wss.on('connection', (ws: any) => {
      const clientId = Math.random().toString(36).substring(2, 15);
      
      this.clients.set(clientId, {
        id: clientId,
        ws
      });
      
      log(`Client connected: ${clientId}`, 'websocket');
      
      // Send a welcome message
      ws.send(JSON.stringify({
        type: 'connection',
        message: 'Connected to LogiTrack WebSocket server',
        clientId
      }));
      
      // Handle messages from clients
      ws.on('message', (message: string) => {
        try {
          const data = JSON.parse(message.toString());
          
          // Handle authentication
          if (data.type === 'auth') {
            const client = this.clients.get(clientId);
            if (client && data.userId && data.role) {
              client.userId = data.userId;
              client.role = data.role;
              this.clients.set(clientId, client);
              
              log(`Client authenticated: ${clientId} (User ID: ${data.userId}, Role: ${data.role})`, 'websocket');
              
              ws.send(JSON.stringify({
                type: 'auth',
                success: true
              }));
            }
          }
          
          // Other message handlers can be added here
          
        } catch (error) {
          log(`Error processing message: ${error}`, 'websocket');
        }
      });
      
      // Handle disconnection
      ws.on('close', () => {
        this.clients.delete(clientId);
        log(`Client disconnected: ${clientId}`, 'websocket');
      });
    });
  }
  
  // Broadcast message to all connected clients
  broadcast(data: any) {
    if (!this.wss) return;
    
    this.clients.forEach(client => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify(data));
      }
    });
  }
  
  // Send message to specific user
  sendToUser(userId: number, data: any) {
    if (!this.wss) return;
    
    this.clients.forEach(client => {
      if (client.userId === userId && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify(data));
      }
    });
  }
  
  // Send message to users with specific role
  sendToRole(role: string, data: any) {
    if (!this.wss) return;
    
    this.clients.forEach(client => {
      if (client.role === role && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(JSON.stringify(data));
      }
    });
  }
  
  // Send message to specific client
  sendToClient(clientId: string, data: any) {
    if (!this.wss) return;
    
    const client = this.clients.get(clientId);
    if (client && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(data));
    }
  }
  
  // Send shipment status update to all interested parties
  sendShipmentUpdate(shipmentId: number, status: string, details: any) {
    this.broadcast({
      type: 'shipment_update',
      shipmentId,
      status,
      details,
      timestamp: new Date().toISOString()
    });
  }
  
  // Send warehouse inventory update
  sendInventoryUpdate(warehouseId: number, changes: any) {
    this.broadcast({
      type: 'inventory_update',
      warehouseId,
      changes,
      timestamp: new Date().toISOString()
    });
  }
}

// Singleton instance
export const wsService = new WebSocketService();