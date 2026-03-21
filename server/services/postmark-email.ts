// Postmark email service for FreightMind
// Usage:
//   import * as email from './postmark-email';
//   await email.sendPasswordReset({ to: 'user@example.com', url: 'https://freightmind.co/reset?token=...' });

import * as postmark from 'postmark';
import { logger } from '../middleware/logger';

const REQUIRED_ENV = ['FREIGHTMIND_FROM_EMAIL'];
for (const k of REQUIRED_ENV) {
  if (!process.env[k]) {
    console.warn(`[emailService] Missing env ${k}. Set it in your environment/secrets.`);
  }
}

// Accept both POSTMARK_SERVER_TOKEN and POSTMARK_API_TOKEN (same key, different name conventions)
const POSTMARK_TOKEN = process.env.POSTMARK_SERVER_TOKEN || process.env.POSTMARK_API_TOKEN;
if (!POSTMARK_TOKEN) {
  console.warn('[emailService] Missing POSTMARK_SERVER_TOKEN or POSTMARK_API_TOKEN. Emails will not be sent.');
}

// Initialize Postmark client
const client = POSTMARK_TOKEN
  ? new postmark.ServerClient(POSTMARK_TOKEN)
  : null;

/** Brand defaults */
const BRAND = {
  name: 'FreightMind',
  website: process.env.APP_URL || 'https://freightmind.co',
  supportEmail: process.env.FREIGHTMIND_FROM_EMAIL || 'support@freightmind.co',
  fromName: process.env.FREIGHTMIND_FROM_NAME || 'FreightMind Support',
  footer: '© ' + new Date().getFullYear() + ' FreightMind • Secure logistics, made simple.',
};

/** Simple retry helper (3 tries, exponential backoff) */
async function withRetry<T>(fn: () => Promise<T>, tries = 3): Promise<T> {
  let lastErr: any;
  for (let i = 0; i < tries; i++) {
    try { 
      return await fn(); 
    } catch (err) {
      lastErr = err;
      const delay = Math.min(1000 * 2 ** i, 8000);
      await new Promise(r => setTimeout(r, delay));
    }
  }
  throw lastErr;
}

