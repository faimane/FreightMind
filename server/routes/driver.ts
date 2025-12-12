import type { Express } from "express";
import { db } from "@db";
import { 
  drivers, 
  gpsTracking, 
  documents, 
  proofOfDelivery, 
  driverAssignments, 
  shipments,
  users
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";
import multer from "multer";
import path from "path";
import fs from "fs";
import { sendShipmentNotification } from "../services/postmark-email";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
const podUploadDir = path.join(uploadDir, 'pod-images');
const documentsDir = path.join(process.cwd(), 'generated-documents');

// Ensure directories exist
[uploadDir, podUploadDir, documentsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, podUploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export function setupDriverRoutes(app: Express) {
  // Get driver profile by user ID
  app.get('/api/driver/profile', async (req: any, res) => {
    try {
      const userId = req.user?.id || req.query.userId;
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }

      const driver = await db.query.drivers.findFirst({
        where: eq(drivers.userId, parseInt(userId)),
        with: {
          user: true
        }
      });

      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }

      res.json({
        id: driver.user.id,
        firstName: driver.user.fullName?.split(' ')[0] || '',
        lastName: driver.user.fullName?.split(' ').slice(1).join(' ') || '',
        email: driver.user.email,
        phone: driver.phone || driver.user.phoneNumber,
        driver: {
          id: driver.id,
          vehicleType: driver.vehicleType,
          vehicleNumber: driver.vehicleNumber,
          licenseNumber: driver.licenseNumber,
          status: driver.status,
          isOnDuty: driver.isOnDuty,
          currentLocation: driver.currentLocation
        }
      });
    } catch (error) {
      console.error("Error fetching driver profile:", error);
      res.status(500).json({ message: "Failed to fetch driver profile" });
    }
  });

  // Update driver profile
  app.put('/api/driver/profile', async (req: any, res) => {
    try {
      const userId = req.user?.id || req.body.userId;
      const { vehicleType, vehicleNumber, licenseNumber, phone } = req.body;

      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }

      // Check if driver exists
      let driver = await db.query.drivers.findFirst({
        where: eq(drivers.userId, parseInt(userId))
      });

      if (!driver) {
        // Create new driver profile
        const [newDriver] = await db.insert(drivers).values({
          userId: parseInt(userId),
          vehicleType,
          vehicleNumber,
          licenseNumber,
          phone,
          status: 'active'
        }).returning();
        driver = newDriver;
      } else {
        // Update existing driver
        const [updatedDriver] = await db.update(drivers)
          .set({
            vehicleType,
            vehicleNumber,
            licenseNumber,
            phone,
            updatedAt: new Date()
          })
          .where(eq(drivers.id, driver.id))
          .returning();
        driver = updatedDriver;
      }

      res.json(driver);
    } catch (error) {
      console.error("Error updating driver profile:", error);
      res.status(500).json({ message: "Failed to update driver profile" });
    }
  });

  // Get shipments assigned to driver
  app.get('/api/shipments/driver/:driverId', async (req, res) => {
    try {
      const driverId = parseInt(req.params.driverId);

      const assignments = await db.query.driverAssignments.findMany({
        where: eq(driverAssignments.driverId, driverId),
        with: {
          shipment: true
        },
        orderBy: desc(driverAssignments.assignedAt)
      });

      const shipments = assignments.map(assignment => assignment.shipment);
      res.json(shipments);
    } catch (error) {
      console.error("Error fetching driver shipments:", error);
      res.status(500).json({ message: "Failed to fetch driver shipments" });
    }
  });

  // Demo endpoint for testing
  app.get('/api/shipments/demo', async (req, res) => {
    try {
      // Return demo shipments for testing
      const demoShipments = [
        {
          id: 1,
          shipmentId: 'FRT-001',
          trackingNumber: 'TRK-001',
          origin: 'San Francisco, CA',
          destination: 'Los Angeles, CA',
          status: 'assigned',
          estimatedDelivery: '2025-06-15T18:00:00Z',
          cargo: {
            description: 'Electronics',
            weight: 500,
            dimensions: '100x80x60cm'
          }
        },
        {
          id: 2,
          shipmentId: 'FRT-002',
          trackingNumber: 'TRK-002',
          origin: 'Los Angeles, CA',
          destination: 'San Diego, CA',
          status: 'in_transit',
          estimatedDelivery: '2025-06-16T14:00:00Z',
          cargo: {
            description: 'Medical Supplies',
            weight: 250,
            dimensions: '80x60x40cm'
          }
        }
      ];
      res.json(demoShipments);
    } catch (error) {
      console.error("Error fetching demo shipments:", error);
      res.status(500).json({ message: "Failed to fetch demo shipments" });
    }
  });

  // Update shipment status
  app.put('/api/shipments/:id/status', async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.id);
      const { status } = req.body;

      const [updatedShipment] = await db.update(shipments)
        .set({ 
          status,
          updatedAt: new Date()
        })
        .where(eq(shipments.id, shipmentId))
        .returning();

      if (!updatedShipment) {
        return res.status(404).json({ message: "Shipment not found" });
      }

      res.json(updatedShipment);
    } catch (error) {
      console.error("Error updating shipment status:", error);
      res.status(500).json({ message: "Failed to update shipment status" });
    }
  });

  // Update GPS location
  app.post('/api/gps/update', async (req, res) => {
    try {
      const { driverId, shipmentId, latitude, longitude, speed, heading, accuracy, batteryLevel } = req.body;

      if (!driverId || !latitude || !longitude) {
        return res.status(400).json({ message: "Driver ID, latitude, and longitude are required" });
      }

      // Insert GPS tracking record
      const [gpsRecord] = await db.insert(gpsTracking).values({
        driverId: parseInt(driverId),
        shipmentId: shipmentId ? parseInt(shipmentId) : null,
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        speed: speed ? speed.toString() : null,
        heading: heading ? heading.toString() : null,
        accuracy: accuracy ? accuracy.toString() : null,
        batteryLevel: batteryLevel || null,
        isMoving: speed > 5 // Consider moving if speed > 5 km/h
      }).returning();

      // Update driver's current location
      await db.update(drivers)
        .set({
          currentLat: latitude.toString(),
          currentLng: longitude.toString(),
          currentLocation: {
            lat: latitude,
            lng: longitude,
            timestamp: new Date().toISOString()
          },
          lastLocationUpdate: new Date()
        })
        .where(eq(drivers.id, parseInt(driverId)));

      res.json(gpsRecord);
    } catch (error) {
      console.error("Error updating GPS location:", error);
      res.status(500).json({ message: "Failed to update GPS location" });
    }
  });

  // Get GPS history for shipment
  app.get('/api/gps/history/:shipmentId', async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.shipmentId);

      const gpsHistory = await db.query.gpsTracking.findMany({
        where: eq(gpsTracking.shipmentId, shipmentId),
        orderBy: desc(gpsTracking.timestamp)
      });

      res.json(gpsHistory);
    } catch (error) {
      console.error("Error fetching GPS history:", error);
      res.status(500).json({ message: "Failed to fetch GPS history" });
    }
  });

  // Upload proof of delivery
  app.post('/api/proof-of-delivery', upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'signature', maxCount: 1 }
  ]), async (req: any, res) => {
    try {
      const { shipmentId, driverId, recipientName, recipientTitle, recipientId, deliveryNotes, gpsLocation } = req.body;
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };

      if (!shipmentId || !driverId) {
        return res.status(400).json({ message: "Shipment ID and Driver ID are required" });
      }

      const imagePath = files.image ? files.image[0].path : null;
      const signaturePath = files.signature ? files.signature[0].path : null;

      const [pod] = await db.insert(proofOfDelivery).values({
        shipmentId: parseInt(shipmentId),
        driverId: parseInt(driverId),
        imagePath,
        signaturePath,
        recipientName,
        recipientTitle,
        recipientId,
        deliveryNotes,
        gpsLocation: gpsLocation ? JSON.parse(gpsLocation) : null
      }).returning();

      // Update shipment status to delivered
      await db.update(shipments)
        .set({ 
          status: 'delivered',
          actualDelivery: new Date(),
          updatedAt: new Date()
        })
        .where(eq(shipments.id, parseInt(shipmentId)));

      // Send delivery notification email
      try {
        const shipment = await db.query.shipments.findFirst({
          where: eq(shipments.id, parseInt(shipmentId))
        });
        
        if (shipment?.customerEmail) {
          await sendShipmentNotification(shipment.customerEmail, {
            trackingNumber: shipment.trackingNumber || `FM-${String(shipment.id).padStart(6, '0')}`,
            status: 'Delivered',
            origin: shipment.origin || 'Origin',
            destination: shipment.destination || 'Destination',
            estimatedDelivery: new Date().toLocaleDateString()
          });
          console.log(`[DEBUG] Delivery notification email sent to: ${shipment.customerEmail}`);
        }
      } catch (emailError) {
        console.error('Delivery email notification failed:', emailError);
      }

      res.json(pod);
    } catch (error) {
      console.error("Error uploading proof of delivery:", error);
      res.status(500).json({ message: "Failed to upload proof of delivery" });
    }
  });

  // Get proof of delivery for shipment
  app.get('/api/proof-of-delivery/shipment/:shipmentId', async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.shipmentId);

      const pod = await db.query.proofOfDelivery.findFirst({
        where: eq(proofOfDelivery.shipmentId, shipmentId),
        with: {
          driver: {
            with: {
              user: true
            }
          }
        }
      });

      if (!pod) {
        return res.status(404).json({ message: "Proof of delivery not found" });
      }

      res.json(pod);
    } catch (error) {
      console.error("Error fetching proof of delivery:", error);
      res.status(500).json({ message: "Failed to fetch proof of delivery" });
    }
  });

  // Get documents for shipment
  app.get('/api/documents/shipment/:shipmentId', async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.shipmentId);

      const docs = await db.query.documents.findMany({
        where: eq(documents.shipmentId, shipmentId),
        orderBy: desc(documents.createdAt)
      });

      res.json(docs);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  // Download document
  app.get('/api/documents/:id/download', async (req, res) => {
    try {
      const documentId = parseInt(req.params.id);

      const document = await db.query.documents.findFirst({
        where: eq(documents.id, documentId)
      });

      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      const filePath = path.join(process.cwd(), document.filePath);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: "File not found" });
      }

      res.download(filePath, document.fileName);
    } catch (error) {
      console.error("Error downloading document:", error);
      res.status(500).json({ message: "Failed to download document" });
    }
  });

  // Serve static files
  app.use('/generated-documents', (req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    next();
  });
  app.use('/uploads', (req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    next();
  });
}