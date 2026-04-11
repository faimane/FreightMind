/**
 * Monthly Commission Accumulation Job
 * Runs on the 1st of each month. Queries all active affiliate referrals,
 * upserts an affiliate_payouts row for the current YYYY-MM period,
 * and refreshes affiliates.totalEarned.
 */

import { db } from "../../db/index";
import {
  affiliates,
  affiliateReferrals,
  affiliatePayouts,
} from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";
import logger from "../services/logger";

export async function runMonthlyCommissions(): Promise<void> {
  const now = new Date();
  const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  logger.info(`[CommissionJob] Running monthly commission accumulation for period=${period}`);

  try {
    const activeReferrals = await db.query.affiliateReferrals.findMany({
      where: eq(affiliateReferrals.status, "active"),
    });

    let processed = 0;

    for (const referral of activeReferrals) {
      if (!referral.mrr || parseFloat(referral.mrr) <= 0) continue;

      const rate = parseFloat(referral.commissionRate ?? "0.17");
      const commission = (parseFloat(referral.mrr) * rate).toFixed(2);

      const existing = await db.query.affiliatePayouts.findFirst({
        where: and(
          eq(affiliatePayouts.affiliateId, referral.affiliateId),
          eq(affiliatePayouts.period, period)
        ),
      });

      if (existing) {
        if (existing.status === "pending") {
          const updated = (parseFloat(existing.amount) + parseFloat(commission)).toFixed(2);
          await db
            .update(affiliatePayouts)
            .set({ amount: updated })
            .where(eq(affiliatePayouts.id, existing.id));
        }
      } else {
        await db.insert(affiliatePayouts).values({
          affiliateId: referral.affiliateId,
          amount: commission,
          period,
          status: "pending",
          method: "paypal",
        });
      }

      await db
        .update(affiliates)
        .set({
          totalEarned: sql`(CAST(total_earned AS NUMERIC) + CAST(${commission} AS NUMERIC))::TEXT`,
          updatedAt: new Date(),
        })
        .where(eq(affiliates.id, referral.affiliateId));

      processed++;
    }

    logger.info(`[CommissionJob] Done — processed ${processed}/${activeReferrals.length} referrals for ${period}`);
  } catch (err) {
    logger.error("[CommissionJob] Error during monthly commission run:", err);
  }
}

/**
 * Schedules the job to run at the start of the next calendar month,
 * then repeats monthly. Call once at server startup.
 */
export function scheduleMonthlyCommissions(): void {
  const now = new Date();
  const nextRun = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 5, 0, 0);
  const msUntilNextRun = nextRun.getTime() - now.getTime();

  logger.info(
    `[CommissionJob] Scheduled next run at ${nextRun.toISOString()} (in ${Math.round(msUntilNextRun / 60000)} minutes)`
  );

  setTimeout(async () => {
    await runMonthlyCommissions();
    setInterval(runMonthlyCommissions, 30 * 24 * 60 * 60 * 1000);
  }, msUntilNextRun);
}
