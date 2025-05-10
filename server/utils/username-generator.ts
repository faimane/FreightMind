/**
 * Generates a username based on an email address
 * 
 * @param email The email address to derive username from
 * @returns A username based on the email address
 */
export function generateUsername(email: string): string {
  if (!email || typeof email !== 'string') {
    return `user${Date.now().toString().slice(-6)}`;
  }
  
  // Get the part before the @ symbol
  const localPart = email.split('@')[0];
  
  // Remove special characters and dots
  const sanitized = localPart
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
  
  // If sanitized result is too short, add a fallback
  if (sanitized.length < 3) {
    return `user${sanitized}${Date.now().toString().slice(-4)}`;
  }
  
  return sanitized;
}

/**
 * Generates a random username
 * 
 * @returns A random username
 */
export function generateRandomUsername(): string {
  const adjectives = [
    'happy', 'clever', 'bright', 'swift', 'calm', 'eager',
    'brave', 'gentle', 'kind', 'vivid', 'proud', 'bold'
  ];
  
  const nouns = [
    'tiger', 'eagle', 'lion', 'wolf', 'bear', 'fox', 
    'dolphin', 'panda', 'koala', 'hawk', 'falcon', 'deer'
  ];
  
  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const numbers = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  
  return `${adjective}${noun}${numbers}`;
}