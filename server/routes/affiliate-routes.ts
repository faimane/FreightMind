/**
 * Affiliate System Routes
 * Handles affiliate applications, dashboard, conversions, payouts, and admin management.
 */

import express, { Request, Response } from "express";
import rateLimit from "express-rate-limit";
import { db, pool } from "../../db/index";
import {
  affiliates,
  affiliateReferrals,
  affiliatePayouts,
  users,
  insertAffiliateSchema,
} from "@shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import { z } from "zod";
import logger from "../services/logger";
import crypto from "crypto";

const router = express.Router();

// ─── Rate limiter: max 10 attempts per email per 15 minutes ──────────────────
// Uses email as the key so shared IPs (proxies, Replit dev) don't block everyone
const affiliateAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Please wait 15 minutes before trying again." },
  keyGenerator: (req) => {
    const email = (req.body?.email || "").toString().toLowerCase().trim();
    return email || req.ip || "unknown";
  },
  skip: (req) => !req.body?.email, // Don't rate-limit requests with no email (will fail validation anyway)
});

// ─── helpers ────────────────────────────────────────────────────────────────

function generateAffiliateCode(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 20);
  const suffix = crypto.randomBytes(3).toString("hex");
  return `${base}-${suffix}`;
}

function requireAdmin(req: Request, res: Response, next: express.NextFunction) {
  const user = req.session?.user as any;
  if (!user) return res.status(401).json({ error: "Authentication required" });
  if (user.role !== "admin") return res.status(403).json({ error: "Admin access required" });
  return next();
}

function requireAffiliateAuth(req: Request, res: Response, next: express.NextFunction) {
  const affiliateSession = (req.session as any).affiliateId;
  if (!affiliateSession) return res.status(401).json({ error: "Affiliate authentication required" });
  return next();
}

function currentPeriod(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

// ─── Public: Set referral cookie ─────────────────────────────────────────────
// This is called as a GET /api/affiliate/track?ref=CODE from the landing page
// It sets the fm_ref httpOnly cookie for 30 days.
const REF_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  path: "/",
};

