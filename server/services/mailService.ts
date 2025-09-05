import fetch from "node-fetch";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType: string;
  }>;
}

interface PostmarkResponse {
  MessageID: string;
  To: string;
  SubmittedAt: string;
}

export async function sendEmail(options: EmailOptions): Promise<void> {
  const maxRetries = 3;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      // Try Postmark first
      if (process.env.POSTMARK_SERVER_TOKEN || process.env.POSTMARK_API_TOKEN) {
        const token = process.env.POSTMARK_SERVER_TOKEN || process.env.POSTMARK_API_TOKEN;
        const from = process.env.POSTMARK_FROM || 
                    `${process.env.FREIGHTMIND_FROM_NAME || "FreightMind"} <${process.env.FREIGHTMIND_FROM_EMAIL || "noreply@freightmind.co"}>`;
        
        const requestBody: any = {
          From: from,
          To: options.to,
          Subject: options.subject,
          HtmlBody: options.html,
          MessageStream: "outbound"
        };

        // Add attachments if provided
        if (options.attachments && options.attachments.length > 0) {
          requestBody.Attachments = options.attachments.map(att => ({
            Name: att.filename,
            Content: att.content.toString("base64"),
            ContentType: att.contentType
          }));
        }

        const response = await fetch("https://api.postmarkapp.com/email", {
          method: "POST",
          headers: {
            "X-Postmark-Server-Token": token!,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Postmark send failed (${response.status}): ${errorText}`);
        }

        const result = await response.json() as PostmarkResponse;
        console.log(`Email sent successfully via Postmark: ${result.MessageID}`);
        return; // Success, exit the function
      }

      // Fallback to AWS SES if configured (simplified version)
      if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
        // You could implement AWS SES here as a fallback
        // For now, we'll just log and throw an error
        console.warn("AWS SES fallback not fully implemented");
        throw new Error("Email service not properly configured (SES fallback not implemented)");
      }

      throw new Error("No email service configured. Please set up Postmark or AWS SES credentials.");
      
    } catch (error) {
      lastError = error as Error;
      console.error(`Email send attempt ${attempt} failed:`, error);
      
      if (attempt < maxRetries) {
        // Exponential backoff: wait 1s, 2s, 4s...
        const waitTime = Math.pow(2, attempt - 1) * 1000;
        console.log(`Retrying email send in ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  // All retries failed
  throw new Error(`Failed to send email after ${maxRetries} attempts: ${lastError?.message}`);
}

// Helper function for sending shipment creation notifications
export async function sendShipmentCreatedEmail(shipmentData: {
  trackingNumber: string;
  reference?: string;
  customerEmail?: string;
  customerName?: string;
  origin: string;
  destination: string;
  estimatedDelivery?: Date;
}): Promise<void> {
  if (!shipmentData.customerEmail) {
    console.warn("No customer email provided for shipment notification");
    return;
  }

  const subject = `Shipment Created: ${shipmentData.reference || shipmentData.trackingNumber}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Shipment Created Successfully</h2>
      <p>Hi ${shipmentData.customerName || "Customer"},</p>
      <p>Your shipment has been created and is being processed.</p>
      
      <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3>Shipment Details:</h3>
        <p><strong>Tracking Number:</strong> ${shipmentData.trackingNumber}</p>
        ${shipmentData.reference ? `<p><strong>Reference:</strong> ${shipmentData.reference}</p>` : ""}
        <p><strong>Origin:</strong> ${shipmentData.origin}</p>
        <p><strong>Destination:</strong> ${shipmentData.destination}</p>
        ${shipmentData.estimatedDelivery ? 
          `<p><strong>Estimated Delivery:</strong> ${shipmentData.estimatedDelivery.toLocaleDateString()}</p>` : ""}
      </div>
      
      <p>You can track your shipment using the tracking number above.</p>
      
      <p>If you have any questions, please don't hesitate to contact our support team.</p>
      
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #e0e0e0;">
      
      <p style="color: #666; font-size: 12px;">
        FreightMind<br>
        ${process.env.COMPANY_ADDRESS || "N Gould St Ste R, Sheridan, WY 82801, USA"}<br>
        ${process.env.SUPPORT_EMAIL || "support@freightmind.co"}
      </p>
    </div>
  `;

  await sendEmail({
    to: shipmentData.customerEmail,
    subject,
    html
  });

  // Also send internal notification if configured
  const internalEmail = process.env.INTERNAL_NOTIFICATIONS_EMAIL;
  if (internalEmail) {
    await sendEmail({
      to: internalEmail,
      subject: `[Internal] New Shipment: ${shipmentData.trackingNumber}`,
      html: `
        <h3>New Shipment Created</h3>
        <p><strong>Tracking:</strong> ${shipmentData.trackingNumber}</p>
        <p><strong>Customer:</strong> ${shipmentData.customerName} (${shipmentData.customerEmail})</p>
        <p><strong>Route:</strong> ${shipmentData.origin} → ${shipmentData.destination}</p>
      `
    }).catch(err => {
      console.error("Failed to send internal notification:", err);
      // Don't throw - internal notifications are not critical
    });
  }
}