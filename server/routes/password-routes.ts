import { Router, Request, Response } from 'express';
import { createPasswordReset, resetPassword, changePassword } from '../services/password-service';
import { isAuthenticated } from '../middleware/auth';
import { z } from 'zod';
import { logger } from '../middleware/logger';

const router = Router();

// Schema for password reset request
const resetRequestSchema = z.object({
  email: z.string().email("Invalid email address")
});

// Schema for password reset confirmation
const resetConfirmSchema = z.object({
  token: z.string().min(1, "Token is required"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

// Schema for password change
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters")
});

/**
 * @swagger
 * /api/password/forgot:
 *   post:
 *     summary: Request password reset
 *     description: Send a password reset email to the user
 *     tags: [Password]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Password reset email sent successfully
 *       400:
 *         description: Invalid request data
 *       500:
 *         description: Server error
 */
router.post('/forgot', async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validatedData = resetRequestSchema.parse(req.body);
    
    // Create password reset
    const success = await createPasswordReset(validatedData.email);
    
    // Always return success for security reasons, even if the email doesn't exist
    return res.status(200).json({
      message: "If your email address is registered with us, you will receive a password reset link shortly"
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        message: "Invalid request data", 
        errors: error.errors 
      });
    }
    
    logger.error(`Error requesting password reset: ${error.message}`, {
      service: 'api-routes',
      endpoint: '/password/forgot',
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ 
      message: "Server error while requesting password reset" 
    });
  }
});

/**
 * @swagger
 * /api/password/reset:
 *   post:
 *     summary: Reset password
 *     description: Reset password using the token from the email
 *     tags: [Password]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *               - password
 *             properties:
 *               token:
 *                 type: string
 *               password:
 *                 type: string
 *                 minLength: 6
 *     responses:
 *       200:
 *         description: Password reset successfully
 *       400:
 *         description: Invalid request data
 *       404:
 *         description: Invalid or expired token
 *       500:
 *         description: Server error
 */
router.post('/reset', async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validatedData = resetConfirmSchema.parse(req.body);
    
    // Reset password
    const success = await resetPassword(validatedData.token, validatedData.password);
    
    if (!success) {
      return res.status(404).json({ 
        message: "Invalid or expired password reset token" 
      });
    }
    
    return res.status(200).json({
      message: "Password reset successfully"
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        message: "Invalid request data", 
        errors: error.errors 
      });
    }
    
    logger.error(`Error resetting password: ${error.message}`, {
      service: 'api-routes',
      endpoint: '/password/reset',
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ 
      message: "Server error while resetting password" 
    });
  }
});

/**
 * @swagger
 * /api/password/change:
 *   post:
 *     summary: Change password
 *     description: Change password for authenticated user
 *     tags: [Password]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentPassword
 *               - newPassword
 *             properties:
 *               currentPassword:
 *                 type: string
 *               newPassword:
 *                 type: string
 *                 minLength: 6
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Unauthorized or invalid current password
 *       500:
 *         description: Server error
 */
router.post('/change', isAuthenticated, async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validatedData = changePasswordSchema.parse(req.body);
    
    // Change password
    const success = await changePassword(
      req.user!.id,
      validatedData.currentPassword,
      validatedData.newPassword
    );
    
    if (!success) {
      return res.status(401).json({ 
        message: "Invalid current password" 
      });
    }
    
    return res.status(200).json({
      message: "Password changed successfully"
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        message: "Invalid request data", 
        errors: error.errors 
      });
    }
    
    logger.error(`Error changing password: ${error.message}`, {
      service: 'api-routes',
      endpoint: '/password/change',
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ 
      message: "Server error while changing password" 
    });
  }
});

export default router;