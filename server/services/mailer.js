// Enhanced mailer service for FreightMind with dynamic templates
// Environment Variables Required:
// - POSTMARK_SERVER_TOKEN: Your Postmark server token
// - FREIGHTMIND_FROM_EMAIL: Your from email address (e.g., noreply@freightmind.co)
// - APP_URL: Your app URL (e.g., https://freightmind.co)

import * as postmark from 'postmark';
import { logger } from '../middleware/logger.js';

// Initialize Postmark client
const client = process.env.POSTMARK_SERVER_TOKEN 
  ? new postmark.ServerClient(process.env.POSTMARK_SERVER_TOKEN)
  : null;

const BRAND = {
  name: 'FreightMind',
  website: process.env.APP_URL || 'https://freightmind.co',
  supportEmail: process.env.FREIGHTMIND_FROM_EMAIL || 'support@freightmind.co',
  fromName: process.env.FREIGHTMIND_FROM_NAME || 'FreightMind Support',
  footer: '© ' + new Date().getFullYear() + ' FreightMind • Secure logistics, made simple.',
};

/**
 * Email Templates with Dynamic Data
 */
const EMAIL_TEMPLATES = {
  proposal_accepted: {
    subject: 'Proposal Accepted - {{shipment.origin}} to {{shipment.destination}}',
    html: `
      <h2>🎉 Great News! Your Proposal Has Been Accepted</h2>
      <p>Hi {{user.name}},</p>
      <p>Your shipping proposal has been accepted by the customer. Here are the details:</p>
      
      <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
        <p><strong>Proposal ID:</strong> #{{proposal.id}}</p>
        <p><strong>Route:</strong> {{shipment.origin}} → {{shipment.destination}}</p>
        <p><strong>Service:</strong> {{proposal.serviceType}}</p>
        <p><strong>Price:</strong> $\{{proposal.price}}</p>
        <p><strong>Estimated Pickup:</strong> {{proposal.estimatedPickupDate}}</p>
        <p><strong>Estimated Delivery:</strong> {{proposal.estimatedDeliveryDate}}</p>
      </div>
      
      <p><strong>Next Steps:</strong></p>
      <ul>
        <li>Contact the customer within 24 hours to confirm pickup details</li>
        <li>Prepare necessary documentation and equipment</li>
        <li>Update shipment status once pickup is completed</li>
      </ul>
      
      <p><a href="{{brand.website}}/dashboard/proposals/{{proposal.id}}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600;">View Proposal Details</a></p>
      
      <p><strong>Customer Contact:</strong><br>
      {{customer.name}} - {{customer.email}} - {{customer.phone}}</p>
    `,
    text: `Proposal Accepted - {{shipment.origin}} to {{shipment.destination}}

Your shipping proposal #{{proposal.id}} has been accepted!

Route: {{shipment.origin}} → {{shipment.destination}}
Service: {{proposal.serviceType}}
Price: $\{{proposal.price}}
Pickup: {{proposal.estimatedPickupDate}}
Delivery: {{proposal.estimatedDeliveryDate}}

Next steps:
- Contact customer within 24 hours
- Prepare documentation and equipment
- Update shipment status after pickup

Customer: {{customer.name}} - {{customer.email}} - {{customer.phone}}

View details: {{brand.website}}/dashboard/proposals/{{proposal.id}}`
  },

  shipment_created: {
    subject: 'New Shipment Created - Tracking #{{shipment.trackingNumber}}',
    html: `
      <h2>📦 Your Shipment Has Been Created</h2>
      <p>Hi {{customer.name}},</p>
      <p>Your shipment has been successfully created and assigned to a carrier. You can now track your package in real-time.</p>
      
      <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
        <p><strong>Tracking Number:</strong> {{shipment.trackingNumber}}</p>
        <p><strong>Route:</strong> {{shipment.origin}} → {{shipment.destination}}</p>
        <p><strong>Service Type:</strong> {{shipment.serviceType}}</p>
        <p><strong>Estimated Delivery:</strong> {{shipment.estimatedDelivery}}</p>
        <p><strong>Carrier:</strong> {{carrier.name}}</p>
        <p><strong>Status:</strong> <span style="color:#059669;font-weight:600;">{{shipment.status}}</span></p>
      </div>
      
      <p><strong>What's Next:</strong></p>
      <ul>
        <li>Your carrier will contact you to schedule pickup</li>
        <li>You'll receive real-time tracking updates</li>
        <li>Delivery confirmation will be sent upon completion</li>
      </ul>
      
      <p><a href="{{brand.website}}/tracking/{{shipment.trackingNumber}}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600;">Track Your Shipment</a></p>
      
      <p><strong>Carrier Contact:</strong><br>
      {{carrier.name}} - {{carrier.phone}} - {{carrier.email}}</p>
    `,
    text: `New Shipment Created - Tracking #{{shipment.trackingNumber}}

Your shipment has been created and assigned!

Tracking: {{shipment.trackingNumber}}
Route: {{shipment.origin}} → {{shipment.destination}}
Service: {{shipment.serviceType}}
Delivery: {{shipment.estimatedDelivery}}
Carrier: {{carrier.name}}
Status: {{shipment.status}}

The carrier will contact you for pickup scheduling.
Track your shipment: {{brand.website}}/tracking/{{shipment.trackingNumber}}

Carrier: {{carrier.name}} - {{carrier.phone}} - {{carrier.email}}`
  },

  payment_confirmation: {
    subject: 'Payment Confirmed - ${{payment.amount}} {{payment.currency}}',
    html: `
      <h2>💳 Payment Confirmation</h2>
      <p>Hi {{customer.name}},</p>
      <p>Thank you for your payment! Your transaction has been successfully processed.</p>
      
      <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
        <p><strong>Transaction ID:</strong> {{payment.transactionId}}</p>
        <p><strong>Amount:</strong> $\{{payment.amount}} \{{payment.currency}}</p>
        <p><strong>Payment Method:</strong> {{payment.method}}</p>
        <p><strong>Service:</strong> {{payment.description}}</p>
        <p><strong>Date:</strong> {{payment.date}}</p>
        \{{#if invoice}}
        <p><strong>Invoice:</strong> <a href="\{{invoice.downloadUrl}}">Download PDF</a></p>
        \{{/if}}
      </div>
      
      \{{#if shipment}}
      <p><strong>Related Shipment:</strong><br>
      Tracking: \{{shipment.trackingNumber}} - \{{shipment.origin}} to \{{shipment.destination}}</p>
      \{{/if}}
      
      <p><a href="{{brand.website}}/dashboard/billing" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600;">View Payment History</a></p>
      
      <p>If you have any questions about this payment, please contact our support team.</p>
    `,
    text: `Payment Confirmation - $\{{payment.amount}} \{{payment.currency}}

Thank you for your payment!

Transaction: {{payment.transactionId}}
Amount: $\{{payment.amount}} \{{payment.currency}}
Method: {{payment.method}}
Service: {{payment.description}}
Date: {{payment.date}}

\{{#if shipment}}Related Shipment: \{{shipment.trackingNumber}}\{{/if}}

View payment history: {{brand.website}}/dashboard/billing`
  },

  invoice_generated: {
    subject: 'Invoice \{{invoice.number}} - $\{{invoice.total}} \{{invoice.currency}}',
    html: `
      <h2>📄 Your Invoice is Ready</h2>
      <p>Hi {{customer.name}},</p>
      <p>Your invoice has been generated and is ready for download.</p>
      
      <div style="background:#f3f4f6;padding:20px;border-radius:8px;margin:20px 0;">
        <p><strong>Invoice Number:</strong> {{invoice.number}}</p>
        <p><strong>Amount:</strong> $\{{invoice.subtotal}} \{{invoice.currency}}</p>
        \{{#if invoice.tax}}<p><strong>Tax:</strong> $\{{invoice.tax}} \{{invoice.currency}}</p>\{{/if}}
        <p><strong>Total:</strong> $\{{invoice.total}} \{{invoice.currency}}</p>
        <p><strong>Issue Date:</strong> {{invoice.issueDate}}</p>
        \{{#if invoice.dueDate}}<p><strong>Due Date:</strong> \{{invoice.dueDate}}</p>\{{/if}}
      </div>
      
      <p><a href="{{invoice.downloadUrl}}" style="display:inline-block;padding:12px 18px;border-radius:10px;background:#111;color:#fff;text-decoration:none;font-weight:600;">Download Invoice PDF</a></p>
      
      <p>Please keep this invoice for your records. If you have any questions, please contact our billing department.</p>
    `,
    text: `Invoice \{{invoice.number}} - $\{{invoice.total}} \{{invoice.currency}}

Your invoice is ready for download.

Invoice: {{invoice.number}}
Amount: $\{{invoice.subtotal}} \{{invoice.currency}}
\{{#if invoice.tax}}Tax: $\{{invoice.tax}} \{{invoice.currency}}\{{/if}}
Total: $\{{invoice.total}} \{{invoice.currency}}
Issue Date: {{invoice.issueDate}}

Download: {{invoice.downloadUrl}}`
  }
};