/** Minimal branded HTML wrapper */
function wrapHTML({ title, bodyHTML }: { title: string; bodyHTML: string }): string {
  return `
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${title || BRAND.name}</title>
    <meta http-equiv="x-ua-compatible" content="ie=edge" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
  </head>
  <body style="margin:0;background:#f6f7fb;font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Arial,sans-serif;color:#111;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff;border-radius:14px;box-shadow:0 2px 10px rgba(16,24,40,.08);overflow:hidden;">
            <tr>
              <td style="padding:24px 28px;border-bottom:1px solid #eef0f3;">
                <div style="font-weight:700;font-size:18px;">${BRAND.name}</div>
                <div style="font-size:12px;color:#6b7280;">${title || ''}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 28px 8px;">
                ${bodyHTML}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px 26px;color:#6b7280;font-size:12px;border-top:1px solid #eef0f3;">
                <div>${BRAND.footer}</div>
                <div style="margin-top:6px;">
                  Need help? <a href="mailto:${BRAND.supportEmail}">${BRAND.supportEmail}</a> •
                  <a href="${BRAND.website}" target="_blank" rel="noopener">Website</a>
                </div>
              </td>
            </tr>
          </table>
          <div style="color:#9ca3af;font-size:11px;margin-top:10px;">
            You're receiving this because you have an account or interaction with ${BRAND.name}.
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * Low-level HTML sender
 */
interface SendHTMLParams {
  to: string;
  cc?: string;
  subject: string;
  html: string;
  text?: string;
  messageStream?: string;
  fromEmail?: string;
  fromName?: string;
}

async function sendHTML({ to, cc, subject, html, text, messageStream, fromEmail, fromName }: SendHTMLParams): Promise<any> {
  if (!client) {
    logger.warn('Postmark not configured, falling back to test mode', { to, subject });
    console.log(`[TEST MODE] Email would be sent to: ${to}`);
    console.log(`[TEST MODE] Subject: ${subject}`);
    return { MessageID: 'test-mode', To: to };
  }

  const From = `${fromName || BRAND.fromName} <${fromEmail || BRAND.supportEmail}>`;
  return withRetry(() =>
    client.sendEmail({
      From,
      To: to,
      ...(cc ? { Cc: cc } : {}),
      Subject: subject,
      HtmlBody: html,
      TextBody: text || subject,
      MessageStream: messageStream || 'outbound',
      TrackOpens: true,
      TrackLinks: 'None' as any,
    })
  );
}

/**
 * Core email sending function (backwards compatible with AWS SES interface)
 */
export async function sendEmail(
  to: string, 
  subject: string, 
  text: string, 
  html: string,
  from?: string,
  cc?: string
): Promise<boolean> {
  try {
    // Log for debugging
    console.log(`[DEBUG] Attempting to send email to: ${to}`);
    console.log(`[DEBUG] Subject: ${subject}`);
    
    // Extract and log any verification links
    const linkMatch = text.match(/(https?:\/\/[^\s]+)/g);
    if (linkMatch) {
      console.log("\n========== VERIFICATION LINKS ==========");
      linkMatch.forEach(link => console.log(link));
      console.log("=======================================\n");
    }

    await sendHTML({ 
      to,
      cc,
      subject, 
      html, 
      text,
      fromEmail: from
    });

    logger.info('Email sent successfully via Postmark', { to, subject });
    return true;
  } catch (error: any) {
    logger.error('Failed to send email via Postmark', {
      to,
      subject,
      error: error.message
    });
    return false;
  }
}

/**
 * Password reset email
 */
export async function sendPasswordReset({ to, url }: { to: string; url: string }): Promise<any> {
  const subject = 'Reset your FreightMind password';
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>We received a request to reset your password.</p>
      <p><a href="${url}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Reset Password</a></p>
      <p style="color:#6b7280;font-size:14px;">If you didn't request this, you can safely ignore this email.</p>
    `,
  });
  return sendHTML({ to, subject, html, text: `Reset your password: ${url}` });
}

/**
 * Email verification (account confirmation)
 */
export async function sendEmailVerification({ to, url }: { to: string; url: string }): Promise<any> {
  const subject = 'Verify your FreightMind email';
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>For your security, please verify this email address to enable official FreightMind communications.</p>
      <p><a href="${url}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Verify Email</a></p>
      <p style="color:#6b7280;font-size:14px;">This link expires soon. If it stops working, request a new one from your account.</p>
    `,
  });
  return sendHTML({ to, subject, html, text: `Verify your email: ${url}` });
}

/**
 * Welcome email
 */
export async function sendWelcomeEmail(email: string, username: string): Promise<boolean> {
  const subject = `Welcome to FreightMind, ${username}!`;
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>Hi ${username},</p>
      <p>Welcome to FreightMind! We're excited to have you on board.</p>
      <p>FreightMind is your comprehensive logistics management platform. Here's what you can do:</p>
      <ul style="margin: 20px 0;">
        <li>Track and manage shipments in real-time</li>
        <li>Optimize routes with AI-powered recommendations</li>
        <li>Manage your fleet and drivers</li>
        <li>Handle warehouse operations</li>
        <li>Generate professional documents</li>
      </ul>
      <p><a href="${BRAND.website}/dashboard" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Go to Dashboard</a></p>
      <p style="color:#6b7280;font-size:14px;">Need help getting started? Check out our <a href="${BRAND.website}/help">help center</a> or reply to this email.</p>
    `,
  });
  const text = `Welcome to FreightMind, ${username}! Visit ${BRAND.website}/dashboard to get started.`;
  return sendEmail(email, subject, text, html);
}

/**
 * Shipment notification email
 */
