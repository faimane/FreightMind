import { db } from "./db";

// Type definitions
export interface User {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface UpsertUser {
  id: string;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  profileImageUrl?: string | null;
}

export interface Driver {
  id: number;
  userId: string;
  vehicleType: string | null;
  vehicleNumber: string | null;
  licenseNumber: string | null;
  phone: string | null;
  status: string | null;
  currentLat: string | null;
  currentLng: string | null;
  currentLocation: any;
  isOnDuty: boolean | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface InsertDriver {
  userId: string;
  vehicleType?: string | null;
  vehicleNumber?: string | null;
  licenseNumber?: string | null;
  phone?: string | null;
  status?: string | null;
  currentLat?: string | null;
  currentLng?: string | null;
  currentLocation?: any;
  isOnDuty?: boolean | null;
}

export interface Shipment {
  id: number;
  shipmentId: string;
  driverId: number | null;
  origin: string;
  destination: string;
  pickupDate: Date | null;
  deliveryDate: Date | null;
  estimatedDelivery: Date | null;
  status: string | null;
  cargo: any;
  route: any;
  priority: string | null;
  notes: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface Document {
  id: number;
  shipmentId: number;
  fileName: string;
  filePath: string;
  documentType: string;
  uploadedAt: Date | null;
}

export interface GpsTracking {
  id: number;
  shipmentId: number;
  driverId: number;
  latitude: string;
  longitude: string;
  speed: string | null;
  heading: string | null;
  accuracy: string | null;
  timestamp: Date | null;
}

export interface ProofOfDelivery {
  id: number;
  shipmentId: number;
  driverId: number;
  recipientName: string | null;
  recipientTitle: string | null;
  deliveryNotes: string | null;
  imagePath: string | null;
  signaturePath: string | null;
  deliveredAt: Date | null;
  createdAt: Date | null;
}

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Driver operations
  getDriverByUserId(userId: string): Promise<Driver | undefined>;
  createDriver(driver: InsertDriver): Promise<Driver>;
  updateDriverLocation(driverId: number, location: { lat: number; lng: number }): Promise<void>;
  
  // Shipment operations
  getShipmentsByDriverId(driverId: number): Promise<Shipment[]>;
  getShipmentById(id: number): Promise<Shipment | undefined>;
  updateShipmentStatus(id: number, status: string): Promise<void>;
  
  // Document operations
  createDocument(document: any): Promise<Document>;
  getDocumentsByShipmentId(shipmentId: number): Promise<Document[]>;
  
  // GPS tracking operations
  createGpsTracking(tracking: any): Promise<GpsTracking>;
  getGpsTrackingByShipmentId(shipmentId: number): Promise<GpsTracking[]>;
  
  // Proof of Delivery operations
  createProofOfDelivery(pod: any): Promise<ProofOfDelivery>;
  getProofOfDeliveryByShipmentId(shipmentId: number): Promise<ProofOfDelivery | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations - mandatory for Replit Auth

  async getUser(id: string): Promise<User | undefined> {
    const result = await db`SELECT * FROM users WHERE id = ${id}`;
    return result[0] as User | undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const result = await db`
      INSERT INTO users (id, email, first_name, last_name, profile_image_url, updated_at)
      VALUES (${userData.id}, ${userData.email}, ${userData.firstName}, ${userData.lastName}, ${userData.profileImageUrl}, NOW())
      ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        first_name = EXCLUDED.first_name,
        last_name = EXCLUDED.last_name,
        profile_image_url = EXCLUDED.profile_image_url,
        updated_at = NOW()
      RETURNING *
    `;
    return result[0] as User;
  }

  async getDriverByUserId(userId: string): Promise<Driver | undefined> {
    const result = await db`SELECT * FROM drivers WHERE user_id = ${userId}`;
    return result[0] as Driver | undefined;
  }

  async createDriver(driver: InsertDriver): Promise<Driver> {
    const result = await db`
      INSERT INTO drivers (user_id, vehicle_type, vehicle_number, license_number, phone, status, is_on_duty)
      VALUES (${driver.userId}, ${driver.vehicleType}, ${driver.vehicleNumber}, ${driver.licenseNumber}, ${driver.phone}, ${driver.status || 'active'}, ${driver.isOnDuty || false})
      RETURNING *
    `;
    return result[0] as Driver;
  }

  async updateDriverLocation(driverId: number, location: { lat: number; lng: number }): Promise<void> {
    await db`
      UPDATE drivers 
      SET current_location = ${JSON.stringify(location)}, updated_at = NOW()
      WHERE id = ${driverId}
    `;
  }

  async getShipmentsByDriverId(driverId: number): Promise<Shipment[]> {
    const result = await db`
      SELECT * FROM shipments 
      WHERE driver_id = ${driverId} 
      ORDER BY created_at DESC
    `;
    return result as Shipment[];
  }

  async getShipmentById(id: number): Promise<Shipment | undefined> {
    const result = await db`SELECT * FROM shipments WHERE id = ${id}`;
    return result[0] as Shipment | undefined;
  }

  async updateShipmentStatus(id: number, status: string): Promise<void> {
    await db`
      UPDATE shipments 
      SET status = ${status}, updated_at = NOW()
      WHERE id = ${id}
    `;
  }

  async createDocument(document: any): Promise<Document> {
    const result = await db`
      INSERT INTO documents (shipment_id, file_name, file_path, document_type)
      VALUES (${document.shipmentId}, ${document.fileName}, ${document.filePath}, ${document.documentType})
      RETURNING *
    `;
    return result[0] as Document;
  }

  async getDocumentsByShipmentId(shipmentId: number): Promise<Document[]> {
    const result = await db`SELECT * FROM documents WHERE shipment_id = ${shipmentId}`;
    return result as Document[];
  }

  async createGpsTracking(tracking: any): Promise<GpsTracking> {
    const result = await db`
      INSERT INTO gps_tracking (shipment_id, driver_id, latitude, longitude, speed, heading, accuracy, timestamp)
      VALUES (${tracking.shipmentId}, ${tracking.driverId}, ${tracking.latitude}, ${tracking.longitude}, ${tracking.speed}, ${tracking.heading}, ${tracking.accuracy}, ${tracking.timestamp || 'NOW()'})
      RETURNING *
    `;
    return result[0] as GpsTracking;
  }

  async getGpsTrackingByShipmentId(shipmentId: number): Promise<GpsTracking[]> {
    const result = await db`
      SELECT * FROM gps_tracking 
      WHERE shipment_id = ${shipmentId} 
      ORDER BY timestamp DESC
    `;
    return result as GpsTracking[];
  }

  async createProofOfDelivery(pod: any): Promise<ProofOfDelivery> {
    const result = await db`
      INSERT INTO proof_of_delivery (shipment_id, driver_id, recipient_name, recipient_title, delivery_notes, image_path, signature_path, delivered_at)
      VALUES (${pod.shipmentId}, ${pod.driverId}, ${pod.recipientName}, ${pod.recipientTitle}, ${pod.deliveryNotes}, ${pod.imagePath}, ${pod.signaturePath}, ${pod.deliveredAt || 'NOW()'})
      RETURNING *
    `;
    return result[0] as ProofOfDelivery;
  }

  async getProofOfDeliveryByShipmentId(shipmentId: number): Promise<ProofOfDelivery | undefined> {
    const result = await db`SELECT * FROM proof_of_delivery WHERE shipment_id = ${shipmentId}`;
    return result[0] as ProofOfDelivery | undefined;
  }
}

export const storage = new DatabaseStorage();