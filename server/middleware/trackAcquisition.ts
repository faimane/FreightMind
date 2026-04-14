/**
 * UTM & Referral Tracking Middleware
 * Sets fm_ref and fm_utm cookies on any GET request that carries UTM params or a ref code.
 */

import { Request, Response, NextFunction } from "express";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const, // lax: cookie persists through cross-site top-level navigations
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  path: "/",
};

export function trackAcquisition(req: Request, _res: Response, next: NextFunction): void {
  if (req.method !== "GET") return next();

  const { ref, affiliate, utm_source, utm_medium, utm_campaign } = req.query as Record<string, string | undefined>;

  const refCode = ref || affiliate;
  if (refCode && typeof refCode === "string") {
    const sanitized = refCode.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 50);
    // First-touch attribution: never overwrite an existing fm_ref cookie
    const existing = (req as any).cookies?.fm_ref as string | undefined;
    if (sanitized && !existing) {
      _res.cookie("fm_ref", sanitized, COOKIE_OPTIONS);
    }
  }

  // UTM params: always update (last-touch for campaigns)
  if (utm_source || utm_medium || utm_campaign) {
    const utm = JSON.stringify({
      source: utm_source || null,
      medium: utm_medium || null,
      campaign: utm_campaign || null,
    });
    _res.cookie("fm_utm", utm, COOKIE_OPTIONS);
  }

  next();
}
