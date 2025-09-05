import { db } from '../../db';
import { users, devices, verificationTokens } from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import { createToken, verifyToken } from './token';
import { logger } from '../middleware/logger';
import { sendEmailVerification, sendDeviceLinkingEmail } from './postmark-email';

/**
 * Generate and send an email verification link
 * 
 * @param userId User ID
 * @param email Email address to verify
 * @param username Username for the email
 * @returns Success status
 */
export async function sendEmailVerificationLink(
  userId: number, 
  email: string,
  username: string
): Promise<boolean> {
  try {
    // Generate verification token
    const token = await createToken(userId, 'verification', 24); // 24 hours
    
    // Generate verification link
    const verificationLink = `${process.env.BASE_URL || ''}/api/verification/verify-email?token=${token}`;
    
    // Send verification email
    const success = !!(await sendEmailVerification({
      to: email,
      url: verificationLink
    }));
    
    if (success) {
      logger.info(`Email verification link sent to ${email} for user ${userId}`);
    } else {
      logger.warn(`Failed to send email verification to ${email} for user ${userId}`);
    }
    
    return success;
  } catch (error: any) {
    logger.error(`Error sending email verification: ${error.message}`, {
      userId,
      email,
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Verify an email address using a verification token
 * 
 * @param token Verification token
 * @returns Success status
 */
export async function verifyEmail(token: string): Promise<boolean> {
  try {
    // Verify token
    const userId = await verifyToken(token, 'verification');
    
    if (!userId) {
      logger.warn(`Invalid or expired email verification token: ${token}`);
      return false;
    }
    
    // Update user's email verification status
    await db.update(users)
      .set({ 
        emailVerified: true,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .execute();
      
    logger.info(`Email verified for user ${userId}`);
    
    return true;
  } catch (error: any) {
    logger.error(`Error verifying email: ${error.message}`, {
      token,
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Request a new verification email
 * 
 * @param email Email address to verify
 * @returns Success status
 */
export async function requestVerificationEmail(email: string): Promise<boolean> {
  try {
    // Find user by email
    const [user] = await db.select({
      id: users.id,
      username: users.username,
      emailVerified: users.emailVerified
    })
      .from(users)
      .where(eq(users.email, email))
      .execute();
      
    if (!user) {
      // Don't reveal whether a user with that email exists
      logger.info(`Verification email requested for non-existent user: ${email}`);
      return true;
    }
    
    if (user.emailVerified) {
      logger.info(`Verification email requested for already verified email: ${email}`);
      return true;
    }
    
    // Send verification email
    const success = await sendEmailVerificationLink(
      user.id,
      email,
      user.username
    );
    
    return success;
  } catch (error: any) {
    logger.error(`Error requesting verification email: ${error.message}`, {
      email,
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Request verification for a new device
 * 
 * @param userId User ID
 * @param email User's email
 * @param username User's username
 * @param deviceInfo Device information
 * @returns Success status
 */
export async function requestDeviceVerification(
  userId: number,
  email: string,
  username: string,
  deviceInfo: {
    name: string;
    type: string;
    osName: string;
    osVersion: string;
    browserName?: string;
    browserVersion?: string;
    ipAddress: string;
  }
): Promise<{ success: boolean; deviceId?: number }> {
  try {
    // Create device record first
    const [device] = await db.insert(devices)
      .values({
        userId,
        name: deviceInfo.name,
        type: deviceInfo.type,
        osName: deviceInfo.osName,
        osVersion: deviceInfo.osVersion,
        browserName: deviceInfo.browserName || null,
        browserVersion: deviceInfo.browserVersion || null,
        ipAddress: deviceInfo.ipAddress,
        verified: false,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning({ id: devices.id })
      .execute();
      
    if (!device || !device.id) {
      throw new Error('Failed to create device record');
    }
    
    // Generate token (valid for 24 hours)
    const token = await createToken(userId, 'device_linking', 24, device.id);
    
    // Generate verification link
    const verificationLink = `${process.env.BASE_URL || ''}/api/verification/verify-device?token=${token}`;
    
    // Send device linking email
    const deviceInfoString = `${deviceInfo.name} (${deviceInfo.type} - ${deviceInfo.osName} ${deviceInfo.osVersion})`;
    const success = await sendDeviceLinkingEmail(
      email,
      token,
      deviceInfoString
    );
    
    if (success) {
      logger.info(`Device verification email sent to ${email} for user ${userId}`, {
        deviceId: device.id,
        deviceName: deviceInfo.name
      });
      
      return { success: true, deviceId: device.id };
    } else {
      logger.warn(`Failed to send device verification email to ${email} for user ${userId}`, {
        deviceId: device.id,
        deviceName: deviceInfo.name
      });
      
      return { success: false, deviceId: device.id };
    }
  } catch (error: any) {
    logger.error(`Error requesting device verification: ${error.message}`, {
      userId,
      email,
      deviceInfo: {
        name: deviceInfo.name,
        type: deviceInfo.type
      },
      error: error.message,
      stack: error.stack
    });
    
    return { success: false };
  }
}

/**
 * Verify a device using a verification token
 * 
 * @param token Verification token
 * @returns Success status and device name
 */
export async function verifyDevice(token: string): Promise<{ success: boolean; deviceName?: string }> {
  try {
    // Verify token
    const userId = await verifyToken(token, 'device_linking');
    
    if (!userId) {
      logger.warn(`Invalid or expired device verification token: ${token}`);
      return { success: false };
    }
    
    // Get token details
    const [tokenRecord] = await db.select()
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.token, token),
          eq(verificationTokens.type, 'device_linking')
        )
      )
      .execute();
      
    if (!tokenRecord?.deviceId) {
      logger.warn(`Device verification token without deviceId: ${token}`);
      return { success: false };
    }
    
    // Update device verification status
    const [device] = await db.update(devices)
      .set({
        verified: true,
        verifiedAt: new Date(),
        updatedAt: new Date()
      })
      .where(
        and(
          eq(devices.id, tokenRecord.deviceId),
          eq(devices.userId, userId)
        )
      )
      .returning({ name: devices.name })
      .execute();
      
    if (!device) {
      logger.warn(`Device not found for verification: ${tokenRecord.deviceId}`);
      return { success: false };
    }
    
    logger.info(`Device verified for user ${userId}`, {
      deviceId: tokenRecord.deviceId,
      deviceName: device.name
    });
    
    return { success: true, deviceName: device.name };
  } catch (error: any) {
    logger.error(`Error verifying device: ${error.message}`, {
      token,
      error: error.message,
      stack: error.stack
    });
    
    return { success: false };
  }
}