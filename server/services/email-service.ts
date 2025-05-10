import formData from 'form-data';
import Mailgun from 'mailgun.js';
import { logger } from '../middleware/logger';

// Initialize Mailgun client
const mailgun = new Mailgun(formData);
const mg = mailgun.client({
  username: 'api',
  key: process.env.MAILGUN_API_KEY || '',
});

const domain = process.env.MAILGUN_DOMAIN || '';
const fromEmail = `LogiTrack <noreply@${domain}>`;

interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  template?: string;
  templateVars?: Record<string, any>;
}

/**
 * Sends an email using Mailgun
 */
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    if (!process.env.MAILGUN_API_KEY || !process.env.MAILGUN_DOMAIN) {
      throw new Error('Mailgun API key or domain not configured');
    }

    const { to, subject, text, html, template, templateVars } = options;

    const data: any = {
      from: fromEmail,
      to,
      subject,
    };

    // If using a template
    if (template) {
      data.template = template;
      if (templateVars) {
        Object.keys(templateVars).forEach(key => {
          data[`v:${key}`] = templateVars[key];
        });
      }
    } else {
      // Using direct content
      if (html) {
        data.html = html;
      }
      if (text) {
        data.text = text;
      }
    }

    const result = await mg.messages.create(domain, data);
    
    logger.info(`Email sent to ${to}`, {
      service: 'email-service',
      action: 'send-email',
      status: 'success',
      details: { recipient: to, subject, template: template || 'none' }
    });
    
    return true;
  } catch (error: any) {
    logger.error(`Failed to send email: ${error.message}`, {
      service: 'email-service',
      action: 'send-email',
      status: 'error',
      error: error.message,
      stack: error.stack
    });
    return false;
  }
}

/**
 * Send a welcome email to a new user
 */
export async function sendWelcomeEmail(
  toEmail: string,
  username: string,
  fullName?: string
): Promise<boolean> {
  const subject = 'Welcome to LogiTrack - Your Logistics Management Platform';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <img src="https://i.imgur.com/YourLogoHere.png" alt="LogiTrack Logo" style="max-width: 150px;">
      </div>
      
      <h1 style="color: #4F46E5; text-align: center; margin-bottom: 20px;">Welcome to LogiTrack!</h1>
      
      <p>Hello ${fullName || username},</p>
      
      <p>We're excited to welcome you to LogiTrack - your comprehensive logistics management platform. Your account has been successfully created, and you're now ready to start managing your shipments, tracking deliveries, and optimizing your logistics operations.</p>
      
      <h2 style="color: #4F46E5; margin-top: 30px;">Getting Started</h2>
      
      <ul style="margin-bottom: 20px;">
        <li>Log in to your account using your credentials</li>
        <li>Complete your profile information</li>
        <li>Connect your warehouses and inventory</li>
        <li>Create your first shipment</li>
      </ul>
      
      <div style="background-color: #F3F4F6; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p style="margin: 0; font-weight: bold;">Login Information:</p>
        <p style="margin: 10px 0 0;">Username: ${username}</p>
      </div>
      
      <p>If you have any questions or need assistance, please don't hesitate to contact our support team at support@${domain}.</p>
      
      <p>We're looking forward to helping you streamline your logistics operations!</p>
      
      <p>Best regards,<br>The LogiTrack Team</p>
      
      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; font-size: 12px; color: #6B7280;">
        <p>&copy; ${new Date().getFullYear()} LogiTrack. All rights reserved.</p>
        <p>This email was sent to ${toEmail}. If you believe this was sent in error, please ignore this email.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: toEmail,
    subject,
    html
  });
}

/**
 * Send an invitation email to join the platform
 */
