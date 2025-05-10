import { db } from "../../db";
import { tokens, users } from "../../shared/schema";
import { eq, and, gt } from "drizzle-orm";
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../middleware/logger';
import { sendVerificationEmail, sendDeviceVerificationEmail } from './email-service';
import { generateVerificationCode } from '../utils/username-generator';

/**
 * Generate a verification token
 */
function generateToken(): string {
  return uuidv4();
}

/**
 * Creates an email verification token and sends a verification email
 * 
 * @param userId ID of the user to verify
 * @param email Email address to verify
 * @param username Username of the user
 * @returns True if successful, false otherwise
 */
export async function createEmailVerification(
  userId: number,
  email: string,
  username: string
): Promise<boolean> {
  try {
    // Create expiration date (24 hours from now)
    const expiresDate = new Date();
    expiresDate.setHours(expiresDate.getHours() + 24);
    
    // Generate verification token
    const token = generateToken();
    
    // Generate a 6-digit code for additional verification
    const verificationCode = generateVerificationCode(6);
    
    // Create token record
    const [tokenRecord] = await db.insert(tokens)
      .values({
        userId,
        token,
        type: 'verification',
        expires: expiresDate,
        used: false
      })
      .returning();
    
    if (!tokenRecord) {
      throw new Error('Failed to create verification token record');
    }
    
    // Send verification email
    const emailSent = await sendVerificationEmail(
      email,
      username,
      verificationCode
    );
    
    if (!emailSent) {
      logger.warn(`Failed to send verification email to ${email}`, {
        service: 'verification-service',
        action: 'send-verification-email',
        status: 'error',
        details: { email }
      });
      return false;
    }
    
    logger.info(`Created email verification for ${email}`, {
      service: 'verification-service',
      action: 'create-verification',
      status: 'success',
      details: { email }
    });
    
    return true;
  } catch (error: any) {
    logger.error(`Error creating email verification: ${error.message}`, {
      service: 'verification-service',
      action: 'create-verification',
      status: 'error',
      error: error.message,
      stack: error.stack
    });
    return false;
  }
}

/**
 * Verify a verification token and mark it as used
 * 
 * @param token Verification token to verify
 * @returns The user ID if valid, null otherwise
 */
export async function verifyToken(token: string): Promise<number | null> {
  try {
    // Find token record with matching token that is not used and not expired
    const tokenRecord = await db.query.tokens.findFirst({
      where: and(
        eq(tokens.token, token),
        eq(tokens.type, 'verification'),
        eq(tokens.used, false),
        gt(tokens.expires, new Date())
      )
    });
    
    if (!tokenRecord) {
      logger.warn(`Invalid or expired verification token: ${token}`, {
        service: 'verification-service',
        action: 'verify-token',
        status: 'invalid-token'
      });
      return null;
    }
    
    // Mark token as used
    await db.update(tokens)
      .set({ used: true })
      .where(eq(tokens.id, tokenRecord.id));
    
    // Get user record
    const user = await db.query.users.findFirst({
      where: eq(users.id, tokenRecord.userId)
    });
    
    if (!user) {
      logger.warn(`User not found for verification token: ${token}`, {
        service: 'verification-service',
        action: 'verify-token',
        status: 'user-not-found'
      });
      return null;
    }
    
    logger.info(`Verified email for user ${user.username}`, {
      service: 'verification-service',
      action: 'verify-token',
      status: 'success'
    });
    
    return tokenRecord.userId;
  } catch (error: any) {
    logger.error(`Error verifying token: ${error.message}`, {
      service: 'verification-service',
      action: 'verify-token',
      status: 'error',
      error: error.message,
      stack: error.stack
    });
    return null;
  }
}

/**
 * Creates a device verification token and sends a verification email
 * 
 * @param userId ID of the user
 * @param email Email address of the user
 * @param username Username of the user
 * @param deviceId ID of the device to verify
 * @param deviceInfo Information about the device
 * @returns True if successful, false otherwise
 */
export async function createDeviceVerification(
  userId: number,
  email: string,
  username: string,
  deviceId: string,
  deviceInfo: string
): Promise<boolean> {
  try {
    // Create expiration date (1 hour from now)
    const expiresDate = new Date();
    expiresDate.setHours(expiresDate.getHours() + 1);
    
    // Generate verification token
    const token = generateToken();
    
    // Generate a 6-digit code for display in the email
    const verificationCode = generateVerificationCode(6);
    
    // Create token record
    const [tokenRecord] = await db.insert(tokens)
      .values({
        userId,
        token,
        type: 'device_linking',
        expires: expiresDate,
        deviceId,
        used: false
      })
      .returning();
    
    if (!tokenRecord) {
      throw new Error('Failed to create device verification token record');
    }
    
    // Send device verification email
    const emailSent = await sendDeviceVerificationEmail(
      email,
      username,
      deviceInfo,
      verificationCode
    );
    
    if (!emailSent) {
      logger.warn(`Failed to send device verification email to ${email}`, {
        service: 'verification-service',
        action: 'send-device-verification-email',
        status: 'error',
        details: { email, deviceId }
      });
      return false;
    }
    
    logger.info(`Created device verification for ${email}, device ${deviceId}`, {
      service: 'verification-service',
      action: 'create-device-verification',
      status: 'success',
      details: { email, deviceId }
    });
    
    return true;
  } catch (error: any) {
    logger.error(`Error creating device verification: ${error.message}`, {
      service: 'verification-service',
      action: 'create-device-verification',
      status: 'error',
      error: error.message,
      stack: error.stack
    });
    return false;
  }
}

/**
 * Verify a device verification token and mark it as used
 * 
 * @param token Device verification token to verify
 * @returns The device ID if valid, null otherwise
 */
export async function verifyDeviceToken(token: string): Promise<string | null> {
  try {
    // Find token record with matching token that is not used and not expired
    const tokenRecord = await db.query.tokens.findFirst({
      where: and(
        eq(tokens.token, token),
        eq(tokens.type, 'device_linking'),
        eq(tokens.used, false),
        gt(tokens.expires, new Date())
      )
    });
    
    if (!tokenRecord) {
      logger.warn(`Invalid or expired device verification token: ${token}`, {
        service: 'verification-service',
        action: 'verify-device-token',
        status: 'invalid-token'
      });
      return null;
    }
    
    if (!tokenRecord.deviceId) {
      logger.warn(`Device ID missing from token record: ${token}`, {
        service: 'verification-service',
        action: 'verify-device-token',
        status: 'missing-device-id'
      });
      return null;
    }
    
    // Mark token as used
    await db.update(tokens)
      .set({ used: true })
      .where(eq(tokens.id, tokenRecord.id));
    
    logger.info(`Verified device ${tokenRecord.deviceId} for user ${tokenRecord.userId}`, {
      service: 'verification-service',
      action: 'verify-device-token',
      status: 'success'
    });
    
    return tokenRecord.deviceId;
  } catch (error: any) {
    logger.error(`Error verifying device token: ${error.message}`, {
      service: 'verification-service',
      action: 'verify-device-token',
      status: 'error',
      error: error.message,
      stack: error.stack
    });
    return null;
  }
}