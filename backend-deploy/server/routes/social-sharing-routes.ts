import { Express, Request, Response, NextFunction } from 'express';
import SocialSharingService from '../services/social-sharing';
import logger from '../services/logger';
import { z } from 'zod';
import { 
  socialShareTemplateInsertSchema, 
  socialShareHistoryInsertSchema 
} from '@shared/schema';

// Middleware to check if user is authenticated
const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  next();
};

// Middleware to check if user has admin privileges
const isAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin role required.' });
  }
  
  next();
};

// Setup routes for social sharing
export function setupSocialSharingRoutes(app: Express) {
  const baseRoute = '/api/social-sharing';
  
  // Routes for templates
  
  // Get all templates with optional filters
  app.get(`${baseRoute}/templates`, isAuthenticated, async (req, res) => {
    try {
      const { platform, milestoneType } = req.query;
      const templates = await SocialSharingService.getTemplates(
        platform as string | undefined,
        milestoneType as string | undefined
      );
      
      res.json(templates);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Error fetching templates: ${errorMessage}`);
      res.status(500).json({ message: `Failed to fetch templates: ${errorMessage}` });
    }
  });
  
  // Get template by ID
  app.get(`${baseRoute}/templates/:id`, isAuthenticated, async (req, res) => {
    try {
      const templateId = parseInt(req.params.id);
      if (isNaN(templateId)) {
        return res.status(400).json({ message: 'Invalid template ID' });
      }
      
      const template = await SocialSharingService.getTemplateById(templateId);
      
      if (!template) {
        return res.status(404).json({ message: 'Template not found' });
      }
      
      res.json(template);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Error fetching template: ${errorMessage}`);
      res.status(500).json({ message: `Failed to fetch template: ${errorMessage}` });
    }
  });
  
  // Create a new template (admin only)
  app.post(`${baseRoute}/templates`, isAdmin, async (req, res) => {
    try {
      // Validate request body
      const validatedData = socialShareTemplateInsertSchema.parse(req.body);
      
      // Set created by
      if (req.user) {
        validatedData.createdBy = req.user.id;
      }
      
      const newTemplate = await SocialSharingService.createTemplate(validatedData);
      
      res.status(201).json(newTemplate);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Invalid template data', 
          errors: error.errors 
        });
      }
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Error creating template: ${errorMessage}`);
      res.status(500).json({ message: `Failed to create template: ${errorMessage}` });
    }
  });
  
  // Update a template (admin only)
  app.put(`${baseRoute}/templates/:id`, isAdmin, async (req, res) => {
    try {
      const templateId = parseInt(req.params.id);
      if (isNaN(templateId)) {
        return res.status(400).json({ message: 'Invalid template ID' });
      }
      
      const updatedTemplate = await SocialSharingService.updateTemplate(templateId, req.body);
      
      res.json(updatedTemplate);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: 'Invalid template data', 
          errors: error.errors 
        });
      }
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Error updating template: ${errorMessage}`);
      res.status(500).json({ message: `Failed to update template: ${errorMessage}` });
    }
  });
  
  // Delete a template (admin only)
  app.delete(`${baseRoute}/templates/:id`, isAdmin, async (req, res) => {
    try {
      const templateId = parseInt(req.params.id);
      if (isNaN(templateId)) {
        return res.status(400).json({ message: 'Invalid template ID' });
      }
      
      await SocialSharingService.deleteTemplate(templateId);
      
      res.status(204).end();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Error deleting template: ${errorMessage}`);
      res.status(500).json({ message: `Failed to delete template: ${errorMessage}` });
    }
  });
  
  // Get default template for platform and milestone type
  app.get(`${baseRoute}/templates/default/:platform/:milestoneType`, isAuthenticated, async (req, res) => {
    try {
      const { platform, milestoneType } = req.params;
      
      const template = await SocialSharingService.getDefaultTemplate(platform, milestoneType);
      
      if (!template) {
        return res.status(404).json({ message: 'Default template not found' });
      }
      
      res.json(template);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Error fetching default template: ${errorMessage}`);
      res.status(500).json({ message: `Failed to fetch default template: ${errorMessage}` });
    }
  });
  
  // Process a template for a shipment (preview)
  app.get(`${baseRoute}/process-template/:templateId/:shipmentId`, isAuthenticated, async (req, res) => {
    try {
      const templateId = parseInt(req.params.templateId);
      const shipmentId = parseInt(req.params.shipmentId);
      
      if (isNaN(templateId) || isNaN(shipmentId)) {
        return res.status(400).json({ message: 'Invalid template or shipment ID' });
      }
      
      // Get custom placeholders from query params
      const customPlaceholders: Record<string, string> = {};
      Object.entries(req.query).forEach(([key, value]) => {
        if (typeof value === 'string') {
          customPlaceholders[key] = value;
        }
      });
      
      const processedMessage = await SocialSharingService.processTemplate(
        templateId,
        shipmentId,
        customPlaceholders
      );
      
      res.json({ message: processedMessage });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Error processing template: ${errorMessage}`);
      res.status(500).json({ message: `Failed to process template: ${errorMessage}` });
    }
  });
  
  // Share to social media
  app.post(`${baseRoute}/share`, isAuthenticated, async (req, res) => {
    try {
      const { shipmentId, templateId, platform, milestoneType, customMessage } = req.body;
      
      // Validate required fields
      if (!shipmentId || !platform || !milestoneType) {
        return res.status(400).json({ 
          message: 'Missing required fields: shipmentId, platform, and milestoneType are required' 
        });
      }
      
      // Get the template - either the specified one or the default
      let templateToUse = null;
      if (templateId) {
        templateToUse = await SocialSharingService.getTemplateById(templateId);
      } else {
        templateToUse = await SocialSharingService.getDefaultTemplate(platform, milestoneType);
      }
      
      if (!templateToUse) {
        return res.status(404).json({ message: 'Template not found' });
      }
      
      // Process the template (or use custom message)
      const shareMessage = customMessage || await SocialSharingService.processTemplate(
        templateToUse.id,
        shipmentId
      );
      
      // Generate share URL
      const shareUrl = SocialSharingService.generateSharingUrl(platform, shareMessage);
      
      // Create share history record
      const shareHistory = await SocialSharingService.createShareHistory({
        userId: req.user!.id,
        shipmentId,
        templateId: templateToUse.id,
        platform,
        milestoneType,
        shareMessage,
        shareUrl,
        shareStatus: 'success'
      });
      
      res.status(201).json({
        shareHistory,
        shareUrl
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Error sharing to social media: ${errorMessage}`);
      res.status(500).json({ message: `Failed to share to social media: ${errorMessage}` });
    }
  });
  
  // Get user's share history
  app.get(`${baseRoute}/history`, isAuthenticated, async (req, res) => {
    try {
      const userId = req.user!.id;
      const shareHistory = await SocialSharingService.getUserShareHistory(userId);
      
      res.json(shareHistory);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Error fetching user share history: ${errorMessage}`);
      res.status(500).json({ message: `Failed to fetch user share history: ${errorMessage}` });
    }
  });
  
  // Get shipment's share history
  app.get(`${baseRoute}/history/:shipmentId`, isAuthenticated, async (req, res) => {
    try {
      const shipmentId = parseInt(req.params.shipmentId);
      
      if (isNaN(shipmentId)) {
        return res.status(400).json({ message: 'Invalid shipment ID' });
      }
      
      const shareHistory = await SocialSharingService.getShipmentShareHistory(shipmentId);
      
      res.json(shareHistory);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Error fetching shipment share history: ${errorMessage}`);
      res.status(500).json({ message: `Failed to fetch shipment share history: ${errorMessage}` });
    }
  });
  
  logger.info('[social-sharing] Social sharing routes registered');
}

export default setupSocialSharingRoutes;