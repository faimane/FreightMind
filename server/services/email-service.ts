import Mailgun from 'mailgun.js';
import FormData from 'form-data';
import { logger } from '../middleware/logger';

const mailgun = new Mailgun(FormData);
const mg = mailgun.client({
  username: 'api',
  key: process.env.MAILGUN_API_KEY || '',
  url: 'https://api.eu.mailgun.net', // Use EU endpoint if your domain is in EU region
});

const domain = process.env.MAILGUN_DOMAIN || '';

// Check if Mailgun is configured
const isMailgunConfigured = !!process.env.MAILGUN_API_KEY && !!process.env.MAILGUN_DOMAIN;

// Log configuration status
console.log(`[DEBUG] Mailgun Domain: ${domain}`);
console.log(`[DEBUG] Mailgun API Key exists: ${!!process.env.MAILGUN_API_KEY}`);

/**
 * Send an email using Mailgun
 * 
 * @param to Recipient email address
 * @param subject Email subject
 * @param text Plain text version of the email
 * @param html HTML version of the email
 * @param from Sender email address (defaults to no-reply@MAILGUN_DOMAIN)
 * @returns Success status
 */
export async function sendEmail(
  to: string, 
  subject: string, 
  text: string, 
  html: string,
  from?: string
): Promise<boolean> {
  if (!isMailgunConfigured) {
    logger.warn('Mailgun not configured, skipping email send', {
      to,
      subject
    });
    return false;
  }
  
  try {
    const data = {
      from: from || `FreightMind <no-reply@${domain}>`,
      to,
      subject,
      text,
      html
    };
    
    await mg.messages.create(domain, data);
    
    logger.info('Email sent successfully', {
      to,
      subject
    });
    
    return true;
  } catch (error: any) {
    logger.error('Failed to send email', {
      to,
      subject,
      error: error.message
    });
    
    return false;
  }
}

/**
 * Send a welcome email to a new user
 * 
 * @param to User's email address
 * @param userData User data including name, username, and password
 * @returns Success status
 */
export async function sendWelcomeEmail(to: string, userData: { name: string, username: string, password?: string }): Promise<boolean> {
  const subject = 'Welcome to FreightMind!';
  
  // Create credential info section if password is included
  const credentialInfo = userData.password ? 
    `\nYour login credentials:
Username: ${userData.username}
Password: ${userData.password}

Please change your password after your first login.` : '';
  
  const text = `
Hello ${userData.name},

Welcome to FreightMind! Your account has been created successfully.${credentialInfo}

Getting started is easy:
1. Log in to your account
2. Complete your profile
3. Start tracking your shipments

If you have any questions, please don't hesitate to contact our support team.

Thank you for choosing FreightMind!

Best regards,
The FreightMind Team
`;
  
  // Create credential HTML if password is included
  const credentialHTML = userData.password ? 
    `<p><strong>Your login credentials:</strong></p>
    <p>Username: ${userData.username}<br>
    Password: ${userData.password}</p>
    <p><em>Please change your password after your first login.</em></p>` : '';
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #4f46e5; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    .button { display: inline-block; background-color: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; }
    .credentials { background-color: #f0f0f0; padding: 15px; border-radius: 5px; margin: 15px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome to FreightMind!</h1>
    </div>
    <div class="content">
      <p>Hello ${userData.name},</p>
      <p>Welcome to FreightMind! Your account has been created successfully.</p>
      ${userData.password ? `<div class="credentials">${credentialHTML}</div>` : ''}
      <p>Getting started is easy:</p>
      <ol>
        <li>Log in to your account</li>
        <li>Complete your profile</li>
        <li>Start tracking your shipments</li>
      </ol>
      <p>If you have any questions, please don't hesitate to contact our support team.</p>
      <p>Thank you for choosing FreightMind!</p>
      <p>Best regards,<br>The FreightMind Team</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} FreightMind. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;
  
  return sendEmail(to, subject, text, html);
}

/**
 * Send a verification email
 * 
 * @param to User's email address
 * @param name User's name or username
 * @param verificationLink Verification link
 * @returns Success status
 */
export async function sendVerificationEmail(to: string, name: string, verificationLink: string): Promise<boolean> {
  const subject = 'Please verify your email address';
  const text = `
Hello ${name},

Thank you for registering with FreightMind. To complete your registration, please verify your email address by clicking the link below:

${verificationLink}

This link will expire in 24 hours.

If you did not register for an account, please ignore this email.

Best regards,
The FreightMind Team
`;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #4f46e5; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    .button { display: inline-block; background-color: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Email Verification</h1>
    </div>
    <div class="content">
      <p>Hello ${name},</p>
      <p>Thank you for registering with FreightMind. To complete your registration, please verify your email address by clicking the button below:</p>
      <p style="text-align: center;">
        <a href="${verificationLink}" class="button">Verify Email Address</a>
      </p>
      <p>Or copy and paste this link into your browser:</p>
      <p>${verificationLink}</p>
      <p>This link will expire in 24 hours.</p>
      <p>If you did not register for an account, please ignore this email.</p>
      <p>Best regards,<br>The FreightMind Team</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} FreightMind. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;
  
  return sendEmail(to, subject, text, html);
}

/**
 * Send a password reset email
 * 
 * @param to User's email address
 * @param name User's name or username
 * @param resetLink Password reset link
 * @returns Success status
 */
