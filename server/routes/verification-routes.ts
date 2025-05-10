import { Router, Request, Response } from 'express';
import { createEmailVerification, verifyToken, createDeviceVerification, verifyDeviceToken } from '../services/verification-service';
import { isAuthenticated } from '../middleware/auth';
import { z } from 'zod';
import { logger } from '../middleware/logger';
import { db } from '../../db';
import { userDevices } from '../../shared/schema';
import { eq } from 'drizzle-orm';

const router = Router();

/**
 * @swagger
 * /api/verification/email:
 *   post:
 *     summary: Send email verification
 *     description: Send a verification email to the user
 *     tags: [Verification]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Verification email sent successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/email', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const email = req.user!.email;
    const username = req.user!.username;
    
    const success = await createEmailVerification(userId, email, username);
    
    if (!success) {
      return res.status(500).json({ 
        message: "Failed to send verification email" 
      });
    }
    
    return res.status(200).json({
      message: "Verification email sent successfully"
    });
  } catch (error: any) {
    logger.error(`Error sending verification email: ${error.message}`, {
      service: 'api-routes',
      endpoint: '/verification/email',
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ 
      message: "Server error while sending verification email" 
    });
  }
});

/**
 * @swagger
 * /api/verification/verify-email:
 *   post:
 *     summary: Verify email token
 *     description: Verify the email verification token
 *     tags: [Verification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Email verified successfully
 *       400:
 *         description: Invalid request data
 *       404:
 *         description: Invalid or expired token
 *       500:
 *         description: Server error
 */
router.post('/verify-email', async (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    
    if (!token || typeof token !== 'string') {
      return res.status(400).json({ 
        message: "Token is required" 
      });
    }
    
    const userId = await verifyToken(token);
    
    if (!userId) {
      return res.status(404).json({ 
        message: "Invalid or expired verification token" 
      });
    }
    
    return res.status(200).json({
      message: "Email verified successfully"
    });
  } catch (error: any) {
    logger.error(`Error verifying email token: ${error.message}`, {
      service: 'api-routes',
      endpoint: '/verification/verify-email',
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ 
      message: "Server error while verifying email" 
    });
  }
});

// Schema for device verification request
const deviceVerificationSchema = z.object({
  deviceId: z.string().min(1, "Device ID is required"),
  deviceName: z.string().min(1, "Device name is required"),
  deviceType: z.string().min(1, "Device type is required"),
  browser: z.string().optional(),
  os: z.string().optional(),
  ipAddress: z.string().optional()
});

/**
 * @swagger
 * /api/verification/device:
 *   post:
 *     summary: Send device verification
 *     description: Send a device verification email to the user
 *     tags: [Verification]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - deviceId
 *               - deviceName
 *               - deviceType
 *             properties:
 *               deviceId:
 *                 type: string
 *               deviceName:
 *                 type: string
 *               deviceType:
 *                 type: string
 *               browser:
 *                 type: string
 *               os:
 *                 type: string
 *               ipAddress:
 *                 type: string
 *     responses:
 *       200:
 *         description: Device verification email sent successfully
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post('/device', isAuthenticated, async (req: Request, res: Response) => {
  try {
    // Validate request body
    const validatedData = deviceVerificationSchema.parse(req.body);
    
    const userId = req.user!.id;
    const email = req.user!.email;
    const username = req.user!.username;
    
    // Format device info for email
    const deviceInfo = `
      Device: ${validatedData.deviceName}
      Type: ${validatedData.deviceType}
      Browser: ${validatedData.browser || 'Unknown'}
      OS: ${validatedData.os || 'Unknown'}
      IP Address: ${validatedData.ipAddress || 'Unknown'}
    `;
    
    const success = await createDeviceVerification(
      userId,
      email,
      username,
      validatedData.deviceId,
      deviceInfo
    );
    
    if (!success) {
      return res.status(500).json({ 
        message: "Failed to send device verification email" 
      });
    }
    
    return res.status(200).json({
      message: "Device verification email sent successfully"
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        message: "Invalid request data", 
        errors: error.errors 
      });
    }
    
    logger.error(`Error sending device verification email: ${error.message}`, {
      service: 'api-routes',
      endpoint: '/verification/device',
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ 
      message: "Server error while sending device verification email" 
    });
  }
});

/**
 * @swagger
 * /api/verification/verify-device:
 *   post:
 *     summary: Verify device token
 *     description: Verify the device verification token
 *     tags: [Verification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Device verified successfully
 *       400:
 *         description: Invalid request data
 *       404:
 *         description: Invalid or expired token
 *       500:
 *         description: Server error
 */
router.post('/verify-device', async (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    
    if (!token || typeof token !== 'string') {
      return res.status(400).json({ 
        message: "Token is required" 
      });
    }
    
    const deviceId = await verifyDeviceToken(token);
    
    if (!deviceId) {
      return res.status(404).json({ 
        message: "Invalid or expired device verification token" 
      });
    }
    
    // Update device to mark it as verified
    await db.update(userDevices)
      .set({ isVerified: true })
      .where(eq(userDevices.deviceId, deviceId));
    
    return res.status(200).json({
      message: "Device verified successfully"
    });
  } catch (error: any) {
    logger.error(`Error verifying device token: ${error.message}`, {
      service: 'api-routes',
      endpoint: '/verification/verify-device',
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ 
      message: "Server error while verifying device" 
    });
  }
});

export default router;