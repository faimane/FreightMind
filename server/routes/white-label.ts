import express, { Request, Response } from "express";
import { db } from "../../db/index";
import { whiteLabelConfig, insertWhiteLabelConfigSchema } from "@shared/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import logger from "../services/logger";

const router = express.Router();

function requireEnterprise(req: Request, res: Response, next: Function) {
  const user = (req as any).user;
  if (!user) return res.status(401).json({ error: "Unauthorized" });
  const plan = user.subscriptionPlan ?? user.plan ?? "";
  if (plan.toLowerCase() !== "enterprise") {
    return res.status(403).json({ error: "White label is available on the Enterprise plan only." });
  }
  next();
}

router.get("/config", requireEnterprise, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const [config] = await db
      .select()
      .from(whiteLabelConfig)
      .where(eq(whiteLabelConfig.userId, user.id))
      .limit(1);

    return res.json(config ?? {
      companyName: "",
      logoUrl: "",
      primaryColor: "#0EA5E9",
      secondaryColor: "#F97316",
      customDomain: "",
      isActive: false,
    });
  } catch (err) {
    logger.error("Failed to fetch white label config", { err });
    return res.status(500).json({ error: "Internal server error" });
  }
});

const updateSchema = z.object({
  companyName: z.string().optional(),
  logoUrl: z.string().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  customDomain: z.string().optional(),
  isActive: z.boolean().optional(),
});

router.post("/config", requireEnterprise, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const data = updateSchema.parse(req.body);

    const [existing] = await db
      .select()
      .from(whiteLabelConfig)
      .where(eq(whiteLabelConfig.userId, user.id))
      .limit(1);

    if (existing) {
      const [updated] = await db
        .update(whiteLabelConfig)
        .set(data)
        .where(eq(whiteLabelConfig.userId, user.id))
        .returning();
      return res.json({ success: true, config: updated });
    } else {
      const [created] = await db
        .insert(whiteLabelConfig)
        .values({ userId: user.id, ...data })
        .returning();
      return res.json({ success: true, config: created });
    }
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Validation failed", details: err.errors });
    }
    logger.error("Failed to save white label config", { err });
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
