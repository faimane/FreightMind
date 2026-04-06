/**
 * AWS Marketplace Fulfillment Routes
 * Handles SaaS subscription fulfillment through AWS Marketplace
 */

import express, { Request, Response, NextFunction } from "express";
import {
  MarketplaceMeteringClient,
  ResolveCustomerCommand
} from "@aws-sdk/client-marketplace-metering";
import {
  MarketplaceEntitlementServiceClient,
  GetEntitlementsCommand
} from "@aws-sdk/client-marketplace-entitlement-service";
import { db } from "../../db/index";
import { users, insertUserSchema } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import logger from "../services/logger";
import crypto from "crypto";
import https from "https";
import { AWSEnvironmentValidator } from "../services/aws-environment-validator";
import rateLimit from "express-rate-limit";
import { getPlanFeatures } from "../services/pricing";

const router = express.Router();

// ---------------------------------------------------------------------------
// Rate limiting
// ---------------------------------------------------------------------------
const awsFulfillmentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Too many AWS fulfillment requests", message: "Please try again later" },
  standardHeaders: true,
  legacyHeaders: false
});

// ---------------------------------------------------------------------------
// AWS client initialisation
// ---------------------------------------------------------------------------
let marketplaceClient: MarketplaceMeteringClient;
let entitlementClient: MarketplaceEntitlementServiceClient;

try {
  const awsConfig = AWSEnvironmentValidator.getAWSConfig();

  const credentials =
    awsConfig.accessKeyId && awsConfig.secretAccessKey
      ? {
          accessKeyId: awsConfig.accessKeyId,
          secretAccessKey: awsConfig.secretAccessKey,
          ...(awsConfig.sessionToken ? { sessionToken: awsConfig.sessionToken } : {})
        }
      : undefined;

  marketplaceClient = new MarketplaceMeteringClient({
    region: awsConfig.region,
    ...(credentials ? { credentials } : {})
  });

  entitlementClient = new MarketplaceEntitlementServiceClient({
    region: awsConfig.region,
    ...(credentials ? { credentials } : {})
  });

  logger.info("AWS Marketplace clients initialised successfully");
} catch (error) {
  logger.error("Failed to initialise AWS Marketplace clients", { error });
  marketplaceClient = new MarketplaceMeteringClient({ region: "us-east-1" });
  entitlementClient = new MarketplaceEntitlementServiceClient({ region: "us-east-1" });
}

// ---------------------------------------------------------------------------
// Plan helpers
// ---------------------------------------------------------------------------
interface PlanDetails {
  planName: string;
  planId: string;
  monthlyPrice: number;
  maxShipments: number;
  maxUsers: number | null;
}

function mapDimensionToPlan(dimension: string): PlanDetails {
  const d = (dimension || "").toLowerCase();
  if (d.includes("enterprise")) {
    return { planId: "enterprise", planName: "Enterprise", monthlyPrice: 499, maxShipments: Infinity, maxUsers: null };
  }
  if (d.includes("business")) {
    return { planId: "business", planName: "Business", monthlyPrice: 199, maxShipments: Infinity, maxUsers: null };
  }
  if (d.includes("pro")) {
    return { planId: "pro", planName: "Pro", monthlyPrice: 99, maxShipments: Infinity, maxUsers: null };
  }
  return { planId: "starter", planName: "Starter", monthlyPrice: 49, maxShipments: Infinity, maxUsers: null };
}

/**
 * Calls GetEntitlements to find the active dimension(s) for a customer
 * and maps the highest-tier entitlement to a FreightMind plan.
 *
 * Uses CustomerAWSAccountId (CUSTOMER_AWS_ACCOUNT_ID filter) as required by
 * the AWS Marketplace API deprecation of CustomerIdentifier effective 2026.
 * Supports concurrent agreements — multiple LicenseArns per account (required
 * by June 1 2026). Falls back to CustomerIdentifier if AccountId is absent.
 */
async function getPlanFromEntitlements(
  awsAccountId: string,
  awsProductCode: string
): Promise<PlanDetails> {
  try {
    const resp = await entitlementClient.send(
      new GetEntitlementsCommand({
        ProductCode: awsProductCode,
        Filter: { CUSTOMER_AWS_ACCOUNT_ID: [awsAccountId] }
      })
    );

    const entitlements = resp.Entitlements ?? [];
    const dimensions = entitlements.map((e) => e.Dimension ?? "");

    logger.info(
      `GetEntitlements for AccountId=${awsAccountId}: [${dimensions.join(", ")}] (${entitlements.length} agreement(s))`
    );

    const dimension =
      dimensions.find((d) => d === "enterprise") ||
      dimensions.find((d) => d === "professional") ||
      dimensions.find((d) => d === "starter") ||
      dimensions[0] ||
      "";

    logger.info(`Selected dimension: "${dimension}"`);
    return mapDimensionToPlan(dimension);
  } catch (err) {
    logger.error("GetEntitlements call failed, defaulting to Starter plan:", err);
    return mapDimensionToPlan("starter");
  }
}

