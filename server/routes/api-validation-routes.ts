import { Express } from "express";
import { apiValidationService } from "../services/api-validation";
import logger from "../services/logger";

export function registerAPIValidationRoutes(app: Express) {
  
  // Get overall API validation status
  app.get("/api/system/validation", (req, res) => {
    try {
      const validation = apiValidationService.validateAPIKeys();
      
      res.json({
        success: true,
        data: validation,
        message: validation.isValid 
          ? "All required API keys configured" 
          : `${validation.summary.requiredMissing} required API keys missing`
      });
    } catch (error) {
      logger.error("Error performing API validation", { error });
      res.status(500).json({
        success: false,
        error: "Failed to validate API configuration"
      });
    }
  });

  // Get validation status for specific service
  app.get("/api/system/validation/:service", (req, res) => {
    try {
      const { service } = req.params;
      const serviceValidation = apiValidationService.getServiceValidation(service);
      const errorMessage = apiValidationService.generateUserErrorMessage(service);
      
      res.json({
        success: true,
        data: {
          service,
          ...serviceValidation,
          userMessage: errorMessage
        },
        message: serviceValidation.canOperate 
          ? `${service} service operational` 
          : `${service} service has limitations`
      });
    } catch (error) {
      logger.error("Error validating service", { service: req.params.service, error });
      res.status(500).json({
        success: false,
        error: "Failed to validate service configuration"
      });
    }
  });

  // Get API setup recommendations
  app.get("/api/system/recommendations", (req, res) => {
    try {
      const recommendations = apiValidationService.getAPIRecommendations();
      
      res.json({
        success: true,
        data: recommendations,
        message: "API configuration recommendations generated"
      });
    } catch (error) {
      logger.error("Error generating recommendations", { error });
      res.status(500).json({
        success: false,
        error: "Failed to generate recommendations"
      });
    }
  });

  // Perform comprehensive health check
  app.get("/api/system/health", async (req, res) => {
    try {
      const healthCheck = await apiValidationService.performHealthCheck();
      
      const statusCode = healthCheck.status === 'critical' ? 503 : 
                        healthCheck.status === 'degraded' ? 206 : 200;
      
      res.status(statusCode).json({
        success: healthCheck.status !== 'critical',
        data: healthCheck,
        message: `System status: ${healthCheck.status}`
      });
    } catch (error) {
      logger.error("Error performing health check", { error });
      res.status(500).json({
        success: false,
        error: "Health check failed",
        data: {
          status: 'critical',
          details: []
        }
      });
    }
  });

  // Get environment configuration status (non-sensitive)
  app.get("/api/system/environment", (req, res) => {
    try {
      const validation = apiValidationService.validateAPIKeys();
      
      // Create safe environment overview without exposing actual keys
      const environmentStatus = {
        nodeEnv: process.env.NODE_ENV || 'development',
        platform: process.platform,
        nodeVersion: process.version,
        configuredServices: validation.allKeys
          .filter(key => key.available)
          .map(key => ({
            service: key.name,
            status: 'configured',
            description: key.description
          })),
        missingServices: validation.allKeys
          .filter(key => !key.available)
          .map(key => ({
            service: key.name,
            status: key.required ? 'required' : 'optional',
            description: key.description,
            fallbackAvailable: key.fallbackAvailable
          })),
        summary: validation.summary
      };
      
      res.json({
        success: true,
        data: environmentStatus,
        message: "Environment configuration retrieved"
      });
    } catch (error) {
      logger.error("Error retrieving environment status", { error });
      res.status(500).json({
        success: false,
        error: "Failed to retrieve environment status"
      });
    }
  });

  // Admin endpoint to trigger API validation refresh
  app.post("/api/system/validation/refresh", (req, res) => {
    try {
      const validation = apiValidationService.validateAPIKeys();
      
      logger.info("API validation manually refreshed", {
        triggeredBy: req.ip,
        availableKeys: validation.summary.availableKeys,
        missingRequired: validation.summary.requiredMissing
      });
      
      res.json({
        success: true,
        data: validation,
        message: "API validation refreshed successfully"
      });
    } catch (error) {
      logger.error("Error refreshing API validation", { error });
      res.status(500).json({
        success: false,
        error: "Failed to refresh API validation"
      });
    }
  });

  // Service status dashboard endpoint
  app.get("/api/system/dashboard", async (req, res) => {
    try {
      const [validation, healthCheck] = await Promise.all([
        Promise.resolve(apiValidationService.validateAPIKeys()),
        apiValidationService.performHealthCheck()
      ]);
      
      const dashboard = {
        overallStatus: healthCheck.status,
        apiValidation: {
          isValid: validation.isValid,
          summary: validation.summary,
          requiredMissing: validation.missingRequired.map(k => k.name),
          optionalMissing: validation.missingOptional.map(k => k.name)
        },
        serviceHealth: healthCheck.details,
        recommendations: apiValidationService.getAPIRecommendations(),
        lastChecked: new Date().toISOString()
      };
      
      res.json({
        success: true,
        data: dashboard,
        message: `System dashboard - Status: ${healthCheck.status}`
      });
    } catch (error) {
      logger.error("Error generating system dashboard", { error });
      res.status(500).json({
        success: false,
        error: "Failed to generate system dashboard"
      });
    }
  });
}