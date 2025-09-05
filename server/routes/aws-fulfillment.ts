/**
 * AWS Marketplace Fulfillment Routes
 * Handles SaaS subscription fulfillment through AWS Marketplace
 */

import express, { Request, Response } from "express";
import { MarketplaceMeteringClient, ResolveCustomerCommand } from "@aws-sdk/client-marketplace-metering";
import { db } from "../../db/index";
import { users, insertUserSchema } from "@shared/schema";
import { eq } from "drizzle-orm";
import logger from "../services/logger";
import crypto from "crypto";
import { AWSEnvironmentValidator } from "../services/aws-environment-validator";
import rateLimit from "express-rate-limit";

const router = express.Router();

// Rate limiting for AWS fulfillment endpoints
const awsFulfillmentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: {
    error: "Too many AWS fulfillment requests",
    message: "Please try again later"
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Validate AWS environment and initialize client
let marketplaceClient: MarketplaceMeteringClient;

try {
  const awsConfig = AWSEnvironmentValidator.getAWSConfig();
  marketplaceClient = new MarketplaceMeteringClient({ 
    region: awsConfig.region,
    ...(awsConfig.accessKeyId && awsConfig.secretAccessKey && {
      credentials: {
        accessKeyId: awsConfig.accessKeyId,
        secretAccessKey: awsConfig.secretAccessKey,
        ...(awsConfig.sessionToken && { sessionToken: awsConfig.sessionToken })
      }
    })
  });
  logger.info("AWS Marketplace client initialized successfully");
} catch (error) {
  logger.error("Failed to initialize AWS Marketplace client", { error });
  // Create a placeholder client to prevent runtime errors
  marketplaceClient = new MarketplaceMeteringClient({ 
    region: "us-east-1"
  });
}

/**
 * AWS Marketplace fulfillment endpoint
 * Called when customer subscribes through AWS Marketplace
 */
router.get("/aws", awsFulfillmentLimiter, async (req: Request, res: Response) => {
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

    // Validate token format (AWS Marketplace tokens are typically base64-encoded)
    if (typeof token !== 'string' || token.length < 10 || token.length > 2048) {
      logger.error("AWS Marketplace fulfillment: Invalid token format", { tokenLength: token?.length });
      return res.status(400).json({ 
        error: "Invalid AWS Marketplace token format",
        message: "Token format validation failed"
      });
    }

    // Sanitize token (remove any potentially harmful characters)
    const sanitizedToken = token.replace(/[^\w+/=\-]/g, '');
    if (sanitizedToken !== token) {
      logger.error("AWS Marketplace fulfillment: Token contains invalid characters");
      return res.status(400).json({ 
        error: "Invalid AWS Marketplace token",
        message: "Token contains invalid characters"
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
    let existingUser;
    try {
      existingUser = await db.query.users.findFirst({
        where: eq(users.awsCustomerId, awsCustomerId)
      });
    } catch (dbError) {
      logger.error("Database query failed for existing user lookup", { dbError, awsCustomerId });
      return res.status(500).json({
        error: "Database error",
        message: "Unable to check existing user status"
      });
    }

    let user;
    let isNewUser = false;

    if (existingUser) {
      // Update existing user's AWS information
      try {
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
      } catch (updateError) {
        logger.error("Failed to update existing user", { updateError, userId: existingUser.id });
        return res.status(500).json({
          error: "User update failed",
          message: "Unable to update user with AWS subscription"
        });
      }
    } else {
      // STEP 3: Determine subscription plan based on AWS contract dimension
      let planDetails = {
        planName: "Starter",
        monthlyPrice: 25,
        maxShipments: 20,
        maxUsers: 1
      };

      // Map AWS contract dimensions to FreightMind plans
      switch (awsProductCode) {
        case "freightmind_starter":
          planDetails = {
            planName: "Starter",
            monthlyPrice: 25,
            maxShipments: 20,
            maxUsers: 1
          };
          break;
        case "freightmind_pro":
          planDetails = {
            planName: "Pro", 
            monthlyPrice: 35,
            maxShipments: 150,
            maxUsers: 5
          };
          break;
        case "freightmind_business":
          planDetails = {
            planName: "Business",
            monthlyPrice: 89,
            maxShipments: 500,
            maxUsers: null // unlimited
          };
          break;
        default:
          logger.warn(`Unknown AWS product code: ${awsProductCode}, defaulting to Starter plan`);
      }

      // STEP 4: Create new FreightMind user account
      const userData = {
        username: `aws-${awsCustomerId}`,
        email: `aws-customer-${awsCustomerId}@marketplace.temp`,
        fullName: `AWS Customer ${awsCustomerId} (${planDetails.planName})`,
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
    try {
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

      // Save session with proper error handling
      await new Promise<void>((resolve, reject) => {
        req.session.save((err) => {
          if (err) {
            logger.error('AWS fulfillment session save error:', err);
            reject(new Error("Session creation failed"));
          } else {
            resolve();
          }
        });
      });

      // Determine plan details for existing users as well
      let planDetails = {
        planName: "Starter",
        monthlyPrice: 25,
        maxShipments: 20,
        maxUsers: 1
      };

      // Map AWS contract dimensions to FreightMind plans
      switch (awsProductCode) {
        case "freightmind_starter":
          planDetails = {
            planName: "Starter",
            monthlyPrice: 25,
            maxShipments: 20,
            maxUsers: 1
          };
          break;
        case "freightmind_pro":
          planDetails = {
            planName: "Pro", 
            monthlyPrice: 35,
            maxShipments: 150,
            maxUsers: 5
          };
          break;
        case "freightmind_business":
          planDetails = {
            planName: "Business",
            monthlyPrice: 89,
            maxShipments: 500,
            maxUsers: null // unlimited
          };
          break;
        default:
          logger.warn(`Unknown AWS product code: ${awsProductCode}, defaulting to Starter plan`);
      }

      logger.info(`AWS fulfillment completed for customer ${awsCustomerId}, user ${user.id}`);
      logger.info(`Deployment verification: Contract dimension ${awsProductCode} -> Plan ${planDetails.planName}`);

      // STEP 5: Redirect to FreightMind dashboard with plan information
      const redirectUrl = isNewUser 
        ? `/dashboard?welcome=aws&setup=required&awsCustomer=${encodeURIComponent(awsCustomerId)}&plan=${encodeURIComponent(planDetails.planName)}&maxShipments=${planDetails.maxShipments}`
        : `/dashboard?awsCustomer=${encodeURIComponent(awsCustomerId)}&plan=${encodeURIComponent(planDetails.planName)}`;
      
      res.redirect(redirectUrl);

    } catch (sessionError) {
      logger.error('Session creation failed:', sessionError);
      return res.status(500).json({ 
        error: "Session creation failed",
        message: "Unable to create user session"
      });
    }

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
router.get("/aws/health", async (req: Request, res: Response) => {
  try {
    // Validate AWS environment
    const envValidation = AWSEnvironmentValidator.validateEnvironment();
    
    // Test database connection
    let dbStatus = "healthy";
    try {
      await db.query.users.findFirst({ limit: 1 });
    } catch (dbError) {
      dbStatus = "unhealthy";
      logger.error("Database health check failed", { dbError });
    }

    const healthStatus = {
      status: envValidation.isValid && dbStatus === "healthy" ? "healthy" : "degraded",
      service: "aws-marketplace-fulfillment",
      region: process.env.AWS_REGION || "us-east-1",
      timestamp: new Date().toISOString(),
      checks: {
        awsEnvironment: {
          status: envValidation.isValid ? "healthy" : "unhealthy",
          errors: envValidation.errors
        },
        database: {
          status: dbStatus
        }
      }
    };

    const statusCode = healthStatus.status === "healthy" ? 200 : 503;
    res.status(statusCode).json(healthStatus);
  } catch (error) {
    logger.error("Health check failed", { error });
    res.status(503).json({
      status: "unhealthy",
      service: "aws-marketplace-fulfillment",
      timestamp: new Date().toISOString(),
      error: "Health check failed"
    });
  }
});

export default router;