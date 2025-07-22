import { Router } from 'express';

const router = Router();

// Health check endpoint for AWS ALB and monitoring
router.get('/health', async (req, res) => {
  try {
    // Basic health check response
    const healthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: process.env.npm_package_version || '1.0.0'
    };

    // Optional: Add database connectivity check
    if (process.env.DATABASE_URL) {
      try {
        // Import database connection
        const { db } = await import('../../db');
        // Simple query to verify database connectivity
        await db.query.users.findFirst();
        healthStatus.database = 'connected';
      } catch (dbError) {
        healthStatus.database = 'disconnected';
        // Still return 200 for basic health check, log the error
        console.warn('Database health check failed:', dbError);
      }
    }

    res.status(200).json(healthStatus);
  } catch (error) {
    console.error('Health check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

export const healthRouter = router;
export default router;