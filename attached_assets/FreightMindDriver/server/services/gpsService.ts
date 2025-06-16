import { GpsTracking } from '../../shared/schema';
import * as path from 'path';
import * as fs from 'fs';

class GpsService {
  private logFile: string;

  constructor() {
    this.logFile = path.join(process.cwd(), 'logs', 'gps.log');
    
    // Ensure logs directory exists
    const logsDir = path.dirname(this.logFile);
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }
  }

  private log(message: string) {
    const timestamp = new Date().toISOString();
    const logEntry = `${timestamp}: ${message}\n`;
    fs.appendFileSync(this.logFile, logEntry);
    console.log(`[GpsService] ${message}`);
  }

  async processGpsUpdate(tracking: GpsTracking): Promise<void> {
    try {
      this.log(`GPS Update - Driver: ${tracking.driverId}, Lat: ${tracking.latitude}, Lng: ${tracking.longitude}`);
      
      // Here you could add additional processing:
      // - Geofencing checks
      // - Route optimization
      // - Delivery notifications
      // - Fleet management updates
      
      // Example: Check if driver is near destination
      if (tracking.shipmentId) {
        await this.checkDeliveryProximity(tracking);
      }
      
    } catch (error) {
      this.log(`Error processing GPS update: ${error}`);
      throw error;
    }
  }

  private async checkDeliveryProximity(tracking: GpsTracking): Promise<void> {
    try {
      // This would implement proximity checking logic
      // For now, just log the check
      this.log(`Checking delivery proximity for shipment ${tracking.shipmentId}`);
    } catch (error) {
      this.log(`Error checking delivery proximity: ${error}`);
    }
  }

  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the Earth in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}

export const gpsService = new GpsService();