export async function sendShipmentNotification(
  email: string, 
  shipmentData: {
    trackingNumber: string;
    status: string;
    origin: string;
    destination: string;
    estimatedDelivery?: string;
  }
): Promise<boolean> {
  const subject = `Shipment Update: ${shipmentData.trackingNumber}`;
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>Your shipment status has been updated:</p>
      <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
        <p><strong>Tracking Number:</strong> ${shipmentData.trackingNumber}</p>
        <p><strong>Status:</strong> <span style="color:#059669;font-weight:600;">${shipmentData.status}</span></p>
        <p><strong>Origin:</strong> ${shipmentData.origin}</p>
        <p><strong>Destination:</strong> ${shipmentData.destination}</p>
        ${shipmentData.estimatedDelivery ? `<p><strong>Estimated Delivery:</strong> ${shipmentData.estimatedDelivery}</p>` : ''}
      </div>
      <p><a href="${BRAND.website}/tracking/${shipmentData.trackingNumber}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Track Shipment</a></p>
    `,
  });
  const text = `Shipment ${shipmentData.trackingNumber} status: ${shipmentData.status}. Track at ${BRAND.website}/tracking/${shipmentData.trackingNumber}`;
  return sendEmail(email, subject, text, html);
}

/**
 * Payment confirmation email
 */
export async function sendPaymentConfirmation(
  email: string,
  paymentData: {
    amount: number;
    currency: string;
    description: string;
    paymentMethod: string;
    transactionId: string;
    planName?: string;
    billingPeriod?: string;
    nextBillingDate?: string;
  }
): Promise<boolean> {
  const subject = 'Payment Confirmation - FreightMind';
  const formattedAmount = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: paymentData.currency || 'USD'
  }).format(paymentData.amount);

  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>Thank you for your payment! Your transaction has been successfully processed.</p>
      <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
        <p><strong>Transaction ID:</strong> ${paymentData.transactionId}</p>
        <p><strong>Amount:</strong> ${formattedAmount}</p>
        <p><strong>Description:</strong> ${paymentData.description}</p>
        <p><strong>Payment Method:</strong> ${paymentData.paymentMethod}</p>
        ${paymentData.planName ? `<p><strong>Plan:</strong> ${paymentData.planName}</p>` : ''}
        ${paymentData.billingPeriod ? `<p><strong>Billing Period:</strong> ${paymentData.billingPeriod}</p>` : ''}
        ${paymentData.nextBillingDate ? `<p><strong>Next Billing Date:</strong> ${paymentData.nextBillingDate}</p>` : ''}
      </div>
      <p>You can view your payment history and manage your subscription in your account settings.</p>
      <p><a href="${BRAND.website}/subscription" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Manage Subscription</a></p>
      <p style="color:#6b7280;font-size:14px;">If you have any questions about this payment, please contact our support team.</p>
    `,
  });
  
  const text = `Payment confirmation: ${formattedAmount} for ${paymentData.description}. Transaction ID: ${paymentData.transactionId}`;
  return sendEmail(email, subject, text, html);
}

/**
 * Subscription welcome email
 */
