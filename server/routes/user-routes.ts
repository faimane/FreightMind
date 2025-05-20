/**
 * User Routes
 * Routes for user management and authentication
 */

import { Router } from "express";
import { UserController } from "../controllers/user-controller";
import { isAuthenticated, hasRole } from "../middleware/auth";
import { validate } from "../middleware/validation";
import { z } from "zod";

// Create router
const router = Router();

// Create controller instance
const userController = new UserController();

// User management routes (protected)
router.get("/", isAuthenticated, hasRole(["admin"]), userController.getAllUsers);
router.get("/me", isAuthenticated, userController.getCurrentUser);
router.get("/:id", isAuthenticated, hasRole(["admin"]), userController.getUserById);
router.post(
  "/",
  isAuthenticated,
  hasRole(["admin"]),
  userController.createUser
);
router.put(
  "/:id",
  isAuthenticated,
  hasRole(["admin"]),
  userController.updateUser
);
router.delete(
  "/:id",
  isAuthenticated,
  hasRole(["admin"]),
  userController.deleteUser
);
router.post(
  "/:id/restore",
  isAuthenticated,
  hasRole(["admin"]),
  userController.restoreUser
);

export default router;