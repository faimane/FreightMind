/**
 * Monthly Commission Accumulation Job
 * Runs on the 1st of each month. Queries all active affiliate referrals,
 * upserts an affiliate_payouts row for the current YYYY-MM period (if not already
 * present from real-time webhook accrual), and ensures totalEarned is consistent.
 *
 * NOTE: Real-time commission accrual on invoice.payment_succeeded already
 * creates/updates payout rows and increments totalEarned. This job acts as
 * a catch-all reconciler: for any active referral that does NOT yet have a
 * payout row for the current period, it creates one.
 */

import { db } from "../../db/index";
import {
  affiliates,
  affiliateReferrals,
  affiliatePayouts,
} from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";
import logger from "../services/logger";

function currentPeriod(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/** Returns ms until midnight on the 1st of next month + 5 minutes buffer. */
function msUntilNextMonthStart(): number {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 5, 0, 0);
  return Math.max(next.getTime() - now.getTime(), 1000);
}

export async function runMonthlyCommissions(): Promise<void> {
  const period = currentPeriod();
  logger.info(`[CommissionJob] Running monthly commission reconciliation for period=${period}`);

  try {
    const activeReferrals = await db.query.affiliateReferrals.findMany({
      where: eq(affiliateReferrals.status, "active"),
    });

    let created = 0;

    for (const referral of activeReferrals) {
      if (!referral.mrr || parseFloat(referral.mrr) <= 0) continue;

      // Skip if a payout row already exists for this period (webhook already created it)
      const existing = await db.query.affiliatePayouts.findFirst({
        where: and(
          eq(affiliatePayouts.affiliateId, referral.affiliateId),
          eq(affiliatePayouts.period, period)
        ),
        columns: { id: true },
      });

      if (existing) continue;

      const rate = parseFloat(referral.commissionRate ?? "0.17");
      const commission = (parseFloat(referral.mrr) * rate).toFixed(2);

      await db.insert(affiliatePayouts).values({
        affiliateId: referral.affiliateId,
        amount: commission,
        period,
        status: "pending",
        method: "paypal",
      });

      // Increment totalEarned since no webhook created a payout for this referral yet
      await db
        .update(affiliates)
        .set({
          totalEarned: sql`(CAST(total_earned AS NUMERIC) + CAST(${commission} AS NUMERIC))::TEXT`,
          updatedAt: new Date(),
        })
        .where(eq(affiliates.id, referral.affiliateId));

      created++;
    }

    logger.info(
      `[CommissionJob] Done — created ${created} new payout records for ${period} ` +
      `(${activeReferrals.length - created} already covered by webhooks)`
    );
  } catch (err) {
    logger.error("[CommissionJob] Error during monthly commission reconciliation:", err);
  }
}

/**
 * Schedules the job to run at the start of the next calendar month (00:05),
 * then reschedules itself for the following month after each run.
 * This ensures the job always fires on the 1st of the month regardless of drift.
 */
export function scheduleMonthlyCommissions(): void {
  const delay = msUntilNextMonthStart();
  logger.info(
    `[CommissionJob] Scheduled next run in ${Math.round(delay / 60000)} minutes ` +
    `(${new Date(Date.now() + delay).toISOString()})`
  );

  setTimeout(async () => {
    await runMonthlyCommissions();
    // Reschedule for the next calendar month after this run completes
    scheduleMonthlyCommissions();
  }, delay);
}