export async function sendSubscriptionWelcome(
  email: string,
  subscriptionData: {
    planName: string;
    features: string[];
    billingPeriod: string;
    trialEndsAt?: string;
  }
): Promise<boolean> {
  const subject = `Welcome to FreightMind ${subscriptionData.planName}!`;
  const featuresList = subscriptionData.features.map(f => `<li>${f}</li>`).join('');
  
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>Welcome to FreightMind ${subscriptionData.planName}! Your subscription is now active.</p>
      <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
        <p><strong>Plan:</strong> ${subscriptionData.planName}</p>
        <p><strong>Billing Period:</strong> ${subscriptionData.billingPeriod}</p>
        ${subscriptionData.trialEndsAt ? `<p><strong>Trial Ends:</strong> ${subscriptionData.trialEndsAt}</p>` : ''}
      </div>
      <p>Your plan includes:</p>
      <ul style="margin: 20px 0;">
        ${featuresList}
      </ul>
      <p><a href="${BRAND.website}/dashboard" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Go to Dashboard</a></p>
      <p style="color:#6b7280;font-size:14px;">Need help? Our support team is here to assist you.</p>
    `,
  });
  
  const text = `Welcome to FreightMind ${subscriptionData.planName}! Your subscription is now active. Visit ${BRAND.website}/dashboard to get started.`;
  return sendEmail(email, subject, text, html);
}

/**
 * Device linking email
 */
export async function sendDeviceLinkingEmail(email: string, token: string, deviceInfo: string): Promise<boolean> {
  const baseUrl = process.env.APP_URL || "http://localhost:5000";
  const linkUrl = `${baseUrl}/api/devices/verify?token=${token}`;
  
  const subject = `Link a new device to your FreightMind account`;
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>A new device is trying to access your FreightMind account:</p>
      <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
        <p><strong>Device Info:</strong> ${deviceInfo}</p>
      </div>
      <p>If this was you, click the button below to link this device:</p>
      <p><a href="${linkUrl}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">Link Device</a></p>
      <p style="color:#6b7280;font-size:14px;">If you didn't request this, please ignore this email or contact support.</p>
    `,
  });
  const text = `Link your device to FreightMind: ${linkUrl}`;
  
  // Log the link for debugging
  console.log("\n===================================================");
  console.log("✅ DEVICE VERIFICATION LINK - COPY THIS LINK TO VERIFY:");
  console.log("");
  console.log(linkUrl);
  console.log("");
  console.log("===================================================\n");
  
  return sendEmail(email, subject, text, html);
}

/**
 * Generic transactional email
 */
export async function sendTransactional({ to, subject, htmlBody, textBody }: {
  to: string;
  subject: string;
  htmlBody: string;
  textBody?: string;
}): Promise<any> {
  const html = wrapHTML({ title: subject, bodyHTML: htmlBody });
  return sendHTML({ to, subject, html, text: textBody });
}

/**
 * Send invoice email
 */
export async function sendInvoiceEmail(params: {
  to: string;
  customerName: string;
  invoiceNumber: string;
  totalAmount: string;
  currency: string;
  invoiceUrl: string;
}): Promise<boolean> {
  const subject = `Your FreightMind Invoice ${params.invoiceNumber}`;
  const htmlBody = `
    <h2>Thank you for your payment!</h2>
    <p>Hi ${params.customerName},</p>
    <p>We've received your payment and your invoice is ready.</p>
    
    <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <p><strong>Invoice Number:</strong> ${params.invoiceNumber}</p>
      <p><strong>Amount:</strong> ${params.totalAmount} ${params.currency}</p>
      <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
    </div>
    
    <p>You can download your invoice here: <a href="${params.invoiceUrl}" style="color: #0066cc;">Download Invoice</a></p>
    
    <p>If you have any questions, please contact our support team.</p>
  `;
  
  const textBody = `Your FreightMind Invoice ${params.invoiceNumber}
    
Thank you for your payment!
Invoice Number: ${params.invoiceNumber}
Amount: ${params.totalAmount} ${params.currency}
Date: ${new Date().toLocaleDateString()}

Download your invoice: ${params.invoiceUrl}`;

  const html = wrapHTML({ title: subject, bodyHTML: htmlBody });
  return sendHTML({ to: params.to, subject, html, text: textBody });
}

/**
 * Send with Postmark Template
 */
export async function sendTemplate({ to, templateAlias, templateModel, messageStream }: {
  to: string;
  templateAlias: string | number;
  templateModel: Record<string, any>;
  messageStream?: string;
}): Promise<any> {
  if (!client) {
    logger.warn('Postmark not configured for template', { to, templateAlias });
    return { MessageID: 'test-mode', To: to };
  }

  return withRetry(() =>
    client.sendEmailWithTemplate({
      From: `${BRAND.fromName} <${BRAND.supportEmail}>`,
      To: to,
      TemplateAlias: templateAlias as string,
      TemplateModel: templateModel,
      MessageStream: messageStream || 'outbound',
    })
  );
}

