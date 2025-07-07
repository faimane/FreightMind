import { db } from '../../db';
import {
  socialShareTemplates,
  socialShareHistory,
  shipments,
  shipmentStatusUpdates,
  socialShareTemplateInsertSchema,
  socialShareHistoryInsertSchema,
  InsertSocialShareTemplate,
  InsertSocialShareHistory,
  SocialShareTemplate,
  SocialShareHistory
} from '@shared/schema';
import { eq, and, desc, isNull, asc, ne } from 'drizzle-orm';
import logger from '../services/logger';

/**
 * Service for managing social sharing functionality
 */
export class SocialSharingService {
  /**
   * Get all social share templates, optionally filtered by platform and milestone type
   */
  static async getTemplates(platform?: string, milestoneType?: string): Promise<SocialShareTemplate[]> {
    try {
      // Build where conditions based on provided filters
      const whereConditions = [];
      if (platform) {
        whereConditions.push(eq(socialShareTemplates.platform, platform));
      }
      if (milestoneType) {
        whereConditions.push(eq(socialShareTemplates.milestoneType, milestoneType));
      }
      
      // Use query builder with findMany
      const templates = await db.query.socialShareTemplates.findMany({
        where: whereConditions.length > 0 ? and(...whereConditions) : undefined,
        orderBy: [
          asc(socialShareTemplates.platform),
          asc(socialShareTemplates.milestoneType)
        ]
      });
      
      return templates;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Failed to get social share templates: ${errorMessage}`);
      throw new Error(`Failed to get social share templates: ${errorMessage}`);
    }
  }
  
  /**
   * Get social share template by ID
   */
  static async getTemplateById(id: number): Promise<SocialShareTemplate | null> {
    try {
      const template = await db.query.socialShareTemplates.findFirst({
        where: eq(socialShareTemplates.id, id)
      });
      
      return template || null;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Failed to get social share template by ID: ${errorMessage}`);
      throw new Error(`Failed to get social share template by ID: ${errorMessage}`);
    }
  }
  
  /**
   * Create a new social share template
   */
  static async createTemplate(templateData: InsertSocialShareTemplate): Promise<SocialShareTemplate> {
    try {
      // Validate the template data
      const validatedData = socialShareTemplateInsertSchema.parse(templateData);
      
      // Set as default for platform/milestone type if requested
      if (validatedData.isDefault) {
        // First, remove default flag from any existing templates for same platform/milestone type
        await db.update(socialShareTemplates)
          .set({ isDefault: false })
          .where(
            and(
              eq(socialShareTemplates.platform, validatedData.platform),
              eq(socialShareTemplates.milestoneType, validatedData.milestoneType),
              eq(socialShareTemplates.isDefault, true)
            )
          );
      }
      
      // Insert the new template
      const [newTemplate] = await db.insert(socialShareTemplates)
        .values(validatedData)
        .returning();
      
      return newTemplate;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Failed to create social share template: ${errorMessage}`);
      throw new Error(`Failed to create social share template: ${errorMessage}`);
    }
  }
  
  /**
   * Update an existing social share template
   */
  static async updateTemplate(id: number, templateData: Partial<InsertSocialShareTemplate>): Promise<SocialShareTemplate> {
    try {
      // Get the existing template
      const existingTemplate = await db.query.socialShareTemplates.findFirst({
        where: eq(socialShareTemplates.id, id)
      });
      
      if (!existingTemplate) {
        throw new Error(`Template with ID ${id} not found`);
      }
      
      // Set as default for platform/milestone type if requested
      if (templateData.isDefault) {
        // First, remove default flag from any existing templates for same platform/milestone type
        await db.update(socialShareTemplates)
          .set({ isDefault: false })
          .where(
            and(
              eq(socialShareTemplates.platform, templateData.platform || existingTemplate.platform),
              eq(socialShareTemplates.milestoneType, templateData.milestoneType || existingTemplate.milestoneType),
              eq(socialShareTemplates.isDefault, true),
              ne(socialShareTemplates.id, id)
            )
          );
      }
      
      // Update the template
      const [updatedTemplate] = await db.update(socialShareTemplates)
        .set({
          ...templateData,
          updatedAt: new Date()
        })
        .where(eq(socialShareTemplates.id, id))
        .returning();
      
      return updatedTemplate;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Failed to update social share template: ${errorMessage}`);
      throw new Error(`Failed to update social share template: ${errorMessage}`);
    }
  }
  
  /**
   * Delete a social share template
   */
  static async deleteTemplate(id: number): Promise<boolean> {
    try {
      // Check if template exists
      const existingTemplate = await db.query.socialShareTemplates.findFirst({
        where: eq(socialShareTemplates.id, id)
      });
      
      if (!existingTemplate) {
        throw new Error(`Template with ID ${id} not found`);
      }
      
      // Delete the template
      await db.delete(socialShareTemplates)
        .where(eq(socialShareTemplates.id, id));
      
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Failed to delete social share template: ${errorMessage}`);
      throw new Error(`Failed to delete social share template: ${errorMessage}`);
    }
  }
  
  /**
   * Get the default template for a platform and milestone type
   */
  static async getDefaultTemplate(platform: string, milestoneType: string): Promise<SocialShareTemplate | null> {
    try {
      const template = await db.query.socialShareTemplates.findFirst({
        where: and(
          eq(socialShareTemplates.platform, platform),
          eq(socialShareTemplates.milestoneType, milestoneType),
          eq(socialShareTemplates.isDefault, true)
        )
      });
      
      return template || null;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Failed to get default template: ${errorMessage}`);
      throw new Error(`Failed to get default template: ${errorMessage}`);
    }
  }
  
  /**
   * Process a template by replacing placeholders with actual values
   */
  static async processTemplate(
    templateId: number, 
    shipmentId: number, 
    customPlaceholders: Record<string, string> = {}
  ): Promise<string> {
    try {
      // Get the template
      const template = await db.query.socialShareTemplates.findFirst({
        where: eq(socialShareTemplates.id, templateId)
      });
      
      if (!template) {
        throw new Error(`Template with ID ${templateId} not found`);
      }
      
      // Get the shipment with related data
      const shipment = await db.query.shipments.findFirst({
        where: eq(shipments.id, shipmentId),
        with: {
          originLocation: true,
          destinationLocation: true,
          statusUpdates: {
            orderBy: [desc(shipmentStatusUpdates.createdAt)],
          }
        }
      });
      
      if (!shipment) {
        throw new Error(`Shipment with ID ${shipmentId} not found`);
      }
      
      // Prepare the placeholders
      const placeholders: Record<string, string> = {
        trackingNumber: shipment.trackingNumber || `${shipment.id}`,
        origin: shipment.origin || (shipment.originLocation?.address || 'Unknown Origin'),
        destination: shipment.destination || (shipment.destinationLocation?.address || 'Unknown Destination'),
        status: shipment.status || 'Processing',
        estimatedDelivery: shipment.estimatedDelivery ? new Date(shipment.estimatedDelivery).toLocaleDateString() : 'Unknown',
        currentLocation: shipment.statusUpdates[0]?.location || shipment.origin || 'Unknown',
        ...customPlaceholders
      };
      
      // Replace placeholders in the template
      let processedMessage = template.templateText;
      
      for (const [key, value] of Object.entries(placeholders)) {
        processedMessage = processedMessage.replace(
          new RegExp(`{{${key}}}`, 'g'), 
          value
        );
      }
      
      return processedMessage;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Failed to process template: ${errorMessage}`);
      throw new Error(`Failed to process template: ${errorMessage}`);
    }
  }
  
  /**
   * Create a social share history record
   */
  static async createShareHistory(shareData: InsertSocialShareHistory): Promise<SocialShareHistory> {
    try {
      // Validate the share data
      const validatedData = socialShareHistoryInsertSchema.parse(shareData);
      
      // Insert the share history
      const [newShareHistory] = await db.insert(socialShareHistory)
        .values(validatedData)
        .returning();
      
      return newShareHistory;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Failed to create social share history: ${errorMessage}`);
      throw new Error(`Failed to create social share history: ${errorMessage}`);
    }
  }
  
  /**
   * Get share history for a user
   */
  static async getUserShareHistory(userId: number): Promise<SocialShareHistory[]> {
    try {
      return await db.query.socialShareHistory.findMany({
        where: eq(socialShareHistory.userId, userId),
        with: {
          shipment: true,
          template: true
        },
        orderBy: [desc(socialShareHistory.sharedAt)]
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Failed to get user share history: ${errorMessage}`);
      throw new Error(`Failed to get user share history: ${errorMessage}`);
    }
  }
  
  /**
   * Get share history for a shipment
   */
  static async getShipmentShareHistory(shipmentId: number): Promise<SocialShareHistory[]> {
    try {
      return await db.query.socialShareHistory.findMany({
        where: eq(socialShareHistory.shipmentId, shipmentId),
        with: {
          user: true,
          template: true
        },
        orderBy: [desc(socialShareHistory.sharedAt)]
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Failed to get shipment share history: ${errorMessage}`);
      throw new Error(`Failed to get shipment share history: ${errorMessage}`);
    }
  }

  /**
   * Generate a sharing URL (typically would integrate with actual social platforms)
   * For this demo, we'll just generate a stub URL
   */
  static generateSharingUrl(platform: string, message: string): string {
    // In a real implementation, this would create actual sharing URLs for different platforms
    // For now, we'll just create mock URLs
    const encodedMessage = encodeURIComponent(message);
    
    switch (platform.toLowerCase()) {
      case 'twitter':
        return `https://twitter.com/intent/tweet?text=${encodedMessage}`;
      case 'linkedin':
        return `https://www.linkedin.com/sharing/share-offsite/?url=https://freightmind.com&summary=${encodedMessage}`;
      case 'facebook':
        return `https://www.facebook.com/sharer/sharer.php?u=https://freightmind.com&quote=${encodedMessage}`;
      default:
        return `https://freightmind.com/share?platform=${platform}&message=${encodedMessage}`;
    }
  }
}

export default SocialSharingService;