// ---------------------------------------------------------------------------
// SNS signature verification helpers
// ---------------------------------------------------------------------------

/** Certificate cache: certUrl → PEM string */
const certCache = new Map<string, string>();

function fetchCert(certUrl: string): Promise<string> {
  if (certCache.has(certUrl)) return Promise.resolve(certCache.get(certUrl)!);

  return new Promise((resolve, reject) => {
    const url = (() => {
      try { return new URL(certUrl); } catch { return null; }
    })();

    if (!url || !url.hostname.endsWith(".amazonaws.com")) {
      return reject(new Error(`Invalid SNS cert URL hostname: ${certUrl}`));
    }

    https.get(certUrl, (res) => {
      let pem = "";
      res.on("data", (chunk: Buffer) => { pem += chunk.toString(); });
      res.on("end", () => {
        certCache.set(certUrl, pem);
        resolve(pem);
      });
    }).on("error", reject);
  });
}

function buildCanonicalString(msg: Record<string, string>): string {
  const fields =
    msg.Type === "Notification"
      ? ["Message", "MessageId", "Subject", "Timestamp", "TopicArn", "Type"]
      : ["Message", "MessageId", "SubscribeURL", "Timestamp", "Token", "TopicArn", "Type"];

  return fields
    .filter((f) => msg[f] !== undefined)
    .map((f) => `${f}\n${msg[f]}\n`)
    .join("");
}

