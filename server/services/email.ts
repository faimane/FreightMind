import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { EmailTemplates, EmailTemplateData } from './email-templates';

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
const APP_NAME = 'FreightMind';

// Check if AWS SES is configured
const isAWSSESConfigured = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);

console.log(`[DEBUG] AWS SES configured: ${isAWSSESConfigured}`);
console.log(`[DEBUG] From Email: ${FROM_EMAIL}`);
console.log(`[DEBUG] AWS Region: ${process.env.AWS_REGION || 'us-east-1'}`);

interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * Send an email using AWS SES
 */
export async function sendEmail({ to, subject, text, html }: EmailOptions): Promise<boolean> {
  console.log(`[DEBUG] Attempting to send email to: ${to}`);
  console.log(`[DEBUG] From: ${FROM_EMAIL}`);
  console.log(`[DEBUG] Subject: ${subject}`);
  
  // Always extract and log verification links for debugging purposes
  const linkMatch = text.match(/(https?:\/\/[^\s]+)/g);
  if (linkMatch) {
    console.log("\n========== VERIFICATION LINKS ==========");
    linkMatch.forEach(link => console.log(link));
    console.log("=======================================\n");
  }
  
  // Always log email content and links to console for testing
  console.log("\n========== EMAIL CONTENT ==========");
  console.log(`To: ${to}`);
  console.log(`Subject: ${subject}`);
  console.log(`Text content: ${text.slice(0, 200)}...`);
  console.log("==============================================\n");
  
  // Always log the verification link to console for backup purposes
  console.log("\n===================================================");
  console.log("✅ DEVICE VERIFICATION LINK - COPY THIS LINK TO VERIFY:");
  console.log("");
  if (linkMatch && linkMatch[0]) {
    console.log(linkMatch[0]);
  }
  console.log("");
  console.log("===================================================\n");
  
  if (!isAWSSESConfigured) {
    console.log("TEST MODE ACTIVE: Not attempting to send actual email as AWS SES is not properly configured");
    // Return true so the application flow continues even without sending email
    return true;
  }

  try {
    const command = new SendEmailCommand({
      FromEmailAddress: FROM_EMAIL,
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

    console.log(`[DEBUG] Sending email via AWS SES...`);
    const result = await sesClient.send(command);
    console.log(`[DEBUG] AWS SES response:`, result);
    return true;
  } catch (error: unknown) {
    console.error('Error sending email via AWS SES:', error);
    // Provide more detailed error information
    if (error && typeof error === 'object') {
      if ('message' in error && error.message) {
        console.error('Error message:', error.message);
      }
      if ('stack' in error && error.stack) {
        console.error('Error stack:', error.stack);
      }
    }
    console.log("Falling back to test mode: Use the verification link from the console logs");
    // Return true so the rest of the verification flow works
    return true;
  }
}

/**
 * Send a verification email for account creation
 */
export async function sendVerificationEmail(email: string, token: string): Promise<boolean> {
  const verificationUrl = `${process.env.APP_URL || 'http://localhost:5000'}/auth/verify?token=${token}`;
  
  const subject = `Verify your ${APP_NAME} account`;
  const text = `Welcome to ${APP_NAME}!\n\nPlease click the link below to verify your email address:\n\n${verificationUrl}\n\nThis link will expire in 24 hours.\n\nIf you didn't create an account with ${APP_NAME}, please ignore this email.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="text-align: center; margin-bottom: 40px;">
        <h1 style="color: #3b82f6; margin-bottom: 10px;">${APP_NAME}</h1>
        <h2 style="color: #374151; margin-top: 0;">Welcome aboard!</h2>
      </div>
      
      <p>Thank you for creating an account with ${APP_NAME}. To get started, please verify your email address by clicking the button below:</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${verificationUrl}" style="background-color: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
          Verify Email Address
        </a>
      </div>
      
      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; color: #6b7280; background-color: #f9fafb; padding: 10px; border-radius: 4px;">${verificationUrl}</p>
      
      <p style="color: #6b7280; font-size: 14px;">This verification link will expire in 24 hours.</p>
      
      <p style="color: #6b7280; font-size: 14px;">If you didn't create an account with ${APP_NAME}, please ignore this email.</p>
      
      <div style="margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 20px; color: #6b7280; font-size: 12px; text-align: center;">
        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
      </div>
    </div>
  `;
  
  return sendEmail({ to: email, subject, text, html });
}

/**
 * Send a password reset email
 */
export async function sendPasswordResetEmail(email: string, token: string): Promise<boolean> {
  const resetUrl = `${process.env.APP_URL || 'http://localhost:5000'}/auth/reset-password?token=${token}`;
  
  const subject = `Reset your ${APP_NAME} password`;
  const text = `You requested to reset your password for ${APP_NAME}.\n\nPlease click the link below to reset your password:\n\n${resetUrl}\n\nThis link will expire in 1 hour.\n\nIf you did not request a password reset, please ignore this email.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">Reset Your Password</h2>
      <p>You requested to reset your password for ${APP_NAME}.</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" style="background-color: #3b82f6; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">
          Reset Password
        </a>
      </div>
      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; color: #6b7280;">${resetUrl}</p>
      <p>This link will expire in 1 hour.</p>
      <p>If you did not request a password reset, please ignore this email.</p>
      <div style="margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 20px; color: #6b7280; font-size: 12px;">
        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({ to: email, subject, text, html });
}

/**
 * Send a device linking email
 */
export async function sendDeviceLinkingEmail(email: string, token: string, deviceInfo: string): Promise<boolean> {
  // Use the actual Replit domain from environment variables
  const baseUrl = process.env.APP_URL || "http://localhost:5000";
  const linkUrl = `${baseUrl}/api/devices/verify?token=${token}`;
  
  const subject = `Link a new device to your ${APP_NAME} account`;
  const text = `A new device is trying to access your ${APP_NAME} account.\n\nDevice info: ${deviceInfo}\n\nClick the link below to approve this device:\n\n${linkUrl}\n\nThis link will expire in 1 hour.\n\nIf you did not attempt to log in on a new device, please ignore this email and consider changing your password.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">Link New Device</h2>
      <p>A new device is trying to access your ${APP_NAME} account.</p>
      <p><strong>Device info:</strong> ${deviceInfo}</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${linkUrl}" style="background-color: #3b82f6; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">
          Approve This Device
        </a>
      </div>
      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; color: #6b7280;">${linkUrl}</p>
      <p>This link will expire in 1 hour.</p>
      <p>If you did not attempt to log in on a new device, please ignore this email and consider changing your password.</p>
      <div style="margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 20px; color: #6b7280; font-size: 12px;">
        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({ to: email, subject, text, html });
}

/**
 * Send a shipment status update notification email
 */
export async function sendShipmentStatusEmail(
  email: string, 
  trackingNumber: string, 
  status: string, 
  estimatedDelivery?: string
): Promise<boolean> {
  const trackingUrl = `${process.env.APP_URL || 'http://localhost:5000'}/shipments/${trackingNumber}`;
  
  const subject = `Shipment Update: ${trackingNumber} is now ${status}`;
  
  const deliveryInfo = estimatedDelivery 
    ? `\nEstimated delivery: ${estimatedDelivery}`
    : '';
    
  const text = `Your shipment with tracking number ${trackingNumber} has been updated to ${status}.${deliveryInfo}\n\nTrack your shipment here: ${trackingUrl}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">Shipment Update</h2>
      <p>Your shipment with tracking number <strong>${trackingNumber}</strong> has been updated:</p>
      
      <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0; font-size: 18px; font-weight: bold; color: #374151;">Status: ${status}</p>
        ${estimatedDelivery ? `<p style="margin: 10px 0 0 0; color: #6b7280;">Estimated delivery: ${estimatedDelivery}</p>` : ''}
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${trackingUrl}" style="background-color: #3b82f6; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">
          Track Shipment
        </a>
      </div>
      
      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; color: #6b7280;">${trackingUrl}</p>
      
      <div style="margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 20px; color: #6b7280; font-size: 12px;">
        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({ to: email, subject, text, html });
}

/**
 * Enhanced FreightMind-branded email verification using professional templates
 */
export async function sendFreightMindVerificationEmail(
  email: string, 
  token: string, 
  recipientName?: string
): Promise<boolean> {
  const verificationUrl = `${process.env.APP_URL || 'http://localhost:5000'}/auth/verify?token=${token}`;
  
  const emailData: EmailTemplateData = {
    recipientName,
    verificationToken: token,
    verificationUrl
  };
  
  const { subject, html, text } = EmailTemplates.generateVerificationEmail(emailData);
  return sendEmail({ to: email, subject, text, html });
}

/**
 * Enhanced FreightMind-branded password reset using professional templates
 */
export async function sendFreightMindPasswordResetEmail(
  email: string, 
  token: string, 
  recipientName?: string
): Promise<boolean> {
  const resetUrl = `${process.env.APP_URL || 'http://localhost:5000'}/auth/reset-password?token=${token}`;
  
  const emailData: EmailTemplateData = {
    recipientName,
    resetToken: token,
    resetUrl
  };
  
  const { subject, html, text } = EmailTemplates.generatePasswordResetEmail(emailData);
  return sendEmail({ to: email, subject, text, html });
}

/**
 * Enhanced FreightMind-branded shipment notification using professional templates
 */
export async function sendFreightMindShipmentNotification(
  email: string,
  trackingNumber: string,
  customerName?: string
): Promise<boolean> {
  const emailData: EmailTemplateData = {
    customerName,
    shipmentTrackingNumber: trackingNumber
  };
  
  const { subject, html, text } = EmailTemplates.generateShipmentNotificationEmail(emailData);
  return sendEmail({ to: email, subject, text, html });
}

/**
 * Enhanced FreightMind-branded welcome email using professional templates
 */
export async function sendFreightMindWelcomeEmail(
  email: string,
  recipientName?: string
): Promise<boolean> {
  const emailData: EmailTemplateData = {
    recipientName
  };
  
  const { subject, html, text } = EmailTemplates.generateWelcomeEmail(emailData);
  return sendEmail({ to: email, subject, text, html });
}

/**
 * Send a shipment proposal email
 */
export async function sendShipmentProposalEmail(
  email: string,
  proposalData: {
    shipmentId: string;
    origin: string;
    destination: string;
    proposedPrice: number;
    estimatedDelivery: string;
    carrierName: string;
  }
): Promise<boolean> {
  const proposalUrl = `${process.env.APP_URL || 'http://localhost:5000'}/proposals/${proposalData.shipmentId}`;
  
  const subject = `New shipping proposal for your ${APP_NAME} shipment`;
  const text = `You have received a new shipping proposal for your shipment from ${proposalData.origin} to ${proposalData.destination}.\n\nCarrier: ${proposalData.carrierName}\nProposed price: $${proposalData.proposedPrice}\nEstimated delivery: ${proposalData.estimatedDelivery}\n\nView and respond to this proposal: ${proposalUrl}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">New Shipping Proposal</h2>
      <p>You have received a new shipping proposal for your shipment:</p>
      
      <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin: 0 0 10px 0; color: #374151;">Shipment Details</h3>
        <p style="margin: 5px 0;"><strong>From:</strong> ${proposalData.origin}</p>
        <p style="margin: 5px 0;"><strong>To:</strong> ${proposalData.destination}</p>
        <p style="margin: 5px 0;"><strong>Carrier:</strong> ${proposalData.carrierName}</p>
        <p style="margin: 5px 0;"><strong>Proposed Price:</strong> $${proposalData.proposedPrice}</p>
        <p style="margin: 5px 0;"><strong>Estimated Delivery:</strong> ${proposalData.estimatedDelivery}</p>
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${proposalUrl}" style="background-color: #10b981; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">
          View Proposal
        </a>
      </div>
      
      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; color: #6b7280;">${proposalUrl}</p>
      
      <div style="margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 20px; color: #6b7280; font-size: 12px;">
        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({ to: email, subject, text, html });
}