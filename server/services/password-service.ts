import { db } from '../../db';
import { users, verificationTokens } from '../../shared/schema';
import { randomBytes, scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { logger } from '../middleware/logger';
import { sendPasswordResetEmail } from './email-service';
import { eq, and } from 'drizzle-orm';

// Promisify scrypt
const scryptAsync = promisify(scrypt);

/**
 * Hash a password using scrypt
 * 
 * @param password Plain text password to hash
 * @returns Hashed password
 */
export async function hashPassword(password: string): Promise<string> {
  // Generate a salt
  const salt = randomBytes(16).toString('hex');
  
  // Hash the password with the salt
  const derivedKey = await scryptAsync(password, salt, 64) as Buffer;
  
  // Return the hashed password with the salt
  return `${derivedKey.toString('hex')}.${salt}`;
}

/**
 * Compare a plain text password with a hashed password
 * 
 * @param plainPassword Plain text password to check
 * @param hashedPassword Hashed password to compare against
 * @returns Boolean indicating if passwords match
 */
export async function comparePasswords(plainPassword: string, hashedPassword: string): Promise<boolean> {
  try {
    const [hashedPart, salt] = hashedPassword.split('.');
    
    // If the password hash is not in the correct format, return false
    if (!hashedPart || !salt) {
      return false;
    }
    
    // Hash the plain password with the same salt
    const derivedKey = await scryptAsync(plainPassword, salt, 64) as Buffer;
    
    // Compare the hashed password with the stored hash
    const keyBuffer = Buffer.from(hashedPart, 'hex');
    return timingSafeEqual(derivedKey, keyBuffer);
  } catch (error: any) {
    logger.error(`Error comparing passwords: ${error.message}`, {
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Generate a unique token
 * 
 * @returns Generated token string
 */
function generateToken(): string {
  return randomBytes(32).toString('hex');
}

/**
 * Create a password reset token and send a reset email
 * 
 * @param email Email address of the user
 * @returns Boolean indicating success or failure
 */
export async function createPasswordReset(email: string): Promise<boolean> {
  try {
    // Find the user by email
    const [user] = await db.select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()))
      .limit(1);
    
    // If no user found, return false
    if (!user) {
      // For security reasons, we don't want to reveal that the email doesn't exist
      // So we'll log it but still return true
      logger.info('Password reset requested for non-existent email', {
        email: email.toLowerCase()
      });
      
      return true;
    }
    
    // Generate token and set expiration (1 hour)
    const token = generateToken();
    const expirationDate = new Date();
    expirationDate.setHours(expirationDate.getHours() + 1);
    
    // Save the token to the database
    await db.insert(verificationTokens)
      .values({
        userId: user.id,
        token,
        type: 'password_reset',
        expires: expirationDate,
        createdAt: new Date()
      });
    
    // Send the password reset email
    const success = await sendPasswordResetEmail(
      email.toLowerCase(),
      token,
      user.username
    );
    
    if (success) {
      logger.info('Password reset email sent', {
        userId: user.id,
        email: email.toLowerCase()
      });
    } else {
      logger.error('Failed to send password reset email', {
        userId: user.id,
        email: email.toLowerCase()
      });
    }
    
    return success;
  } catch (error: any) {
    logger.error(`Error creating password reset: ${error.message}`, {
      email: email.toLowerCase(),
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Reset a user's password using a token
 * 
 * @param token Password reset token
 * @param newPassword New password to set
 * @returns Boolean indicating success or failure
 */
export async function resetPassword(token: string, newPassword: string): Promise<boolean> {
  try {
    // Find the token
    const [verificationToken] = await db.select()
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.token, token),
          eq(verificationTokens.type, 'password_reset'),
          eq(verificationTokens.used, false)
        )
      )
      .limit(1);
    
    // If token not found or expired, return false
    if (!verificationToken || new Date() > verificationToken.expires) {
      return false;
    }
    
    // Hash the new password
    const hashedPassword = await hashPassword(newPassword);
    
    // Update the user's password
    await db.update(users)
      .set({ password: hashedPassword })
      .where(eq(users.id, verificationToken.userId));
    
    // Mark the token as used
    await db.update(verificationTokens)
      .set({ used: true, usedAt: new Date() })
      .where(eq(verificationTokens.token, token));
    
    logger.info('Password reset successfully', {
      userId: verificationToken.userId
    });
    
    return true;
  } catch (error: any) {
    logger.error(`Error resetting password: ${error.message}`, {
      token,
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
 * @returns Boolean indicating success or failure
 */
export async function changePassword(
  userId: number,
  currentPassword: string,
  newPassword: string
): Promise<boolean> {
  try {
    // Find the user
    const [user] = await db.select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    // If no user found, return false
    if (!user) {
      return false;
    }
    
    // Verify the current password
    const isPasswordValid = await comparePasswords(currentPassword, user.password);
    
    if (!isPasswordValid) {
      return false;
    }
    
    // Hash the new password
    const hashedPassword = await hashPassword(newPassword);
    
    // Update the user's password
    await db.update(users)
      .set({ password: hashedPassword })
      .where(eq(users.id, userId));
    
    logger.info('Password changed successfully', {
      userId
    });
    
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