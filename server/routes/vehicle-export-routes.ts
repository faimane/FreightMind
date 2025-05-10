import { Router } from 'express';
import { z } from 'zod';
import { 
  getAllVehicleLocations, 
  getVehicleLocationData,
  generateCSVExport, 
  generateJSONExport
} from '../services/vehicle-location-export-new';
import {
  generateEnhancedKMLExport as generateKMLExport,
  generateEnhancedHTMLMapExport as generateHTMLMapExport
} from '../services/vehicle-location-export-enhanced-new';

const router = Router();

// Schema for export format validation
const exportFormatSchema = z.enum(['csv', 'json', 'kml', 'html']);

// Middleware to verify admin permissions
const verifyAdminRole = (req: any, res: any, next: any) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin privileges required' });
  }
  
  next();
};

// Get all vehicles with their location data (admin only)
router.get('/api/vehicles/locations', verifyAdminRole, async (req, res) => {
  try {
    const carrierId = req.query.carrierId ? parseInt(req.query.carrierId as string) : undefined;
    const locations = await getAllVehicleLocations(carrierId);
    
    return res.status(200).json({ locations });
  } catch (error) {
    console.error('Error fetching vehicle locations:', error);
    return res.status(500).json({ error: 'Failed to fetch vehicle locations' });
  }
});

// Get a specific vehicle's location data (admin only)
router.get('/api/vehicles/:id/location', verifyAdminRole, async (req, res) => {
  try {
    const vehicleId = parseInt(req.params.id);
    if (isNaN(vehicleId)) {
      return res.status(400).json({ error: 'Invalid vehicle ID' });
    }
    
    const location = await getVehicleLocationData(vehicleId);
    if (!location) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }
    
    return res.status(200).json({ location });
  } catch (error) {
    console.error('Error fetching vehicle location:', error);
    return res.status(500).json({ error: 'Failed to fetch vehicle location' });
  }
});

// Export vehicles location data in various formats (admin only)
router.get('/api/vehicles/export/:format', verifyAdminRole, async (req, res) => {
  try {
    // Validate export format
    const formatResult = exportFormatSchema.safeParse(req.params.format);
    if (!formatResult.success) {
      return res.status(400).json({ 
        error: 'Invalid export format', 
        validFormats: ['csv', 'json', 'kml', 'html'] 
      });
    }

    // Get format from validated result
    const format = formatResult.data;
    
    // Get filter parameters
    const carrierId = req.query.carrierId ? parseInt(req.query.carrierId as string) : undefined;
    const vehicleId = req.query.vehicleId ? parseInt(req.query.vehicleId as string) : undefined;
    
    // Get data based on filter
    let locationData;
    if (vehicleId) {
      const singleVehicle = await getVehicleLocationData(vehicleId);
      locationData = singleVehicle ? [singleVehicle] : [];
    } else {
      locationData = await getAllVehicleLocations(carrierId);
    }

    // No data to export
    if (!locationData || locationData.length === 0) {
      return res.status(404).json({ error: 'No vehicle location data available to export' });
    }

    // Generate the export based on the requested format
    let exportData;
    let contentType;
    let filename;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    
    switch (format) {
      case 'csv':
        exportData = generateCSVExport(locationData);
        contentType = 'text/csv';
        filename = `vehicle-locations-${timestamp}.csv`;
        break;
        
      case 'json':
        exportData = generateJSONExport(locationData);
        contentType = 'application/json';
        filename = `vehicle-locations-${timestamp}.json`;
        break;
        
      case 'kml':
        exportData = generateKMLExport(locationData);
        contentType = 'application/vnd.google-earth.kml+xml';
        filename = `vehicle-locations-${timestamp}.kml`;
        break;
        
      case 'html':
        exportData = generateHTMLMapExport(locationData);
        contentType = 'text/html';
        filename = `vehicle-locations-map-${timestamp}.html`;
        break;
    }

    // Set appropriate headers for file download
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    
    // Send the export data
    return res.send(exportData);
  } catch (error) {
    console.error('Error generating vehicle location export:', error);
    return res.status(500).json({ error: 'Failed to generate export' });
  }
});

export default router;