router.get("/track", async (req: Request, res: Response) => {
  try {
    const code = (req.query.ref || req.query.affiliate || req.query.code) as string | undefined;
    if (!code || typeof code !== "string") {
      return res.status(400).json({ error: "Missing referral code" });
    }

    const sanitized = code.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 50);

    // First-touch attribution: if cookie already set, return existing and skip DB lookup
    const existing = (req as any).cookies?.fm_ref as string | undefined;
    if (existing) {
      logger.info(`[Affiliate] Cookie already set (first-touch preserved): ${existing}`);
      return res.json({ ok: true, code: existing, firstTouch: false });
    }

    const affiliate = await db.query.affiliates.findFirst({
      where: and(eq(affiliates.code, sanitized), eq(affiliates.status, "active")),
      columns: { id: true, code: true, name: true },
    });

    if (!affiliate) {
      return res.status(404).json({ error: "Invalid affiliate code" });
    }

    res.cookie("fm_ref", sanitized, REF_COOKIE_OPTIONS);

    logger.info(`[Affiliate] Cookie set for code=${sanitized}`);
    return res.json({ ok: true, code: sanitized, firstTouch: true });
  } catch (err) {
    logger.error("[Affiliate] /track error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Public: Apply to become an affiliate ────────────────────────────────────
const applySchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  paypal_email: z.string().email("Must be a valid PayPal email").optional().or(z.literal("")),
  wise_email: z.string().email("Must be a valid Wise email").optional().or(z.literal("")),
  payout_preference: z.enum(["paypal", "wise"]).optional().default("paypal"),
  linkedin_url: z.string().url().optional().or(z.literal("")),
  message: z.string().min(2).max(2000).optional(),
});

router.post("/apply", async (req: Request, res: Response) => {
  try {
    const parsed = applySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Validation failed", details: parsed.error.flatten() });
    }
    const { name, email, paypal_email, wise_email, payout_preference, linkedin_url, message } = parsed.data;

    const existing = await db.query.affiliates.findFirst({
      where: eq(affiliates.email, email.toLowerCase()),
      columns: { id: true, status: true },
    });

    if (existing) {
      return res.status(409).json({
        error: "An application with this email already exists",
        status: existing.status,
      });
    }

    const code = generateAffiliateCode(name);
    const [newAffiliate] = await db
      .insert(affiliates)
      .values({
        name,
        email: email.toLowerCase(),
        code,
        status: "pending",
        paypalEmail: paypal_email || null,
        wiseEmail: wise_email || null,
        payoutPreference: payout_preference || "paypal",
        linkedinUrl: linkedin_url || null,
        message: message || null,
      })
      .returning({ id: affiliates.id, code: affiliates.code });

    logger.info(`[Affiliate] New application: id=${newAffiliate.id} code=${newAffiliate.code}`);

    // Send notification emails (best-effort)
    try {
      const { sendEmail } = await import("../services/postmark-email");
      const adminText = [
        `Name: ${name}`,
        `Email: ${email}`,
        `LinkedIn: ${linkedin_url || "N/A"}`,
        `Message: ${message || "N/A"}`,
        "",
        `Review at: ${process.env.APP_URL || "https://freightmind.co"}/admin/affiliates`,
      ].join("\n");
      const applicantText = [
        `Hi ${name},`,
        "",
        "We've received your affiliate application. Our team will review it within 2-3 business days.",
        "",
        "Once approved, you'll receive your unique referral link and dashboard access.",
        "",
        "— The FreightMind Team",
      ].join("\n");
      await Promise.allSettled([
        sendEmail("support@freightmind.co", `New Affiliate Application — ${name}`, adminText, `<pre>${adminText}</pre>`),
        sendEmail(email, "Thanks for applying to the FreightMind Affiliate Program", applicantText, `<pre>${applicantText}</pre>`),
      ]);
    } catch (emailErr) {
      logger.warn("[Affiliate] Email notification failed (non-fatal):", emailErr);
    }

    return res.status(201).json({
      message: "Application submitted successfully",
      code: newAffiliate.code,
    });
  } catch (err) {
    logger.error("[Affiliate] /apply error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Affiliate Auth — login with email + code ────────────────────────────────
router.post("/auth", affiliateAuthLimiter, async (req: Request, res: Response) => {
  const reqEmail = (req.body?.email || "").toString().trim();
  logger.info(`[Affiliate] /auth attempt email=${reqEmail} sessionID=${req.sessionID?.slice(0,8)}`);
  try {
    const { email, code } = req.body as { email?: string; code?: string };
    if (!email || !code) {
      return res.status(400).json({ error: "Email and code are required" });
    }

    const affiliate = await db.query.affiliates.findFirst({
      where: and(
        eq(affiliates.email, email.toLowerCase()),
        eq(affiliates.code, code.toLowerCase())
      ),
    });

    if (!affiliate) {
      logger.info(`[Affiliate] /auth: no match for email=${email}`);
      return res.status(401).json({ error: "Invalid email or affiliate code" });
    }
    if (affiliate.status !== "active") {
      logger.info(`[Affiliate] /auth: status=${affiliate.status} for email=${email}`);
      return res.status(403).json({
        error:
          affiliate.status === "pending"
            ? "Your application is still under review"
            : "Your affiliate account has been suspended",
        status: affiliate.status,
      });
    }

    (req.session as any).affiliateId = affiliate.id;
    try {
      await new Promise<void>((resolve, reject) =>
        req.session.save((err) => (err ? reject(err) : resolve()))
      );
    } catch (saveErr) {
      logger.error("[Affiliate] /auth session.save() failed:", saveErr);
      // Session save failed but login was valid — still return success
      // The dashboard will rely on re-authentication if needed
      return res.json({
        ok: true,
        affiliate: { id: affiliate.id, name: affiliate.name, code: affiliate.code, status: affiliate.status },
      });
    }

    logger.info(`[Affiliate] /auth: success for affiliateId=${affiliate.id}`);
    return res.json({
      ok: true,
      affiliate: {
        id: affiliate.id,
        name: affiliate.name,
        code: affiliate.code,
        status: affiliate.status,
      },
    });
  } catch (err) {
    logger.error("[Affiliate] /auth error:", err);
    return res.status(500).json({ error: "Internal server error", detail: err instanceof Error ? err.message : String(err) });
  }
});

router.post("/logout", (req: Request, res: Response) => {
  (req.session as any).affiliateId = undefined;
  res.json({ ok: true });
});

// ─── Affiliate Dashboard ─────────────────────────────────────────────────────
router.get("/dashboard", requireAffiliateAuth, async (req: Request, res: Response) => {
  try {
    const affiliateId = (req.session as any).affiliateId as number;

    const affiliate = await db.query.affiliates.findFirst({
      where: eq(affiliates.id, affiliateId),
    });
    if (!affiliate) {
      return res.status(404).json({ error: "Affiliate not found" });
    }

    const referrals = await db.query.affiliateReferrals.findMany({
      where: eq(affiliateReferrals.affiliateId, affiliateId),
      orderBy: [desc(affiliateReferrals.createdAt)],
    });

    const payouts = await db.query.affiliatePayouts.findMany({
      where: eq(affiliatePayouts.affiliateId, affiliateId),
      orderBy: [desc(affiliatePayouts.createdAt)],
    });

    const activeReferrals = referrals.filter((r) => r.status === "active").length;
    const pendingCommission = payouts
      .filter((p) => p.status === "pending")
      .reduce((acc, p) => acc + parseFloat(p.amount), 0);

    return res.json({
      affiliate: {
        id: affiliate.id,
        name: affiliate.name,
        email: affiliate.email,
        code: affiliate.code,
        totalEarned: affiliate.totalEarned,
        totalPaid: affiliate.totalPaid,
        referralLink: `${process.env.APP_URL || "https://freightmind.co"}?ref=${affiliate.code}`,
      },
      stats: {
        totalReferrals: referrals.length,
        activeSubscriptions: activeReferrals,
        pendingCommission: pendingCommission.toFixed(2),
        totalEarned: affiliate.totalEarned,
        totalPaid: affiliate.totalPaid,
      },
      referrals: referrals.map((r) => ({
        id: r.id,
        plan: r.plan,
        mrr: r.mrr,
        commissionAmount: r.commissionAmount,
        status: r.status,
        convertedAt: r.convertedAt,
        createdAt: r.createdAt,
      })),
      payouts,
    });
  } catch (err) {
    logger.error("[Affiliate] /dashboard error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Admin: List all affiliates ───────────────────────────────────────────────
router.get("/admin/list", requireAdmin, async (req: Request, res: Response) => {
  try {
    const allAffiliates = await db.query.affiliates.findMany({
      orderBy: [desc(affiliates.createdAt)],
    });

    const results = await Promise.all(
      allAffiliates.map(async (a) => {
        const [referralCount] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(affiliateReferrals)
          .where(eq(affiliateReferrals.affiliateId, a.id));

        const [activeCount] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(affiliateReferrals)
          .where(
            and(
              eq(affiliateReferrals.affiliateId, a.id),
              eq(affiliateReferrals.status, "active")
            )
          );

        return {
          ...a,
          referralLink: `${process.env.APP_URL || "https://freightmind.co"}?ref=${a.code}`,
          totalReferrals: referralCount?.count ?? 0,
          activeSubscriptions: activeCount?.count ?? 0,
        };
      })
    );

    return res.json(results);
  } catch (err) {
    logger.error("[Affiliate] /admin/list error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Admin: Approve/suspend affiliate ────────────────────────────────────────
router.patch("/admin/:id/status", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { status } = req.body as { status?: string };

    if (!["pending", "active", "suspended"].includes(status ?? "")) {
      return res.status(400).json({ error: "Invalid status. Must be pending, active, or suspended" });
    }

    const [updated] = await db
      .update(affiliates)
      .set({ status: status!, updatedAt: new Date() })
      .where(eq(affiliates.id, id))
      .returning({ id: affiliates.id, status: affiliates.status, code: affiliates.code });

    if (!updated) return res.status(404).json({ error: "Affiliate not found" });

    logger.info(`[Affiliate] Admin updated affiliate ${id} status → ${status}`);

    if (status === "active") {
      try {
        const affiliateRecord = await db.query.affiliates.findFirst({
          where: eq(affiliates.id, id),
          columns: { name: true, email: true, code: true },
        });
        if (affiliateRecord) {
          const { sendEmail } = await import("../services/postmark-email");
          const appUrl = process.env.APP_URL || "https://freightmind.co";
          const referralLink = `${appUrl}?ref=${affiliateRecord.code}`;
          const dashboardLink = `${appUrl}/affiliate/dashboard`;
          const approvalText = [
            `Hi ${affiliateRecord.name},`,
            "",
            "Great news — your FreightMind affiliate application has been approved!",
            "",
            `Your referral link: ${referralLink}`,
            "",
            "Commission rates:",
            "  • Monthly plans: 17% recurring commission",
            "  • Annual plans:  23% recurring commission",
            "",
            `Dashboard: ${dashboardLink}`,
            "  (Log in with your email and affiliate code)",
            "",
            "Commissions accumulate monthly and are paid via PayPal around the start of each month.",
            "",
            "— The FreightMind Team",
          ].join("\n");
          const approvalHtml = approvalText.replace(/\n/g, "<br>");
          await sendEmail(
            affiliateRecord.email,
            "Your FreightMind Affiliate Application is Approved!",
            approvalText,
            `<pre style="font-family:sans-serif;white-space:pre-wrap">${approvalHtml}</pre>`
          );
          logger.info(`[Affiliate] Approval email sent to ${affiliateRecord.email}`);
        }
      } catch (emailErr) {
        logger.warn("[Affiliate] Approval email failed (non-fatal):", emailErr);
      }
    }

    return res.json(updated);
  } catch (err) {
    logger.error("[Affiliate] /admin/:id/status error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Admin: Get affiliate referrals ──────────────────────────────────────────
router.get("/admin/:id/referrals", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    const referrals = await db.query.affiliateReferrals.findMany({
      where: eq(affiliateReferrals.affiliateId, id),
      orderBy: [desc(affiliateReferrals.createdAt)],
    });
    return res.json(referrals);
  } catch (err) {
    logger.error("[Affiliate] /admin/:id/referrals error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Admin: Get affiliate payouts ─────────────────────────────────────────────
router.get("/admin/:id/payouts", requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    const payouts = await db.query.affiliatePayouts.findMany({
      where: eq(affiliatePayouts.affiliateId, id),
      orderBy: [desc(affiliatePayouts.createdAt)],
    });
    return res.json(payouts);
  } catch (err) {
    logger.error("[Affiliate] /admin/:id/payouts error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Admin: Mark payout as paid ───────────────────────────────────────────────
router.patch("/admin/payouts/:payoutId/mark-paid", requireAdmin, async (req: Request, res: Response) => {
  try {
    const payoutId = parseInt(req.params.payoutId, 10);
    const { reference, method } = req.body as { reference?: string; method?: string };

    const payout = await db.query.affiliatePayouts.findFirst({
      where: eq(affiliatePayouts.id, payoutId),
    });
    if (!payout) return res.status(404).json({ error: "Payout not found" });
    if (payout.status === "paid") return res.status(409).json({ error: "Already marked as paid" });

    const [updated] = await db
      .update(affiliatePayouts)
      .set({
        status: "paid",
        paidAt: new Date(),
        reference: reference || null,
        method: method || "paypal",
      })
      .where(eq(affiliatePayouts.id, payoutId))
      .returning();

    // Update affiliate totalPaid
    await db
      .update(affiliates)
      .set({
        totalPaid: sql`(CAST(total_paid AS NUMERIC) + CAST(${payout.amount} AS NUMERIC))::TEXT`,
        updatedAt: new Date(),
      })
      .where(eq(affiliates.id, payout.affiliateId));

    logger.info(`[Affiliate] Admin marked payout ${payoutId} as paid, amount=${payout.amount}`);
    return res.json(updated);
  } catch (err) {
    logger.error("[Affiliate] /admin/payouts/:payoutId/mark-paid error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Core: Record conversion from Stripe webhook ─────────────────────────────
// Called internally by the Stripe webhook handler when customer.subscription.created fires

export async function recordAffiliateConversion(params: {
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  userId?: number;
  plan: string;
  mrrCents: number;
  affiliateCode: string;
  interval?: string;
}): Promise<void> {
  const { stripeCustomerId, stripeSubscriptionId, userId, plan, mrrCents, affiliateCode, interval } = params;

  const affiliate = await db.query.affiliates.findFirst({
    where: and(eq(affiliates.code, affiliateCode), eq(affiliates.status, "active")),
    columns: { id: true, totalEarned: true },
  });

  if (!affiliate) {
    logger.warn(`[Affiliate] recordConversion: no active affiliate for code=${affiliateCode}`);
    return;
  }

  const mrr = (mrrCents / 100).toFixed(2);
  const commissionRate = interval === "year" ? 0.23 : 0.17;
  const commissionAmount = ((mrrCents / 100) * commissionRate).toFixed(2);

  // Check for an existing active referral keyed by stripeCustomerId
  const activeReferral = await db.query.affiliateReferrals.findFirst({
    where: and(
      eq(affiliateReferrals.stripeCustomerId, stripeCustomerId),
      eq(affiliateReferrals.status, "active")
    ),
    columns: { id: true },
  });
  if (activeReferral) {
    logger.info(`[Affiliate] Active referral already exists for customer ${stripeCustomerId}`);
    return;
  }

  // If there is a pending referral for this user (created at registration), promote it.
  const pendingReferral = userId
    ? await db.query.affiliateReferrals.findFirst({
        where: and(
          eq(affiliateReferrals.affiliateId, affiliate.id),
          eq(affiliateReferrals.userId, userId),
          eq(affiliateReferrals.status, "pending")
        ),
        columns: { id: true },
      })
    : null;

  if (pendingReferral) {
    await db
      .update(affiliateReferrals)
      .set({
        stripeCustomerId,
        stripeSubscriptionId,
        plan,
        mrr,
        commissionRate: commissionRate.toFixed(2),
        commissionAmount,
        status: "active",
        convertedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(affiliateReferrals.id, pendingReferral.id));
    logger.info(
      `[Affiliate] Promoted pending referral id=${pendingReferral.id} for user=${userId} to active`
    );
  } else {
    await db.insert(affiliateReferrals).values({
      affiliateId: affiliate.id,
      userId: userId || null,
      stripeCustomerId,
      stripeSubscriptionId,
      plan,
      mrr,
      commissionRate: commissionRate.toFixed(2),
      commissionAmount,
      status: "active",
      convertedAt: new Date(),
    });
  }

  logger.info(
    `[Affiliate] Conversion recorded: affiliateId=${affiliate.id} code=${affiliateCode} ` +
      `mrr=${mrr} commission=${commissionAmount} (totalEarned updated on first payment only)`
  );
}

// ─── Core: Record monthly commission from invoice.payment_succeeded ──────────
/**
 * Called on invoice.payment_succeeded. Updates the referral's MRR so the
 * monthly commission job has fresh revenue data when it runs on the 1st.
 *
 * Payout rows and totalEarned are managed exclusively by runMonthlyCommissions()
 * to avoid double-counting between the webhook and the scheduler.
 */
export async function recordAffiliateCommission(params: {
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  amountPaidCents: number;
  plan: string;
}): Promise<void> {
  const { stripeCustomerId, amountPaidCents, plan } = params;

  const referral = await db.query.affiliateReferrals.findFirst({
    where: and(
      eq(affiliateReferrals.stripeCustomerId, stripeCustomerId),
      eq(affiliateReferrals.status, "active")
    ),
    columns: { id: true, affiliateId: true },
  });

  if (!referral) return;

  await db
    .update(affiliateReferrals)
    .set({
      mrr: (amountPaidCents / 100).toFixed(2),
      plan,
      updatedAt: new Date(),
    })
    .where(eq(affiliateReferrals.id, referral.id));

  logger.info(
    `[Affiliate] MRR updated for referral id=${referral.id} affiliateId=${referral.affiliateId} ` +
    `→ $${(amountPaidCents / 100).toFixed(2)} (payout booked by monthly commission job)`
  );
}

// ─── Admin: Acquisition analytics ────────────────────────────────────────────
router.get("/admin/acquisition", requireAdmin, async (_req: Request, res: Response) => {
  try {
    const { rows } = await pool.query<{
      source: string;
      total_users: number;
      paying_users: number;
      conversion_rate: number;
    }>(`
      SELECT
        COALESCE(acquisition_source, 'organic') AS source,
        COUNT(*)::int AS total_users,
        COUNT(*) FILTER (WHERE is_subscribed = true)::int AS paying_users,
        ROUND(
          100.0 * COUNT(*) FILTER (WHERE is_subscribed = true) / NULLIF(COUNT(*), 0),
          2
        )::float AS conversion_rate
      FROM users
      WHERE is_deleted = false
      GROUP BY COALESCE(acquisition_source, 'organic')
      ORDER BY total_users DESC
    `);

    return res.json(rows);
  } catch (err) {
    logger.error("[Affiliate] /admin/acquisition error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Debug: Affiliate audit (admin-only) ─────────────────────────────────────
router.get("/debug/audit", requireAdmin, async (_req: Request, res: Response) => {
  const auditTable = async (tableName: string) => {
    try {
      const existsRes = await pool.query<{ exists: boolean }>(
        `SELECT EXISTS (
           SELECT 1 FROM information_schema.tables
           WHERE table_schema = 'public' AND table_name = $1
         ) AS exists`,
        [tableName]
      );
      const exists: boolean = existsRes.rows[0]?.exists ?? false;
      if (!exists) {
        return { exists: false, recordCount: null, columns: [] };
      }
      const [countRes, colRes] = await Promise.all([
        pool.query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM "${tableName}"`),
        pool.query<{ column_name: string; data_type: string; column_default: string | null; is_nullable: string }>(
          `SELECT column_name, data_type, column_default, is_nullable
           FROM information_schema.columns
           WHERE table_name = $1
           ORDER BY ordinal_position`,
          [tableName]
        ),
      ]);
      return {
        exists: true,
        recordCount: parseInt(countRes.rows[0]?.count ?? "0", 10),
        columns: colRes.rows,
      };
    } catch (err) {
      logger.error(`[Affiliate] /debug/audit — error auditing table ${tableName}:`, err);
      return { exists: null, recordCount: null, columns: [], error: "query failed" };
    }
  };

  const [affiliates, affiliate_referrals, affiliate_payouts] = await Promise.all([
    auditTable("affiliates"),
    auditTable("affiliate_referrals"),
    auditTable("affiliate_payouts"),
  ]);

  return res.json({
    tables: { affiliates, affiliate_referrals, affiliate_payouts },
    generatedAt: new Date().toISOString(),
  });
});

// Canonical alias so the route is also accessible without the /api/affiliate prefix
// when mounted at app level via /api/debug/affiliate-audit in routes/index.ts
router.get("/affiliate-audit", requireAdmin, (req: Request, res: Response, next: express.NextFunction) => {
  req.url = "/debug/audit";
  router.handle(req, res, next);
});

export default router;
