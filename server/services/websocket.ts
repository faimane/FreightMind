import WebSocket, { WebSocketServer } from 'ws';
import { Server } from 'http';
import { log } from '../vite';

export class WebSocketService {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, WebSocket> = new Map();

  initialize(server: Server) {
    try {
      this.wss = new WebSocketServer({ 
        server,
        path: '/ws' 
      });

      this.wss.on('connection', (ws, req) => {
        const clientId = this.generateClientId(req);
        this.clients.set(clientId, ws);
        
        log(`WebSocket client connected: ${clientId}`, 'websocket');
        
        ws.on('message', (message) => {
          try {
            const data = JSON.parse(message.toString());
            log(`Received message from ${clientId}: ${JSON.stringify(data)}`, 'websocket');
            this.handleMessage(clientId, data);
          } catch (error) {
            log(`Error parsing message: ${error}`, 'websocket');
          }
        });
        
        ws.on('close', () => {
          log(`WebSocket client disconnected: ${clientId}`, 'websocket');
          this.clients.delete(clientId);
        });
        
        // Send initial connection confirmation
        ws.send(JSON.stringify({
          type: 'connection_established',
          clientId
        }));
      });
      
      log('WebSocket server initialized', 'websocket');
    } catch (error) {
      log(`Failed to initialize WebSocket server: ${error}`, 'websocket');
    }
  }
  
  private generateClientId(req: any): string {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const timestamp = Date.now();
    return `client_${ip}_${timestamp}`;
  }
  
  private handleMessage(clientId: string, data: any) {
    if (!data.type) {
      return;
    }
    
    switch (data.type) {
      case 'ping':
        this.sendToClient(clientId, {
          type: 'pong',
          timestamp: Date.now()
        });
        break;
      
      case 'subscribe':
        log(`Client ${clientId} subscribed to: ${data.channel}`, 'websocket');
        // Here we would handle subscription logic
        break;
        
      case 'unsubscribe':
        log(`Client ${clientId} unsubscribed from: ${data.channel}`, 'websocket');
        // Here we would handle unsubscription logic
        break;
        
      default:
        log(`Unknown message type: ${data.type}`, 'websocket');
    }
  }
  
  sendToClient(clientId: string, data: any) {
    const client = this.clients.get(clientId);
    
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
      return true;
    }
    
    return false;
  }
  
  broadcastToAll(data: any, excludeClientId?: string) {
    // Convert Map to array and iterate
    Array.from(this.clients.entries()).forEach(([clientId, client]) => {
      if (excludeClientId && clientId === excludeClientId) {
        return; // Skip this client
      }
      
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  }
  
  notifyShipmentStatusUpdate(shipmentId: number, status: string, updatedAt: Date) {
    this.broadcastToAll({
      type: 'shipment_status_update',
      shipmentId,
      status,
      updatedAt
    });
  }
  
  notifyInventoryUpdate(warehouseId: number, itemId: number, quantity: number) {
    this.broadcastToAll({
      type: 'inventory_update',
      warehouseId,
      itemId,
      quantity
    });
  }
  
  notifyWarehouseCapacityUpdate(warehouseId: number, capacity: number, usedSpace: number) {
    this.broadcastToAll({
      type: 'warehouse_capacity_update',
      warehouseId,
      capacity,
      usedSpace
    });
  }
}

// Export a singleton instance
export const wsService = new WebSocketService();