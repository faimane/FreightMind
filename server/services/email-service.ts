import Mailgun from 'mailgun.js';
import FormData from 'form-data';
import { logger } from '../middleware/logger';

// Check for required environment variables
const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY;
const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN;

// Initialize Mailgun client
let mailgun: any = null;
let mg: any = null;

// Function to initialize Mailgun client
function initializeMailgun() {
  if (!MAILGUN_API_KEY || !MAILGUN_DOMAIN) {
    logger.warn('Mailgun configuration is missing. Email functionality will be disabled.');
    return false;
  }
  
  try {
    mailgun = new Mailgun(FormData);
    mg = mailgun.client({ username: 'api', key: MAILGUN_API_KEY });
    logger.info('Mailgun client initialized successfully');
    return true;
  } catch (error: any) {
    logger.error(`Failed to initialize Mailgun client: ${error.message}`);
    return false;
  }
}

// Initialize the client when this module is loaded
const isMailgunInitialized = initializeMailgun();

/**
 * Send an email using Mailgun
 * 
 * @param to Recipient email address
 * @param subject Email subject
 * @param text Plain text email content
 * @param html HTML email content (optional)
 * @param from Sender email address (uses default if not provided)
 * @returns Boolean indicating success or failure
 */
export async function sendEmail(
  to: string,
  subject: string,
  text: string,
  html?: string,
  from: string = `LogiTrack <noreply@${MAILGUN_DOMAIN}>`
): Promise<boolean> {
  if (!isMailgunInitialized) {
    logger.warn('Cannot send email: Mailgun client not initialized', {
      to,
      subject
    });
    return false;
  }
  
  try {
    const data = {
      from,
      to,
      subject,
      text,
      html: html || text
    };
    
    const response = await mg.messages.create(MAILGUN_DOMAIN, data);
    
    logger.info('Email sent successfully', {
      to,
      subject,
      messageId: response.id
    });
    
    return true;
  } catch (error: any) {
    logger.error(`Error sending email: ${error.message}`, {
      to,
      subject,
      error: error.message,
      stack: error.stack
    });
    
    return false;
  }
}

/**
 * Send a welcome email to a new user
 * 
 * @param email Recipient email address
 * @param username Username of the new user
 * @param fullName Full name of the user (optional)
 * @returns Boolean indicating success or failure
 */
