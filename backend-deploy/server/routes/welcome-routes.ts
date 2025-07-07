import { Router, Request, Response } from 'express';
import { sendWelcomeEmail } from '../services/email-service';
import { checkAdmin, isAuthenticated } from '../middleware/auth';
import { z } from 'zod';
import { logger } from '../middleware/logger';

const router = Router();

// Schema for welcome email request
const welcomeEmailSchema = z.object({
  email: z.string().email("Invalid email address"),
  username: z.string().min(1, "Username is required"),
  fullName: z.string().optional()
});

/**
 * @swagger
 * /api/welcome:
 *   post:
 *     summary: Send welcome email
 *     description: Send a welcome email to a user (admin only)
 *     tags: [Email]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - username
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               username:
 *                 type: string
 *               fullName:
 *                 type: string
 *     responses:
 *       200:
 *         description: Welcome email sent successfully
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - user does not have admin rights
 *       500:
 *         description: Server error
 */
router.post('/', isAuthenticated, checkAdmin, async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validatedData = welcomeEmailSchema.parse(req.body);
    
    // Send welcome email
    const success = await sendWelcomeEmail(
      validatedData.email,
      validatedData.username,
      validatedData.fullName
    );
    
    if (!success) {
      return res.status(500).json({ 
        message: "Failed to send welcome email" 
      });
    }
    
    return res.status(200).json({
      message: "Welcome email sent successfully"
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        message: "Invalid request data", 
        errors: error.errors 
      });
    }
    
    logger.error(`Error sending welcome email: ${error.message}`, {
      service: 'api-routes',
      endpoint: '/welcome',
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ 
      message: "Server error while sending welcome email" 
    });
  }
});

// Demo endpoint for testing
/**
 * @swagger
 * /api/welcome/demo:
 *   post:
 *     summary: Send a test welcome email
 *     description: Send a test welcome email (for demonstration purposes)
 *     tags: [Email]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - username
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               username:
 *                 type: string
 *               fullName:
 *                 type: string
 *     responses:
 *       200:
 *         description: Welcome email sent successfully
 *       400:
 *         description: Invalid request data
 *       500:
 *         description: Server error
 */
router.post('/demo', async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validatedData = welcomeEmailSchema.parse(req.body);
    
    // Check if we're in a development environment
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({
        message: "Demo endpoint is only available in development mode"
      });
    }
    
    // Send welcome email
    const success = await sendWelcomeEmail(
      validatedData.email,
      validatedData.username,
      validatedData.fullName
    );
    
    if (!success) {
      return res.status(500).json({ 
        message: "Failed to send welcome email",
        note: "If using Mailgun in sandbox mode, make sure the recipient email is authorized in your Mailgun settings."
      });
    }
    
    return res.status(200).json({
      message: "Demo welcome email sent successfully",
      note: "This is a test email sent via Mailgun. In sandbox mode, delivery may be restricted to authorized recipients."
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        message: "Invalid request data", 
        errors: error.errors 
      });
    }
    
    logger.error(`Error sending demo welcome email: ${error.message}`, {
      service: 'api-routes',
      endpoint: '/welcome/demo',
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ 
      message: "Server error while sending demo welcome email" 
    });
  }
});

export default router;