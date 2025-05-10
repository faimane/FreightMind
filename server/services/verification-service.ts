import { db } from '../../db';
import { users, verificationTokens } from '../../shared/schema';
import { randomBytes } from 'crypto';
import { eq, and } from 'drizzle-orm';
import { logger } from '../middleware/logger';
import { sendVerificationEmail, sendDeviceVerificationEmail } from './email-service';

/**
 * Generate a unique verification token
 * 
 * @returns Generated token string
 */
function generateToken(): string {
  return randomBytes(32).toString('hex');
}

/**
 * Create an email verification token and send verification email
 * 
 * @param userId ID of the user to verify
 * @param email Email address to send verification to
 * @param username Username of the user
 * @returns Boolean indicating success or failure
 */
export async function createEmailVerification(
  userId: number,
  email: string,
  username: string
): Promise<boolean> {
  try {
    // Generate token and set expiration (24 hours)
    const token = generateToken();
    const expirationDate = new Date();
    expirationDate.setHours(expirationDate.getHours() + 24);
    
    // Save the token to the database
    await db.insert(verificationTokens)
      .values({
        userId,
        token,
        type: 'email_verification',
        expires: expirationDate,
        createdAt: new Date()
      });
    
    // Send the verification email
    const success = await sendVerificationEmail(email, token, username);
    
    if (success) {
      logger.info('Email verification created and sent', {
        userId,
        email
      });
    } else {
      logger.error('Failed to send verification email', {
        userId,
        email
      });
    }
    
    return success;
  } catch (error: any) {
    logger.error(`Error creating email verification: ${error.message}`, {
      userId,
      email,
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Create a device verification token and send verification email
 * 
 * @param userId ID of the user
 * @param email Email address to send verification to
 * @param username Username of the user
 * @param deviceId ID of the device being verified
 * @param deviceInfo Information about the device
 * @returns Boolean indicating success or failure
 */
export async function createDeviceVerification(
  userId: number,
  email: string,
  username: string,
  deviceId: string,
  deviceInfo: string
): Promise<boolean> {
  try {
    // Generate token and set expiration (24 hours)
    const token = generateToken();
    const expirationDate = new Date();
    expirationDate.setHours(expirationDate.getHours() + 24);
    
    // Save the token to the database with the device ID in the metadata
    await db.insert(verificationTokens)
      .values({
        userId,
        token,
        type: 'device_verification',
        metadata: { deviceId },
        expires: expirationDate,
        createdAt: new Date()
      });
    
    // Send the device verification email
    const success = await sendDeviceVerificationEmail(email, token, username, deviceInfo);
    
    if (success) {
      logger.info('Device verification created and sent', {
        userId,
        email,
        deviceId
      });
    } else {
      logger.error('Failed to send device verification email', {
        userId,
        email,
        deviceId
      });
    }
    
    return success;
  } catch (error: any) {
    logger.error(`Error creating device verification: ${error.message}`, {
      userId,
      email,
      deviceId,
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Verify a token and mark it as used
 * 
 * @param token Token to verify
 * @returns User ID if token is valid, null otherwise
 */
export async function verifyToken(token: string): Promise<number | null> {
  try {
    // Find the token
    const [verificationToken] = await db.select()
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.token, token),
          eq(verificationTokens.type, 'email_verification'),
          eq(verificationTokens.used, false)
        )
      )
      .limit(1);
    
    // If token not found or expired, return null
    if (!verificationToken || new Date() > verificationToken.expires) {
      return null;
    }
    
    // Mark the token as used
    await db.update(verificationTokens)
      .set({ used: true, usedAt: new Date() })
      .where(eq(verificationTokens.token, token));
    
    // Update the user's emailVerified status
    await db.update(users)
      .set({ emailVerified: true })
      .where(eq(users.id, verificationToken.userId));
    
    logger.info('Email verified successfully', {
      userId: verificationToken.userId,
      token
    });
    
    return verificationToken.userId;
  } catch (error: any) {
    logger.error(`Error verifying token: ${error.message}`, {
      token,
      error: error.message,
      stack: error.stack
    });
    
    return null;
  }
}

/**
 * Verify a device verification token and return the device ID
 * 
 * @param token Token to verify
 * @returns Device ID if token is valid, null otherwise
 */
export async function verifyDeviceToken(token: string): Promise<string | null> {
  try {
    // Find the token
    const [verificationToken] = await db.select()
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.token, token),
          eq(verificationTokens.type, 'device_verification'),
          eq(verificationTokens.used, false)
        )
      )
      .limit(1);
    
    // If token not found or expired, return null
    if (!verificationToken || new Date() > verificationToken.expires) {
      return null;
    }
    
    // Extract the device ID from metadata
    const deviceId = verificationToken.metadata?.deviceId;
    
    if (!deviceId) {
      logger.error('Device verification token has no device ID in metadata', {
        tokenId: verificationToken.id,
        userId: verificationToken.userId
      });
      return null;
    }
    
    // Mark the token as used
    await db.update(verificationTokens)
      .set({ used: true, usedAt: new Date() })
      .where(eq(verificationTokens.token, token));
    
    logger.info('Device verified successfully', {
      userId: verificationToken.userId,
      deviceId
    });
    
    return deviceId;
  } catch (error: any) {
    logger.error(`Error verifying device token: ${error.message}`, {
      token,
      error: error.message,
      stack: error.stack
    });
    
    return null;
  }
}