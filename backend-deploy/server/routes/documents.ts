/**
 * Document generation API routes for FreightMind
 */

import { Router } from 'express';
import { z } from 'zod';
import { documentDataService } from '../utils/pdfGenerator/dataService';
import { pdfGenerator } from '../utils/pdfGenerator/pdfGenerator';
import { DocumentType } from '../utils/pdfGenerator/documentTypes';

const router = Router();

// Validation schemas
const generateDocumentSchema = z.object({
  shipmentId: z.number().positive(),
  documentType: z.enum([
    'bill_of_lading',
    'commercial_invoice', 
    'packing_list',
    'freight_invoice',
    'delivery_order',
    'proof_of_delivery',
    'air_waybill',
    'sea_waybill',
    'road_transport_cmr'
  ]),
  language: z.string().default('en'),
  customData: z.object({
    shipper: z.object({
      name: z.string().optional(),
      address: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().optional(),
      contactPerson: z.string().optional()
    }).optional(),
    consignee: z.object({
      name: z.string().optional(),
      address: z.string().optional(), 
      phone: z.string().optional(),
      email: z.string().optional(),
      contactPerson: z.string().optional()
    }).optional(),
    terms: z.object({
      paymentTerms: z.string().optional(),
      freightTerms: z.string().optional(),
      specialInstructions: z.string().optional()
    }).optional()
  }).optional()
});

/**
 * Generate PDF document
 * POST /api/documents/generate
 */
router.post('/generate', async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const validatedData = generateDocumentSchema.parse(req.body);
    const userId = req.user!.id;

    // Fetch document data from database
    let documentData = await documentDataService.getDocumentData(
      validatedData.shipmentId,
      validatedData.documentType as DocumentType,
      validatedData.language,
      userId
    );

    // Apply custom data overrides if provided
    if (validatedData.customData) {
      if (validatedData.customData.shipper) {
        documentData.shipper = { ...documentData.shipper, ...validatedData.customData.shipper };
      }
      if (validatedData.customData.consignee) {
        documentData.consignee = { ...documentData.consignee, ...validatedData.customData.consignee };
      }
      if (validatedData.customData.terms) {
        documentData.terms = { ...documentData.terms, ...validatedData.customData.terms };
      }
    }

    // Generate PDF
    const pdfBuffer = await pdfGenerator.generateDocument(documentData);

    // Save document generation record
    await documentDataService.saveDocumentRecord(
      validatedData.shipmentId,
      validatedData.documentType as DocumentType,
      documentData.documentId,
      userId,
      'final'
    );

    // Set response headers for PDF download
    const filename = `${validatedData.documentType}_${documentData.documentId}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    // Send PDF
    res.send(pdfBuffer);

  } catch (error) {
    console.error('Document generation error:', error);
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        message: 'Invalid request data',
        errors: error.errors 
      });
    }

    res.status(500).json({ 
      message: 'Failed to generate document',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Preview document data (without generating PDF)
 * POST /api/documents/preview
 */
router.post('/preview', async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const validatedData = generateDocumentSchema.parse(req.body);
    const userId = req.user!.id;

    // Fetch document data
    const documentData = await documentDataService.getDocumentData(
      validatedData.shipmentId,
      validatedData.documentType as DocumentType,
      validatedData.language,
      userId
    );

    // Apply custom data overrides if provided
    if (validatedData.customData) {
      if (validatedData.customData.shipper) {
        documentData.shipper = { ...documentData.shipper, ...validatedData.customData.shipper };
      }
      if (validatedData.customData.consignee) {
        documentData.consignee = { ...documentData.consignee, ...validatedData.customData.consignee };
      }
      if (validatedData.customData.terms) {
        documentData.terms = { ...documentData.terms, ...validatedData.customData.terms };
      }
    }

    // Return document data for preview
    res.json({
      success: true,
      documentData: {
        documentId: documentData.documentId,
        documentType: documentData.documentType,
        issueDate: documentData.issueDate,
        language: documentData.language,
        shipment: documentData.shipment,
        shipper: documentData.shipper,
        consignee: documentData.consignee,
        carrier: documentData.carrier,
        driver: documentData.driver,
        vehicle: documentData.vehicle,
        cargo: documentData.cargo,
        charges: documentData.charges,
        terms: documentData.terms
      }
    });

  } catch (error) {
    console.error('Document preview error:', error);
    
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        message: 'Invalid request data',
        errors: error.errors 
      });
    }

    res.status(500).json({ 
      message: 'Failed to preview document',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Get available document types for a shipment
 * GET /api/documents/types/:shipmentId
 */
router.get('/types/:shipmentId', async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const shipmentId = parseInt(req.params.shipmentId);
    
    if (isNaN(shipmentId)) {
      return res.status(400).json({ message: 'Invalid shipment ID' });
    }

    // Get shipment data to determine available document types
    const shipmentData = await documentDataService.getDocumentData(
      shipmentId,
      'bill_of_lading', // Default type for data fetching
      'en',
      req.user!.id
    );

    // Determine available document types based on transport mode
    const transportMode = shipmentData.shipment.transportMode;
    const availableTypes = [];

    // Common documents for all transport modes
    availableTypes.push(
      { type: 'bill_of_lading', name: 'Bill of Lading', description: 'Legal document between shipper and carrier' },
      { type: 'commercial_invoice', name: 'Commercial Invoice', description: 'Invoice for customs and payment' },
      { type: 'packing_list', name: 'Packing List', description: 'Detailed list of package contents' },
      { type: 'freight_invoice', name: 'Freight Invoice', description: 'Invoice for transportation charges' },
      { type: 'delivery_order', name: 'Delivery Order', description: 'Instructions for cargo delivery' },
      { type: 'proof_of_delivery', name: 'Proof of Delivery', description: 'Confirmation of successful delivery' }
    );

    // Transport-specific documents
    if (transportMode === 'air') {
      availableTypes.push({
        type: 'air_waybill',
        name: 'Air Waybill',
        description: 'Air transport document and receipt'
      });
    } else if (transportMode === 'sea') {
      availableTypes.push({
        type: 'sea_waybill',
        name: 'Sea Waybill',
        description: 'Maritime transport document'
      });
    } else if (transportMode === 'road') {
      availableTypes.push({
        type: 'road_transport_cmr',
        name: 'CMR Document',
        description: 'International road transport document'
      });
    }

    res.json({
      success: true,
      shipmentId,
      transportMode,
      availableDocuments: availableTypes
    });

  } catch (error) {
    console.error('Error fetching document types:', error);
    res.status(500).json({
      message: 'Failed to fetch available document types',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Get document history for a shipment
 * GET /api/documents/history/:shipmentId
 */
router.get('/history/:shipmentId', async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const shipmentId = parseInt(req.params.shipmentId);
    
    if (isNaN(shipmentId)) {
      return res.status(400).json({ message: 'Invalid shipment ID' });
    }

    // TODO: Implement document history retrieval from database
    // This would query a documents table to get generation history
    const documentHistory = [
      {
        id: '1',
        documentType: 'bill_of_lading',
        documentId: 'BOL-123-ABC',
        createdAt: new Date(),
        status: 'final',
        createdBy: req.user!.username
      }
    ];

    res.json({
      success: true,
      shipmentId,
      documents: documentHistory
    });

  } catch (error) {
    console.error('Error fetching document history:', error);
    res.status(500).json({
      message: 'Failed to fetch document history',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;