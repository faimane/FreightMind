import formData from 'form-data';
import Mailgun from 'mailgun.js';

const mailgun = new Mailgun(formData);

// Initialize Mailgun with API key and domain
const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY;
const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN || 'sandbox.mailgun.org';

let mg: ReturnType<typeof mailgun.client> | null = null;

if (MAILGUN_API_KEY) {
  mg = mailgun.client({
    username: 'api',
    key: MAILGUN_API_KEY,
  });
} else {
  console.warn("MAILGUN_API_KEY is not set. Email functionality will not work.");
}

const FROM_EMAIL = process.env.EMAIL_FROM || `noreply@${MAILGUN_DOMAIN}`;
const APP_NAME = 'LogisticsTracker';

interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * Send an email using Mailgun
 */
export async function sendEmail({ to, subject, text, html }: EmailOptions): Promise<boolean> {
  if (!MAILGUN_API_KEY || !mg) {
    console.error("Cannot send email: MAILGUN_API_KEY is not set");
    return false;
  }

  try {
    const msg = {
      to,
      from: FROM_EMAIL,
      subject,
      text,
      html,
    };

    await mg.messages.create(MAILGUN_DOMAIN, msg);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

/**
 * Send a verification email for account creation
 */
export async function sendVerificationEmail(email: string, token: string): Promise<boolean> {
  const verificationUrl = `${process.env.APP_URL || 'http://localhost:5000'}/api/auth/verify?token=${token}`;
  
  const subject = `Verify your ${APP_NAME} account`;
  const text = `Welcome to ${APP_NAME}!\n\nPlease verify your email address by clicking the link below:\n\n${verificationUrl}\n\nThis link will expire in 24 hours.\n\nIf you did not create an account, please ignore this email.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">Welcome to ${APP_NAME}!</h2>
      <p>Please verify your email address by clicking the button below:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${verificationUrl}" style="background-color: #3b82f6; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">
          Verify Email Address
        </a>
      </div>
      <p>Or copy and paste this link into your browser:</p>
      <p style="word-break: break-all; color: #6b7280;">${verificationUrl}</p>
      <p>This link will expire in 24 hours.</p>
      <p>If you did not create an account, please ignore this email.</p>
      <div style="margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 20px; color: #6b7280; font-size: 12px;">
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
  const linkUrl = `${process.env.APP_URL || 'http://localhost:5000'}/api/devices/link?token=${token}`;
  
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
      
      <div style="background-color: #f3f4f6; padding: 15px; border-radius: 4px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Status:</strong> <span style="color: #3b82f6; font-weight: bold;">${status}</span></p>
        ${estimatedDelivery ? `<p style="margin: 5px 0;"><strong>Estimated delivery:</strong> ${estimatedDelivery}</p>` : ''}
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${trackingUrl}" style="background-color: #3b82f6; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">
          Track Your Shipment
        </a>
      </div>
      
      <div style="margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 20px; color: #6b7280; font-size: 12px;">
        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({ to: email, subject, text, html });
}

/**
 * Send a notification email when an item is scanned and added to a shipment
 */
export async function sendItemScannedEmail(
  email: string,
  recipientName: string,
  trackingNumber: string,
  itemCode: string,
  itemType: string,
  quantity: number
): Promise<boolean> {
  const trackingUrl = `${process.env.APP_URL || 'http://localhost:5000'}/shipments/${trackingNumber}`;
  
  const subject = `New Item Added to Shipment ${trackingNumber}`;
  
  const text = `
    Hello ${recipientName},
    
    A new item has been added to your shipment (${trackingNumber}).
    
    Item Code: ${itemCode}
    Type: ${itemType}
    Quantity: ${quantity}
    
    You can view your shipment details here: ${trackingUrl}
    
    Best regards,
    The ${APP_NAME} Team
  `;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">Item Added to Shipment</h2>
      <p>Hello ${recipientName},</p>
      <p>A new item has been added to your shipment <strong>${trackingNumber}</strong> using our QR/barcode scanning system.</p>
      
      <div style="background-color: #f3f4f6; padding: 15px; border-radius: 4px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Item Code:</strong> ${itemCode}</p>
        <p style="margin: 5px 0;"><strong>Type:</strong> ${itemType}</p>
        <p style="margin: 5px 0;"><strong>Quantity:</strong> ${quantity}</p>
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${trackingUrl}" style="background-color: #3b82f6; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">
          View Shipment Details
        </a>
      </div>
      
      <p>If you have any questions about this update, please contact our support team.</p>
      
      <div style="margin-top: 40px; border-top: 1px solid #e5e7eb; padding-top: 20px; color: #6b7280; font-size: 12px;">
        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({ to: email, subject, text, html });
}