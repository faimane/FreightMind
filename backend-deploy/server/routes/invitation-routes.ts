import { Router, Request, Response } from 'express';
import { createInvitation, verifyInvitationToken, markInvitationAsUsed, suggestUsername } from '../services/invitation-service';
import { checkAdmin, isAuthenticated } from '../middleware/auth';
import { z } from 'zod';
import { logger } from '../middleware/logger';

const router = Router();

// Schema for invitation request validation
const invitationSchema = z.object({
  email: z.string().email("Invalid email address"),
  role: z.enum(['admin', 'warehouse_staff', 'driver', 'user'], {
    errorMap: () => ({ message: "Role must be one of: admin, warehouse_staff, driver, user" })
  })
});

/**
 * @swagger
 * /api/invitations:
 *   post:
 *     summary: Send an invitation to a new user
 *     description: Create a new invitation and send an email to the invited user
 *     tags: [Invitations]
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
 *               - role
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               role:
 *                 type: string
 *                 enum: [admin, warehouse_staff, driver, user]
 *     responses:
 *       201:
 *         description: Invitation created successfully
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
    const validatedData = invitationSchema.parse(req.body);
    
    // Create invitation
    const invitation = await createInvitation(
      validatedData.email,
      validatedData.role,
      req.user?.id
    );
    
    if (!invitation) {
      return res.status(500).json({ 
        message: "Failed to create invitation" 
      });
    }
    
    return res.status(201).json({
      message: "Invitation sent successfully",
      invitation: {
        email: invitation.email,
        role: invitation.role,
        expires: invitation.expires
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        message: "Invalid request data", 
        errors: error.errors 
      });
    }
    
    logger.error(`Error creating invitation: ${error.message}`, {
      service: 'api-routes',
      endpoint: '/invitations',
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ 
      message: "Server error while creating invitation" 
    });
  }
});

/**
 * @swagger
 * /api/invitations/verify:
 *   post:
 *     summary: Verify an invitation token
 *     description: Verify the validity of an invitation token
 *     tags: [Invitations]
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
 *         description: Invitation token is valid
 *       400:
 *         description: Invalid request data
 *       404:
 *         description: Invitation token not found or expired
 *       500:
 *         description: Server error
 */
router.post('/verify', async (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    
    if (!token || typeof token !== 'string') {
      return res.status(400).json({ 
        message: "Token is required" 
      });
    }
    
    const invitation = await verifyInvitationToken(token);
    
    if (!invitation) {
      return res.status(404).json({ 
        message: "Invalid or expired invitation token" 
      });
    }
    
    // Generate a suggested username based on the email
    const suggestedUsername = await suggestUsername(invitation.email);
    
    return res.status(200).json({
      message: "Invitation is valid",
      invitation: {
        email: invitation.email,
        role: invitation.role,
        token: invitation.invitationToken,
        expires: invitation.expires,
        suggestedUsername
      }
    });
  } catch (error: any) {
    logger.error(`Error verifying invitation token: ${error.message}`, {
      service: 'api-routes',
      endpoint: '/invitations/verify',
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({ 
      message: "Server error while verifying invitation" 
    });
  }
});

export default router;