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
  to: 'fadil_aimane@outlook.com',
  subject: 'Welcome to FreightMind!',
  text: 'Welcome to FreightMind, your comprehensive logistics management platform!',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #2563eb;">Welcome to FreightMind!</h1>
      </div>
      <div style="margin-bottom: 20px;">
        <p>Hello,</p>
        <p>Welcome to FreightMind, your comprehensive logistics management platform!</p>
        <p>We're excited to have you on board. With FreightMind, you can:</p>
        <ul style="margin-top: 10px; margin-bottom: 15px;">
          <li>Track shipments in real-time</li>
          <li>Manage warehouses and inventory</li>
          <li>Get AI-powered shipping recommendations</li>
          <li>Communicate with team members</li>
          <li>And much more!</li>
        </ul>
        <p>If you have any questions, feel free to reach out to our support team.</p>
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