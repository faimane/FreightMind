// server/routes/version.ts
import { Router } from "express";
import { BUILD_INFO } from "../version";

const router = Router();

router.get("/version", (_req, res) => {
  res.json({ ok: true, ...BUILD_INFO });
});

export default router;