export async function sendWelcomeEmail(
  email: string, 
  username: string,
  fullName?: string
): Promise<boolean> {
  const subject = 'Welcome to LogiTrack!';
  
  const greeting = fullName ? `Hi ${fullName},` : `Hi ${username},`;
  
  const text = `
${greeting}

Welcome to LogiTrack, your comprehensive logistics management platform!

Your account has been successfully created with the username: ${username}

With LogiTrack, you can:
- Track shipments in real-time
- Manage warehouses and inventory
- Monitor driver locations
- Generate optimized shipping recommendations
- Access advanced analytics and reporting

To get started, simply log in to your account and explore the dashboard.

If you have any questions or need assistance, please don't hesitate to contact our support team.

Best regards,
The LogiTrack Team
`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
    .container { padding: 20px; border: 1px solid #ddd; border-radius: 5px; }
    .header { background: linear-gradient(135deg, #4f46e5, #6366f1); color: white; padding: 20px; border-radius: 5px 5px 0 0; }
    .content { padding: 20px; }
    .footer { font-size: 12px; color: #666; margin-top: 30px; text-align: center; }
    h1 { margin: 0; }
    ul { padding-left: 20px; }
    .button { display: inline-block; background: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome to LogiTrack!</h1>
    </div>
    <div class="content">
      <p>${greeting}</p>
      
      <p>Welcome to LogiTrack, your comprehensive logistics management platform!</p>
      
      <p>Your account has been successfully created with the username: <strong>${username}</strong></p>
      
      <p>With LogiTrack, you can:</p>
      <ul>
        <li>Track shipments in real-time</li>
        <li>Manage warehouses and inventory</li>
        <li>Monitor driver locations</li>
        <li>Generate optimized shipping recommendations</li>
        <li>Access advanced analytics and reporting</li>
      </ul>
      
      <p>To get started, simply log in to your account and explore the dashboard.</p>
      
      <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
      
      <p>Best regards,<br>
      The LogiTrack Team</p>
    </div>
    <div class="footer">
      <p>This is an automated message, please do not reply directly to this email.</p>
    </div>
  </div>
</body>
</html>
`;

  return await sendEmail(email, subject, text, html);
}

/**
 * Send an invitation email to a new user
 * 
 * @param email Recipient email address
 * @param invitationToken Invitation token for the new user
 * @param role Role assigned to the new user
 * @param inviterName Name of the person who sent the invitation (optional)
 * @returns Boolean indicating success or failure
 */
export async function sendInvitationEmail(
  email: string,
  invitationToken: string,
  role: string,
  inviterName?: string
): Promise<boolean> {
  const subject = 'You\'ve been invited to join LogiTrack';
  
  // Construct the invitation URL
  const invitationUrl = `${process.env.APP_URL || ''}/register?token=${invitationToken}`;
  
  const invitedBy = inviterName 
    ? `You've been invited by ${inviterName} to join LogiTrack` 
    : `You've been invited to join LogiTrack`;
  
  const roleName = role.replace('_', ' ');
  
  const text = `
Hello,

${invitedBy} as a ${roleName}.

LogiTrack is a comprehensive logistics management platform that helps you track shipments, manage inventory, and optimize your logistics operations.

To accept this invitation and create your account, please click on the link below:
${invitationUrl}

This invitation link will expire in 7 days.

If you have any questions, please contact the person who invited you.

Best regards,
The LogiTrack Team
`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
    .container { padding: 20px; border: 1px solid #ddd; border-radius: 5px; }
    .header { background: linear-gradient(135deg, #4f46e5, #6366f1); color: white; padding: 20px; border-radius: 5px 5px 0 0; }
    .content { padding: 20px; }
    .button-container { text-align: center; margin: 30px 0; }
    .button { display: inline-block; background: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; }
    .footer { font-size: 12px; color: #666; margin-top: 30px; text-align: center; }
    h1 { margin: 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>You're Invited!</h1>
    </div>
    <div class="content">
      <p>Hello,</p>
      
      <p>${invitedBy} as a <strong>${roleName}</strong>.</p>
      
      <p>LogiTrack is a comprehensive logistics management platform that helps you track shipments, manage inventory, and optimize your logistics operations.</p>
      
      <div class="button-container">
        <a href="${invitationUrl}" class="button">Accept Invitation</a>
      </div>
      
      <p>This invitation link will expire in 7 days.</p>
      
      <p>If you have any questions, please contact the person who invited you.</p>
      
      <p>Best regards,<br>
      The LogiTrack Team</p>
    </div>
    <div class="footer">
      <p>If you're having trouble with the button above, copy and paste the URL below into your web browser:</p>
      <p>${invitationUrl}</p>
    </div>
  </div>
</body>
</html>
`;

  return await sendEmail(email, subject, text, html);
}

/**
 * Send an email verification email
 * 
 * @param email Recipient email address
 * @param verificationToken Verification token
 * @param username Username of the user
 * @returns Boolean indicating success or failure
 */
export async function sendVerificationEmail(
  email: string,
  verificationToken: string,
  username: string
): Promise<boolean> {
  const subject = 'Verify your email address';
  
  // Construct the verification URL
  const verificationUrl = `${process.env.APP_URL || ''}/verify-email?token=${verificationToken}`;
  
  const text = `
Hello ${username},

Please verify your email address to complete your registration and secure your LogiTrack account.

Click on the link below to verify your email:
${verificationUrl}

This verification link will expire in 24 hours.

If you did not sign up for LogiTrack, please ignore this email.

Best regards,
The LogiTrack Team
`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
    .container { padding: 20px; border: 1px solid #ddd; border-radius: 5px; }
    .header { background: linear-gradient(135deg, #4f46e5, #6366f1); color: white; padding: 20px; border-radius: 5px 5px 0 0; }
    .content { padding: 20px; }
    .button-container { text-align: center; margin: 30px 0; }
    .button { display: inline-block; background: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; }
    .footer { font-size: 12px; color: #666; margin-top: 30px; text-align: center; }
    .warning { color: #bf0000; font-style: italic; }
    h1 { margin: 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Verify Your Email</h1>
    </div>
    <div class="content">
      <p>Hello ${username},</p>
      
      <p>Please verify your email address to complete your registration and secure your LogiTrack account.</p>
      
      <div class="button-container">
        <a href="${verificationUrl}" class="button">Verify Email Address</a>
      </div>
      
      <p>This verification link will expire in 24 hours.</p>
      
      <p class="warning">If you did not sign up for LogiTrack, please ignore this email.</p>
      
      <p>Best regards,<br>
      The LogiTrack Team</p>
    </div>
    <div class="footer">
      <p>If you're having trouble with the button above, copy and paste the URL below into your web browser:</p>
      <p>${verificationUrl}</p>
    </div>
  </div>
</body>
</html>
`;

  return await sendEmail(email, subject, text, html);
}

/**
 * Send a password reset email
 * 
 * @param email Recipient email address
 * @param resetToken Password reset token
 * @param username Username of the user
 * @returns Boolean indicating success or failure
 */
export async function sendPasswordResetEmail(
  email: string,
  resetToken: string,
  username: string
): Promise<boolean> {
  const subject = 'Reset your LogiTrack password';
  
  // Construct the reset URL
  const resetUrl = `${process.env.APP_URL || ''}/reset-password?token=${resetToken}`;
  
  const text = `
Hello ${username},

We received a request to reset the password for your LogiTrack account.

Click on the link below to reset your password:
${resetUrl}

This password reset link will expire in 1 hour.

If you did not request a password reset, please ignore this email or contact support if you have concerns.

Best regards,
The LogiTrack Team
`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
    .container { padding: 20px; border: 1px solid #ddd; border-radius: 5px; }
    .header { background: linear-gradient(135deg, #4f46e5, #6366f1); color: white; padding: 20px; border-radius: 5px 5px 0 0; }
    .content { padding: 20px; }
    .button-container { text-align: center; margin: 30px 0; }
    .button { display: inline-block; background: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; }
    .footer { font-size: 12px; color: #666; margin-top: 30px; text-align: center; }
    .warning { color: #bf0000; font-style: italic; }
    h1 { margin: 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Password Reset</h1>
    </div>
    <div class="content">
      <p>Hello ${username},</p>
      
      <p>We received a request to reset the password for your LogiTrack account.</p>
      
      <div class="button-container">
        <a href="${resetUrl}" class="button">Reset Password</a>
      </div>
      
      <p>This password reset link will expire in 1 hour.</p>
      
      <p class="warning">If you did not request a password reset, please ignore this email or contact support if you have concerns.</p>
      
      <p>Best regards,<br>
      The LogiTrack Team</p>
    </div>
    <div class="footer">
      <p>If you're having trouble with the button above, copy and paste the URL below into your web browser:</p>
      <p>${resetUrl}</p>
    </div>
  </div>
</body>
</html>
`;

  return await sendEmail(email, subject, text, html);
}

/**
 * Send an email for device verification
 * 
 * @param email Recipient email address
 * @param verificationToken Device verification token
 * @param username Username of the user
 * @param deviceInfo Information about the device being verified
 * @returns Boolean indicating success or failure
 */
export async function sendDeviceVerificationEmail(
  email: string,
  verificationToken: string,
  username: string,
  deviceInfo: string
): Promise<boolean> {
  const subject = 'Verify your device on LogiTrack';
  
  // Construct the verification URL
  const verificationUrl = `${process.env.APP_URL || ''}/verify-device?token=${verificationToken}`;
  
  const text = `
Hello ${username},

We detected a login from a new device or location. For your security, please verify this device to continue using all LogiTrack features.

Device details:
${deviceInfo}

Click on the link below to verify this device:
${verificationUrl}

This verification link will expire in 24 hours.

If you did not attempt to log in from a new device, please change your password immediately and contact support.

Best regards,
The LogiTrack Team
`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
    .container { padding: 20px; border: 1px solid #ddd; border-radius: 5px; }
    .header { background: linear-gradient(135deg, #4f46e5, #6366f1); color: white; padding: 20px; border-radius: 5px 5px 0 0; }
    .content { padding: 20px; }
    .button-container { text-align: center; margin: 30px 0; }
    .button { display: inline-block; background: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; }
    .footer { font-size: 12px; color: #666; margin-top: 30px; text-align: center; }
    .warning { color: #bf0000; font-style: italic; }
    .device-info { background: #f7f7f7; padding: 15px; border-left: 4px solid #4f46e5; margin: 20px 0; white-space: pre-line; }
    h1 { margin: 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Verify New Device</h1>
    </div>
    <div class="content">
      <p>Hello ${username},</p>
      
      <p>We detected a login from a new device or location. For your security, please verify this device to continue using all LogiTrack features.</p>
      
      <div class="device-info">${deviceInfo}</div>
      
      <div class="button-container">
        <a href="${verificationUrl}" class="button">Verify This Device</a>
      </div>
      
      <p>This verification link will expire in 24 hours.</p>
      
      <p class="warning">If you did not attempt to log in from a new device, please change your password immediately and contact support.</p>
      
      <p>Best regards,<br>
      The LogiTrack Team</p>
    </div>
    <div class="footer">
      <p>If you're having trouble with the button above, copy and paste the URL below into your web browser:</p>
      <p>${verificationUrl}</p>
    </div>
  </div>
</body>
</html>
`;

  return await sendEmail(email, subject, text, html);
}