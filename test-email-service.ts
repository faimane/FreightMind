/**
 * Test script for email service functionality
 * 
 * This script will:
 * 1. Import the email service from the server
 * 2. Send a test email
 * 3. Log the result
 */

import { sendEmail } from './server/services/email';

// Test email content
const testEmail = {
  to: 'test@example.com', // Replace with your email address when running the test
  subject: 'FreightMind Email Service Test',
  text: 'This is a test email from the FreightMind application\'s email service.',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #2563eb;">FreightMind</h1>
      </div>
      <div style="margin-bottom: 20px;">
        <p>Hello,</p>
        <p>This is a test email from the FreightMind application's email service.</p>
        <p>If you're seeing this email, it means the email service is working correctly!</p>
      </div>
      <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin-top: 20px;">
        <p style="margin: 0; font-size: 14px; color: #6b7280;">This is an automated message, please do not reply to this email.</p>
      </div>
    </div>
  `,
};

/**
 * Send a test email using the application's email service
 */
async function sendTestEmailWithService() {
  console.log('Sending test email to:', testEmail.to);
  try {
    const success = await sendEmail(testEmail);
    if (success) {
      console.log('Email sent successfully via email service');
    } else {
      console.log('Email service returned false, email may not have been sent');
    }
    return success;
  } catch (error) {
    console.error('Failed to send email with email service:', error);
    throw error;
  }
}

// Run the test
sendTestEmailWithService()
  .then((result) => {
    console.log('Email service test completed with result:', result);
    process.exit(0);
  })
  .catch((error) => {
    console.error('Email service test failed:', error);
    process.exit(1);
  });