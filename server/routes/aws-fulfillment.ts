/**
 * AWS Marketplace Fulfillment Routes
 * Handles SaaS subscription fulfillment through AWS Marketplace
 */

import express, { Request, Response } from "express";
import { MarketplaceMeteringClient, ResolveCustomerCommand } from "@aws-sdk/client-marketplace-metering";
import { db } from "../../db";
import { users, insertUserSchema } from "@shared/schema";
import { eq } from "drizzle-orm";
import logger from "../services/logger";
import crypto from "crypto";

const router = express.Router();

// Initialize AWS Marketplace client
const marketplaceClient = new MarketplaceMeteringClient({ 
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ""
  }
});

/**
 * AWS Marketplace fulfillment endpoint
 * Called when customer subscribes through AWS Marketplace
 */
router.get("/aws", async (req: Request, res: Response) => {
  try {
    // Get AWS Marketplace token from query parameters
    const token = req.query["x-amzn-marketplace-token"] as string;

    if (!token) {
      logger.error("AWS Marketplace fulfillment: Missing registration token");
      return res.status(400).json({ 
        error: "Missing AWS Marketplace token",
        message: "Invalid fulfillment request"
      });
    }

    logger.info(`AWS Marketplace fulfillment started with token: ${token.substring(0, 10)}...`);

    // STEP 1: Resolve customer information from AWS Marketplace
    const command = new ResolveCustomerCommand({ 
      RegistrationToken: token 
    });
    
    const awsResponse = await marketplaceClient.send(command);

    if (!awsResponse.CustomerIdentifier || !awsResponse.ProductCode) {
      logger.error("AWS Marketplace returned invalid response", { awsResponse });
      return res.status(400).json({
        error: "Invalid AWS Marketplace response",
        message: "Unable to resolve customer information"
      });
    }

    const {
      CustomerIdentifier: awsCustomerId,
      ProductCode: awsProductCode,
      CustomerAWSAccountId: awsAccountId
    } = awsResponse;

    logger.info("AWS customer resolved", { 
      awsCustomerId, 
      awsProductCode, 
      awsAccountId 
    });

    // STEP 2: Check if user already exists with this AWS customer ID
    let existingUser = await db.query.users.findFirst({
      where: eq(users.awsCustomerId, awsCustomerId)
    });

    let user;
    let isNewUser = false;

    if (existingUser) {
      // Update existing user's AWS information
      const [updatedUser] = await db
        .update(users)
        .set({
          awsProductCode,
          awsAccountId,
          awsFulfillmentStatus: "fulfilled",
          isSubscribed: true,
          subscriptionStatus: "active",
          isTrial: false,
          updatedAt: new Date()
        })
        .where(eq(users.id, existingUser.id))
        .returning();

      user = updatedUser;
      logger.info(`Updated existing user ${existingUser.id} with AWS fulfillment`);
    } else {
      // STEP 3: Create new FreightMind user account
      const userData = {
        username: `aws-${awsCustomerId}`,
        email: `aws-customer-${awsCustomerId}@marketplace.temp`,
        fullName: `AWS Customer ${awsCustomerId}`,
        role: "manager" as const,
        
        // AWS Marketplace fields
        awsCustomerId,
        awsProductCode,
        awsAccountId,
        awsFulfillmentStatus: "fulfilled",
        
        // Subscription status
        isSubscribed: true,
        subscriptionStatus: "active",
        isTrial: false,
        
        // Generate API key for AWS customers
        apiKey: crypto.randomBytes(32).toString('hex'),
        apiKeyCreatedAt: new Date(),
        
        // Set trial end date far in future (AWS billing handles this)
        trialEndsAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
        
        emailVerified: false, // Will be updated when they complete profile
        createdAt: new Date(),
        updatedAt: new Date()
      };

      try {
        // Validate user data
        const validatedData = insertUserSchema.parse(userData);
        
        // Create user
        const [newUser] = await db
          .insert(users)
          .values(validatedData)
          .returning();

        user = newUser;
        isNewUser = true;
        logger.info(`Created new user ${newUser.id} for AWS customer ${awsCustomerId}`);
      } catch (validationError) {
        logger.error("User validation failed", { validationError, userData });
        return res.status(500).json({
          error: "User creation failed",
          message: "Invalid user data"
        });
      }
    }

    // STEP 4: Create user session
    (req.session as any).userId = user.id;
    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      companyName: user.companyName,
      isTrial: user.isTrial || false,
      isSubscribed: user.isSubscribed || false,
      subscriptionStatus: user.subscriptionStatus,
      trialEndsAt: user.trialEndsAt?.toISOString(),
      isActive: !user.isDeleted,
      isVerified: user.emailVerified || false,
      createdAt: user.createdAt.toISOString()
    };

    // Save session
    req.session.save((err) => {
      if (err) {
        logger.error('AWS fulfillment session save error:', err);
        return res.status(500).json({ 
          error: "Session creation failed",
          message: "Unable to create user session"
        });
      }

      logger.info(`AWS fulfillment completed for customer ${awsCustomerId}, user ${user.id}`);

      // STEP 5: Redirect to FreightMind dashboard
      const redirectUrl = isNewUser 
        ? `/dashboard?welcome=aws&setup=required&awsCustomer=${awsCustomerId}`
        : `/dashboard?awsCustomer=${awsCustomerId}`;
      
      res.redirect(redirectUrl);
    });

  } catch (error) {
    logger.error("AWS Marketplace fulfillment error:", error);
    
    // Handle specific AWS errors
    if (error instanceof Error) {
      if (error.name === "InvalidTokenException") {
        return res.status(400).json({
          error: "Invalid registration token",
          message: "The AWS Marketplace token is invalid or expired"
        });
      }
      
      if (error.name === "ExpiredTokenException") {
        return res.status(400).json({
          error: "Expired registration token",
          message: "The AWS Marketplace token has expired"
        });
      }
    }

    return res.status(500).json({
      error: "AWS fulfillment failed",
      message: "An error occurred during the fulfillment process"
    });
  }
});

/**
 * Get AWS customer information
 * For debugging and customer support
 */
router.get("/aws/customer-info", async (req: Request, res: Response) => {
  try {
    // Require authentication
    if (!(req.session as any)?.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const userId = (req.session as any).userId;
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
      columns: {
        id: true,
        username: true,
        email: true,
        awsCustomerId: true,
        awsProductCode: true,
        awsAccountId: true,
        awsFulfillmentStatus: true,
        subscriptionStatus: true,
        isSubscribed: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Only return AWS info if user has AWS customer ID
    if (!user.awsCustomerId) {
      return res.status(404).json({ message: "No AWS customer information found" });
    }

    res.json({
      awsCustomerId: user.awsCustomerId,
      awsProductCode: user.awsProductCode,
      awsAccountId: user.awsAccountId,
      awsFulfillmentStatus: user.awsFulfillmentStatus,
      subscriptionStatus: user.subscriptionStatus,
      isSubscribed: user.isSubscribed,
      fulfillmentDate: user.createdAt
    });

  } catch (error) {
    logger.error("Error fetching AWS customer info:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

/**
 * Health check for AWS integration
 */
router.get("/aws/health", (req: Request, res: Response) => {
  res.json({
    status: "healthy",
    service: "aws-marketplace-fulfillment",
    region: process.env.AWS_REGION || "us-east-1",
    timestamp: new Date().toISOString()
  });
});

export default router;