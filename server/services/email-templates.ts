/**
 * FreightMind Email Templates Service
 * Professional email templates for AWS SES integration
 */

export interface EmailTemplateData {
  recipientName?: string;
  verificationToken?: string;
  verificationUrl?: string;
  shipmentTrackingNumber?: string;
  customerName?: string;
  resetToken?: string;
  resetUrl?: string;
}

export class EmailTemplates {
  /**
   * Generate email verification template
   */
  static generateVerificationEmail(data: EmailTemplateData): { subject: string; html: string; text: string } {
    const verificationUrl = data.verificationUrl || `https://freightmind.co/verify?token=${data.verificationToken}`;
    
    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Email Verification - FreightMind</title>
    <style>
      body {
        background-color: #f5f7fa;
        font-family: "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 16px;
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }

      .header {
        background-color: #141c3a;
        color: #ffffff;
        padding: 32px;
        text-align: center;
      }

      .header h1 {
        margin: 0;
        font-size: 26px;
        letter-spacing: 1px;
      }

      .content {
        padding: 32px;
        color: #444;
      }

      .content h2 {
        color: #141c3a;
      }

      .button {
        display: inline-block;
        margin-top: 24px;
        padding: 14px 28px;
        background-color: #3f8efc;
        color: white;
        text-decoration: none;
        border-radius: 8px;
        font-weight: 600;
        font-size: 16px;
      }

      .footer {
        text-align: center;
        font-size: 12px;
        color: #999;
        padding: 24px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>FreightMind</h1>
        <p style="margin-top: 8px;">Intelligent Logistics Platform</p>
      </div>
      <div class="content">
        <h2>Welcome to FreightMind 🚀</h2>
        <p>
          ${data.recipientName ? `Hi ${data.recipientName}, you're` : `You're`} almost there. To start managing your shipments, please confirm your email address by clicking the button below.
        </p>

        <a href="${verificationUrl}" class="button">Verify My Email</a>

        <p style="margin-top: 32px;">
          If you didn't create a FreightMind account, you can safely ignore this email.
        </p>
        
        <p style="margin-top: 20px; font-size: 14px; color: #666;">
          If the button doesn't work, copy and paste this link into your browser:<br>
          <a href="${verificationUrl}">${verificationUrl}</a>
        </p>
      </div>
      <div class="footer">
        © 2025 FreightMind. All rights reserved.<br />
        N Gould St Ste R, Sheridan, WY 82801
      </div>
    </div>
  </body>
</html>`;

    const text = `Welcome to FreightMind!

${data.recipientName ? `Hi ${data.recipientName}, you're` : `You're`} almost there. To start managing your shipments, please confirm your email address by visiting:

${verificationUrl}

If you didn't create a FreightMind account, you can safely ignore this email.

© 2025 FreightMind. All rights reserved.
N Gould St Ste R, Sheridan, WY 82801`;

    return {
      subject: 'Verify your FreightMind account',
      html,
      text
    };
  }

  /**
   * Generate password reset template
   */
  static generatePasswordResetEmail(data: EmailTemplateData): { subject: string; html: string; text: string } {
    const resetUrl = data.resetUrl || `https://freightmind.co/reset-password?token=${data.resetToken}`;
    
    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Password Reset - FreightMind</title>
    <style>
      body {
        background-color: #f5f7fa;
        font-family: "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 16px;
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }

      .header {
        background-color: #141c3a;
        color: #ffffff;
        padding: 32px;
        text-align: center;
      }

      .header h1 {
        margin: 0;
        font-size: 26px;
        letter-spacing: 1px;
      }

      .content {
        padding: 32px;
        color: #444;
      }

      .content h2 {
        color: #141c3a;
      }

      .button {
        display: inline-block;
        margin-top: 24px;
        padding: 14px 28px;
        background-color: #ff6b6b;
        color: white;
        text-decoration: none;
        border-radius: 8px;
        font-weight: 600;
        font-size: 16px;
      }

      .footer {
        text-align: center;
        font-size: 12px;
        color: #999;
        padding: 24px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>FreightMind</h1>
        <p style="margin-top: 8px;">Intelligent Logistics Platform</p>
      </div>
      <div class="content">
        <h2>Password Reset Request</h2>
        <p>
          ${data.recipientName ? `Hi ${data.recipientName}, we` : `We`} received a request to reset your FreightMind password.
        </p>

        <a href="${resetUrl}" class="button">Reset My Password</a>

        <p style="margin-top: 32px;">
          If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
        </p>
        
        <p style="margin-top: 20px; font-size: 14px; color: #666;">
          This reset link will expire in 1 hour for security reasons.
        </p>
      </div>
      <div class="footer">
        © 2025 FreightMind. All rights reserved.<br />
        N Gould St Ste R, Sheridan, WY 82801
      </div>
    </div>
  </body>
</html>`;

    const text = `Password Reset Request - FreightMind

${data.recipientName ? `Hi ${data.recipientName}, we` : `We`} received a request to reset your FreightMind password.

To reset your password, visit: ${resetUrl}

If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.

This reset link will expire in 1 hour for security reasons.

© 2025 FreightMind. All rights reserved.
N Gould St Ste R, Sheridan, WY 82801`;

    return {
      subject: 'Reset your FreightMind password',
      html,
      text
    };
  }

  /**
   * Generate shipment notification template
   */
  static generateShipmentNotificationEmail(data: EmailTemplateData): { subject: string; html: string; text: string } {
    const trackingUrl = `https://freightmind.co/tracking/${data.shipmentTrackingNumber}`;
    
    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Shipment Update - FreightMind</title>
    <style>
      body {
        background-color: #f5f7fa;
        font-family: "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 16px;
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }

      .header {
        background-color: #141c3a;
        color: #ffffff;
        padding: 32px;
        text-align: center;
      }

      .header h1 {
        margin: 0;
        font-size: 26px;
        letter-spacing: 1px;
      }

      .content {
        padding: 32px;
        color: #444;
      }

      .content h2 {
        color: #141c3a;
      }

      .button {
        display: inline-block;
        margin-top: 24px;
        padding: 14px 28px;
        background-color: #28a745;
        color: white;
        text-decoration: none;
        border-radius: 8px;
        font-weight: 600;
        font-size: 16px;
      }

      .tracking-box {
        background-color: #f8f9fa;
        border: 2px solid #e9ecef;
        border-radius: 8px;
        padding: 20px;
        margin: 20px 0;
        text-align: center;
      }

      .footer {
        text-align: center;
        font-size: 12px;
        color: #999;
        padding: 24px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>FreightMind</h1>
        <p style="margin-top: 8px;">Intelligent Logistics Platform</p>
      </div>
      <div class="content">
        <h2>Shipment Update</h2>
        <p>
          ${data.customerName ? `Dear ${data.customerName}` : `Hello`}, your shipment has been updated.
        </p>

        <div class="tracking-box">
          <h3 style="margin: 0; color: #141c3a;">Tracking Number</h3>
          <p style="font-size: 18px; font-weight: 600; margin: 8px 0; color: #3f8efc;">${data.shipmentTrackingNumber}</p>
        </div>

        <a href="${trackingUrl}" class="button">Track My Shipment</a>

        <p style="margin-top: 32px;">
          You can track your shipment in real-time using the FreightMind platform.
        </p>
      </div>
      <div class="footer">
        © 2025 FreightMind. All rights reserved.<br />
        N Gould St Ste R, Sheridan, WY 82801
      </div>
    </div>
  </body>
</html>`;

    const text = `Shipment Update - FreightMind

${data.customerName ? `Dear ${data.customerName}` : `Hello`}, your shipment has been updated.

Tracking Number: ${data.shipmentTrackingNumber}

Track your shipment: ${trackingUrl}

You can track your shipment in real-time using the FreightMind platform.

© 2025 FreightMind. All rights reserved.
N Gould St Ste R, Sheridan, WY 82801`;

    return {
      subject: `Shipment Update - ${data.shipmentTrackingNumber}`,
      html,
      text
    };
  }

  /**
   * Generate welcome email template
   */
  static generateWelcomeEmail(data: EmailTemplateData): { subject: string; html: string; text: string } {
    const dashboardUrl = 'https://freightmind.co/dashboard';
    
    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Welcome to FreightMind</title>
    <style>
      body {
        background-color: #f5f7fa;
        font-family: "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 16px;
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }

      .header {
        background-color: #141c3a;
        color: #ffffff;
        padding: 32px;
        text-align: center;
      }

      .header h1 {
        margin: 0;
        font-size: 26px;
        letter-spacing: 1px;
      }

      .content {
        padding: 32px;
        color: #444;
      }

      .content h2 {
        color: #141c3a;
      }

      .button {
        display: inline-block;
        margin-top: 24px;
        padding: 14px 28px;
        background-color: #3f8efc;
        color: white;
        text-decoration: none;
        border-radius: 8px;
        font-weight: 600;
        font-size: 16px;
      }

      .features {
        background-color: #f8f9fa;
        border-radius: 8px;
        padding: 20px;
        margin: 20px 0;
      }

      .footer {
        text-align: center;
        font-size: 12px;
        color: #999;
        padding: 24px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>FreightMind</h1>
        <p style="margin-top: 8px;">Intelligent Logistics Platform</p>
      </div>
      <div class="content">
        <h2>Welcome to the Future of Logistics! 🎉</h2>
        <p>
          ${data.recipientName ? `Hi ${data.recipientName}` : `Hello`}, thank you for joining FreightMind. You now have access to our intelligent logistics platform.
        </p>

        <div class="features">
          <h3 style="color: #141c3a; margin-top: 0;">What you can do:</h3>
          <ul style="color: #666;">
            <li>Track shipments in real-time</li>
            <li>Manage fleet operations</li>
            <li>AI-powered route optimization</li>
            <li>Automated carrier proposals</li>
            <li>Comprehensive analytics dashboard</li>
          </ul>
        </div>

        <a href="${dashboardUrl}" class="button">Access Your Dashboard</a>

        <p style="margin-top: 32px;">
          If you have any questions, our support team is here to help at support@freightmind.co
        </p>
      </div>
      <div class="footer">
        © 2025 FreightMind. All rights reserved.<br />
        N Gould St Ste R, Sheridan, WY 82801
      </div>
    </div>
  </body>
</html>`;

    const text = `Welcome to FreightMind!

${data.recipientName ? `Hi ${data.recipientName}` : `Hello`}, thank you for joining FreightMind. You now have access to our intelligent logistics platform.

What you can do:
- Track shipments in real-time
- Manage fleet operations  
- AI-powered route optimization
- Automated carrier proposals
- Comprehensive analytics dashboard

Access your dashboard: ${dashboardUrl}

If you have any questions, our support team is here to help at support@freightmind.co

© 2025 FreightMind. All rights reserved.
N Gould St Ste R, Sheridan, WY 82801`;

    return {
      subject: 'Welcome to FreightMind - Your Logistics Journey Begins!',
      html,
      text
    };
  }

  /**
   * Generate booking proposal status notification email
   */
  static generateProposalStatusEmail(data: {
    carrierName: string;
    carrierEmail: string;
    proposalStatus: 'accepted' | 'rejected';
    quotedPrice: number;
    serviceType: string;
    bookingOrigin: string;
    bookingDestination: string;
    estimatedDays: number;
    recipientName?: string;
  }): { subject: string; html: string; text: string } {
    const statusColor = data.proposalStatus === 'accepted' ? '#10b981' : '#ef4444';
    const statusText = data.proposalStatus === 'accepted' ? 'Accepted' : 'Rejected';
    const statusMessage = data.proposalStatus === 'accepted' 
      ? 'Congratulations! Your shipping proposal has been accepted.'
      : 'Thank you for your proposal. Unfortunately, it was not selected this time.';

    const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <title>Proposal ${statusText} - FreightMind</title>
    <style>
      body {
        background-color: #f5f7fa;
        font-family: "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 600px;
        margin: 40px auto;
        background-color: #ffffff;
        border-radius: 16px;
        box-shadow: 0 0 40px rgba(0, 0, 0, 0.05);
        overflow: hidden;
      }

      .header {
        background-color: #141c3a;
        color: #ffffff;
        padding: 32px;
        text-align: center;
      }

      .header h1 {
        margin: 0;
        font-size: 26px;
        letter-spacing: 1px;
      }

      .status-badge {
        display: inline-block;
        margin-top: 16px;
        padding: 8px 16px;
        background-color: ${statusColor};
        color: white;
        border-radius: 20px;
        font-weight: 600;
        font-size: 14px;
        text-transform: uppercase;
      }

      .content {
        padding: 32px;
        color: #444;
      }

      .proposal-details {
        background-color: #f8f9fa;
        border-radius: 8px;
        padding: 20px;
        margin: 20px 0;
      }

      .detail-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
      }

      .detail-label {
        font-weight: 600;
        color: #666;
      }

      .detail-value {
        color: #333;
      }

      .footer {
        text-align: center;
        font-size: 12px;
        color: #999;
        padding: 24px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>FreightMind</h1>
        <p style="margin: 8px 0 0 0;">Intelligent Logistics Platform</p>
        <div class="status-badge">Proposal ${statusText}</div>
      </div>
      <div class="content">
        <h2>Shipping Proposal Update</h2>
        <p>
          ${data.recipientName ? `Hi ${data.recipientName},` : `Hello,`}
        </p>
        <p>${statusMessage}</p>
        
        <div class="proposal-details">
          <h3 style="margin-top: 0;">Proposal Details</h3>
          <div class="detail-row">
            <span class="detail-label">Carrier:</span>
            <span class="detail-value">${data.carrierName}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Service Type:</span>
            <span class="detail-value">${data.serviceType}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Route:</span>
            <span class="detail-value">${data.bookingOrigin} → ${data.bookingDestination}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Quoted Price:</span>
            <span class="detail-value">$${data.quotedPrice.toLocaleString()}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Estimated Delivery:</span>
            <span class="detail-value">${data.estimatedDays} days</span>
          </div>
        </div>

        ${data.proposalStatus === 'accepted' ? `
        <p><strong>Next Steps:</strong> You will be contacted soon with shipping instructions and documentation requirements.</p>
        ` : `
        <p>We encourage you to submit proposals for future opportunities on our platform.</p>
        `}

        <p>Thank you for using FreightMind.</p>
      </div>
      <div class="footer">
        <p>© 2025 FreightMind. All rights reserved.</p>
        <p>N Gould St Ste R, Sheridan, WY 82801</p>
      </div>
    </div>
  </body>
</html>`;

    const text = `FreightMind - Proposal ${statusText}

${data.recipientName ? `Hi ${data.recipientName}` : `Hello`},

${statusMessage}

Proposal Details:
- Carrier: ${data.carrierName}
- Service Type: ${data.serviceType}
- Route: ${data.bookingOrigin} → ${data.bookingDestination}
- Quoted Price: $${data.quotedPrice.toLocaleString()}
- Estimated Delivery: ${data.estimatedDays} days

${data.proposalStatus === 'accepted' 
  ? 'Next Steps: You will be contacted soon with shipping instructions and documentation requirements.'
  : 'We encourage you to submit proposals for future opportunities on our platform.'
}

Thank you for using FreightMind.

© 2025 FreightMind. All rights reserved.
N Gould St Ste R, Sheridan, WY 82801`;

    return {
      subject: `FreightMind Proposal ${statusText} - ${data.bookingOrigin} to ${data.bookingDestination}`,
      html,
      text
    };
  }
}