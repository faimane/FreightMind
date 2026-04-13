/**
 * Monthly Commission Reconciliation Job
 * Runs on the 1st of each month. Queries all active affiliate referrals and
 * reconciles affiliate_payouts rows that were already created by the real-time
 * invoice.payment_succeeded webhook.
 *
 * The webhook is the SOLE creator of payout rows (one per affiliateId+period).
 * This job only corrects existing pending rows where the webhook-accumulated
 * amount is less than the expected total (e.g., a referral added mid-month or
 * rate mismatch). It never creates new payout rows, preventing double-counting.
 *
 * totalEarned is incremented only for newly accrued delta amounts, not for
 * amounts already counted by the webhook path.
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

/** Returns ms until 00:05 on the 1st of next month. */
function msUntilNextMonthStart(): number {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 5, 0, 0);
  return Math.max(next.getTime() - now.getTime(), 1000);
}

export async function runMonthlyCommissions(): Promise<void> {
  const period = currentPeriod();
  logger.info(`[CommissionJob] Running monthly commission accumulation for period=${period}`);

  try {
    const activeReferrals = await db.query.affiliateReferrals.findMany({
      where: eq(affiliateReferrals.status, "active"),
    });

    // Group referrals by affiliateId and sum commission amounts
    const commissionMap = new Map<number, number>();
    for (const referral of activeReferrals) {
      if (!referral.mrr || parseFloat(referral.mrr) <= 0) continue;
      const rate = parseFloat(referral.commissionRate ?? "0.17");
      const commission = parseFloat(referral.mrr) * rate;
      commissionMap.set(
        referral.affiliateId,
        (commissionMap.get(referral.affiliateId) ?? 0) + commission
      );
    }

    let skipped = 0;
    let updated = 0;

    for (const [affiliateId, totalCommission] of commissionMap) {
      const existingPayout = await db.query.affiliatePayouts.findFirst({
        where: and(
          eq(affiliatePayouts.affiliateId, affiliateId),
          eq(affiliatePayouts.period, period)
        ),
        columns: { id: true, amount: true, status: true },
      });

      if (existingPayout) {
        // A payout row exists (created by the real-time webhook). If it's still
        // pending and the reconciled total is higher than what the webhook booked
        // (e.g. a second referral was added after the first invoice fired), top it up.
        if (existingPayout.status === "pending") {
          const existing = parseFloat(existingPayout.amount);
          const delta = totalCommission - existing;
          if (delta > 0.001) {
            const deltaStr = delta.toFixed(2);
            await db
              .update(affiliatePayouts)
              .set({ amount: totalCommission.toFixed(2) })
              .where(eq(affiliatePayouts.id, existingPayout.id));

            await db
              .update(affiliates)
              .set({
                totalEarned: sql`(CAST(total_earned AS NUMERIC) + CAST(${deltaStr} AS NUMERIC))::TEXT`,
                updatedAt: new Date(),
              })
              .where(eq(affiliates.id, affiliateId));

            updated++;
          }
        }
      } else {
        // No webhook payout exists for this period yet.
        // The subscription may not have renewed yet this month — do NOT create
        // a payout row here, to avoid double-counting when the webhook fires later.
        logger.info(
          `[CommissionJob] No webhook payout for affiliate ${affiliateId} in ${period} — ` +
          `skipping (expected $${totalCommission.toFixed(2)} will be booked by invoice webhook)`
        );
        skipped++;
      }
    }

    logger.info(
      `[CommissionJob] Done for ${period} — ${updated} reconciled (topped-up), ` +
      `${skipped} skipped (no invoice yet), ` +
      `${commissionMap.size - updated - skipped} already fully covered by webhooks`
    );
  } catch (err) {
    logger.error("[CommissionJob] Error during monthly commission accumulation:", err);
  }
}

/**
 * Schedules the job to run at 00:05 on the 1st of next calendar month,
 * then recursively reschedules for the following month after each run.
 * This prevents drift — each scheduling is an exact calendar-boundary computation.
 */
export function scheduleMonthlyCommissions(): void {
  const delay = msUntilNextMonthStart();
  logger.info(
    `[CommissionJob] Scheduled next run in ${Math.round(delay / 60000)} minutes ` +
    `(${new Date(Date.now() + delay).toISOString()})`
  );

  setTimeout(async () => {
    await runMonthlyCommissions();
    scheduleMonthlyCommissions();
  }, delay);
}
