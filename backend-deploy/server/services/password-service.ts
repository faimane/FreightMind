import { scrypt, randomBytes, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { db } from '../../db';
import { users } from '@shared/schema';
import { logger } from '../middleware/logger';
import { eq } from 'drizzle-orm';
import { sendPasswordResetEmail } from './email-service';
import { createToken, verifyToken } from './token';

// Promisify scrypt
const scryptAsync = promisify(scrypt);

/**
 * Hash a password using scrypt
 * 
 * @param password Plain text password
 * @returns Hashed password with salt
 */
export async function hashPassword(password: string): Promise<string> {
  try {
    const salt = randomBytes(16).toString('hex');
    const buf = await scryptAsync(password, salt, 64) as Buffer;
    return `${buf.toString('hex')}.${salt}`;
  } catch (error: any) {
    logger.error(`Error hashing password: ${error.message}`, {
      error: error.message,
      stack: error.stack
    });
    throw new Error('Failed to hash password');
  }
}

/**
 * Verify a password against a stored hash
 * 
 * @param plainPassword Plain text password to verify
 * @param hashedPassword Stored hashed password with salt
 * @returns Boolean indicating if the password is correct
 */
export async function verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
  try {
    const [hash, salt] = hashedPassword.split('.');
    const hashBuffer = Buffer.from(hash, 'hex');
    const suppliedHashBuffer = await scryptAsync(plainPassword, salt, 64) as Buffer;
    
    return timingSafeEqual(hashBuffer, suppliedHashBuffer);
  } catch (error: any) {
    logger.error(`Error verifying password: ${error.message}`, {
      error: error.message,
      stack: error.stack
    });
    return false;
  }
}

/**
 * Request a password reset
 * 
 * @param email User's email address
 * @returns Success status
 */
export async function requestPasswordReset(email: string): Promise<boolean> {
  try {
    // Find user by email
    const [user] = await db.select({
      id: users.id,
      username: users.username,
      displayName: users.displayName
    })
      .from(users)
      .where(eq(users.email, email))
      .execute();
      
    if (!user) {
      // Don't reveal whether a user with that email exists
      logger.info(`Password reset requested for non-existent email: ${email}`);
      return true;
    }
    
    // Create reset token (valid for 1 hour)
    const token = await createToken(user.id, 'password_reset', 1);
    
    // Generate password reset link
    const resetLink = `${process.env.BASE_URL || ''}/reset-password?token=${token}`;
    
    // Send password reset email
    await sendPasswordResetEmail(
      email,
      user.displayName || user.username,
      resetLink
    );
    
    logger.info(`Password reset requested for ${email}`);
    
    return true;
  } catch (error: any) {
    logger.error(`Error requesting password reset: ${error.message}`, {
      email,
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Reset a password using a token
 * 
 * @param token Password reset token
 * @param newPassword New password
 * @returns Success status
 */
export async function resetPassword(token: string, newPassword: string): Promise<boolean> {
  try {
    // Verify token
    const userId = await verifyToken(token, 'password_reset');
    
    if (!userId) {
      logger.warn(`Invalid password reset token used: ${token}`);
      return false;
    }
    
    // Hash new password
    const hashedPassword = await hashPassword(newPassword);
    
    // Update user password
    await db.update(users)
      .set({ 
        password: hashedPassword,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .execute();
      
    logger.info(`Password reset completed for user ID: ${userId}`);
    
    return true;
  } catch (error: any) {
    logger.error(`Error resetting password: ${error.message}`, {
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Change a user's password
 * 
 * @param userId User ID
 * @param currentPassword Current password
 * @param newPassword New password
 * @returns Success status
 */
export async function changePassword(
  userId: number,
  currentPassword: string,
  newPassword: string
): Promise<boolean> {
  try {
    // Get current password
    const [user] = await db.select({
      password: users.password
    })
      .from(users)
      .where(eq(users.id, userId))
      .execute();
      
    if (!user) {
      logger.warn(`Password change attempted for non-existent user: ${userId}`);
      return false;
    }
    
    // Verify current password
    const isPasswordCorrect = await verifyPassword(currentPassword, user.password);
    
    if (!isPasswordCorrect) {
      logger.warn(`Password change failed due to incorrect current password for user: ${userId}`);
      return false;
    }
    
    // Hash new password
    const hashedPassword = await hashPassword(newPassword);
    
    // Update user password
    await db.update(users)
      .set({
        password: hashedPassword,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .execute();
      
    logger.info(`Password changed for user ID: ${userId}`);
    
    return true;
  } catch (error: any) {
    logger.error(`Error changing password: ${error.message}`, {
      userId,
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}