async function verifySnsMessage(msg: Record<string, string>): Promise<boolean> {
  try {
    const pem = await fetchCert(msg.SigningCertURL);
    const canonical = buildCanonicalString(msg);
    const sigBuf = Buffer.from(msg.Signature, "base64");
    const verify = crypto.createVerify("SHA1");
    verify.update(canonical);
    return verify.verify(pem, sigBuf);
  } catch (err) {
    logger.error("SNS signature verification error:", err);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Shared fulfilment handler (used by both POST /  and  POST /aws)
// ---------------------------------------------------------------------------
async function handleFulfillment(req: Request, res: Response): Promise<void> {
  try {
    // AWS sends the token in the POST body
    const token = (req.body?.["x-amzn-marketplace-token"] || req.body?.regToken) as string | undefined;

    if (!token) {
      logger.error("AWS Marketplace fulfillment: Missing registration token");
      return res.status(400).json({
        error: "Missing AWS Marketplace token",
        message: "Invalid fulfillment request"
      });
    }

    if (typeof token !== "string" || token.length < 10 || token.length > 2048) {
      logger.error("AWS Marketplace fulfillment: Invalid token format", { tokenLength: token?.length });
      return res.status(400).json({
        error: "Invalid AWS Marketplace token format",
        message: "Token format validation failed"
      });
    }

    const sanitizedToken = token.replace(/[^\w+/=\-]/g, "");
    if (sanitizedToken !== token) {
      logger.error("AWS Marketplace fulfillment: Token contains invalid characters");
      return res.status(400).json({
        error: "Invalid AWS Marketplace token",
        message: "Token contains invalid characters"
      });
    }

    logger.info(`AWS Marketplace fulfillment started with token: ${token.substring(0, 10)}...`);

    // STEP 1 — ResolveCustomer
    const awsResponse = await marketplaceClient.send(
      new ResolveCustomerCommand({ RegistrationToken: sanitizedToken })
    );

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

    logger.info("AWS customer resolved", { awsCustomerId, awsProductCode, awsAccountId });

    // STEP 2 — GetEntitlements → determine plan using CustomerAWSAccountId
    // (CustomerAWSAccountId is the new required field; fall back to CustomerIdentifier if absent)
    const planDetails = await getPlanFromEntitlements(awsAccountId ?? awsCustomerId!, awsProductCode!);
    logger.info(`Plan resolved via GetEntitlements: ${planDetails.planName}`);

    // STEP 3 — Check for existing user
    let existingUser;
    try {
      existingUser = await db.query.users.findFirst({
        where: eq(users.awsCustomerId, awsCustomerId!)
      });
    } catch (dbError) {
      logger.error("DB query failed for existing user lookup", { dbError, awsCustomerId });
      return res.status(500).json({ error: "Database error", message: "Unable to check existing user" });
    }

    let user;
    let isNewUser = false;

    if (existingUser) {
      try {
        const [updated] = await db
          .update(users)
          .set({
            awsProductCode: awsProductCode!,
            awsAccountId: awsAccountId ?? null,
            awsFulfillmentStatus: "fulfilled",
            isSubscribed: true,
            subscriptionStatus: "active",
            subscriptionPlan: planDetails.planId,
            planFeatures: getPlanFeatures(planDetails.planId) as any,
            subscriptionSource: "aws_marketplace",
            isTrial: false,
            updatedAt: new Date()
          })
          .where(eq(users.id, existingUser.id))
          .returning();
        user = updated;
        logger.info(`Updated existing user ${existingUser.id} with AWS fulfillment`);
      } catch (updateError) {
        logger.error("Failed to update existing user", { updateError, userId: existingUser.id });
        return res.status(500).json({ error: "User update failed" });
      }
    } else {
      // STEP 4 — Create new user
      const userData = {
        username: `aws-${awsCustomerId}`,
        email: `aws-customer-${awsCustomerId}@marketplace.temp`,
        fullName: `AWS Customer (${planDetails.planName})`,
        role: "manager" as const,
        awsCustomerId: awsCustomerId!,
        awsProductCode: awsProductCode!,
        awsAccountId: awsAccountId ?? null,
        awsFulfillmentStatus: "fulfilled",
        isSubscribed: true,
        subscriptionStatus: "active",
        isTrial: false,
        apiKey: crypto.randomBytes(32).toString("hex"),
        apiKeyCreatedAt: new Date(),
        trialEndsAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        emailVerified: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      try {
        const validatedData = insertUserSchema.parse(userData);
        const [newUser] = await db.insert(users).values(validatedData).returning();
        user = newUser;
        isNewUser = true;
        logger.info(`Created new user ${newUser.id} for AWS customer ${awsCustomerId}`);
      } catch (validationError) {
        logger.error("User creation failed", { validationError });
        return res.status(500).json({ error: "User creation failed" });
      }
    }

    // STEP 5 — Create session using regenerate() (Fix 5)
    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((err) => {
        if (err) {
          logger.error("AWS fulfillment session regenerate error:", err);
          return reject(new Error("Session creation failed"));
        }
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
        req.session.save((err2) => {
          if (err2) {
            logger.error("AWS fulfillment session save error:", err2);
            return reject(new Error("Session save failed"));
          }
          resolve();
        });
      });
    });

    logger.info(`AWS fulfillment complete — customer ${awsCustomerId}, user ${user.id}, plan ${planDetails.planName}`);

    const redirectUrl = isNewUser
      ? `/dashboard?welcome=aws&setup=required&awsCustomer=${encodeURIComponent(awsCustomerId!)}&plan=${encodeURIComponent(planDetails.planName)}&maxShipments=${planDetails.maxShipments}`
      : `/dashboard?awsCustomer=${encodeURIComponent(awsCustomerId!)}&plan=${encodeURIComponent(planDetails.planName)}`;

    res.redirect(redirectUrl);

  } catch (error) {
    logger.error("AWS Marketplace fulfillment error:", error);
    if (error instanceof Error) {
      if (error.name === "InvalidTokenException") {
        return res.status(400).json({ error: "Invalid registration token" });
      }
      if (error.name === "ExpiredTokenException") {
        return res.status(400).json({ error: "Expired registration token" });
      }
    }
    return res.status(500).json({ error: "AWS fulfillment failed" });
  }
}

// ---------------------------------------------------------------------------
// GET /  — AWS Marketplace validation ping (must return 200 without auth)
// ---------------------------------------------------------------------------
router.get("/", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok", service: "FreightMind AWS Marketplace" });
});

// POST / and POST /aws — both accept the registration token
router.post("/",   awsFulfillmentLimiter, handleFulfillment);
router.post("/aws", awsFulfillmentLimiter, handleFulfillment);

