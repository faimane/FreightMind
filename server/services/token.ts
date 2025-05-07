import crypto from 'crypto';
import { db } from '../../db';
import { tokens, insertTokenSchema } from '@shared/schema';
import { eq, and, lt } from 'drizzle-orm';

/**
 * Generate a secure random token
 * @param length Length of the token in bytes (will result in twice as many hex characters)
 * @returns Random token string
 */
export function generateToken(length = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * Create a token for email verification, password reset, or device linking
 * @param userId User ID
 * @param type Token type (verification, password_reset, device_linking)
 * @param expiresInHours Number of hours until the token expires
 * @param deviceId Device ID (only required for device_linking tokens)
 * @returns Created token
 */
export async function createToken(
  userId: number, 
  type: 'verification' | 'password_reset' | 'device_linking', 
  expiresInHours = 24,
  deviceId?: string
): Promise<string> {
  // Invalid existing tokens of the same type for this user
  await db.update(tokens)
    .set({ used: true })
    .where(
      and(
        eq(tokens.userId, userId),
        eq(tokens.type, type),
        eq(tokens.used, false)
      )
    )
    .execute();

  // Generate new token
  const token = generateToken();
  const expires = new Date();
  expires.setHours(expires.getHours() + expiresInHours);

  // Create token in database
  await db.insert(tokens)
    .values({
      userId,
      token,
      type,
      expires,
      deviceId: type === 'device_linking' ? deviceId : undefined,
      used: false
    })
    .execute();

  return token;
}

/**
 * Verify and use a token
 * @param token Token to verify
 * @param type Token type (verification, password_reset, device_linking)
 * @returns User ID if token is valid, null otherwise
 */
export async function verifyToken(
  token: string, 
  type: 'verification' | 'password_reset' | 'device_linking'
): Promise<{ userId: number; deviceId?: string } | null> {
  const now = new Date();

  // Find token
  const result = await db.select()
    .from(tokens)
    .where(
      and(
        eq(tokens.token, token),
        eq(tokens.type, type),
        eq(tokens.used, false)
      )
    )
    .execute();
    
  // Check if token is expired
  if (result.length > 0) {
    const expireDate = new Date(result[0].expires);
    if (expireDate < now) {
      return null;
    }
  }

  if (!result || result.length === 0) {
    return null;
  }

  // Mark token as used
  await db.update(tokens)
    .set({ used: true })
    .where(eq(tokens.id, result[0].id))
    .execute();

  return {
    userId: result[0].userId,
    deviceId: result[0].deviceId || undefined
  };
}