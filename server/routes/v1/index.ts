/**
 * API v1 Routes
 * Central route registry for all API v1 endpoints
 */

import { Router } from "express";
import userRoutes from "../user-routes";
import { errorHandler, notFoundHandler } from "../../middleware/error-handler";

const router = Router();

// Register route modules
router.use("/users", userRoutes);

// API documentation endpoint
router.get("/", (req, res) => {
  res.json({
    message: "FreightMind API v1",
    endpoints: [
      {
        path: "/api/v1/users",
        description: "User management endpoints",
        auth: "Required",
        methods: ["GET", "POST", "PUT", "DELETE"]
      }
    ]
  });
});

// Register error handling middleware
router.use(notFoundHandler);
router.use(errorHandler);

export default router;