// ---------------------------------------------------------------------------
// FIX 2 — SNS webhook with full signature verification
// ---------------------------------------------------------------------------
router.post(
  "/aws/sns",
  express.text({ type: ["text/plain", "application/json", "application/x-www-form-urlencoded"] }),
  async (req: Request, res: Response) => {
    try {
      let msg: Record<string, string>;

      try {
        const raw = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
        msg = JSON.parse(raw);
      } catch {
        logger.error("SNS webhook: failed to parse message body");
        return res.status(400).json({ error: "Invalid JSON payload" });
      }

      // Verify SNS signature
      const isValid = await verifySnsMessage(msg);
      if (!isValid) {
        logger.error("SNS webhook: signature verification FAILED", { MessageId: msg.MessageId });
        return res.status(400).json({ error: "SNS signature verification failed" });
      }

      logger.info(`SNS message received: Type=${msg.Type} TopicArn=${msg.TopicArn}`);

      // SubscriptionConfirmation — GET the SubscribeURL to confirm
      if (msg.Type === "SubscriptionConfirmation") {
        if (!msg.SubscribeURL) {
          return res.status(400).json({ error: "Missing SubscribeURL" });
        }
        await new Promise<void>((resolve, reject) => {
          https.get(msg.SubscribeURL, (res2) => {
            res2.resume();
            res2.on("end", resolve);
          }).on("error", reject);
        });
        logger.info("SNS topic subscription confirmed");
        return res.status(200).json({ message: "Subscription confirmed" });
      }

      // Notification — parse inner Message
      if (msg.Type === "Notification") {
        let event: Record<string, string>;
        try {
          event = JSON.parse(msg.Message);
        } catch {
          logger.error("SNS notification: failed to parse inner Message JSON");
          return res.status(400).json({ error: "Invalid notification message" });
        }

        const action  = event["action"]          || event["isFreeTrialTerminationImminent"] || "";
        const customerId = event["customer-identifier"] || event["CustomerIdentifier"] || "";
        const accountId  = event["CustomerAWSAccountId"] || customerId;

        logger.info(`SNS notification action="${action}" customerId="${customerId}"`);

        switch (action) {
          case "subscribe-success": {
            if (customerId) {
              const dbUserForActivation = await db.query.users.findFirst({
                where: eq(users.awsCustomerId, customerId),
                columns: { id: true, awsProductCode: true }
              });
              if (dbUserForActivation?.awsProductCode) {
                const entitlementPlan = await getPlanFromEntitlements(
                  accountId,
                  dbUserForActivation.awsProductCode
                );
                logger.info(`SNS subscribe-success: entitlement check → plan ${entitlementPlan.planName}`);
              }
              await db
                .update(users)
                .set({ awsFulfillmentStatus: "active", isSubscribed: true, subscriptionStatus: "active", updatedAt: new Date() })
                .where(eq(users.awsCustomerId, customerId));
              logger.info(`SNS subscribe-success: activated customer ${customerId} (accountId=${accountId})`);
            }
            break;
          }

          case "subscribe-fail": {
            logger.warn(`SNS subscribe-fail: customer ${customerId} — no access granted`);
            break;
          }

          case "unsubscribe-pending": {
            logger.info(`SNS unsubscribe-pending: beginning offboarding for customer ${customerId}`);
            break;
          }

          case "unsubscribe-success": {
            if (customerId) {
              await db
                .update(users)
                .set({
                  awsFulfillmentStatus: "cancelled",
                  isSubscribed: false,
                  subscriptionStatus: "cancelled",
                  updatedAt: new Date()
                })
                .where(eq(users.awsCustomerId, customerId));
              logger.info(`SNS unsubscribe-success: REVOKED access for customer ${customerId}`);
            }
            break;
          }

          case "entitlement-updated": {
            if (customerId) {
              const dbUser = await db.query.users.findFirst({
                where: eq(users.awsCustomerId, customerId),
                columns: { id: true, awsProductCode: true }
              });
              if (dbUser?.awsProductCode) {
                const newPlan = await getPlanFromEntitlements(accountId, dbUser.awsProductCode);
                await db
                  .update(users)
                  .set({ updatedAt: new Date() })
                  .where(eq(users.awsCustomerId, customerId));
                logger.info(`SNS entitlement-updated: customer ${customerId} → plan ${newPlan.planName}`);
              }
            }
            break;
          }

          default:
            logger.warn(`SNS notification: unknown action "${action}"`, event);
        }

        return res.status(200).json({ message: "Notification processed" });
      }

      return res.status(200).json({ message: "Ignored" });

    } catch (error) {
      logger.error("SNS webhook unhandled error:", error);
      return res.status(500).json({ error: "SNS processing failed" });
    }
  }
);

