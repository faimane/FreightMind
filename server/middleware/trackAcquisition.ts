/**
 * UTM & Referral Tracking Middleware
 * Sets fm_ref and fm_utm cookies on any GET request that carries UTM params or a ref code.
 */

import { Request, Response, NextFunction } from "express";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  maxAge: 30 * 24 * 60 * 60 * 1000,
};

export function trackAcquisition(req: Request, _res: Response, next: NextFunction): void {
  if (req.method !== "GET") return next();

  const { ref, affiliate, utm_source, utm_medium, utm_campaign } = req.query as Record<string, string | undefined>;

  const refCode = ref || affiliate;
  if (refCode && typeof refCode === "string" && !req.cookies?.fm_ref) {
    const sanitized = refCode.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 50);
    if (sanitized) {
      _res.cookie("fm_ref", sanitized, COOKIE_OPTIONS);
    }
  }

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
