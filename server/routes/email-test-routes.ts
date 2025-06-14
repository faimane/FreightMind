/**
 * Email testing routes for FreightMind professional templates
 */

import type { Express } from "express";
import { 
  sendFreightMindVerificationEmail,
  sendFreightMindPasswordResetEmail,
  sendFreightMindShipmentNotification,
  sendFreightMindWelcomeEmail
} from "../services/email";

export function registerEmailTestRoutes(app: Express): void {
  // Test verification email with professional template
  app.post("/api/email/test/verification", async (req, res) => {
    try {
      const { email, recipientName } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: "Email address is required" });
      }

      const testToken = "test_verification_token_" + Date.now();
      
      const success = await sendFreightMindVerificationEmail(
        email,
        testToken,
        recipientName
      );

      if (success) {
        res.json({ 
          message: "Professional verification email sent successfully",
          email,
          token: testToken,
          template: "FreightMind Professional Verification"
        });
      } else {
        res.status(500).json({ error: "Failed to send verification email" });
      }
    } catch (error) {
      console.error("Error sending test verification email:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Test password reset email with professional template
  app.post("/api/email/test/password-reset", async (req, res) => {
    try {
      const { email, recipientName } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: "Email address is required" });
      }

      const testToken = "test_reset_token_" + Date.now();
      
      const success = await sendFreightMindPasswordResetEmail(
        email,
        testToken,
        recipientName
      );

      if (success) {
        res.json({ 
          message: "Professional password reset email sent successfully",
          email,
          token: testToken,
          template: "FreightMind Professional Password Reset"
        });
      } else {
        res.status(500).json({ error: "Failed to send password reset email" });
      }
    } catch (error) {
      console.error("Error sending test password reset email:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Test shipment notification email with professional template
  app.post("/api/email/test/shipment-notification", async (req, res) => {
    try {
      const { email, customerName } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: "Email address is required" });
      }

      const testTrackingNumber = "FM" + Date.now().toString().slice(-8);
      
      const success = await sendFreightMindShipmentNotification(
        email,
        testTrackingNumber,
        customerName
      );

      if (success) {
        res.json({ 
          message: "Professional shipment notification email sent successfully",
          email,
          trackingNumber: testTrackingNumber,
          template: "FreightMind Professional Shipment Notification"
        });
      } else {
        res.status(500).json({ error: "Failed to send shipment notification email" });
      }
    } catch (error) {
      console.error("Error sending test shipment notification email:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Test welcome email with professional template
  app.post("/api/email/test/welcome", async (req, res) => {
    try {
      const { email, recipientName } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: "Email address is required" });
      }
      
      const success = await sendFreightMindWelcomeEmail(
        email,
        recipientName
      );

      if (success) {
        res.json({ 
          message: "Professional welcome email sent successfully",
          email,
          template: "FreightMind Professional Welcome"
        });
      } else {
        res.status(500).json({ error: "Failed to send welcome email" });
      }
    } catch (error) {
      console.error("Error sending test welcome email:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Send all email types as a demo
  app.post("/api/email/test/all", async (req, res) => {
    try {
      const { email, recipientName, customerName } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: "Email address is required" });
      }

      const testResults = [];
      
      // Send verification email
      try {
        const verificationToken = "test_verification_" + Date.now();
        await sendFreightMindVerificationEmail(email, verificationToken, recipientName);
        testResults.push({ type: "verification", status: "sent", token: verificationToken });
      } catch (error) {
        testResults.push({ type: "verification", status: "failed", error: error.message });
      }

      // Send password reset email
      try {
        const resetToken = "test_reset_" + Date.now();
        await sendFreightMindPasswordResetEmail(email, resetToken, recipientName);
        testResults.push({ type: "password_reset", status: "sent", token: resetToken });
      } catch (error) {
        testResults.push({ type: "password_reset", status: "failed", error: error.message });
      }

      // Send shipment notification
      try {
        const trackingNumber = "FM" + Date.now().toString().slice(-8);
        await sendFreightMindShipmentNotification(email, trackingNumber, customerName);
        testResults.push({ type: "shipment_notification", status: "sent", trackingNumber });
      } catch (error) {
        testResults.push({ type: "shipment_notification", status: "failed", error: error.message });
      }

      // Send welcome email
      try {
        await sendFreightMindWelcomeEmail(email, recipientName);
        testResults.push({ type: "welcome", status: "sent" });
      } catch (error) {
        testResults.push({ type: "welcome", status: "failed", error: error.message });
      }

      res.json({ 
        message: "Professional email template demo completed",
        email,
        results: testResults,
        note: "Check your email inbox (and spam folder) for FreightMind professional emails"
      });
    } catch (error) {
      console.error("Error sending demo emails:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
}