// ---------------------------------------------------------------------------
// GET /marketplace/entitlement
// Checks AWS Marketplace Entitlement Service to verify the authenticated
// customer has an active subscription.  Works for both AWS Marketplace users
// and direct (Stripe/PayPal) subscribers — always returns a consistent shape.
// ---------------------------------------------------------------------------
router.get("/marketplace/entitlement", async (req: Request, res: Response) => {
  try {
    const userId = (req.session as any)?.userId || req.session?.user?.id;
    if (!userId) {
      return res.status(401).json({ entitled: false, reason: "Authentication required" });
    }

    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
      columns: {
        id: true,
        awsCustomerId: true,
        awsProductCode: true,
        awsAccountId: true,
        awsFulfillmentStatus: true,
        subscriptionStatus: true,
        subscriptionPlan: true,
        subscriptionSource: true,
        isSubscribed: true,
      },
    });

    if (!user) return res.status(404).json({ entitled: false, reason: "User not found" });

    // Non-Marketplace users: trust local subscription record
    if (user.subscriptionSource !== "aws_marketplace" || !user.awsCustomerId) {
      const entitled = user.isSubscribed || user.subscriptionStatus === "active";
      return res.json({
        entitled,
        source: user.subscriptionSource ?? "direct",
        plan: user.subscriptionPlan,
        reason: entitled ? "Active subscription" : "No active subscription",
      });
    }

    // AWS Marketplace users: verify live entitlement via GetEntitlements
    const accountId = user.awsAccountId ?? user.awsCustomerId!;
    const productCode = user.awsProductCode ?? process.env.AWS_MARKETPLACE_PRODUCT_CODE ?? "";

    if (!productCode) {
      logger.warn("[entitlement] AWS_MARKETPLACE_PRODUCT_CODE not configured — falling back to local record");
      return res.json({
        entitled: user.isSubscribed,
        source: "aws_marketplace",
        plan: user.subscriptionPlan,
        reason: "Marketplace (config missing — local fallback)",
      });
    }

    try {
      const resp = await entitlementClient.send(
        new GetEntitlementsCommand({
          ProductCode: productCode,
          Filter: { CUSTOMER_AWS_ACCOUNT_ID: [accountId] },
        })
      );

      const entitlements = resp.Entitlements ?? [];
      const activeEntitlement = entitlements.find(
        (e) => e.ExpirationDate === undefined || (e.ExpirationDate && new Date(e.ExpirationDate) > new Date())
      );

      if (activeEntitlement) {
        return res.json({
          entitled: true,
          source: "aws_marketplace",
          plan: user.subscriptionPlan,
          dimension: activeEntitlement.Dimension,
          expirationDate: activeEntitlement.ExpirationDate ?? null,
          reason: "Active AWS Marketplace entitlement",
        });
      } else {
        // Revoke access if entitlement has lapsed
        await db
          .update(users)
          .set({ isSubscribed: false, subscriptionStatus: "cancelled", updatedAt: new Date() })
          .where(eq(users.id, user.id));

        logger.warn(`[entitlement] No active entitlement for AWS user ${user.id} — access revoked`);
        return res.json({
          entitled: false,
          source: "aws_marketplace",
          reason: "No active AWS Marketplace entitlement",
        });
      }
    } catch (apiErr) {
      logger.error("[entitlement] GetEntitlements API error — falling back to local record:", apiErr);
      return res.json({
        entitled: user.isSubscribed,
        source: "aws_marketplace",
        plan: user.subscriptionPlan,
        reason: "Marketplace (API error — local fallback)",
      });
    }
  } catch (error) {
    logger.error("[entitlement] Unhandled error:", error);
    return res.status(500).json({ entitled: false, reason: "Internal server error" });
  }
});

// ---------------------------------------------------------------------------
// GET /aws/customer-info (unchanged)
// ---------------------------------------------------------------------------
router.get("/aws/customer-info", async (req: Request, res: Response) => {
  try {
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

    if (!user) return res.status(404).json({ message: "User not found" });
    if (!user.awsCustomerId) return res.status(404).json({ message: "No AWS customer information found" });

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

// ---------------------------------------------------------------------------
// Health check (unchanged)
// ---------------------------------------------------------------------------
router.get("/aws/health", async (req: Request, res: Response) => {
  try {
    const envValidation = AWSEnvironmentValidator.validateEnvironment();

    let dbStatus = "healthy";
    try {
      await db.query.users.findFirst({ limit: 1 } as any);
    } catch {
      dbStatus = "unhealthy";
    }

    const health = {
      status: envValidation.isValid && dbStatus === "healthy" ? "healthy" : "degraded",
      service: "aws-marketplace-fulfillment",
      region: process.env.AWS_REGION || "us-east-1",
      timestamp: new Date().toISOString(),
      checks: {
        awsEnvironment: { status: envValidation.isValid ? "healthy" : "unhealthy", errors: envValidation.errors },
        database: { status: dbStatus }
      }
    };

    res.status(health.status === "healthy" ? 200 : 503).json(health);
  } catch (error) {
    logger.error("Health check failed", { error });
    res.status(503).json({ status: "unhealthy", service: "aws-marketplace-fulfillment", timestamp: new Date().toISOString() });
  }
});

export default router;
