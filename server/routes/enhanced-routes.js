// Enhanced Route Controller for FreightMind
// Integrates the new enhanced route service with existing API endpoints

import { Router } from 'express';
import { routeService } from '../services/enhanced-route-service.js';
import { EMAIL_TEST_DATA, ROUTE_TEST_DATA, getRouteTestData } from '../services/test-data.js';
import { sendMail } from '../services/mailer.js';
import { logger } from '../middleware/logger.js';

const router = Router();

/**
 * POST /api/routes/optimize
 * Get optimized route with advanced segmentation
 */
router.post('/routes/optimize', async (req, res) => {
  try {
    logger.info('[EnhancedRoutes] Route optimization requested', {
      origin: req.body.origin,
      destination: req.body.destination,
      shipmentType: req.body.shipmentType
    });

    // Validate request
    if (!req.body.origin || !req.body.destination) {
      return res.status(400).json({
        error: 'Origin and destination are required'
      });
    }

    // Get optimized route
    const result = await routeService.getSegmentedRoute(req.body);

    logger.info('[EnhancedRoutes] Route optimization completed', {
      success: result.success,
      segmentCount: result.segments?.length,
      totalDistance: result.totalDistance,
      confidenceScore: result.confidenceScore
    });

    res.json(result);

  } catch (error) {
    logger.error('[EnhancedRoutes] Route optimization failed', {
      error: error.message,
      stack: error.stack
    });

    res.status(500).json({
      error: 'Route optimization failed',
      message: error.message,
      fallback: {
        recommendation: 'Please use standard navigation and verify route manually',
        warning: 'Advanced optimization is temporarily unavailable'
      }
    });
  }
});

/**
 * GET /api/routes/test
 * Test route optimization with sample data
 */
router.get('/routes/test', async (req, res) => {
  try {
    const testType = req.query.type || 'simpleRoute';
    const testData = getRouteTestData(testType);

    logger.info('[EnhancedRoutes] Running route test', { testType });

    const result = await routeService.getSegmentedRoute(testData);
    
    res.json({
      testType,
      testData,
      result
    });

  } catch (error) {
    logger.error('[EnhancedRoutes] Route test failed', { error: error.message });
    
    res.status(500).json({
      error: 'Route test failed',
      message: error.message
    });
  }
});

/**
 * POST /api/routes/analyze
 * Analyze existing route for optimization opportunities
 */
router.post('/routes/analyze', async (req, res) => {
  try {
    const { waypoints, shipmentData } = req.body;
    
    if (!waypoints || waypoints.length < 2) {
      return res.status(400).json({
        error: 'At least origin and destination waypoints required'
      });
    }

    // Convert waypoints to route request
    const routeRequest = {
      origin: waypoints[0],
      destination: waypoints[waypoints.length - 1],
      ...shipmentData
    };

    const analysis = await routeService.getSegmentedRoute(routeRequest);
    
    // Generate improvement suggestions
    const improvements = analysis.segments
      .filter(segment => segment.scores.overall < 70)
      .map(segment => ({
        segmentId: segment.id,
        currentScore: segment.scores.overall,
        issues: segment.riskFactors,
        suggestions: segment.optimizations
      }));

    res.json({
      analysis,
      improvements,
      overallScore: analysis.confidenceScore,
      recommendation: improvements.length > 0 
        ? 'Route has optimization opportunities'
        : 'Route is well-optimized'
    });

  } catch (error) {
    logger.error('[EnhancedRoutes] Route analysis failed', { error: error.message });
    
    res.status(500).json({
      error: 'Route analysis failed',
      message: error.message
    });
  }
});

/**
 * POST /api/test/email
 * Test email functionality with sample data
 */
router.post('/test/email', async (req, res) => {
  try {
    const { templateName, to, customData } = req.body;
    
    if (!templateName || !to) {
      return res.status(400).json({
        error: 'templateName and to email are required'
      });
    }

    // Get test data for the template
    const testData = EMAIL_TEST_DATA[templateName];
    if (!testData) {
      return res.status(400).json({
        error: `Unknown template: ${templateName}`,
        availableTemplates: Object.keys(EMAIL_TEST_DATA)
      });
    }

    // Merge custom data if provided
    const emailData = {
      ...testData.templateData,
      ...customData
    };

    logger.info('[EnhancedRoutes] Testing email', { templateName, to });

    // Send test email
    const result = await sendMail(to, 'Test Email', emailData, {
      templateName: templateName
    });

    res.json({
      success: result.success,
      templateName,
      to,
      messageId: result.messageId,
      testMode: result.testMode || false,
      emailData: emailData
    });

  } catch (error) {
    logger.error('[EnhancedRoutes] Email test failed', { error: error.message });
    
    res.status(500).json({
      error: 'Email test failed',
      message: error.message
    });
  }
});

/**
 * GET /api/test/email/templates
 * List available email templates
 */
router.get('/test/email/templates', (req, res) => {
  const templates = Object.keys(EMAIL_TEST_DATA).map(key => ({
    name: key,
    description: getTemplateDescription(key),
    sampleData: EMAIL_TEST_DATA[key].templateData
  }));

  res.json({ templates });
});

/**
 * GET /api/test/route/samples
 * List available route test samples
 */
router.get('/test/route/samples', (req, res) => {
  const samples = Object.keys(ROUTE_TEST_DATA).map(key => ({
    name: key,
    description: getRouteDescription(key),
    sampleData: ROUTE_TEST_DATA[key]
  }));

  res.json({ samples });
});

/**
 * GET /api/routes/health
 * Health check for route services
 */
router.get('/routes/health', async (req, res) => {
  const health = {
    status: 'healthy',
    services: {
      anthropic: !!process.env.ANTHROPIC_API_KEY,
      googleMaps: !!process.env.GOOGLE_MAPS_API_KEY,
      weather: !!process.env.OPENWEATHER_API_KEY,
      postmark: !!process.env.POSTMARK_SERVER_TOKEN
    },
    timestamp: new Date().toISOString()
  };

  const unhealthyServices = Object.entries(health.services)
    .filter(([, status]) => !status)
    .map(([service]) => service);

  if (unhealthyServices.length > 0) {
    health.status = 'degraded';
    health.warnings = unhealthyServices.map(service => `${service} API key not configured`);
  }

  res.json(health);
});

// Helper functions
function getTemplateDescription(templateName) {
  const descriptions = {
    proposalAccepted: 'Email sent to carriers when their shipping proposal is accepted',
    shipmentCreated: 'Email sent to customers when a new shipment is created',
    paymentConfirmation: 'Email sent after successful payment processing',
    invoiceGenerated: 'Email sent when a new invoice is generated'
  };
  return descriptions[templateName] || 'No description available';
}

function getRouteDescription(routeName) {
  const descriptions = {
    simpleRoute: 'Basic cross-country route (NY to LA)',
    complexRoute: 'Complex route with special requirements (Seattle to Miami)',
    internationalRoute: 'International air freight route (NY to London)',
    budgetRoute: 'Regional budget-optimized route (Dallas to Houston)'
  };
  return descriptions[routeName] || 'No description available';
}

export default router;