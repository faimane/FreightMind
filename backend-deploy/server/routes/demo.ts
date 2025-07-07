import { Router } from 'express';
import { z } from 'zod';
import { sendWelcomeEmail } from '../services/email';
import logger from '../services/logger';

const router = Router();

/**
 * Schema for validating welcome email request data
 */
const welcomeEmailSchema = z.object({
  email: z.string().email("Valid email is required"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  role: z.enum(["admin", "warehouse_staff", "driver", "user"])
});

/**
 * Sends a welcome email to newly created users (demo only)
 */
router.post('/send-welcome-email', async (req, res) => {
  try {
    // Validate request data
    const data = welcomeEmailSchema.parse(req.body);
    
    logger.info("Sending welcome email", { 
      email: data.email,
      username: data.username
    });
    
    // Send the welcome email
    const emailSent = await sendWelcomeEmail(
      data.email,
      data.username,
      data.fullName,
      data.role
    );
    
    // Log Mailgun configuration for debugging
    console.log(`[DEBUG] Email Configuration for welcome email:`);
    console.log(`[DEBUG] Domain: ${process.env.MAILGUN_DOMAIN}`);
    console.log(`[DEBUG] From Email: noreply@${process.env.MAILGUN_DOMAIN}`);
    console.log(`[DEBUG] API Key exists: ${!!process.env.MAILGUN_API_KEY}`);
    
    if (emailSent) {
      logger.info("Welcome email sent successfully", { 
        email: data.email,
        username: data.username
      });
      
      return res.status(200).json({ 
        success: true, 
        message: "Welcome email sent successfully",
        note: "If you don't see the email, please check your spam folder or verify that the Mailgun domain is properly configured. Emails sent from sandbox domains require authorized recipients."
      });
    } else {
      logger.warn("Failed to send welcome email", { 
        email: data.email,
        username: data.username
      });
      
      return res.status(500).json({ 
        success: false, 
        message: "Failed to send welcome email",
        note: "This could be due to unauthorized recipient email in sandbox mode or incorrect Mailgun configuration."
      });
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      logger.warn("Invalid welcome email data", { 
        errors: error.errors
      });
      
      return res.status(400).json({ 
        success: false, 
        message: "Invalid data provided", 
        errors: error.errors
      });
    }
    
    logger.error("Welcome email error", { error });
    
    return res.status(500).json({ 
      success: false, 
      message: "Internal server error" 
    });
  }
});

export default router;