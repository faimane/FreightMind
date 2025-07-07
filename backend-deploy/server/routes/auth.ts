import type { Express, Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { db } from "../../db";
import { users, insertUserSchema } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { admin, verifyFirebaseToken, firebaseInitialized } from "../firebase";
import logger from "../services/logger";
import { hashPassword, verifyPassword } from "../services/auth";
import { z } from "zod";
import { firebaseAuthRateLimiter } from "../middleware/rate-limiter";

/**
 * Configure authentication routes
 */

export function setupAuthRoutes(app: Express) {
  // User login with username/password
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }
      
      // Find user by username or email
      const user = await db.query.users.findFirst({
        where: eq(users.username, username)
      });
      
      if (!user || !user.password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Verify password
      const isValidPassword = await verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Set session with full user info needed for subscription checks
      req.session.user = {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        companyName: user.companyName,
        isTrial: user.isTrial || false,
        isSubscribed: user.isSubscribed || false,
        subscriptionStatus: user.subscriptionStatus,
        trialEndsAt: user.trialEndsAt?.toISOString(),
        isActive: !user.isDeleted,
        isVerified: user.emailVerified || false,
        createdAt: user.createdAt.toISOString()
      };
      
      // Save session explicitly
      req.session.save((err) => {
        if (err) {
          console.error('Session save error:', err);
          return res.status(500).json({ message: "Session save failed" });
        }
        
        console.log('User logged in and session saved:', user.username);
        console.log('Session ID:', req.sessionID);
        
        const { password: _, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: "Login failed" });
    }
  });
  
  // User registration
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, email, password, fullName } = req.body;
      
      if (!username || !email || !password) {
        return res.status(400).json({ message: "Username, email, and password required" });
      }
      
      // Check if user exists
      const existingUser = await db.query.users.findFirst({
        where: eq(users.username, username)
      });
      
      if (existingUser) {
        return res.status(409).json({ message: "Username already exists" });
      }
      
      // Hash password and create user
      const hashedPassword = await hashPassword(password);
      
      // Set trial end date (7 days from now)
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 7);
      
      const [newUser] = await db.insert(users).values({
        username,
        email,
        password: hashedPassword,
        fullName: fullName || username,
        role: 'manager',
        emailVerified: false,
        isTrial: true,
        trialEndsAt: trialEndDate,
        isSubscribed: false,
        subscriptionStatus: 'trial'
      }).returning();
      
      // Set session with full user info needed for subscription checks
      req.session.user = {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role,
        companyName: newUser.companyName,
        isTrial: newUser.isTrial || false,
        isSubscribed: newUser.isSubscribed || false,
        subscriptionStatus: newUser.subscriptionStatus,
        trialEndsAt: newUser.trialEndsAt?.toISOString(),
        isActive: !newUser.isDeleted,
        isVerified: newUser.emailVerified || false,
        createdAt: newUser.createdAt.toISOString()
      };
      
      // Save session explicitly
      req.session.save((err) => {
        if (err) {
          console.error('Session save error:', err);
          return res.status(500).json({ message: "Session save failed" });
        }
        
        console.log('User registered and session saved:', newUser.username);
        console.log('Session ID:', req.sessionID);
        
        const { password: _, ...userWithoutPassword } = newUser;
        res.json(userWithoutPassword);
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: "Registration failed" });
    }
  });
  
  // User logout
  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error('Logout error:', err);
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // Forgot password - send reset token
  app.post("/api/auth/forgot-password", async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      // Find user by email
      const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

      if (!user) {
        // Don't reveal if email exists or not for security
        return res.json({ message: "If that email exists, you'll receive a password reset link." });
      }

      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

      // Save reset token to database
      await db.update(users)
        .set({ 
          resetPasswordToken: resetToken,
          resetPasswordExpires: resetExpires
        })
        .where(eq(users.id, user.id));

      // TODO: Send email with reset link
      // For now, we'll just log the token (in production, send email)
      console.log(`Password reset token for ${email}: ${resetToken}`);
      console.log(`Reset link: ${req.protocol}://${req.get('Host')}/reset-password?token=${resetToken}`);

      res.json({ message: "If that email exists, you'll receive a password reset link." });
    } catch (error) {
      console.error('Forgot password error:', error);
      res.status(500).json({ message: "Failed to process password reset request" });
    }
  });

  // Reset password with token
  app.post("/api/auth/reset-password", async (req, res) => {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword) {
        return res.status(400).json({ message: "Token and new password are required" });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters long" });
      }

      // Find user by reset token
      const [user] = await db.select().from(users)
        .where(and(
          eq(users.resetPasswordToken, token),
          // Check token hasn't expired (use sql for date comparison)
        ))
        .limit(1);

      if (!user || !user.resetPasswordExpires) {
        return res.status(400).json({ message: "Invalid or expired reset token" });
      }

      // Check if token has expired
      if (new Date() > new Date(user.resetPasswordExpires)) {
        return res.status(400).json({ message: "Reset token has expired" });
      }

      // Hash new password
      const hashedPassword = await hashPassword(newPassword);

      // Update password and clear reset token
      await db.update(users)
        .set({ 
          password: hashedPassword,
          resetPasswordToken: null,
          resetPasswordExpires: null
        })
        .where(eq(users.id, user.id));

      res.json({ message: "Password successfully reset" });
    } catch (error) {
      console.error('Reset password error:', error);
      res.status(500).json({ message: "Failed to reset password" });
    }
  });

  // Firebase Google Auth integration (fallback)
  // Temporarily disabled rate limiter to fix existing rate limit issues
  app.post("/api/auth/firebase", async (req, res) => {
    try {
      console.log("Firebase auth endpoint called with body:", req.body);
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
      
      // Store user in session directly
      console.log("Storing Firebase user in session");
      (req.session as any).user = {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        companyName: user.companyName,
        firebaseUid: user.firebaseUid
      };
      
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
    } catch (error) {
      logger.error("Firebase authentication error", { error });
      return res.status(500).json({ message: "Internal server error" });
    }
  });
}