import crypto from 'crypto';
import { db } from '../../db';
import { verificationTokens, insertVerificationTokenSchema, invitations, insertInvitationSchema } from '@shared/schema';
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
  await db.update(verificationTokens)
    .set({ used: true })
    .where(
      and(
        eq(verificationTokens.userId, userId),
        eq(verificationTokens.type, type),
        eq(verificationTokens.used, false)
      )
    )
    .execute();

  // Generate new token
  const token = generateToken();
  const expires = new Date();
  expires.setHours(expires.getHours() + expiresInHours);

  // Create token in database
  await db.insert(verificationTokens)
    .values({
      userId,
      token,
      type,
      expires,
      metadata: type === 'device_linking' ? { deviceId } : undefined,
      used: false,
      createdAt: new Date()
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
    .from(verificationTokens)
    .where(
      and(
        eq(verificationTokens.token, token),
        eq(verificationTokens.type, type),
        eq(verificationTokens.used, false)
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
  await db.update(verificationTokens)
    .set({ used: true })
    .where(eq(verificationTokens.id, result[0].id))
    .execute();

  // Extract deviceId from metadata if it exists
  const metadata = result[0].metadata as { deviceId?: string } || {};
  
  return {
    userId: result[0].userId,
    deviceId: metadata.deviceId
  };
}

/**
 * Create a user invitation
 * @param email Email address to invite
 * @param invitedBy User ID of the admin who created the invitation
 * @param role Role to assign to the invited user
 * @param expiresInDays Number of days until the invitation expires
 * @returns Created invitation token
 */
export async function createInvitation(
  email: string,
  invitedBy: number,
  role: 'user' | 'admin' | 'warehouse_staff' | 'driver',
  expiresInDays = 7
): Promise<string> {
  // Invalidate any existing invitations for this email
  await db.update(invitations)
    .set({ used: true })
    .where(
      and(
        eq(invitations.email, email),
        eq(invitations.used, false)
      )
    )
    .execute();

  // Generate new invitation token
  const invitationToken = generateToken(40); // Longer token for invitations
  const expires = new Date();
  expires.setDate(expires.getDate() + expiresInDays);

  // Create invitation in database
  await db.insert(invitations)
    .values({
      email,
      invitationToken,
      invitedBy,
      role,
      expires,
      used: false
    })
    .execute();

  return invitationToken;
}

/**
 * Verify and use an invitation token
 * @param token Invitation token to verify
 * @returns Invitation details if valid, null otherwise
 */
export async function verifyInvitation(
  token: string
): Promise<{ email: string; role: string; invitedBy: number | null } | null> {
  const now = new Date();

  // Find invitation
  const result = await db.select()
    .from(invitations)
    .where(
      and(
        eq(invitations.invitationToken, token),
        eq(invitations.used, false)
      )
    )
    .execute();
    
  // Check if invitation exists and is not expired
  if (!result || result.length === 0) {
    return null;
  }

  const invitation = result[0];
  const expireDate = new Date(invitation.expires);
  if (expireDate < now) {
    return null;
  }

  return {
    email: invitation.email,
    role: invitation.role,
    invitedBy: invitation.invitedBy
  };
}

/**
 * Mark an invitation as used
 * @param token Invitation token to mark as used
 */
export async function markInvitationAsUsed(token: string): Promise<boolean> {
  try {
    await db.update(invitations)
      .set({ used: true })
      .where(eq(invitations.invitationToken, token))
      .execute();
    
    return true;
  } catch (error) {
    console.error('Error marking invitation as used:', error);
    return false;
  }
}