/**
 * Template variable replacement with Handlebars-like syntax
 */
function replaceTemplateVariables(template, data) {
  // Flatten nested objects for easy access
  const flatData = flattenObject({ ...data, brand: BRAND });
  
  return template.replace(/\{\{([^}]+)\}\}/g, (match, path) => {
    const value = getNestedValue(flatData, path.trim());
    return value !== undefined ? value : match;
  });
}

function flattenObject(obj, prefix = '') {
  let flattened = {};
  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      const newKey = prefix ? `${prefix}.${key}` : key;
      if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
        Object.assign(flattened, flattenObject(obj[key], newKey));
      } else {
        flattened[newKey] = obj[key];
      }
    }
  }
  return flattened;
}

function getNestedValue(obj, path) {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : undefined;
  }, obj);
}

/**
 * HTML wrapper for emails
 */
function wrapHTML(title, bodyHTML) {
  return `
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${title}</title>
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
                <div style="font-size:12px;color:#6b7280;">${title}</div>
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
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * Retry helper with exponential backoff
 */
async function withRetry(fn, tries = 3) {
  let lastErr;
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

/**
 * Main sendMail function with dynamic templates
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject (can use template variables)
 * @param {Object} templateData - Data to populate template
 * @param {string} templateName - Template name (optional, for predefined templates)
 * @param {string} htmlBody - Custom HTML body (optional)
 * @param {string} textBody - Custom text body (optional)
 */
export async function sendMail(to, subject, templateData, options = {}) {
  try {
    const startTime = Date.now();
    
    // Log email attempt
    logger.info('[EmailService] Attempting to send email', {
      to,
      subject,
      templateName: options.templateName,
      hasCustomHtml: !!options.htmlBody,
      dataKeys: Object.keys(templateData || {})
    });

    if (!client) {
      logger.warn('[EmailService] Postmark not configured, falling back to test mode', { to, subject });
      console.log(`[TEST MODE] Email would be sent to: ${to}`);
      console.log(`[TEST MODE] Subject: ${subject}`);
      return { 
        success: true, 
        messageId: 'test-mode',
        testMode: true,
        to 
      };
    }

    let finalSubject = subject;
    let finalHtml = options.htmlBody || '';
    let finalText = options.textBody || '';

    // Use predefined template if specified
    if (options.templateName && EMAIL_TEMPLATES[options.templateName]) {
      const template = EMAIL_TEMPLATES[options.templateName];
      finalSubject = replaceTemplateVariables(template.subject, templateData);
      finalHtml = replaceTemplateVariables(template.html, templateData);
      finalText = replaceTemplateVariables(template.text, templateData);
    } else if (templateData) {
      // Replace variables in custom content
      finalSubject = replaceTemplateVariables(subject, templateData);
      finalHtml = replaceTemplateVariables(finalHtml, templateData);
      finalText = replaceTemplateVariables(finalText, templateData);
    }

    // Wrap HTML in branded template
    const wrappedHtml = wrapHTML(finalSubject, finalHtml);

    // Send email with retry logic
    const result = await withRetry(() =>
      client.sendEmail({
        From: `${BRAND.fromName} <${BRAND.supportEmail}>`,
        To: to,
        Subject: finalSubject,
        HtmlBody: wrappedHtml,
        TextBody: finalText || finalSubject,
        MessageStream: options.messageStream || 'outbound',
        TrackOpens: true,
        TrackLinks: 'None'
      })
    );

    const duration = Date.now() - startTime;
    
    // Log success
    logger.info('[EmailService] Email sent successfully', {
      to,
      subject: finalSubject,
      messageId: result.MessageID,
      duration: `${duration}ms`,
      templateName: options.templateName
    });

    return {
      success: true,
      messageId: result.MessageID,
      to: result.To,
      duration
    };

  } catch (error) {
    // Log failure with details
    logger.error('[EmailService] Failed to send email', {
      to,
      subject,
      templateName: options.templateName,
      error: error.message,
      stack: error.stack
    });

    // Don't throw - return error info instead
    return {
      success: false,
      error: error.message,
      to,
      subject
    };
  }
}

/**
 * Predefined email functions for common use cases
 */
export async function sendProposalAcceptedEmail(carrierEmail, data) {
  return sendMail(carrierEmail, 'Proposal Accepted', data, {
    templateName: 'proposal_accepted'
  });
}

export async function sendShipmentCreatedEmail(customerEmail, data) {
  return sendMail(customerEmail, 'Shipment Created', data, {
    templateName: 'shipment_created'
  });
}

export async function sendPaymentConfirmationEmail(customerEmail, data) {
  return sendMail(customerEmail, 'Payment Confirmed', data, {
    templateName: 'payment_confirmation'
  });
}

export async function sendInvoiceEmail(customerEmail, data) {
  return sendMail(customerEmail, 'Invoice Ready', data, {
    templateName: 'invoice_generated'
  });
}

/**
 * Bulk email sending
 */
export async function sendBulkMails(emails) {
  const results = [];
  
  for (const email of emails) {
    const result = await sendMail(
      email.to,
      email.subject,
      email.templateData,
      email.options
    );
    results.push(result);
    
    // Small delay between emails to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  return results;
}

export default {
  sendMail,
  sendProposalAcceptedEmail,
  sendShipmentCreatedEmail,
  sendPaymentConfirmationEmail,
  sendInvoiceEmail,
  sendBulkMails
};