export async function sendPasswordResetEmail(to: string, name: string, resetLink: string): Promise<boolean> {
  const subject = 'Password Reset Request';
  const text = `
Hello ${name},

We received a request to reset your password. If you requested this, please click the link below to reset your password:

${resetLink}

This link will expire in 1 hour.

If you did not request a password reset, please ignore this email.

Best regards,
The FreightMind Team
`;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #4f46e5; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    .button { display: inline-block; background-color: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Password Reset Request</h1>
    </div>
    <div class="content">
      <p>Hello ${name},</p>
      <p>We received a request to reset your password. If you requested this, please click the button below to reset your password:</p>
      <p style="text-align: center;">
        <a href="${resetLink}" class="button">Reset Password</a>
      </p>
      <p>Or copy and paste this link into your browser:</p>
      <p>${resetLink}</p>
      <p>This link will expire in 1 hour.</p>
      <p>If you did not request a password reset, please ignore this email.</p>
      <p>Best regards,<br>The FreightMind Team</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} FreightMind. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;
  
  return sendEmail(to, subject, text, html);
}

/**
 * Send an invitation email
 * 
 * @param to Recipient's email address
 * @param invitedBy Name of the person who sent the invitation
 * @param role Role assigned to the invited user
 * @param invitationLink Link to accept the invitation
 * @returns Success status
 */
export async function sendInvitationEmail(
  to: string, 
  invitedBy: string, 
  role: string, 
  invitationLink: string
): Promise<boolean> {
  const formattedRole = role.replace('_', ' ').split(' ').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
  
  const subject = `Invitation to join FreightMind as ${formattedRole}`;
  const text = `
Hello,

${invitedBy} has invited you to join FreightMind as a ${formattedRole}.

To accept this invitation, please click the link below:

${invitationLink}

This invitation will expire in 7 days.

If you have any questions, please contact the person who invited you.

Best regards,
The FreightMind Team
`;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #4f46e5; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    .button { display: inline-block; background-color: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>You're Invited to FreightMind</h1>
    </div>
    <div class="content">
      <p>Hello,</p>
      <p><strong>${invitedBy}</strong> has invited you to join FreightMind as a <strong>${formattedRole}</strong>.</p>
      <p>To accept this invitation, please click the button below:</p>
      <p style="text-align: center;">
        <a href="${invitationLink}" class="button">Accept Invitation</a>
      </p>
      <p>Or copy and paste this link into your browser:</p>
      <p>${invitationLink}</p>
      <p>This invitation will expire in 7 days.</p>
      <p>If you have any questions, please contact the person who invited you.</p>
      <p>Best regards,<br>The FreightMind Team</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} FreightMind. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;
  
  return sendEmail(to, subject, text, html);
}

/**
 * Send a device linking email
 * 
 * @param to User's email address
 * @param name User's name or username
 * @param deviceName Name of the device being linked
 * @param verificationLink Verification link
 * @returns Success status
 */
export async function sendDeviceLinkingEmail(
  to: string, 
  name: string, 
  deviceName: string, 
  verificationLink: string
): Promise<boolean> {
  const subject = 'Verify Device Link Request';
  const text = `
Hello ${name},

We received a request to link a new device to your FreightMind account: ${deviceName}

To confirm this request, please click the link below:

${verificationLink}

This link will expire in 24 hours.

If you did not request to link this device, please ignore this email and consider changing your password.

Best regards,
The FreightMind Team
`;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #4f46e5; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    .button { display: inline-block; background-color: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Device Link Verification</h1>
    </div>
    <div class="content">
      <p>Hello ${name},</p>
      <p>We received a request to link a new device to your FreightMind account: <strong>${deviceName}</strong></p>
      <p>To confirm this request, please click the button below:</p>
      <p style="text-align: center;">
        <a href="${verificationLink}" class="button">Verify Device Link</a>
      </p>
      <p>Or copy and paste this link into your browser:</p>
      <p>${verificationLink}</p>
      <p>This link will expire in 24 hours.</p>
      <p>If you did not request to link this device, please ignore this email and consider changing your password.</p>
      <p>Best regards,<br>The FreightMind Team</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} FreightMind. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;
  
  return sendEmail(to, subject, text, html);
}

/**
 * Send a notification email for a shipment status update
 * 
 * @param to User's email address
 * @param name User's name or username
 * @param shipmentId ID or tracking number of the shipment
 * @param status New status of the shipment
 * @param details Additional details about the status update
 * @param trackingLink Link to track the shipment
 * @returns Success status
 */
export async function sendShipmentStatusEmail(
  to: string, 
  name: string, 
  shipmentId: string,
  status: string,
  details: string,
  trackingLink: string
): Promise<boolean> {
  const formattedStatus = status.replace('_', ' ').split(' ').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
  
  const subject = `Shipment #${shipmentId} Status Update: ${formattedStatus}`;
  const text = `
Hello ${name},

Your shipment #${shipmentId} has been updated to: ${formattedStatus}

Details:
${details}

Track your shipment here:
${trackingLink}

Thank you for using FreightMind!

Best regards,
The FreightMind Team
`;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #4f46e5; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    .button { display: inline-block; background-color: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; }
    .status { display: inline-block; background-color: #3b82f6; color: white; padding: 5px 10px; border-radius: 4px; font-weight: bold; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Shipment Status Update</h1>
    </div>
    <div class="content">
      <p>Hello ${name},</p>
      <p>Your shipment <strong>#${shipmentId}</strong> has been updated to: <span class="status">${formattedStatus}</span></p>
      <h3>Details:</h3>
      <p>${details}</p>
      <p style="text-align: center;">
        <a href="${trackingLink}" class="button">Track Your Shipment</a>
      </p>
      <p>Thank you for using FreightMind!</p>
      <p>Best regards,<br>The FreightMind Team</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} FreightMind. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;
  
  return sendEmail(to, subject, text, html);
}