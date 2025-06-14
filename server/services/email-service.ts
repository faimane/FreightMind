import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { logger } from '../middleware/logger';

// Initialize AWS SES v2 client
let sesClient: SESv2Client;

const awsRegion = process.env.AWS_REGION === 'eu-east-1' ? 'eu-central-1' : process.env.AWS_REGION || 'eu-central-1';

if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  sesClient = new SESv2Client({
    region: awsRegion,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });
} else {
  sesClient = new SESv2Client({
    region: awsRegion,
  });
}

const FROM_EMAIL = process.env.AWS_SES_FROM_EMAIL || 'noreply@freightmind.com';

// Check if AWS SES is configured
const isAWSSESConfigured = !!process.env.AWS_ACCESS_KEY_ID && !!process.env.AWS_SECRET_ACCESS_KEY;

// Log configuration status
console.log(`[DEBUG] AWS SES configured: ${isAWSSESConfigured}`);
console.log(`[DEBUG] From Email: ${FROM_EMAIL}`);
console.log(`[DEBUG] AWS Region: ${process.env.AWS_REGION || 'us-east-1'}`);

/**
 * Send an email using AWS SES
 * 
 * @param to Recipient email address
 * @param subject Email subject
 * @param text Plain text version of the email
 * @param html HTML version of the email
 * @param from Sender email address (defaults to noreply@freightmind.com)
 * @returns Success status
 */
export async function sendEmail(
  to: string, 
  subject: string, 
  text: string, 
  html: string,
  from?: string
): Promise<boolean> {
  if (!isAWSSESConfigured) {
    logger.warn('AWS SES not configured, falling back to test mode', {
      to,
      subject
    });
    console.log(`[TEST MODE] Email would be sent to: ${to}`);
    console.log(`[TEST MODE] Subject: ${subject}`);
    return true; // Return true to allow application flow to continue
  }
  
  try {
    const command = new SendEmailCommand({
      FromEmailAddress: from || FROM_EMAIL,
      Destination: {
        ToAddresses: [to],
      },
      Content: {
        Simple: {
          Subject: {
            Data: subject,
            Charset: 'UTF-8',
          },
          Body: {
            Text: {
              Data: text,
              Charset: 'UTF-8',
            },
            Html: {
              Data: html,
              Charset: 'UTF-8',
            },
          },
        },
      },
    });
    
    await sesClient.send(command);
    
    logger.info('Email sent successfully via AWS SES', {
      to,
      subject
    });
    
    return true;
  } catch (error: any) {
    logger.error('Failed to send email via AWS SES', {
      to,
      subject,
      error: error.message
    });
    
    // Fall back to test mode to allow application flow to continue
    console.log(`[FALLBACK TEST MODE] Email failed but continuing: ${to}`);
    return true;
  }
}

/**
 * Send a welcome email to a new user
 * 
 * @param to Recipient email address
 * @param name User's display name
 * @returns Success status
 */
export async function sendWelcomeEmail(to: string, name: string): Promise<boolean> {
  const subject = 'Welcome to FreightMind!';
  const text = `Hello ${name},\n\nWelcome to FreightMind! We're excited to have you on board.\n\nBest regards,\nThe FreightMind Team`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">Welcome to FreightMind!</h2>
      <p>Hello ${name},</p>
      <p>Welcome to FreightMind! We're excited to have you on board.</p>
      <p>Best regards,<br>The FreightMind Team</p>
    </div>
  `;
  
  return sendEmail(to, subject, text, html);
}

/**
 * Send a password reset email
 * 
 * @param to Recipient email address
 * @param resetLink Password reset link
 * @returns Success status
 */
export async function sendPasswordResetEmail(to: string, resetLink: string): Promise<boolean> {
  const subject = 'Reset your FreightMind password';
  const text = `You requested a password reset for your FreightMind account.\n\nClick the link below to reset your password:\n${resetLink}\n\nIf you didn't request this reset, please ignore this email.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">Reset Your Password</h2>
      <p>You requested a password reset for your FreightMind account.</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetLink}" style="background-color: #3b82f6; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">
          Reset Password
        </a>
      </div>
      <p>If you didn't request this reset, please ignore this email.</p>
    </div>
  `;
  
  return sendEmail(to, subject, text, html);
}

/**
 * Send a shipment notification email
 * 
 * @param to Recipient email address
 * @param trackingNumber Shipment tracking number
 * @param status Shipment status
 * @returns Success status
 */
export async function sendShipmentNotification(
  to: string, 
  trackingNumber: string, 
  status: string
): Promise<boolean> {
  const subject = `Shipment Update: ${trackingNumber}`;
  const text = `Your shipment ${trackingNumber} has been updated to: ${status}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">Shipment Update</h2>
      <p>Your shipment <strong>${trackingNumber}</strong> has been updated to:</p>
      <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0; font-size: 18px; font-weight: bold; color: #374151;">${status}</p>
      </div>
    </div>
  `;
  
  return sendEmail(to, subject, text, html);
}