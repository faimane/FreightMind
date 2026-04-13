/**
 * Monthly Commission Job
 * Runs on the 1st of each month. Queries all active affiliate referrals and
 * upserts exactly one affiliate_payouts row per affiliate+period.
 *
 * Architecture:
 *  - invoice.payment_succeeded webhook → ONLY updates affiliateReferrals.mrr
 *    (no payout rows, no totalEarned changes)
 *  - This job → SOLE creator of payout rows and totalEarned updates
 *
 * Idempotency: if a payout row already exists for the period (e.g., this job
 * ran twice), the job adds only the positive delta between the stored amount
 * and the freshly computed total. totalEarned is never decremented.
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

    let created = 0;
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
        // A payout row already exists. If it's still pending and the computed total
        // is higher than what's already recorded (e.g. a new referral was added
        // mid-month after the job last ran), top it up with the delta only.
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
        // No payout exists for this period yet — create one.
        // The webhook only updates MRR data; the scheduler is the sole creator
        // of payout rows. This ensures exactly one payout entry per affiliate+period.
        const commissionStr = totalCommission.toFixed(2);
        await db.insert(affiliatePayouts).values({
          affiliateId,
          amount: commissionStr,
          period,
          status: "pending",
          method: "paypal",
        });

        await db
          .update(affiliates)
          .set({
            totalEarned: sql`(CAST(total_earned AS NUMERIC) + CAST(${commissionStr} AS NUMERIC))::TEXT`,
            updatedAt: new Date(),
          })
          .where(eq(affiliates.id, affiliateId));

        created++;
      }
    }

    logger.info(
      `[CommissionJob] Done for ${period} — ${created} created, ${updated} topped-up, ` +
      `${commissionMap.size - created - updated} already at correct amount`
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
