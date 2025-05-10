/**
 * Generate a random username
 * 
 * @returns Random username of format 'user_[random number]'
 */
export function generateUsername(): string {
  const timestamp = Date.now().toString();
  const randomPart = timestamp.slice(-6); // Use last 6 digits of timestamp for randomness
  return `user_${randomPart}`;
}

/**
 * Generate a random alphanumeric string
 * 
 * @param length Length of the string to generate
 * @returns Random string
 */
export function generateRandomString(length: number): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    result += characters.charAt(randomIndex);
  }
  
  return result;
}

/**
 * Generate a verification code (digits only)
 * 
 * @param length Length of code to generate
 * @returns Random digit code as string (e.g., "123456")
 */
export function generateVerificationCode(length: number = 6): string {
  const digits = '0123456789';
  let code = '';
  
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * digits.length);
    code += digits.charAt(randomIndex);
  }
  
  return code;
}