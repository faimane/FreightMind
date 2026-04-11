/**
 * Monthly Commission Accumulation Job
 * Runs on the 1st of each month. Queries all active affiliate referrals,
 * accumulates commissions per affiliate for the current period, then upserts
 * a single affiliate_payouts row per affiliate+period.
 *
 * If a payout row already exists for the period (e.g. created by a real-time
 * invoice.payment_succeeded webhook), the job ADDS any remaining commission that
 * was not yet captured by the webhook. For affiliates whose webhooks fully covered
 * all referrals, the result will be a no-op (commission delta is 0).
 *
 * totalEarned is incremented only for newly accrued commission amounts, not for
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
        // A payout row exists (webhook created it). If it's still pending, ensure
        // the total matches the full commission for all active referrals.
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
        // No payout for this period yet — create one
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
      `[CommissionJob] Done for ${period} — ${created} created, ${updated} updated, ` +
      `${commissionMap.size - created - updated} already fully covered by webhooks`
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