export async function sendInvitationEmail(
  toEmail: string,
  role: string,
  invitationCode: string,
  senderName?: string
): Promise<boolean> {
  const invitationLink = `${process.env.APP_URL || ''}/auth?invitation=${invitationCode}`;
  
  const subject = 'You\'ve Been Invited to Join LogiTrack';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <img src="https://i.imgur.com/YourLogoHere.png" alt="LogiTrack Logo" style="max-width: 150px;">
      </div>
      
      <h1 style="color: #4F46E5; text-align: center; margin-bottom: 20px;">You've Been Invited to LogiTrack!</h1>
      
      <p>Hello,</p>
      
      <p>${senderName ? `${senderName} has` : 'You have been'} invited you to join LogiTrack as a <strong>${role}</strong>. LogiTrack is a comprehensive logistics management platform that helps you track shipments, manage inventory, and optimize your logistics operations.</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${invitationLink}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Accept Invitation</a>
      </div>
      
      <p>This invitation link will expire in 48 hours. If you don't create an account within this timeframe, you'll need to request a new invitation.</p>
      
      <p>If you have any questions or didn't expect this invitation, please contact support at support@${domain}.</p>
      
      <p>We look forward to having you on board!</p>
      
      <p>Best regards,<br>The LogiTrack Team</p>
      
      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; font-size: 12px; color: #6B7280;">
        <p>&copy; ${new Date().getFullYear()} LogiTrack. All rights reserved.</p>
        <p>If you believe this was sent in error, please ignore this email.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: toEmail,
    subject,
    html
  });
}

/**
 * Send a verification email with a code or link
 */
export async function sendVerificationEmail(
  toEmail: string,
  username: string,
  verificationCode: string
): Promise<boolean> {
  const verificationLink = `${process.env.APP_URL || ''}/verify-email?code=${verificationCode}`;
  
  const subject = 'Verify Your Email Address - LogiTrack';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <img src="https://i.imgur.com/YourLogoHere.png" alt="LogiTrack Logo" style="max-width: 150px;">
      </div>
      
      <h1 style="color: #4F46E5; text-align: center; margin-bottom: 20px;">Verify Your Email Address</h1>
      
      <p>Hello ${username},</p>
      
      <p>Thank you for creating an account with LogiTrack. To complete your registration and activate your account, please verify your email address by clicking the button below:</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${verificationLink}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Verify Email Address</a>
      </div>
      
      <p>Alternatively, you can use the following verification code:</p>
      
      <div style="background-color: #F3F4F6; padding: 15px; text-align: center; font-size: 24px; letter-spacing: 5px; font-weight: bold; border-radius: 5px; margin: 20px 0;">
        ${verificationCode}
      </div>
      
      <p>This code will expire in 24 hours. If you did not create an account on LogiTrack, please disregard this email.</p>
      
      <p>If you have any questions or need assistance, please contact our support team at support@${domain}.</p>
      
      <p>Best regards,<br>The LogiTrack Team</p>
      
      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; font-size: 12px; color: #6B7280;">
        <p>&copy; ${new Date().getFullYear()} LogiTrack. All rights reserved.</p>
        <p>This email was sent to ${toEmail}. If you believe this was sent in error, please ignore this email.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: toEmail,
    subject,
    html
  });
}

/**
 * Send a password reset email
 */
export async function sendPasswordResetEmail(
  toEmail: string,
  username: string,
  resetCode: string
): Promise<boolean> {
  const resetLink = `${process.env.APP_URL || ''}/reset-password?code=${resetCode}`;
  
  const subject = 'Reset Your Password - LogiTrack';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <img src="https://i.imgur.com/YourLogoHere.png" alt="LogiTrack Logo" style="max-width: 150px;">
      </div>
      
      <h1 style="color: #4F46E5; text-align: center; margin-bottom: 20px;">Reset Your Password</h1>
      
      <p>Hello ${username},</p>
      
      <p>We received a request to reset the password for your LogiTrack account. To proceed with resetting your password, please click the button below:</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetLink}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Reset Password</a>
      </div>
      
      <p>This link will expire in 1 hour. If you did not request a password reset, please ignore this email or contact support if you believe this is suspicious activity.</p>
      
      <p>If you have any questions or need assistance, please contact our support team at support@${domain}.</p>
      
      <p>Best regards,<br>The LogiTrack Team</p>
      
      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; font-size: 12px; color: #6B7280;">
        <p>&copy; ${new Date().getFullYear()} LogiTrack. All rights reserved.</p>
        <p>This email was sent to ${toEmail}. If you believe this was sent in error, please ignore this email.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: toEmail,
    subject,
    html
  });
}

