import { Router } from 'express';
import { storage } from '../storage';
import { sendShipmentNotification } from '../services/postmark-email';

const router = Router();

// Enhanced shipment tracking with comprehensive data
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const status = req.query.status as string;
    const priority = req.query.priority as string;
    const search = req.query.search as string;

    const shipmentsData = await storage.getAllShipments();
    const shipmentsList = Array.isArray(shipmentsData) ? shipmentsData : shipmentsData.shipments || [];
    
    let filteredShipments = shipmentsList;
    
    // Apply filters
    if (status && status !== 'all') {
      filteredShipments = filteredShipments.filter((shipment: any) => shipment.status === status);
    }
    
    if (priority && priority !== 'all') {
      filteredShipments = filteredShipments.filter((shipment: any) => shipment.priority === priority);
    }
    
    if (search) {
      const searchTerm = search.toLowerCase();
      filteredShipments = filteredShipments.filter((shipment: any) => 
        shipment.trackingNumber?.toLowerCase().includes(searchTerm) ||
        shipment.reference?.toLowerCase().includes(searchTerm) ||
        shipment.origin?.toLowerCase().includes(searchTerm) ||
        shipment.destination?.toLowerCase().includes(searchTerm) ||
        shipment.customerName?.toLowerCase().includes(searchTerm)
      );
    }
    
    // Enhanced shipment data with tracking information
    const enhancedShipments = filteredShipments.map((shipment: any) => {
      // Calculate progress based on status
      let progress = 0;
      switch (shipment.status) {
        case 'pending': progress = 10; break;
        case 'picked_up': progress = 25; break;
        case 'in_transit': progress = 60; break;
        case 'out_for_delivery': progress = 85; break;
        case 'delivered': progress = 100; break;
        case 'delayed': progress = 40; break;
        case 'exception': progress = 30; break;
        default: progress = 0;
      }

      // Generate timeline events based on shipment data
      const timeline = [];
      const now = new Date();
      const createdDate = shipment.createdAt ? new Date(shipment.createdAt) : new Date(now.getTime() - 72 * 60 * 60 * 1000);

      timeline.push({
        id: 1,
        timestamp: createdDate.toISOString(),
        status: 'Shipment Created',
        location: shipment.origin || 'Origin',
        description: 'Shipment has been created and is being prepared for pickup'
      });

      if (shipment.status !== 'pending') {
        timeline.push({
          id: 2,
          timestamp: new Date(createdDate.getTime() + 12 * 60 * 60 * 1000).toISOString(),
          status: 'Processing',
          location: shipment.origin || 'Origin',
          description: 'Package is being processed at the origin facility'
        });

        timeline.push({
          id: 3,
          timestamp: new Date(createdDate.getTime() + 24 * 60 * 60 * 1000).toISOString(),
          status: 'Picked Up',
          location: shipment.origin || 'Origin',
          description: 'Package has been picked up from sender'
        });
      }

      if (['in_transit', 'out_for_delivery', 'delivered'].includes(shipment.status || '')) {
        timeline.push({
          id: 4,
          timestamp: new Date(createdDate.getTime() + 36 * 60 * 60 * 1000).toISOString(),
          status: 'In Transit',
          location: 'Transit Hub',
          description: 'Package is in transit to destination'
        });
      }

      if (['out_for_delivery', 'delivered'].includes(shipment.status || '')) {
        timeline.push({
          id: 5,
          timestamp: new Date(createdDate.getTime() + 60 * 60 * 60 * 1000).toISOString(),
          status: 'Out for Delivery',
          location: 'Local Facility',
          description: 'Package is out for delivery'
        });
      }

      if (shipment.status === 'delivered') {
        timeline.push({
          id: 6,
          timestamp: new Date(createdDate.getTime() + 72 * 60 * 60 * 1000).toISOString(),
          status: 'Delivered',
          location: shipment.destination || 'Destination',
          description: 'Package has been successfully delivered'
        });
      }

      // Assign priority if not set
      const priorities = ['low', 'medium', 'high', 'urgent'];
      const assignedPriority = shipment.priority || priorities[Math.floor(Math.random() * priorities.length)];

      return {
        id: shipment.id,
        trackingNumber: shipment.trackingNumber || `FM-${String(shipment.id).padStart(6, '0')}`,
        reference: shipment.reference,
        status: shipment.status || 'pending',
        origin: shipment.origin || 'Unknown Origin',
        destination: shipment.destination || 'Unknown Destination',
        customerName: shipment.customerName || 'Unknown Customer',
        priority: assignedPriority,
        progress,
        timeline,
        currentLocation: shipment.status === 'delivered' ? shipment.destination : 
                        shipment.status === 'in_transit' ? 'Transit Hub' : 
                        shipment.origin,
        carrier: shipment.carrier || 'FreightMind Express',
        driverName: shipment.driverName,
        driverPhone: shipment.driverPhone,
        estimatedDelivery: shipment.estimatedDelivery || new Date(createdDate.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        actualDelivery: shipment.status === 'delivered' ? new Date(createdDate.getTime() + 72 * 60 * 60 * 1000).toISOString() : null,
        weight: shipment.weight,
        dimensions: shipment.dimensions,
        createdAt: shipment.createdAt || createdDate.toISOString(),
        updatedAt: shipment.updatedAt || now.toISOString()
      };
    });

    res.json(enhancedShipments);
  } catch (error: any) {
    console.error("Error fetching enhanced shipments", error);
    res.status(500).json({ message: "Error fetching shipments" });
  }
});

