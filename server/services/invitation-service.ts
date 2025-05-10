import { db } from "../../db";
import { users, invitations } from "../../shared/schema";
import { eq, and, gt } from "drizzle-orm";
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../middleware/logger';
import { sendInvitationEmail } from './email-service';
import { generateUsername } from '../utils/username-generator';

/**
 * Generate a unique invitation token
 */
function generateInvitationToken(): string {
  return uuidv4();
}

/**
 * Create and send an invitation to join the platform
 * 
 * @param email Email of the invitee
 * @param role Role to assign upon accepting invitation
 * @param inviterId ID of the user sending the invitation
 * @returns Created invitation or null if it failed
 */
export async function createInvitation(email: string, role: string, inviterId: number) {
  try {
    // Check if there's an existing active invitation for this email
    const existingInvitation = await db.query.invitations.findFirst({
      where: and(
        eq(invitations.email, email),
        eq(invitations.used, false),
        gt(invitations.expires, new Date())
      )
    });

    if (existingInvitation) {
      logger.info(`Using existing invitation for ${email}`, {
        service: 'invitation-service',
        action: 'create-invitation',
        status: 'using-existing',
        details: { email, role }
      });
      return existingInvitation;
    }

    // Create expiration date (48 hours from now)
    const expiresDate = new Date();
    expiresDate.setHours(expiresDate.getHours() + 48);

    // Generate invitation token
    const invitationToken = generateInvitationToken();

    // Create invitation record
    const [invitation] = await db.insert(invitations)
      .values({
        email,
        invitationToken,
        invitedBy: inviterId,
        role,
        expires: expiresDate,
        used: false
      })
      .returning();

    if (!invitation) {
      throw new Error('Failed to create invitation record');
    }

    // Get inviter name if available
    let inviterName: string | undefined;
    if (inviterId) {
      const inviter = await db.query.users.findFirst({
        where: eq(users.id, inviterId)
      });
      inviterName = inviter?.fullName;
    }

    // Send invitation email
    const emailSent = await sendInvitationEmail(
      email,
      role,
      invitationToken,
      inviterName
    );

    if (!emailSent) {
      logger.warn(`Failed to send invitation email to ${email}`, {
        service: 'invitation-service',
        action: 'send-invitation-email',
        status: 'error',
        details: { email, role }
      });
    }

    logger.info(`Created invitation for ${email} with role ${role}`, {
      service: 'invitation-service',
      action: 'create-invitation',
      status: 'success',
      details: { email, role }
    });

    return invitation;
  } catch (error: any) {
    logger.error(`Error creating invitation: ${error.message}`, {
      service: 'invitation-service',
      action: 'create-invitation',
      status: 'error',
      error: error.message,
      stack: error.stack
    });
    return null;
  }
}

/**
 * Verify an invitation token and mark it as used
 * 
 * @param token Invitation token to verify
 * @returns The invitation if valid, null otherwise
 */
export async function verifyInvitationToken(token: string) {
  try {
    // Find invitation record with matching token that is not used and not expired
    const invitation = await db.query.invitations.findFirst({
      where: and(
        eq(invitations.invitationToken, token),
        eq(invitations.used, false),
        gt(invitations.expires, new Date())
      )
    });

    if (!invitation) {
      logger.warn(`Invalid or expired invitation token: ${token}`, {
        service: 'invitation-service',
        action: 'verify-invitation',
        status: 'invalid-token'
      });
      return null;
    }

    logger.info(`Valid invitation token for ${invitation.email}`, {
      service: 'invitation-service',
      action: 'verify-invitation',
      status: 'success'
    });

    return invitation;
  } catch (error: any) {
    logger.error(`Error verifying invitation token: ${error.message}`, {
      service: 'invitation-service',
      action: 'verify-invitation',
      status: 'error',
      error: error.message,
      stack: error.stack
    });
    return null;
  }
}

/**
 * Mark an invitation as used after successful registration
 * 
 * @param token Invitation token to mark as used
 * @returns True if successful, false otherwise
 */
export async function markInvitationAsUsed(token: string) {
  try {
    const [updatedInvitation] = await db.update(invitations)
      .set({ used: true })
      .where(eq(invitations.invitationToken, token))
      .returning();

    logger.info(`Marked invitation as used for ${updatedInvitation.email}`, {
      service: 'invitation-service',
      action: 'mark-used',
      status: 'success'
    });

    return !!updatedInvitation;
  } catch (error: any) {
    logger.error(`Error marking invitation as used: ${error.message}`, {
      service: 'invitation-service',
      action: 'mark-used',
      status: 'error',
      error: error.message,
      stack: error.stack
    });
    return false;
  }
}

/**
 * Create a suggested username based on email
 * 
 * @param email Email address
 * @returns A suggested username
 */
export async function suggestUsername(email: string): Promise<string> {
  try {
    const localPart = email.split('@')[0];
    
    // Try to generate a username based on the email's local part
    let suggestedUsername = localPart
      .replace(/[^a-zA-Z0-9]/g, '') // Remove non-alphanumeric chars
      .toLowerCase();
    
    // Ensure username is at least 3 chars long
    if (suggestedUsername.length < 3) {
      suggestedUsername = generateUsername();
    }
    
    // Check if username already exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.username, suggestedUsername)
    });
    
    // If username exists, append a random number
    if (existingUser) {
      const randomSuffix = Math.floor(Math.random() * 1000);
      suggestedUsername = `${suggestedUsername}${randomSuffix}`;
    }
    
    return suggestedUsername;
  } catch (error) {
    // Fallback to a randomly generated username
    return generateUsername();
  }
}