/**
 * Send a device verification email
 */
export async function sendDeviceVerificationEmail(
  toEmail: string,
  username: string,
  deviceInfo: string,
  verificationCode: string
): Promise<boolean> {
  const verificationLink = `${process.env.APP_URL || ''}/verify-device?code=${verificationCode}`;
  
  const subject = 'Verify New Device - LogiTrack Security Alert';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <img src="https://i.imgur.com/YourLogoHere.png" alt="LogiTrack Logo" style="max-width: 150px;">
      </div>
      
      <h1 style="color: #4F46E5; text-align: center; margin-bottom: 20px;">New Device Login Detected</h1>
      
      <p>Hello ${username},</p>
      
      <p>We detected a login to your LogiTrack account from a new device. To ensure the security of your account, please verify this device by clicking the button below:</p>
      
      <div style="background-color: #FEF2F2; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #DC2626;">
        <p style="margin: 0; font-weight: bold;">Device Information:</p>
        <p style="margin: 10px 0 0;">${deviceInfo}</p>
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${verificationLink}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Yes, It Was Me</a>
      </div>
      
      <p>If you did not attempt to log in from this device, please secure your account immediately by:</p>
      
      <ol style="margin-bottom: 20px;">
        <li>Changing your password</li>
        <li>Enabling two-factor authentication if not already activated</li>
        <li>Contacting our support team at support@${domain}</li>
      </ol>
      
      <p>Verification code: <strong>${verificationCode}</strong></p>
      
      <p>This verification request will expire in 1 hour.</p>
      
      <p>Best regards,<br>The LogiTrack Security Team</p>
      
      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; font-size: 12px; color: #6B7280;">
        <p>&copy; ${new Date().getFullYear()} LogiTrack. All rights reserved.</p>
        <p>This email was sent to ${toEmail}. If you believe this was sent in error, please ignore this email.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: toEmail,
    subject,
    html
  });
}

/**
 * Send shipment notification email
 */
export async function sendShipmentNotificationEmail(
  toEmail: string,
  username: string,
  shipmentDetails: {
    trackingNumber: string;
    status: string;
    origin: string;
    destination: string;
    estimatedDelivery?: string;
  }
): Promise<boolean> {
  const trackingLink = `${process.env.APP_URL || ''}/shipments/${shipmentDetails.trackingNumber}`;
  
  const subject = `Shipment Update: ${shipmentDetails.trackingNumber} - ${shipmentDetails.status}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <img src="https://i.imgur.com/YourLogoHere.png" alt="LogiTrack Logo" style="max-width: 150px;">
      </div>
      
      <h1 style="color: #4F46E5; text-align: center; margin-bottom: 20px;">Shipment Update</h1>
      
      <p>Hello ${username},</p>
      
      <p>There has been an update to your shipment. Here are the details:</p>
      
      <div style="background-color: #F3F4F6; padding: 20px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Tracking Number:</strong> ${shipmentDetails.trackingNumber}</p>
        <p><strong>Status:</strong> ${shipmentDetails.status}</p>
        <p><strong>From:</strong> ${shipmentDetails.origin}</p>
        <p><strong>To:</strong> ${shipmentDetails.destination}</p>
        ${shipmentDetails.estimatedDelivery ? `<p><strong>Estimated Delivery:</strong> ${shipmentDetails.estimatedDelivery}</p>` : ''}
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${trackingLink}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Track Your Shipment</a>
      </div>
      
      <p>If you have any questions about your shipment, please contact our customer service team at support@${domain}.</p>
      
      <p>Thank you for choosing LogiTrack for your logistics needs!</p>
      
      <p>Best regards,<br>The LogiTrack Team</p>
      
      <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; font-size: 12px; color: #6B7280;">
        <p>&copy; ${new Date().getFullYear()} LogiTrack. All rights reserved.</p>
        <p>This email was sent to ${toEmail}. If you believe this was sent in error, please ignore this email.</p>
      </div>
    </div>
  `;

  return sendEmail({
    to: toEmail,
    subject,
    html
  });
}