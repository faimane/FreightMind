import type { Express, Request, Response, NextFunction } from "express";
import { db } from "../../db";
import { users, insertUserSchema } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { admin, verifyFirebaseToken, firebaseInitialized } from "../firebase";
import logger from "../services/logger";
import { hashPassword } from "../services/auth";
import { z } from "zod";
import { firebaseAuthRateLimiter } from "../middleware/rate-limiter";

/**
 * Configure authentication routes
 */

export function setupAuthRoutes(app: Express) {
  // Firebase Google Auth integration
  // Temporarily disabled rate limiter to fix existing rate limit issues
  app.post("/api/auth/firebase", async (req, res) => {
    try {
      console.log("Firebase auth endpoint called");
      const { idToken } = req.body;
      
      if (!idToken) {
        console.log("No ID token provided");
        return res.status(400).json({ message: "ID token is required" });
      }
      
      console.log("Firebase initialization status:", firebaseInitialized ? "initialized" : "not initialized");
      if (!firebaseInitialized) {
        return res.status(500).json({ message: "Firebase authentication not configured" });
      }
      
      // Verify the ID token
      console.log("Verifying Firebase ID token...");
      const decodedToken = await verifyFirebaseToken(idToken);
      
      if (!decodedToken) {
        return res.status(401).json({ message: "Invalid Firebase token" });
      }
      
      // Get the user information from the decoded token
      const { uid, email, name } = decodedToken;
      
      // Check if user exists with this Firebase UID
      // Note: We need to include deleted users in this query to properly check deletion status
      const existingUser = await db.query.users.findFirst({
        where: eq(users.firebaseUid, uid)
      });
      
      let user;
      
      if (existingUser) {
        // User exists, check if they're deleted
        if (existingUser.isDeleted) {
          logger.warn("Attempted login with deleted account", { 
            userId: existingUser.id, 
            email: existingUser.email,
            firebaseUid: uid
          });
          return res.status(403).json({ message: "This account has been deactivated. Please contact support." });
        }
        
        // User exists and is not deleted, log them in
        user = existingUser;
        logger.info("Firebase user logged in", { 
          userId: user.id, 
          email: user.email,
          firebaseUid: uid
        });
      } else {
        // Check if user exists with this email
        const userByEmail = await db.query.users.findFirst({
          where: eq(users.email, email || "")
        });
        
        if (userByEmail) {
          // Link Firebase UID to existing account
          const [updatedUser] = await db.update(users)
            .set({ firebaseUid: uid })
            .where(eq(users.id, userByEmail.id))
            .returning();
          
          user = updatedUser;
          logger.info("Linked Firebase account to existing user", { 
            userId: user.id,
            email: user.email,
            firebaseUid: uid
          });
        } else {
          // Create a new user
          const username = email?.split('@')[0] || `user_${Date.now()}`;
          
          const [newUser] = await db.insert(users).values({
            username,
            password: await hashPassword(Math.random().toString(36).slice(-8)),
            email: email || "",
            fullName: name || username,
            role: "admin", // All new users automatically become admins
            firebaseUid: uid
          }).returning();
          
          user = newUser;
          logger.info("New Firebase user created", { 
            userId: user.id,
            email: user.email,
            firebaseUid: uid
          });
        }
      }
      
      // Manually log user in with Passport
      console.log("Attempting to log in Firebase user with Passport");
      req.login(user, (err) => {
        if (err) {
          console.error("Error logging in Firebase user:", err);
          logger.error("Error logging in Firebase user", { error: err });
          return res.status(500).json({ message: "Error during login" });
        }
        
        console.log("Login successful, storing session data");
        // Store session data
        req.session.userId = user.id;
        req.session.username = user.username;
        req.session.role = user.role;
        
        // Force session save to ensure persistence
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error("Failed to save session:", saveErr);
            logger.error("Session save error", { error: saveErr });
            return res.status(500).json({ message: "Error saving session" });
          }
          
          console.log("Session saved successfully");
          // Return user data (without password)
          const { password, ...userWithoutPassword } = user;
          
          return res.status(200).json(userWithoutPassword);
        });
      });
    } catch (error) {
      logger.error("Firebase authentication error", { error });
      return res.status(500).json({ message: "Internal server error" });
    }
  });
}