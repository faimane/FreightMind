import { db } from '../../db/index';
import { devices, insertDeviceSchema } from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import { Request } from 'express';
import crypto from 'crypto';

// Device type detection
export function getDeviceType(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  
  if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone') || ua.includes('ipad')) {
    return 'mobile';
  } else if (ua.includes('tablet')) {
    return 'tablet';
  } else {
    return 'desktop';
  }
}

// Browser detection
export function getBrowserInfo(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  
  if (ua.includes('firefox')) {
    return 'Firefox';
  } else if (ua.includes('edg')) {
    return 'Edge';
  } else if (ua.includes('chrome')) {
    return 'Chrome';
  } else if (ua.includes('safari')) {
    return 'Safari';
  } else if (ua.includes('opera') || ua.includes('opr')) {
    return 'Opera';
  } else {
    return 'Unknown Browser';
  }
}

// OS detection
export function getOSInfo(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  
  if (ua.includes('windows')) {
    return 'Windows';
  } else if (ua.includes('mac os')) {
    return 'MacOS';
  } else if (ua.includes('android')) {
    return 'Android';
  } else if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ios')) {
    return 'iOS';
  } else if (ua.includes('linux')) {
    return 'Linux';
  } else {
    return 'Unknown OS';
  }
}

// Generate a unique but consistent device ID
export function getDeviceId(req: Request): string {
  // Combine user agent, IP address, and a secret
  const data = `${req.headers['user-agent'] || ''}|${req.ip || ''}|${process.env.SESSION_SECRET || 'device-secret'}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

// Get a friendly device name based on device information
export function getDeviceName(req: Request): string {
  const userAgent = req.headers['user-agent'] || '';
  const browser = getBrowserInfo(userAgent);
  const os = getOSInfo(userAgent);
  const deviceType = getDeviceType(userAgent);
  
  return `${os} - ${browser} (${deviceType})`;
}

// Check if a device is already verified for this user
export async function isDeviceVerified(userId: number, deviceIdentifier: string): Promise<boolean> {
  try {
    const deviceId = Number(deviceIdentifier);
    
    // If deviceId is not a valid number, return false
    if (isNaN(deviceId)) {
      console.log(`Invalid device ID format: ${deviceIdentifier}`);
      return false;
    }
    
    const result = await db.select()
      .from(devices)
      .where(
        and(
          eq(devices.userId, userId),
          eq(devices.id, deviceId),
          eq(devices.verified, true)
        )
      )
      .execute();
    
    return result.length > 0;
  } catch (error) {
    console.error("Error checking device verification:", error);
    return false;
  }
}

// Register a new device for a user (initially unverified)
export async function registerDevice(
  userId: number, 
  deviceName: string, 
  deviceType: string,
  osName: string,
  osVersion: string,
  browserName?: string,
  browserVersion?: string,
  ipAddress?: string
): Promise<number> {
  // Insert new device
  const [newDevice] = await db.insert(devices)
    .values({
      userId,
      name: deviceName,
      type: deviceType,
      osName,
      osVersion,
      browserName,
      browserVersion,
      ipAddress: ipAddress || '127.0.0.1',
      verified: false,
      lastUsedAt: new Date()
    })
    .returning()
    .execute();
  
  return newDevice.id;
}

// Find device by IP and browser fingerprint
export async function findSimilarDevice(
  userId: number,
  osName: string,
  browserName?: string,
  ipAddress?: string
) {
  const result = await db.select()
    .from(devices)
    .where(
      and(
        eq(devices.userId, userId),
        eq(devices.osName, osName),
        browserName ? eq(devices.browserName || '', browserName) : undefined,
        ipAddress ? eq(devices.ipAddress, ipAddress) : undefined
      )
    )
    .execute();
  
  return result[0] || null;
}

// Update device last used timestamp
export async function updateDeviceUsage(deviceId: number): Promise<boolean> {
  const result = await db.update(devices)
    .set({
      lastUsedAt: new Date(),
      updatedAt: new Date()
    })
    .where(eq(devices.id, deviceId))
    .execute();
  
  return !!result.rowCount;
}

// Mark a device as verified
export async function markDeviceVerified(deviceId: number): Promise<boolean> {
  const result = await db.update(devices)
    .set({
      verified: true,
      verifiedAt: new Date(),
      updatedAt: new Date()
    })
    .where(eq(devices.id, deviceId))
    .execute();
  
  return !!result.rowCount;
}

// Get all devices for a user
export async function getUserDevices(userId: number) {
  return db.select()
    .from(devices)
    .where(eq(devices.userId, userId))
    .orderBy(devices.lastUsedAt)
    .execute();
}

// Remove a device
export async function removeDevice(userId: number, deviceId: number): Promise<boolean> {
  const result = await db.delete(devices)
    .where(
      and(
        eq(devices.userId, userId),
        eq(devices.id, deviceId)
      )
    )
    .execute();
  
  return !!result.rowCount;
}