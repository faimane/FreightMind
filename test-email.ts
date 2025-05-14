/**
 * Test script for email sending using Mailgun integration
 * 
 * This script will:
 * 1. Import the necessary dependencies
 * 2. Configure the Mailgun client
 * 3. Send a test email
 * 4. Log the result
 */

import Mailgun from 'mailgun.js';
import formData from 'form-data';

// Check for required environment variables
if (!process.env.MAILGUN_API_KEY) {
  console.error('MAILGUN_API_KEY is not set');
  process.exit(1);
}

if (!process.env.MAILGUN_DOMAIN) {
  console.error('MAILGUN_DOMAIN is not set');
  process.exit(1);
}

// Initialize Mailgun client
const mailgun = new Mailgun(formData);
const mg = mailgun.client({ username: 'api', key: process.env.MAILGUN_API_KEY });

// Test email data
const emailData = {
  from: 'FreightMind <noreply@freightmind.co>',
  to: 'test@example.com', // Replace with your email address when running the test
  subject: 'FreightMind Email Test',
  text: 'This is a test email from FreightMind application.',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #2563eb;">FreightMind</h1>
      </div>
      <div style="margin-bottom: 20px;">
        <p>Hello,</p>
        <p>This is a test email from the FreightMind application.</p>
        <p>If you're seeing this email, it means the email integration is working correctly!</p>
      </div>
      <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin-top: 20px;">
        <p style="margin: 0; font-size: 14px; color: #6b7280;">This is an automated message, please do not reply to this email.</p>
      </div>
    </div>
  `,
};

/**
 * Send a test email and log the result
 */
async function sendTestEmail() {
  console.log('Sending test email to:', emailData.to);
  try {
    const response = await mg.messages.create(process.env.MAILGUN_DOMAIN!, emailData);
    console.log('Email sent successfully:', response);
    return response;
  } catch (error) {
    console.error('Failed to send email:', error);
    throw error;
  }
}

// Run the test
sendTestEmail()
  .then(() => {
    console.log('Email test completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Email test failed:', error);
    process.exit(1);
  });