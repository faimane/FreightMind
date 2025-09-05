// Email compatibility layer - redirects old AWS SES calls to Postmark
import { 
  sendEmail as postmarkSendEmail, 
  sendWelcomeEmail as postmarkWelcomeEmail, 
  sendPasswordReset,
  sendDeviceLinkingEmail as postmarkDeviceLinkingEmail, 
  sendShipmentNotification as postmarkShipmentNotification 
} from './postmark-email';

const APP_NAME = 'FreightMind';

// Interface for backward compatibility
interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * Send an email (compatibility wrapper for Postmark)
 */
export async function sendEmail(
  to: string | EmailOptions, 
  subject?: string, 
  text?: string, 
  html?: string,
  from?: string
): Promise<boolean> {
  if (typeof to === 'object') {
    // Handle object format
    return postmarkSendEmail(to.to, to.subject, to.text, to.html, from);
  } else {
    // Handle individual parameters
    return postmarkSendEmail(to, subject!, text!, html!, from);
  }
}

/**
 * Send welcome email (compatibility wrapper)
 */
export async function sendWelcomeEmail(to: string, name: string): Promise<boolean> {
  return postmarkWelcomeEmail(to, name);
}

/**
 * Send password reset email (compatibility wrapper)
 */
export async function sendPasswordResetEmail(to: string, resetLink: string): Promise<boolean> {
  return sendPasswordReset({ to, url: resetLink });
}

/**
 * Send verification email (compatibility wrapper)
 */
export async function sendVerificationEmail(
  email: string, 
  username: string, 
  verificationLink: string
): Promise<boolean> {
  return postmarkSendEmail(
    email,
    `Verify your ${APP_NAME} email`,
    `Hi ${username}, please verify your email: ${verificationLink}`,
    `<p>Hi ${username},</p><p>Please verify your email: <a href="${verificationLink}">Click here</a></p>`
  );
}

/**
 * Send device linking email (compatibility wrapper)  
 */
export async function sendDeviceLinkingEmail(
  email: string, 
  token: string, 
  deviceInfo: string
): Promise<boolean> {
  return postmarkDeviceLinkingEmail(email, token, deviceInfo);
}

/**
 * Send shipment notification (compatibility wrapper)
 */
export async function sendShipmentNotification(
  to: string, 
  trackingNumber: string, 
  status: string
): Promise<boolean> {
  return postmarkShipmentNotification(to, {
    trackingNumber,
    status,
    origin: 'Origin',
    destination: 'Destination'
  });
}

/**
 * Send shipment status email (compatibility wrapper)
 */
export async function sendShipmentStatusEmail(
  email: string, 
  trackingNumber: string, 
  status: string, 
  estimatedDelivery?: string
): Promise<boolean> {
  return postmarkShipmentNotification(email, {
    trackingNumber,
    status,
    origin: 'Origin',
    destination: 'Destination',
    estimatedDelivery
  });
}

/**
 * FreightMind branded password reset email (compatibility wrapper)
 */
export async function sendFreightMindPasswordResetEmail(
  email: string, 
  recipientName: string,
  resetLink: string
): Promise<boolean> {
  return sendPasswordReset({ to: email, url: resetLink });
}

/**
 * FreightMind branded verification email (compatibility wrapper)
 */
export async function sendFreightMindVerificationEmail(
  email: string, 
  token: string, 
  recipientName?: string
): Promise<boolean> {
  const verificationUrl = `${process.env.APP_URL || 'http://localhost:5000'}/verify?token=${token}`;
  return postmarkSendEmail(
    email,
    `Verify your ${APP_NAME} email`,
    `Hi ${recipientName || 'there'}, please verify your email: ${verificationUrl}`,
    `<p>Hi ${recipientName || 'there'},</p><p>Please verify your email: <a href="${verificationUrl}">Click here</a></p>`
  );
}

/**
 * FreightMind branded welcome email (compatibility wrapper)
 */
export async function sendFreightMindWelcomeEmail(
  email: string, 
  recipientName?: string
): Promise<boolean> {
  return postmarkWelcomeEmail(email, recipientName || 'User');
}

/**
 * FreightMind branded shipment notification (compatibility wrapper)
 */
export async function sendFreightMindShipmentNotification(
  email: string, 
  shipmentData: {
    trackingNumber: string;
    status: string;
    customerName?: string;
    origin?: string;
    destination?: string;
  }
): Promise<boolean> {
  return postmarkShipmentNotification(email, {
    trackingNumber: shipmentData.trackingNumber,
    status: shipmentData.status,
    origin: shipmentData.origin || 'Origin',
    destination: shipmentData.destination || 'Destination'
  });
}