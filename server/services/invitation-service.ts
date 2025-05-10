import { db } from '../../db';
import { invitations, users } from '../../shared/schema';
import { randomBytes } from 'crypto';
import { eq, and, lt, count } from 'drizzle-orm';
import { logger } from '../middleware/logger';
import { sendInvitationEmail } from './email-service';
import { generateUsername } from '../utils/username-generator';

/**
 * Generate a unique invitation token
 * 
 * @returns Generated token string
 */
function generateToken(): string {
  return randomBytes(32).toString('hex');
}

/**
 * Create a new invitation and send the invitation email
 * 
 * @param email Email address of the invited user
 * @param role Role to assign to the invited user
 * @param inviterId ID of the user who created the invitation
 * @returns The created invitation record or null if failed
 */
export async function createInvitation(
  email: string,
  role: string,
  inviterId: number
): Promise<any> {
  try {
    // Check if this email already has a valid invitation
    const existingInvitations = await db.select()
      .from(invitations)
      .where(
        and(
          eq(invitations.email, email.toLowerCase()),
          eq(invitations.used, false),
          lt(invitations.expires, new Date(Date.now() + (7 * 24 * 60 * 60 * 1000))) // Not expired
        )
      );
    
    // If there's an existing valid invitation, use that instead of creating a new one
    if (existingInvitations.length > 0) {
      const existingInvitation = existingInvitations[0];
      
      logger.info('Using existing invitation', {
        email: email.toLowerCase(),
        role,
        inviterId,
        invitationId: existingInvitation.id
      });
      
      // Get inviter's name if available
      const inviter = await db.select({ username: users.username })
        .from(users)
        .where(eq(users.id, inviterId))
        .limit(1);
      
      const inviterName = inviter.length > 0 ? inviter[0].username : undefined;
      
      // Send the invitation email with the existing token
      await sendInvitationEmail(
        email.toLowerCase(),
        existingInvitation.invitationToken,
        role,
        inviterName
      );
      
      return existingInvitation;
    }
    
    // Create a new invitation token
    const token = generateToken();
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + 7); // 7 days from now
    
    // Insert the invitation into the database
    const [invitation] = await db.insert(invitations)
      .values({
        email: email.toLowerCase(),
        role,
        inviterId,
        invitationToken: token,
        expires: expirationDate,
        used: false,
        createdAt: new Date()
      })
      .returning();
    
    // Get inviter's name if available
    const inviter = await db.select({ username: users.username })
      .from(users)
      .where(eq(users.id, inviterId))
      .limit(1);
    
    const inviterName = inviter.length > 0 ? inviter[0].username : undefined;
    
    // Send the invitation email
    await sendInvitationEmail(
      email.toLowerCase(),
      token,
      role,
      inviterName
    );
    
    logger.info('Created new invitation', {
      email: email.toLowerCase(),
      role,
      inviterId,
      invitationId: invitation.id
    });
    
    return invitation;
  } catch (error: any) {
    logger.error(`Error creating invitation: ${error.message}`, {
      email,
      role,
      inviterId,
      error: error.message,
      stack: error.stack
    });
    
    return null;
  }
}

/**
 * Verify an invitation token
 * 
 * @param token Invitation token to verify
 * @returns The invitation record if valid, null otherwise
 */
export async function verifyInvitationToken(token: string): Promise<any> {
  try {
    // Find the invitation
    const [invitation] = await db.select()
      .from(invitations)
      .where(
        and(
          eq(invitations.invitationToken, token),
          eq(invitations.used, false)
        )
      )
      .limit(1);
    
    // If no invitation found or it's expired, return null
    if (!invitation || new Date() > invitation.expires) {
      return null;
    }
    
    return invitation;
  } catch (error: any) {
    logger.error(`Error verifying invitation token: ${error.message}`, {
      token,
      error: error.message,
      stack: error.stack
    });
    
    return null;
  }
}

/**
 * Mark an invitation as used
 * 
 * @param token Invitation token to mark as used
 * @returns Boolean indicating success or failure
 */
export async function markInvitationAsUsed(token: string): Promise<boolean> {
  try {
    // Update the invitation
    const result = await db.update(invitations)
      .set({
        used: true,
        usedAt: new Date()
      })
      .where(eq(invitations.invitationToken, token))
      .returning({ id: invitations.id });
    
    // Return success if any rows were updated
    return result.length > 0;
  } catch (error: any) {
    logger.error(`Error marking invitation as used: ${error.message}`, {
      token,
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Suggest a username based on an email address
 * 
 * @param email Email address to generate username from
 * @returns Suggested username
 */
export async function suggestUsername(email: string): Promise<string> {
  try {
    // Generate base username from email
    const baseUsername = generateUsername(email);
    
    // Check if the username already exists
    const [result] = await db.select({ count: count() })
      .from(users)
      .where(eq(users.username, baseUsername));
    
    // If the username already exists, add a number suffix
    if (result.count > 0) {
      // Find the next available number
      const existingUsernames = await db.select({ username: users.username })
        .from(users)
        .where(eq(users.username, baseUsername))
        .union(
          db.select({ username: users.username })
            .from(users)
            .where(eq(users.username.like(`${baseUsername}%`)))
        );
      
      // Find the highest suffix number
      let highestSuffix = 0;
      for (const user of existingUsernames) {
        const match = user.username.match(new RegExp(`^${baseUsername}(\\d+)$`));
        if (match) {
          const suffix = parseInt(match[1], 10);
          if (suffix > highestSuffix) {
            highestSuffix = suffix;
          }
        }
      }
      
      // Return username with the next number
      return `${baseUsername}${highestSuffix + 1}`;
    }
    
    // Return the base username if it doesn't exist
    return baseUsername;
  } catch (error: any) {
    logger.error(`Error suggesting username: ${error.message}`, {
      email,
      error: error.message,
      stack: error.stack
    });
    
    // Return a fallback username if there's an error
    return email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '') + Date.now().toString().slice(-4);
  }
}