/**
 * Booking confirmation email
 */
export async function sendBookingConfirmationEmail(
  email: string, 
  bookingData: {
    id: number;
    origin: string;
    destination: string;
    contactName?: string | null;
    weight?: number | null;
    dimensions?: string | null;
    specialRequirements?: string | null;
    estimatedValue?: number | null;
    createdAt: string | Date;
  }
): Promise<boolean> {
  const subject = `Booking Confirmation #${bookingData.id} - FreightMind`;
  const formattedDate = new Date(bookingData.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  
  const html = wrapHTML({
    title: subject,
    bodyHTML: `
      <p>Thank you for your booking request! Your shipment booking has been successfully created and is now being reviewed by our logistics team.</p>
      <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
        <p><strong>Booking ID:</strong> #${bookingData.id}</p>
        <p><strong>Route:</strong> ${bookingData.origin} → ${bookingData.destination}</p>
        <p><strong>Contact Name:</strong> ${bookingData.contactName || 'N/A'}</p>
        ${bookingData.weight ? `<p><strong>Weight:</strong> ${bookingData.weight} kg</p>` : ''}
        ${bookingData.dimensions ? `<p><strong>Dimensions:</strong> ${bookingData.dimensions}</p>` : ''}
        ${bookingData.estimatedValue ? `<p><strong>Estimated Value:</strong> $${bookingData.estimatedValue}</p>` : ''}
        ${bookingData.specialRequirements ? `<p><strong>Special Requirements:</strong> ${bookingData.specialRequirements}</p>` : ''}
        <p><strong>Created:</strong> ${formattedDate}</p>
      </div>
      <p><strong>What happens next?</strong></p>
      <ul style="margin: 20px 0;">
        <li>Our logistics team will review your booking request</li>
        <li>You'll receive proposals from qualified carriers within 24-48 hours</li>
        <li>You can compare and select the best proposal for your needs</li>
        <li>Once accepted, your shipment will be scheduled and tracked</li>
      </ul>
      <p><a href="${BRAND.website}/bookings" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600">View My Bookings</a></p>
      <p style="color:#6b7280;font-size:14px;">You'll receive email updates on your booking status. If you have any questions, please contact our support team.</p>
    `,
  });
  
  const text = `Booking Confirmation #${bookingData.id}

Thank you for your booking request! Your shipment from ${bookingData.origin} to ${bookingData.destination} has been created and is being reviewed.

Booking Details:
- Booking ID: #${bookingData.id}
- Route: ${bookingData.origin} → ${bookingData.destination}
- Contact: ${bookingData.contactName || 'N/A'}
- Created: ${formattedDate}

You'll receive proposals from carriers within 24-48 hours. View your bookings at ${BRAND.website}/bookings`;

  return sendEmail(email, subject, text, html);
}

/**
 * Batch sending (up to 500 messages)
 */
export async function sendBatch(items: Array<{
  to: string;
  subject: string;
  htmlBody: string;
  textBody?: string;
}>): Promise<any> {
  if (!client) {
    logger.warn('Postmark not configured for batch', { count: items.length });
    return items.map(item => ({ MessageID: 'test-mode', To: item.to }));
  }

  const Messages = items.map(({ to, subject, htmlBody, textBody }) => ({
    From: `${BRAND.fromName} <${BRAND.supportEmail}>`,
    To: to,
    Subject: subject,
    HtmlBody: wrapHTML({ title: subject, bodyHTML: htmlBody }),
    TextBody: textBody,
    MessageStream: 'outbound',
  }));
  
  return withRetry(() => client.sendEmailBatch(Messages));
}

// Export for testing/customization
export const _wrapHTML = wrapHTML;