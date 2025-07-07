import { db } from '../../db';
import { users } from '../../shared/schema';
import { eq, like } from 'drizzle-orm';
import { createContextLogger } from '../middleware/logger';

const logger = createContextLogger({ context: 'username-generator' });

/**
 * Generate a username from an email address
 * 
 * @param email User's email address
 * @returns Generated username
 */
export async function generateUsername(email: string): Promise<string> {
  // Start with the email's local part (before the @)
  let baseUsername = email.split('@')[0];

  // Remove special characters, replace with underscores
  baseUsername = baseUsername
    .replace(/[^a-zA-Z0-9]/g, '_')
    .replace(/_+/g, '_')
    .toLowerCase();

  // Remove leading/trailing underscores
  baseUsername = baseUsername.replace(/^_+|_+$/g, '');

  // If username is too short, add "user" prefix
  if (baseUsername.length < 3) {
    baseUsername = `user_${baseUsername}`;
  }

  // Check if username already exists
  const userExists = await db.select({ id: users.id })
    .from(users)
    .where(eq(users.username, baseUsername))
    .limit(1);

  // If username is available, return it
  if (userExists.length === 0) {
    return baseUsername;
  }

  // Username exists, so we need to add a number
  let usernameTaken = true;
  let suffix = 1;
  let newUsername = '';

  // Find existing similar usernames to determine the next available number
  const similarUsernames = await db.select({ username: users.username })
    .from(users)
    .where(like(users.username, `${baseUsername}%`))
    .execute();

  // Extract existing numeric suffixes to avoid collisions
  const existingSuffixes = similarUsernames
    .map(user => {
      const match = user.username.match(new RegExp(`^${baseUsername}(\\d+)$`));
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter(num => num > 0)
    .sort((a, b) => a - b);

  // Determine the next available suffix
  if (existingSuffixes.length > 0) {
    // Find first gap in sequence or use next number after the highest
    let prevSuffix = 0;
    for (const currentSuffix of existingSuffixes) {
      if (currentSuffix > prevSuffix + 1) {
        suffix = prevSuffix + 1;
        break;
      }
      prevSuffix = currentSuffix;
    }
    
    // If no gaps found, use the next number after the highest
    if (suffix === 1) {
      suffix = existingSuffixes[existingSuffixes.length - 1] + 1;
    }
  }

  // Try up to 100 different suffixes (shouldn't reach this limit in practice)
  while (usernameTaken && suffix <= 100) {
    newUsername = `${baseUsername}${suffix}`;
    
    const existingUser = await db.select({ id: users.id })
      .from(users)
      .where(eq(users.username, newUsername))
      .limit(1);
      
    if (existingUser.length === 0) {
      usernameTaken = false;
    } else {
      suffix++;
    }
  }

  // If we somehow couldn't find an unused username with numeric suffix,
  // add a timestamp to ensure uniqueness
  if (usernameTaken) {
    const timestamp = Date.now().toString().slice(-6);
    newUsername = `${baseUsername}_${timestamp}`;
    
    logger.warn(`Had to use timestamp-based username: ${newUsername}`, {
      baseUsername,
      email: email.split('@')[1]  // Log only domain part of email for privacy
    });
  }

  return newUsername;
}

/**
 * Generate a display name from an email or invitation
 * 
 * @param email User's email address
 * @returns Generated display name
 */
export function generateDisplayName(email: string): string {
  // Start with the email's local part (before the @)
  const localPart = email.split('@')[0];
  
  // Replace underscores and dots with spaces
  let displayName = localPart.replace(/[_\.]/g, ' ');
  
  // Capitalize each word
  displayName = displayName
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
    
  return displayName;
}