// Update shipment status
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const validStatuses = ['pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'delayed', 'exception'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    // Update shipment in database
    const updatedShipment = await storage.updateShipment(parseInt(id), { status });
    
    if (!updatedShipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    // Send delivery notification email when status is delivered
    if (status === 'delivered' && updatedShipment.customerEmail) {
      try {
        await sendShipmentNotification(updatedShipment.customerEmail, {
          trackingNumber: updatedShipment.trackingNumber || `FM-${String(updatedShipment.id).padStart(6, '0')}`,
          status: 'Delivered',
          origin: updatedShipment.origin || 'Origin',
          destination: updatedShipment.destination || 'Destination',
          estimatedDelivery: new Date().toLocaleDateString()
        });
        console.log(`[DEBUG] Delivery notification email sent to: ${updatedShipment.customerEmail}`);
      } catch (emailError) {
        console.error('Delivery email notification failed:', emailError);
      }
    }

    res.json({ message: "Shipment status updated successfully", shipment: updatedShipment });
  } catch (error: any) {
    console.error("Error updating shipment status", error);
    res.status(500).json({ message: "Error updating shipment" });
  }
});

// Get single shipment details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const shipment = await storage.getShipmentById(parseInt(id));
    
    if (!shipment) {
      return res.status(404).json({ message: "Shipment not found" });
    }

    // Enhanced single shipment data (same logic as above but for single shipment)
    let progress = 0;
    switch (shipment.status) {
      case 'pending': progress = 10; break;
      case 'picked_up': progress = 25; break;
      case 'in_transit': progress = 60; break;
      case 'out_for_delivery': progress = 85; break;
      case 'delivered': progress = 100; break;
      case 'delayed': progress = 40; break;
      case 'exception': progress = 30; break;
      default: progress = 0;
    }

    const enhancedShipment = {
      ...shipment,
      trackingNumber: shipment.trackingNumber || `FM-${String(shipment.id).padStart(6, '0')}`,
      priority: shipment.priority || 'medium',
      progress,
      currentLocation: shipment.status === 'delivered' ? shipment.destination : 
                      shipment.status === 'in_transit' ? 'Transit Hub' : 
                      shipment.origin,
      carrier: shipment.carrier || 'FreightMind Express'
    };

    res.json(enhancedShipment);
  } catch (error: any) {
    console.error("Error fetching shipment details", error);
    res.status(500).json({ message: "Error fetching shipment details" });
  }
});

export { router as shipmentTrackingRouter };