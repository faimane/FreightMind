import { db } from "../../db";
import { tokens, users } from "../../shared/schema";
import { eq, and, gt } from "drizzle-orm";
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../middleware/logger';
import { sendPasswordResetEmail } from './email-service';
import { hash, compare } from 'bcryptjs';

/**
 * Generate a reset token
 */
function generateToken(): string {
  return uuidv4();
}

/**
 * Creates a password reset token and sends a reset email
 * 
 * @param email Email address of the user
 * @returns True if successful, false otherwise
 */
export async function createPasswordReset(email: string): Promise<boolean> {
  try {
    // Find user with matching email
    const user = await db.query.users.findFirst({
      where: eq(users.email, email)
    });
    
    if (!user) {
      // For security reasons, we don't want to reveal that the email doesn't exist
      // So we'll log this but still return true
      logger.info(`Password reset requested for non-existent email: ${email}`, {
        service: 'password-service',
        action: 'create-reset',
        status: 'email-not-found'
      });
      return true;
    }
    
    // Create expiration date (1 hour from now)
    const expiresDate = new Date();
    expiresDate.setHours(expiresDate.getHours() + 1);
    
    // Generate reset token
    const token = generateToken();
    
    // Create token record
    const [tokenRecord] = await db.insert(tokens)
      .values({
        userId: user.id,
        token,
        type: 'password_reset',
        expires: expiresDate,
        used: false
      })
      .returning();
    
    if (!tokenRecord) {
      throw new Error('Failed to create password reset token record');
    }
    
    // Send password reset email
    const emailSent = await sendPasswordResetEmail(
      email,
      user.username,
      token
    );
    
    if (!emailSent) {
      logger.warn(`Failed to send password reset email to ${email}`, {
        service: 'password-service',
        action: 'send-reset-email',
        status: 'error',
        details: { email }
      });
      return false;
    }
    
    logger.info(`Created password reset for ${email}`, {
      service: 'password-service',
      action: 'create-reset',
      status: 'success',
      details: { email }
    });
    
    return true;
  } catch (error: any) {
    logger.error(`Error creating password reset: ${error.message}`, {
      service: 'password-service',
      action: 'create-reset',
      status: 'error',
      error: error.message,
      stack: error.stack
    });
    return false;
  }
}

/**
 * Verify a password reset token and reset the password
 * 
 * @param token Password reset token to verify
 * @param newPassword New password to set
 * @returns True if successful, false otherwise
 */
export async function resetPassword(token: string, newPassword: string): Promise<boolean> {
  try {
    // Find token record with matching token that is not used and not expired
    const tokenRecord = await db.query.tokens.findFirst({
      where: and(
        eq(tokens.token, token),
        eq(tokens.type, 'password_reset'),
        eq(tokens.used, false),
        gt(tokens.expires, new Date())
      )
    });
    
    if (!tokenRecord) {
      logger.warn(`Invalid or expired password reset token: ${token}`, {
        service: 'password-service',
        action: 'reset-password',
        status: 'invalid-token'
      });
      return false;
    }
    
    // Mark token as used
    await db.update(tokens)
      .set({ used: true })
      .where(eq(tokens.id, tokenRecord.id));
    
    // Hash the new password
    const hashedPassword = await hash(newPassword, 10);
    
    // Update user's password
    const [updatedUser] = await db.update(users)
      .set({ password: hashedPassword })
      .where(eq(users.id, tokenRecord.userId))
      .returning();
    
    if (!updatedUser) {
      logger.warn(`User not found for password reset token: ${token}`, {
        service: 'password-service',
        action: 'reset-password',
        status: 'user-not-found'
      });
      return false;
    }
    
    logger.info(`Reset password for user ${updatedUser.username}`, {
      service: 'password-service',
      action: 'reset-password',
      status: 'success'
    });
    
    return true;
  } catch (error: any) {
    logger.error(`Error resetting password: ${error.message}`, {
      service: 'password-service',
      action: 'reset-password',
      status: 'error',
      error: error.message,
      stack: error.stack
    });
    return false;
  }
}

/**
 * Change a user's password
 * 
 * @param userId ID of the user
 * @param currentPassword Current password for verification
 * @param newPassword New password to set
 * @returns True if successful, false otherwise
 */
export async function changePassword(
  userId: number,
  currentPassword: string,
  newPassword: string
): Promise<boolean> {
  try {
    // Find user
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId)
    });
    
    if (!user) {
      logger.warn(`User not found for password change: ${userId}`, {
        service: 'password-service',
        action: 'change-password',
        status: 'user-not-found'
      });
      return false;
    }
    
    // Verify current password
    const isPasswordValid = await compare(currentPassword, user.password);
    
    if (!isPasswordValid) {
      logger.warn(`Invalid current password for user ${user.username}`, {
        service: 'password-service',
        action: 'change-password',
        status: 'invalid-password'
      });
      return false;
    }
    
    // Hash the new password
    const hashedPassword = await hash(newPassword, 10);
    
    // Update user's password
    await db.update(users)
      .set({ password: hashedPassword })
      .where(eq(users.id, userId));
    
    logger.info(`Changed password for user ${user.username}`, {
      service: 'password-service',
      action: 'change-password',
      status: 'success'
    });
    
    return true;
  } catch (error: any) {
    logger.error(`Error changing password: ${error.message}`, {
      service: 'password-service',
      action: 'change-password',
      status: 'error',
      error: error.message,
      stack: error.stack
    });
    return false;
  }
}