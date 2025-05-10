import { db } from '../../db';
import { invitations, users } from '@shared/schema';
import { eq, and, desc, sql } from 'drizzle-orm';
import { createToken, markInvitationAsUsed, verifyInvitation } from './token';
import { logger } from '../middleware/logger';
import { sendInvitationEmail } from './email-service';
import { generateUsername, generateDisplayName } from '../utils/username-generator';
import { hashPassword } from './password-service';
import { z } from 'zod';

/**
 * Get all pending invitations
 * 
 * @returns List of pending invitations
 */
export async function getPendingInvitations() {
  try {
    const now = new Date();
    const results = await db.select({
      id: invitations.id,
      email: invitations.email,
      role: invitations.role,
      expires: invitations.expires,
      invitedBy: invitations.invitedBy,
      createdAt: invitations.createdAt
    })
      .from(invitations)
      .where(
        and(
          eq(invitations.used, false),
          sql`${invitations.expires} > ${now}`
        )
      )
      .orderBy(desc(invitations.createdAt))
      .execute();
      
    // Get inviter details
    const invitationsWithInviter = await Promise.all(
      results.map(async invitation => {
        let inviterName = 'Unknown';
        if (invitation.invitedBy) {
          const [inviter] = await db.select({
            username: users.username,
            displayName: users.displayName
          })
            .from(users)
            .where(eq(users.id, invitation.invitedBy))
            .execute();
            
          if (inviter) {
            inviterName = inviter.displayName || inviter.username;
          }
        }
        
        return {
          ...invitation,
          inviterName
        };
      })
    );
    
    return invitationsWithInviter;
  } catch (error: any) {
    logger.error(`Error getting pending invitations: ${error.message}`, {
      error: error.message,
      stack: error.stack
    });
    
    throw new Error('Failed to get pending invitations');
  }
}

/**
 * Create a new invitation
 * 
 * @param email Email address to invite
 * @param role Role to assign
 * @param invitedBy User ID of the admin who created the invitation
 * @returns Created invitation token
 */
export async function createInvitation(
  email: string,
  role: 'user' | 'admin' | 'warehouse_staff' | 'driver',
  invitedBy: number
): Promise<string> {
  try {
    const token = await createToken(invitedBy, 'invitation', 24 * 7); // 7 days
    
    const expires = new Date();
    expires.setDate(expires.getDate() + 7); // 7 days
    
    await db.insert(invitations).values({
      email,
      invitationToken: token,
      role,
      invitedBy,
      expires,
      used: false,
      createdAt: new Date()
    }).execute();
    
    // Get inviter name for the email
    const [inviter] = await db.select({
      username: users.username,
      displayName: users.displayName
    })
      .from(users)
      .where(eq(users.id, invitedBy))
      .execute();
      
    const inviterName = inviter ? (inviter.displayName || inviter.username) : 'An administrator';
    
    // Generate the invitation link
    // In a real application, this would be a frontend URL
    const invitationLink = `${process.env.BASE_URL || ''}/api/invitations/accept?token=${token}`;
    
    // Send invitation email
    await sendInvitationEmail(
      email,
      inviterName,
      role,
      invitationLink
    );
    
    return token;
  } catch (error: any) {
    logger.error(`Error creating invitation: ${error.message}`, {
      email,
      role,
      invitedBy,
      error: error.message,
      stack: error.stack
    });
    
    throw new Error('Failed to create invitation');
  }
}

/**
 * Cancel an invitation
 * 
 * @param id Invitation ID
 * @param canceledBy User ID of the admin who canceled the invitation
 * @returns Success status
 */
export async function cancelInvitation(id: number, canceledBy: number): Promise<boolean> {
  try {
    // Check if the invitation exists and is not used
    const [invitation] = await db.select()
      .from(invitations)
      .where(
        and(
          eq(invitations.id, id),
          eq(invitations.used, false)
        )
      )
      .execute();
      
    if (!invitation) {
      logger.warn(`Invitation not found or already used: ${id}`, {
        id,
        canceledBy
      });
      
      return false;
    }
    
    // Mark invitation as used with a special flag
    await db.update(invitations)
      .set({ 
        used: true, 
        notes: `Canceled by user ${canceledBy} on ${new Date().toISOString()}`
      })
      .where(eq(invitations.id, id))
      .execute();
      
    logger.info(`Invitation canceled: ${id}`, {
      id,
      canceledBy,
      email: invitation.email
    });
    
    return true;
  } catch (error: any) {
    logger.error(`Error canceling invitation: ${error.message}`, {
      id,
      canceledBy,
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Accept an invitation and create a user account
 * 
 * @param token Invitation token
 * @param userData User data for account creation
 * @returns Created user ID
 */
export async function acceptInvitation(
  token: string,
  userData: {
    username?: string;
    password: string;
    displayName?: string;
  }
): Promise<number | null> {
  try {
    // Verify the invitation
    const invitation = await verifyInvitation(token);
    
    if (!invitation) {
      logger.warn(`Invalid or expired invitation token: ${token}`);
      return null;
    }
    
    // Generate username if not provided
    const username = userData.username || await generateUsername(invitation.email);
    
    // Generate display name if not provided
    const displayName = userData.displayName || generateDisplayName(invitation.email);
    
    // Hash the password
    const hashedPassword = await hashPassword(userData.password);
    
    // Create the user account
    const [user] = await db.insert(users)
      .values({
        username,
        email: invitation.email,
        password: hashedPassword,
        displayName,
        role: invitation.role as any, // Type cast
        emailVerified: true, // Auto-verify email for invited users
        createdBy: invitation.invitedBy || null,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning({ id: users.id })
      .execute();
      
    if (!user) {
      throw new Error('Failed to create user account');
    }
    
    // Mark the invitation as used
    await markInvitationAsUsed(token);
    
    logger.info(`Invitation accepted and user created: ${user.id}`, {
      email: invitation.email,
      role: invitation.role,
      username
    });
    
    return user.id;
  } catch (error: any) {
    logger.error(`Error accepting invitation: ${error.message}`, {
      token,
      error: error.message,
      stack: error.stack
    });
    
    return null;
  }
}

/**
 * Check if an email address has a pending invitation
 * 
 * @param email Email address to check
 * @returns Boolean indicating if a pending invitation exists
 */
export async function hasPendingInvitation(email: string): Promise<boolean> {
  try {
    const now = new Date();
    const [result] = await db.select({ count: sql<number>`count(*)` })
      .from(invitations)
      .where(
        and(
          eq(invitations.email, email),
          eq(invitations.used, false),
          sql`${invitations.expires} > ${now}`
        )
      )
      .execute();
      
    return result.count > 0;
  } catch (error: any) {
    logger.error(`Error checking pending invitation: ${error.message}`, {
      email,
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Find a user with a username similar to a given name
 * 
 * This is used when generating usernames for invited users
 * 
 * @param username Username to search for
 * @returns List of similar usernames
 */
export async function findSimilarUsernames(username: string): Promise<string[]> {
  try {
    const results = await db.select({ username: users.username })
      .from(users)
      .where(sql`${users.username} LIKE ${`${username}%`}`)
      .execute();
      
    return results.map(user => user.username);
  } catch (error: any) {
    logger.error(`Error finding similar usernames: ${error.message}`, {
      username,
      error: error.message,
      stack: error.stack
    });
    
    return [];
  }
}