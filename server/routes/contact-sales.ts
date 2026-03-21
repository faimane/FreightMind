import express from "express";
import { db } from "../../db/index";
import { enterpriseLeads, insertEnterpriseLeadSchema } from "@shared/schema";
import { sendEmail } from "../services/postmark-email";
import { z } from "zod";
import logger from "../services/logger";

const router = express.Router();

const contactSalesSchema = z.object({
  name: z.string().min(2, "Name is required"),
  company: z.string().min(2, "Company is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().optional(),
  fleetSize: z.string().optional(),
  country: z.string().optional(),
  message: z.string().optional(),
});

router.post("/", async (req, res) => {
  try {
    const data = contactSalesSchema.parse(req.body);

    const [lead] = await db
      .insert(enterpriseLeads)
      .values({
        name: data.name,
        company: data.company,
        email: data.email,
        phone: data.phone ?? null,
        fleetSize: data.fleetSize ?? null,
        country: data.country ?? null,
        message: data.message ?? null,
        status: "new",
      })
      .returning();

    const subject = `🚛 New Enterprise Lead — ${data.company} (${data.country ?? "Unknown"})`;
    const body = `
New Enterprise Lead from FreightMind Contact Sales Form

Name:       ${data.name}
Company:    ${data.company}
Email:      ${data.email}
Phone:      ${data.phone ?? "N/A"}
Fleet Size: ${data.fleetSize ?? "N/A"}
Country:    ${data.country ?? "N/A"}

Message:
${data.message ?? "(none)"}

Lead ID: ${lead.id}
Submitted: ${new Date().toISOString()}
    `.trim();

    try {
      await sendEmail(
        "support@freightmind.co",
        subject,
        body,
        `<pre style="font-family:monospace;white-space:pre-wrap">${body}</pre>`,
        undefined,
        "support@ushtc.co"
      );
    } catch (emailErr) {
      logger.warn("Contact sales email notification failed (non-fatal)", { emailErr });
    }

    return res.status(200).json({ success: true, id: lead.id });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Validation failed", details: err.errors });
    }
    logger.error("Contact sales submission failed", { err });
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
