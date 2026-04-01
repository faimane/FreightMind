/**
 * AWS Marketplace Metering Service
 * Handles MeterUsage calls and scheduled hourly metering for all active AWS subscribers.
 */

import { MarketplaceMeteringClient, MeterUsageCommand } from "@aws-sdk/client-marketplace-metering";
import { db } from "../../db/index";
import { users } from "@shared/schema";
import { eq, and, isNotNull } from "drizzle-orm";
import logger from "./logger";

const PRODUCT_CODE = process.env.AWS_MARKETPLACE_PRODUCT_CODE || "";
const AWS_REGION   = process.env.AWS_REGION || "us-east-1";

function buildClient(): MarketplaceMeteringClient {
  const cfg: ConstructorParameters<typeof MarketplaceMeteringClient>[0] = {
    region: AWS_REGION
  };
  if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
    cfg.credentials = {
      accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      ...(process.env.AWS_SESSION_TOKEN ? { sessionToken: process.env.AWS_SESSION_TOKEN } : {})
    };
  }
  return new MarketplaceMeteringClient(cfg);
}

/**
 * Record usage for a single AWS Marketplace customer with ThrottlingException retry logic.
 * @param customerId  - AWS CustomerIdentifier from ResolveCustomer
 * @param dimension   - Usage dimension name as configured in AWS Marketplace (e.g. "active_users")
 * @param quantity    - Integer quantity to report (min 0, max 2_147_483_647)
 * @param retries     - Number of retries remaining (default 3)
 */
export async function meterUsage(
  customerId: string,
  dimension: string,
  quantity: number,
  retries = 3
): Promise<void> {
  if (!PRODUCT_CODE) {
    logger.warn("[awsMetering] AWS_MARKETPLACE_PRODUCT_CODE not set — skipping meterUsage call");
    return;
  }

  const client = buildClient();

  logger.info(`[awsMetering] BatchMeterUsage: customerId=${customerId} dimension=${dimension} quantity=${quantity}`);

  try {
    await client.send(
      new MeterUsageCommand({
        ProductCode:    PRODUCT_CODE,
        Timestamp:      new Date(),
        UsageDimension: dimension,
        UsageQuantity:  quantity,
        DryRun:         false
      })
    );
    logger.info(`[awsMetering] Metering recorded successfully: customerId=${customerId}`);
  } catch (err: any) {
    const isThrottling =
      err?.name === "ThrottlingException" ||
      err?.code === "ThrottlingException" ||
      (err?.message ?? "").includes("ThrottlingException");

    if (isThrottling && retries > 0) {
      const delayMs = Math.pow(2, 4 - retries) * 1000;
      logger.warn(
        `[awsMetering] ThrottlingException for ${customerId} — retrying in ${delayMs}ms (${retries} retries left)`
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return meterUsage(customerId, dimension, quantity, retries - 1);
    }

    logger.error(`[awsMetering] meterUsage failed for ${customerId}:`, err);
    throw err;
  }
}

/**
 * Query all active AWS subscribers and report 1 unit of "active_users" for each.
 * Called once per hour by the scheduler started at server boot.
 */
export async function scheduledMeteringJob(): Promise<void> {
  if (!PRODUCT_CODE) {
    logger.warn("[awsMetering] AWS_MARKETPLACE_PRODUCT_CODE not set — skipping scheduled metering");
    return;
  }

  logger.info("[awsMetering] Running scheduled metering job");

  let subscribers: { id: number; awsCustomerId: string | null }[] = [];

  try {
    subscribers = await db.query.users.findMany({
      where: and(
        isNotNull(users.awsCustomerId),
        eq(users.awsFulfillmentStatus, "active"),
        eq(users.isSubscribed, true)
      ),
      columns: { id: true, awsCustomerId: true }
    });
  } catch (err) {
    logger.error("[awsMetering] DB query failed during scheduled metering:", err);
    return;
  }

  logger.info(`[awsMetering] Metering ${subscribers.length} active AWS subscriber(s)`);

  for (const subscriber of subscribers) {
    if (!subscriber.awsCustomerId) continue;

    try {
      await meterUsage(subscriber.awsCustomerId, "active_users", 1);
      logger.info(`[awsMetering] Metered user ${subscriber.id} (${subscriber.awsCustomerId})`);
    } catch (err) {
      logger.error(
        `[awsMetering] Failed to meter user ${subscriber.id} (${subscriber.awsCustomerId}):`,
        err
      );
    }
  }
}

let _meteringInterval: NodeJS.Timeout | null = null;

/**
 * Start the hourly metering scheduler.  Call once at server startup.
 * Safe to call multiple times — only one interval will be created.
 */
export function startMeteringScheduler(): void {
  if (_meteringInterval) return;

  logger.info("[awsMetering] Starting hourly metering scheduler");

  // Run once immediately so there's a quick sanity-check on boot,
  // then every hour afterwards.
  scheduledMeteringJob().catch((err) =>
    logger.error("[awsMetering] Initial metering job error:", err)
  );

  _meteringInterval = setInterval(() => {
    scheduledMeteringJob().catch((err) =>
      logger.error("[awsMetering] Scheduled metering job error:", err)
    );
  }, 60 * 60 * 1000); // 1 hour

  // Allow Node.js to exit normally even if the interval is still running
  if (_meteringInterval.unref) _meteringInterval.unref();
}
