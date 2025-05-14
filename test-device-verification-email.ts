/**
 * Test script for device verification email functionality
 * 
 * This script will:
 * 1. Import the necessary functions
 * 2. Generate a simulated device linking token
 * 3. Send a test device verification email
 * 4. Log the result
 */

import { sendDeviceLinkingEmail } from './server/services/email';

/**
 * Send a test device verification email
 */
async function sendTestDeviceVerificationEmail() {
  // Test email recipient and user info
  const email = 'test@example.com'; // Replace with your email address when running the test
  const name = 'Test User';
  const deviceName = 'MacBook Pro';
  
  // Generate a fake token for testing
  const token = `verification-${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
  
  // Create a test verification link
  const verificationLink = `https://freightmind.co/api/verification/verify-device?token=${token}`;
  
  console.log('Sending device verification email to:', email);
  console.log('Device name:', deviceName);
  console.log('Verification link:', verificationLink);
  
  try {
    const success = await sendDeviceLinkingEmail(
      email,
      name,
      deviceName,
      verificationLink
    );
    
    if (success) {
      console.log('Device verification email sent successfully');
    } else {
      console.log('Device verification email service returned false, email may not have been sent');
    }
    
    return success;
  } catch (error) {
    console.error('Failed to send device verification email:', error);
    throw error;
  }
}

// Run the test
sendTestDeviceVerificationEmail()
  .then((result) => {
    console.log('Device verification email test completed with result:', result);
    process.exit(0);
  })
  .catch((error) => {
    console.error('Device verification email test failed:', error);
    process.exit(1);
  });