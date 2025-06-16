import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { documentService } from "./services/documentService";
import { gpsService } from "./services/gpsService";
import { rateLimiter } from "./middleware/rateLimiter";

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

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Serve static files
  app.use('/generated-documents', express.static(documentsDir));
  app.use('/uploads', express.static(uploadDir));

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const driver = await storage.getDriverByUserId(userId);
      
      res.json({
        ...user,
        driver
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Driver routes
  app.post('/api/driver/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { vehicleType, vehicleNumber, driverLicense, phoneNumber } = req.body;

      // Update user profile
      await storage.upsertUser({
        id: userId,
        driverLicense,
        phoneNumber,
      });

      // Create or update driver profile
      let driver = await storage.getDriverByUserId(userId);
      if (!driver) {
        driver = await storage.createDriver({
          userId,
          vehicleType,
          vehicleNumber,
        });
      }

      res.json(driver);
    } catch (error) {
      console.error("Error updating driver profile:", error);
      res.status(500).json({ message: "Failed to update driver profile" });
    }
  });

  // Shipment routes
  app.get('/api/shipments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const driver = await storage.getDriverByUserId(userId);
      
      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }

      const shipments = await storage.getShipmentsByDriverId(driver.id);
      res.json(shipments);
    } catch (error) {
      console.error("Error fetching shipments:", error);
      res.status(500).json({ message: "Failed to fetch shipments" });
    }
  });

  // Test endpoint for dashboard demo
  app.get('/api/shipments/demo', async (req, res) => {
    try {
      const shipments = await storage.getShipmentsByDriverId(2);
      res.json(shipments);
    } catch (error) {
      console.error("Error fetching demo shipments:", error);
      res.status(500).json({ message: "Failed to fetch demo shipments" });
    }
  });

  app.get('/api/shipments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const shipmentId = parseInt(req.params.id);
      const shipment = await storage.getShipmentById(shipmentId);
      
      if (!shipment) {
        return res.status(404).json({ message: "Shipment not found" });
      }

      const documents = await storage.getDocumentsByShipmentId(shipmentId);
      const gpsHistory = await storage.getGpsTrackingByShipmentId(shipmentId);
      
      res.json({
        ...shipment,
        documents,
        gpsHistory
      });
    } catch (error) {
      console.error("Error fetching shipment:", error);
      res.status(500).json({ message: "Failed to fetch shipment" });
    }
  });

  app.post('/api/shipments/:id/deliver', isAuthenticated, async (req: any, res) => {
    try {
      const shipmentId = parseInt(req.params.id);
      await storage.updateShipmentStatus(shipmentId, 'delivered');
      res.json({ message: "Shipment marked as delivered" });
    } catch (error) {
      console.error("Error updating shipment status:", error);
      res.status(500).json({ message: "Failed to update shipment status" });
    }
  });

  // GPS tracking routes
  app.post('/api/gps/update', isAuthenticated, rateLimiter, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { latitude, longitude, speed, heading, accuracy, shipmentId } = req.body;

      if (!latitude || !longitude) {
        return res.status(400).json({ message: "Latitude and longitude are required" });
      }

      const driver = await storage.getDriverByUserId(userId);
      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }

      // Update driver's current location
      await storage.updateDriverLocation(driver.id, { lat: latitude, lng: longitude });

      // Save GPS tracking record
      const tracking = await storage.createGpsTracking({
        driverId: driver.id,
        shipmentId: shipmentId || null,
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        speed: speed?.toString(),
        heading: heading?.toString(),
        accuracy: accuracy?.toString(),
      });

      // Process GPS update
      await gpsService.processGpsUpdate(tracking);

      res.json({ message: "GPS location updated successfully" });
    } catch (error) {
      console.error("Error updating GPS location:", error);
      res.status(500).json({ message: "Failed to update GPS location" });
    }
  });

  // Document generation routes
  app.post('/api/documents/bill-of-lading', isAuthenticated, rateLimiter, async (req: any, res) => {
    try {
      const { shipmentId, ...documentData } = req.body;
      const userId = req.user.claims.sub;
      const driver = await storage.getDriverByUserId(userId);

      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }

      const pdfPath = await documentService.generateBillOfLading(documentData);
      
      const document = await storage.createDocument({
        shipmentId,
        driverId: driver.id,
        documentType: 'bill_of_lading',
        fileName: path.basename(pdfPath),
        filePath: pdfPath,
        fileSize: fs.statSync(pdfPath).size,
        mimeType: 'application/pdf',
        metadata: documentData,
      });

      res.json({
        message: "Bill of Lading generated successfully",
        document,
        downloadUrl: `/generated-documents/${path.basename(pdfPath)}`
      });
    } catch (error) {
      console.error("Error generating Bill of Lading:", error);
      res.status(500).json({ message: "Failed to generate Bill of Lading" });
    }
  });

  app.post('/api/documents/commercial-invoice', isAuthenticated, rateLimiter, async (req: any, res) => {
    try {
      const { shipmentId, ...documentData } = req.body;
      const userId = req.user.claims.sub;
      const driver = await storage.getDriverByUserId(userId);

      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }

      const pdfPath = await documentService.generateCommercialInvoice(documentData);
      
      const document = await storage.createDocument({
        shipmentId,
        driverId: driver.id,
        documentType: 'commercial_invoice',
        fileName: path.basename(pdfPath),
        filePath: pdfPath,
        fileSize: fs.statSync(pdfPath).size,
        mimeType: 'application/pdf',
        metadata: documentData,
      });

      res.json({
        message: "Commercial Invoice generated successfully",
        document,
        downloadUrl: `/generated-documents/${path.basename(pdfPath)}`
      });
    } catch (error) {
      console.error("Error generating Commercial Invoice:", error);
      res.status(500).json({ message: "Failed to generate Commercial Invoice" });
    }
  });

  app.post('/api/documents/packing-list', isAuthenticated, rateLimiter, async (req: any, res) => {
    try {
      const { shipmentId, ...documentData } = req.body;
      const userId = req.user.claims.sub;
      const driver = await storage.getDriverByUserId(userId);

      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }

      const pdfPath = await documentService.generatePackingList(documentData);
      
      const document = await storage.createDocument({
        shipmentId,
        driverId: driver.id,
        documentType: 'packing_list',
        fileName: path.basename(pdfPath),
        filePath: pdfPath,
        fileSize: fs.statSync(pdfPath).size,
        mimeType: 'application/pdf',
        metadata: documentData,
      });

      res.json({
        message: "Packing List generated successfully",
        document,
        downloadUrl: `/generated-documents/${path.basename(pdfPath)}`
      });
    } catch (error) {
      console.error("Error generating Packing List:", error);
      res.status(500).json({ message: "Failed to generate Packing List" });
    }
  });

  app.post('/api/documents/freight-invoice', isAuthenticated, rateLimiter, async (req: any, res) => {
    try {
      const { shipmentId, ...documentData } = req.body;
      const userId = req.user.claims.sub;
      const driver = await storage.getDriverByUserId(userId);

      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }

      const pdfPath = await documentService.generateFreightInvoice(documentData);
      
      const document = await storage.createDocument({
        shipmentId,
        driverId: driver.id,
        documentType: 'freight_invoice',
        fileName: path.basename(pdfPath),
        filePath: pdfPath,
        fileSize: fs.statSync(pdfPath).size,
        mimeType: 'application/pdf',
        metadata: documentData,
      });

      res.json({
        message: "Freight Invoice generated successfully",
        document,
        downloadUrl: `/generated-documents/${path.basename(pdfPath)}`
      });
    } catch (error) {
      console.error("Error generating Freight Invoice:", error);
      res.status(500).json({ message: "Failed to generate Freight Invoice" });
    }
  });

  app.post('/api/documents/delivery-order', isAuthenticated, rateLimiter, async (req: any, res) => {
    try {
      const { shipmentId, ...documentData } = req.body;
      const userId = req.user.claims.sub;
      const driver = await storage.getDriverByUserId(userId);

      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }

      const pdfPath = await documentService.generateDeliveryOrder(documentData);
      
      const document = await storage.createDocument({
        shipmentId,
        driverId: driver.id,
        documentType: 'delivery_order',
        fileName: path.basename(pdfPath),
        filePath: pdfPath,
        fileSize: fs.statSync(pdfPath).size,
        mimeType: 'application/pdf',
        metadata: documentData,
      });

      res.json({
        message: "Delivery Order generated successfully",
        document,
        downloadUrl: `/generated-documents/${path.basename(pdfPath)}`
      });
    } catch (error) {
      console.error("Error generating Delivery Order:", error);
      res.status(500).json({ message: "Failed to generate Delivery Order" });
    }
  });

  app.post('/api/documents/air-waybill', isAuthenticated, rateLimiter, async (req: any, res) => {
    try {
      const { shipmentId, ...documentData } = req.body;
      const userId = req.user.claims.sub;
      const driver = await storage.getDriverByUserId(userId);

      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }

      const pdfPath = await documentService.generateAirWaybill(documentData);
      
      const document = await storage.createDocument({
        shipmentId,
        driverId: driver.id,
        documentType: 'air_waybill',
        fileName: path.basename(pdfPath),
        filePath: pdfPath,
        fileSize: fs.statSync(pdfPath).size,
        mimeType: 'application/pdf',
        metadata: documentData,
      });

      res.json({
        message: "Air Waybill generated successfully",
        document,
        downloadUrl: `/generated-documents/${path.basename(pdfPath)}`
      });
    } catch (error) {
      console.error("Error generating Air Waybill:", error);
      res.status(500).json({ message: "Failed to generate Air Waybill" });
    }
  });

  app.post('/api/documents/road-transport-cmr', isAuthenticated, rateLimiter, async (req: any, res) => {
    try {
      const { shipmentId, ...documentData } = req.body;
      const userId = req.user.claims.sub;
      const driver = await storage.getDriverByUserId(userId);

      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }

      const pdfPath = await documentService.generateCMRTransport(documentData);
      
      const document = await storage.createDocument({
        shipmentId,
        driverId: driver.id,
        documentType: 'cmr_transport',
        fileName: path.basename(pdfPath),
        filePath: pdfPath,
        fileSize: fs.statSync(pdfPath).size,
        mimeType: 'application/pdf',
        metadata: documentData,
      });

      res.json({
        message: "CMR Transport document generated successfully",
        document,
        downloadUrl: `/generated-documents/${path.basename(pdfPath)}`
      });
    } catch (error) {
      console.error("Error generating CMR Transport document:", error);
      res.status(500).json({ message: "Failed to generate CMR Transport document" });
    }
  });

  // Proof of Delivery routes
  app.post('/api/documents/proof-of-delivery', isAuthenticated, upload.single('image'), async (req: any, res) => {
    try {
      const { shipmentId, recipientName, recipientTitle, deliveryNotes } = req.body;
      const userId = req.user.claims.sub;
      const driver = await storage.getDriverByUserId(userId);

      if (!driver) {
        return res.status(404).json({ message: "Driver profile not found" });
      }

      const imagePath = req.file?.path;
      
      // Create POD record
      const pod = await storage.createProofOfDelivery({
        shipmentId: parseInt(shipmentId),
        driverId: driver.id,
        imagePath,
        recipientName,
        recipientTitle,
        deliveryNotes,
      });

      // Generate POD document
      const pdfPath = await documentService.generateProofOfDelivery({
        shipmentId,
        recipientName,
        recipientTitle,
        deliveryNotes,
        imagePath,
        driverName: `${driver.user?.firstName || ''} ${driver.user?.lastName || ''}`.trim(),
        deliveredAt: new Date().toISOString(),
      });

      const document = await storage.createDocument({
        shipmentId: parseInt(shipmentId),
        driverId: driver.id,
        documentType: 'proof_of_delivery',
        fileName: path.basename(pdfPath),
        filePath: pdfPath,
        fileSize: fs.statSync(pdfPath).size,
        mimeType: 'application/pdf',
        metadata: { podId: pod.id },
      });

      res.json({
        message: "Proof of Delivery uploaded successfully",
        pod,
        document,
        downloadUrl: `/generated-documents/${path.basename(pdfPath)}`
      });
    } catch (error) {
      console.error("Error uploading Proof of Delivery:", error);
      res.status(500).json({ message: "Failed to upload Proof of Delivery" });
    }
  });

  // Document download routes
  app.get('/api/documents/:shipmentId/list', isAuthenticated, async (req: any, res) => {
    try {
      const shipmentId = parseInt(req.params.shipmentId);
      const documents = await storage.getDocumentsByShipmentId(shipmentId);
      
      const documentsWithUrls = documents.map(doc => ({
        ...doc,
        downloadUrl: `/generated-documents/${doc.fileName}`
      }));

      res.json(documentsWithUrls);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
