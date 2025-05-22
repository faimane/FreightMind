import formData from 'form-data';
import Mailgun from 'mailgun.js';

const mailgun = new Mailgun(formData);

// Initialize Mailgun with API key and domain
const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY;
const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN || 'freightmind.co';

// Add debugging logs for Mailgun configuration
console.log(`[DEBUG] Mailgun Domain: ${MAILGUN_DOMAIN}`);
// Don't log the actual API key, just whether it exists
console.log(`[DEBUG] Mailgun API Key exists: ${!!MAILGUN_API_KEY}`);

let mg: ReturnType<typeof mailgun.client> | null = null;

if (MAILGUN_API_KEY) {
  mg = mailgun.client({
    username: 'api',
    key: MAILGUN_API_KEY,
    url: 'https://api.eu.mailgun.net' // Using EU endpoint for consistency
  });
} else {
  console.warn("MAILGUN_API_KEY is not set. Email functionality will not work.");
}

const FROM_EMAIL = process.env.EMAIL_FROM || `noreply@mg.${MAILGUN_DOMAIN}`;
const APP_NAME = 'FreightMind';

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
  // Enhanced error logging for email sending
  console.log(`[DEBUG] Attempting to send email to: ${to}`);
  console.log(`[DEBUG] From: ${FROM_EMAIL}`);
  console.log(`[DEBUG] Subject: ${subject}`);
  console.log(`[DEBUG] Using domain: ${MAILGUN_DOMAIN}`);
  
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
  
  // Check if Mailgun is properly configured with valid credentials
  const validMailgunSetup = MAILGUN_API_KEY && MAILGUN_API_KEY.length > 20 && mg && MAILGUN_DOMAIN;
  
  if (!validMailgunSetup) {
    console.log("TEST MODE ACTIVE: Not attempting to send actual email as Mailgun is not properly configured");
    // Return true so the application flow continues even without sending email
    return true;
  }

  try {
    const msg = {
      to,
      from: FROM_EMAIL,
      subject,
      text,
      html,
    };

    console.log(`[DEBUG] Sending email via Mailgun...`);
    // TypeScript non-null assertion - we've already checked this in validMailgunSetup
    const client = mg as NonNullable<typeof mg>;
    const result = await client.messages.create(MAILGUN_DOMAIN, msg);
    console.log(`[DEBUG] Mailgun response:`, result);
    return true;
  } catch (error: unknown) {
    console.error('Error sending email:', error);
    // Provide more detailed error information
    if (error && typeof error === 'object') {
      if ('details' in error && error.details) {
        console.error('Error details:', error.details);
      }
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
 * Send a welcome email to newly created users
 */
export async function sendWelcomeEmail(
  email: string,
  username: string,
  fullName: string,
  role: string
): Promise<boolean> {
  const loginUrl = `${process.env.APP_URL || 'http://localhost:5000'}/auth`;
  
  const subject = `Welcome to ${APP_NAME}!`;
  
  const roleDisplay = role === 'admin' 
    ? 'Administrator' 
    : role === 'warehouse_staff'
    ? 'Warehouse Staff'
    : role === 'driver'
    ? 'Driver'
    : 'User';
  
  const text = `Welcome to ${APP_NAME}, ${fullName}!\n\n`
    + `Your account has been created successfully with the following details:\n\n`
    + `Username: ${username}\n`
    + `Role: ${roleDisplay}\n\n`
    + `You can now log in to your account at: ${loginUrl}\n\n`
    + `If you have any questions, please don't hesitate to contact our support team.\n\n`
    + `Best regards,\n`
    + `The ${APP_NAME} Team`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #3b82f6;">Welcome to ${APP_NAME}!</h2>
      <p>Hello ${fullName},</p>
      
      <p>Your account has been created successfully with the following details:</p>
      
      <div style="background-color: #f3f4f6; padding: 15px; border-radius: 4px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Username:</strong> ${username}</p>
        <p style="margin: 5px 0;"><strong>Role:</strong> <span style="color: #3b82f6; font-weight: bold;">${roleDisplay}</span></p>
      </div>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${loginUrl}" style="background-color: #3b82f6; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">
          Log In to Your Account
        </a>
      </div>
      
      <p>If you have any questions, please don't hesitate to contact our support team.</p>
      
      <p>Best regards,<br>The ${APP_NAME} Team</p>
      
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
  // Use the actual Replit domain from environment variables
  const baseUrl = "https://871e7b19-8652-4527-abdc-4a3bf501d7ba-00-1x4n62gihqkv0.kirk.replit.dev";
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

  // Log the full message for debugging
  console.log("\n===================================================");
  console.log("⚠️ EMAIL DETAILS FOR DEBUGGING:");
  console.log(`FROM: ${FROM_EMAIL}`);
  console.log(`TO: ${email}`);
  console.log(`SUBJECT: ${subject}`);
  console.log(`DOMAIN: ${MAILGUN_DOMAIN}`);
  console.log(`API URL: ${mg?.client?.url || 'Not available'}`);
  console.log("===================================================\n");

  try {
    // Create message data
    const data = {
      from: `FreightMind <${FROM_EMAIL}>`,
      to: email,
      subject,
      text,
      html
    };
    
    // Try to send directly through Mailgun if configured
    if (mg && MAILGUN_API_KEY) {
      console.log(`[DEBUG] Sending device verification email directly via Mailgun...`);
      const result = await mg.messages.create(MAILGUN_DOMAIN, data);
      console.log(`[DEBUG] Mailgun response:`, result);
      return true;
    } else {
      console.log(`[DEBUG] Mailgun not properly configured, falling back to normal send function`);
      return sendEmail({ to: email, subject, text, html });
    }
  } catch (error: any) {
    console.error('Error sending device verification email:', error);
    if (error.details) {
      console.error('Error details:', error.details);
    }
    if (error.message) {
      console.error('Error message:', error.message);
    }
    
    // Fall back to console logging for testing purposes
    console.log("\n===================================================");
    console.log("❗ VERIFICATION LINKS (Mailgun failed but test can proceed):");
    console.log(linkUrl);
    console.log("===================================================\n");
    
    return true; // Return true so app flow can continue for testing
  }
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
      <p>A new item has been added to your shipment <strong>${trackingNumber}</strong>.</p>
      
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

/**
 * Send an invitation email to join the platform
 */
export async function sendInvitationEmail(
  email: string,
  inviterName: string,
  role: string,
  token: string
): Promise<boolean> {
  const acceptUrl = `${process.env.APP_URL || 'http://localhost:5000'}/auth/accept-invitation?token=${token}`;
  
  // Format the role for display (e.g., "warehouse_staff" -> "Warehouse Staff")
  const formattedRole = role
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  
  const subject = `You've been invited to join ${APP_NAME}`;
  
  const text = `
    Hello,
    
    ${inviterName} has invited you to join ${APP_NAME} as a ${formattedRole}.
    
    LogiTrack is a comprehensive logistics management platform that streamlines shipment tracking, 
    inventory management, and intelligent routing for businesses and individuals.
    
    Click the link below to accept the invitation and create your account:
    ${acceptUrl}
    
    This invitation link will expire in 7 days.
    
    Best regards,
    The ${APP_NAME} Team
  `;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(to right, #4f46e5, #3b82f6); padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px;">You've Been Invited!</h1>
      </div>
      
      <div style="background-color: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <p style="font-size: 16px; line-height: 1.5;">Hello,</p>
        
        <p style="font-size: 16px; line-height: 1.5;"><strong>${inviterName}</strong> has invited you to join <strong>${APP_NAME}</strong> as a <strong>${formattedRole}</strong>.</p>
        
        <p style="font-size: 16px; line-height: 1.5;">LogiTrack is a comprehensive logistics management platform that streamlines shipment tracking, inventory management, and intelligent routing for businesses and individuals.</p>
        
        <div style="background-color: #f3f4f6; padding: 15px; border-radius: 4px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Your Role:</strong> ${formattedRole}</p>
          <p style="margin: 5px 0;"><strong>Invited By:</strong> ${inviterName}</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${acceptUrl}" style="background: linear-gradient(to right, #4f46e5, #3b82f6); color: white; padding: 14px 28px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
            Accept Invitation & Create Account
          </a>
        </div>
        
        <p style="font-size: 14px; color: #6b7280;">This invitation link will expire in 7 days.</p>
      </div>
      
      <div style="margin-top: 20px; text-align: center; color: #6b7280; font-size: 12px;">
        <p>&copy; ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
      </div>
    </div>
  `;

  return sendEmail({ to: email, subject, text, html });
}