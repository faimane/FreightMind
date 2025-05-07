import { db } from '../../db/index';
import { userDevices, insertUserDeviceSchema } from '@shared/schema';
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

// Check if a device is already registered and verified for this user
export async function isDeviceVerified(userId: number, deviceId: string): Promise<boolean> {
  const result = await db.select()
    .from(userDevices)
    .where(
      and(
        eq(userDevices.userId, userId),
        eq(userDevices.deviceId, deviceId),
        eq(userDevices.isVerified, true)
      )
    )
    .execute();
  
  return result.length > 0;
}

// Register a new device for a user (initially unverified)
export async function registerDevice(
  userId: number, 
  deviceId: string, 
  deviceName: string, 
  deviceType: string,
  browser?: string,
  os?: string,
  ipAddress?: string
): Promise<number> {
  // Check if device already exists
  const existingDevice = await db.select()
    .from(userDevices)
    .where(
      and(
        eq(userDevices.userId, userId),
        eq(userDevices.deviceId, deviceId)
      )
    )
    .execute();
  
  if (existingDevice.length > 0) {
    // Update login time and other fields
    await db.update(userDevices)
      .set({
        lastLogin: new Date(),
        browser: browser || existingDevice[0].browser,
        os: os || existingDevice[0].os,
        ipAddress: ipAddress || existingDevice[0].ipAddress,
        updatedAt: new Date()
      })
      .where(eq(userDevices.id, existingDevice[0].id))
      .execute();
    
    return existingDevice[0].id;
  }
  
  // Insert new device
  const [newDevice] = await db.insert(userDevices)
    .values({
      userId,
      deviceId,
      deviceName,
      deviceType,
      browser,
      os,
      ipAddress,
      isVerified: false,
      lastLogin: new Date()
    })
    .returning()
    .execute();
  
  return newDevice.id;
}

// Verify a device for a user
export async function verifyDevice(userId: number, deviceId: string): Promise<boolean> {
  const result = await db.update(userDevices)
    .set({
      isVerified: true,
      updatedAt: new Date()
    })
    .where(
      and(
        eq(userDevices.userId, userId),
        eq(userDevices.deviceId, deviceId)
      )
    )
    .execute();
  
  return !!result.rowCount;
}

// Get all devices for a user
export async function getUserDevices(userId: number) {
  return db.select()
    .from(userDevices)
    .where(eq(userDevices.userId, userId))
    .orderBy(userDevices.lastLogin)
    .execute();
}

// Remove a device
export async function removeDevice(userId: number, deviceId: string): Promise<boolean> {
  const result = await db.delete(userDevices)
    .where(
      and(
        eq(userDevices.userId, userId),
        eq(userDevices.deviceId, deviceId)
      )
    )
    .execute();
  
  return !!result.rowCount;
}