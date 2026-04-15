import type { Express, Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { db } from "../../db";
import { users, insertUserSchema, affiliates, affiliateReferrals } from "@shared/schema";
import { eq, and, or } from "drizzle-orm";
import logger from "../services/logger";
import { hashPassword, verifyPassword } from "../services/auth";
import { z } from "zod";
import { sendWelcomeEmail, sendEmailVerification, sendPasswordReset } from "../services/postmark-email";
import { verificationTokens } from "@shared/schema";

/**
 * Configure authentication routes
 */

export function setupAuthRoutes(app: Express) {
  // Login validation schema
  const loginSchema = z.object({
    username: z.string().min(1, "Username or email is required"),
    password: z.string().min(1, "Password is required"),
  });

  // User login with username/password
  app.post("/api/auth/login", async (req, res) => {
    try {
      // Validate request body with Zod
      const validationResult = loginSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: validationResult.error.errors[0]?.message || "Invalid input" 
        });
      }

      const { username, password } = validationResult.data;

      // Find user by username or email
      const user = await db.query.users.findFirst({
        where: or(eq(users.username, username), eq(users.email, username))
      });

      if (!user || !user.password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Verify password
      const isValidPassword = await verifyPassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const { password: _, ...userWithoutPassword } = user;

      // regenerate() creates a brand-new session ID, guaranteeing Set-Cookie
      // is always sent regardless of saveUninitialized/resave settings
      req.session.regenerate((err) => {
        if (err) {
          console.error('Session regenerate error:', err);
          return res.status(500).json({ message: 'Session error' });
        }

        // Reassign session data after regenerate (old session is destroyed)
        (req.session as any).userId = user.id;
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

        req.session.save((saveErr) => {
          if (saveErr) {
            console.error('Session save error:', saveErr);
            return res.status(500).json({ message: 'Session save error' });
          }

          console.log(`[LOGIN] User=${user.username} SessionID=${req.sessionID} protocol=${req.protocol} secure=${req.secure} x-fwd-proto=${req.get('x-forwarded-proto')}`);
          const setCookieHeader = res.getHeader('set-cookie');
          console.log(`[LOGIN] Set-Cookie present=${!!setCookieHeader} value=${setCookieHeader ? String(setCookieHeader).slice(0, 80) + '...' : 'NONE'}`);

          res.json(userWithoutPassword);
        });
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Registration validation schema
  const registerSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    fullName: z.string().min(2, "Full name must be at least 2 characters").optional(),
    companyName: z.string().optional(),
  });

  // User registration
  app.post("/api/auth/register", async (req, res) => {
    // ── Cookie diagnostics — always log so we can trace production issues ──
    console.log('[REGISTER] raw cookie header:', req.headers['cookie'] ?? '(none)');
    console.log('[REGISTER] req.cookies object:', JSON.stringify(req.cookies ?? null));
    console.log('[REGISTER] fm_ref value:', (req.cookies as any)?.fm_ref ?? '(not set)');
    console.log('[REGISTER] request origin:', req.headers.origin ?? '(none)');
    // ─────────────────────────────────────────────────────────────────────
    try {
      // Validate request body with Zod
      const validationResult = registerSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: validationResult.error.errors[0]?.message || "Invalid input" 
        });
      }

      const { username, email, password, fullName } = validationResult.data;

      // Check if user exists by username
      const existingUser = await db.query.users.findFirst({
        where: eq(users.username, username)
      });

      if (existingUser) {
        return res.status(409).json({ message: "Username already exists" });
      }

      // Check if email already exists
      const existingEmail = await db.query.users.findFirst({
        where: eq(users.email, email)
      });

      if (existingEmail) {
        return res.status(409).json({ message: "Email already registered. Please use a different email or login with your existing account." });
      }

      // Hash password and create user
      const hashedPassword = await hashPassword(password);

      // Set trial end date (30 days from now) for regular users
      // Admin users get full access without trial restrictions
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 30);
      
      // Determine role - first user is admin, subsequent users are regular users
      const existingUsers = await db.select({ id: users.id }).from(users).limit(1);
      const isFirstUser = existingUsers.length === 0;
      const userRole = isFirstUser ? 'admin' : 'user';
      
      // Admin users bypass trial - they have full access
      // Regular users get 30-day free trial
      const isAdmin = userRole === 'admin';

      const [newUser] = await db.insert(users).values({
        username,
        email,
        password: hashedPassword,
        fullName: fullName || username,
        role: userRole,
        emailVerified: false,
        isTrial: !isAdmin, // Admin doesn't need trial
        trialEndsAt: isAdmin ? null : trialEndDate, // Admin has no trial expiry
        isSubscribed: isAdmin, // Admin has full subscription access
        subscriptionStatus: isAdmin ? 'active' : 'trial' // Admin is active, others on trial
      }).returning();

      // ── Affiliate referral tracking ──────────────────────────────────────
      let isAffiliateRegistration = false;
      try {
        const refCode = req.cookies?.fm_ref as string | undefined;
        if (refCode) {
          logger.info(`[Affiliate] fm_ref cookie present at registration: code=${refCode} userId=${newUser.id}`);
          const affiliate = await db.query.affiliates.findFirst({
            where: and(eq(affiliates.code, refCode), eq(affiliates.status, "active")),
            columns: { id: true },
          });
          if (affiliate) {
            await db.insert(affiliateReferrals).values({
              affiliateId: affiliate.id,
              userId: newUser.id,
              commissionRate: "0.17",
              status: "pending",
            });
            logger.info(`[Affiliate] Referral row created: affiliateId=${affiliate.id} userId=${newUser.id} rate=0.17 code=${refCode}`);

            // Affiliate-referred users must pay immediately — no free trial
            isAffiliateRegistration = true;
            await db.update(users).set({
              isTrial: false,
              trialEndsAt: null,
              subscriptionStatus: 'requires_payment',
            }).where(eq(users.id, newUser.id));
            logger.info(`[Affiliate] Trial removed for affiliate user ${newUser.id} — subscriptionStatus=requires_payment`);
          } else {
            logger.warn(`[Affiliate] fm_ref cookie code not found or inactive: code=${refCode}`);
          }
        }
      } catch (refErr) {
        logger.warn("[Affiliate] Referral tracking at registration failed (non-fatal):", refErr);
      }

      // ── Acquisition source capture ────────────────────────────────────────
      try {
        const refCode = req.cookies?.fm_ref as string | undefined;
        const utmCookieRaw = req.cookies?.fm_utm as string | undefined;
        const awsToken = req.body?.awsToken || req.cookies?.aws_token;
        const referrerHeader = req.headers.referer || req.headers.referrer as string | undefined;

        let acquisitionSource = "organic";
        let acquisitionDetail: string | undefined;
        let utmSource: string | undefined;
        let utmMedium: string | undefined;
        let utmCampaign: string | undefined;
        let referrerUrl: string | undefined;

        if (refCode) {
          acquisitionSource = "affiliate";
          acquisitionDetail = refCode;
        } else if (awsToken) {
          acquisitionSource = "aws_marketplace";
        } else if (utmCookieRaw) {
          try {
            const utm = JSON.parse(utmCookieRaw);
            utmSource = utm.source || undefined;
            utmMedium = utm.medium || undefined;
            utmCampaign = utm.campaign || undefined;
            // Map arbitrary UTM source values into the allowed taxonomy:
            // affiliate, aws_marketplace, linkedin, organic, referral, direct
            const src = (utm.source || "").toLowerCase();
            const med = (utm.medium || "").toLowerCase();
            if (src === "linkedin" || med === "linkedin") {
              acquisitionSource = "linkedin";
            } else if (src === "direct" || med === "none") {
              acquisitionSource = "direct";
            } else if (src || med) {
              // Any other paid/referral source maps to "referral"
              acquisitionSource = "referral";
            } else {
              acquisitionSource = "organic";
            }
            acquisitionDetail = utmSource || undefined;
          } catch (_) {
            acquisitionSource = "referral";
          }
        } else if (referrerHeader) {
          referrerUrl = referrerHeader;
          try {
            const host = new URL(referrerHeader).hostname;
            acquisitionSource = host.includes("freightmind.co") ? "direct" : "referral";
            acquisitionDetail = host;
          } catch (_) {
            acquisitionSource = "referral";
          }
        }

        await db.update(users).set({
          acquisitionSource,
          acquisitionDetail: acquisitionDetail || null,
          utmSource: utmSource || null,
          utmMedium: utmMedium || null,
          utmCampaign: utmCampaign || null,
          referrerUrl: referrerUrl || null,
        }).where(eq(users.id, newUser.id));
      } catch (acqErr) {
        logger.warn("[Auth] Acquisition source capture failed (non-fatal):", acqErr);
      }

      // Send welcome email
      try {
        await sendWelcomeEmail(newUser.email, newUser.username);
        console.log('Welcome email sent to:', newUser.email);

        // Also send email verification
        const verificationToken = crypto.randomBytes(32).toString('hex');
        const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

        // Save verification token to verificationTokens table
        await db.insert(verificationTokens).values({
          token: verificationToken,
          userId: newUser.id,
          type: 'email_verification',
          expires: verificationExpires
        });

        const verificationUrl = `${process.env.APP_URL || 'https://freightmind.co'}/verify-email?token=${verificationToken}`;
        await sendEmailVerification({ to: newUser.email, url: verificationUrl });
        console.log('Verification email sent to:', newUser.email);
      } catch (emailError) {
        console.error('Failed to send welcome/verification email:', emailError);
        // Continue with registration even if email fails
      }

      // Set session with both formats for backward compatibility
      req.session.userId = newUser.id;
      // Store role in session (userRole may not be in session type but it works)

      // Also set full user info needed for subscription checks.
      // For affiliate-referred users, override trial fields because they
      // have already been updated in the DB above (but newUser still holds
      // the original insert values, which had isTrial=true/subscriptionStatus='trial').
      req.session.user = {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role,
        companyName: newUser.companyName,
        isTrial: isAffiliateRegistration ? false : (newUser.isTrial || false),
        isSubscribed: newUser.isSubscribed || false,
        subscriptionStatus: isAffiliateRegistration ? 'requires_payment' : newUser.subscriptionStatus,
        trialEndsAt: isAffiliateRegistration ? undefined : newUser.trialEndsAt?.toISOString(),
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
        // For affiliate users the DB was updated after insert — override stale insert values
        res.json({
          ...userWithoutPassword,
          ...(isAffiliateRegistration ? {
            isTrial: false,
            trialEndsAt: null,
            subscriptionStatus: 'requires_payment',
          } : {}),
        });
      });
    } catch (error: any) {
      console.error('Registration error:', error);

      // Handle specific database errors
      if (error.code === '23505') { // PostgreSQL unique constraint violation
        if (error.constraint === 'users_email_unique') {
          return res.status(409).json({ 
            message: "Email already registered. Please use a different email or login with your existing account." 
          });
        }
        if (error.constraint === 'users_username_unique') {
          return res.status(409).json({ 
            message: "Username already exists. Please choose a different username." 
          });
        }
      }

      // Generic error response
      res.status(500).json({ message: "Registration failed. Please try again." });
    }
  });

  // User logout
  app.post("/api/auth/logout", (req, res) => {
    const sessionId = req.sessionID;
    console.log(`Logout attempt for session ${sessionId}`);
    
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          console.error('Logout error:', err);
          return res.status(500).json({ message: "Logout failed" });
        }
        
        // Clear session cookies
        res.clearCookie('connect.sid');
        res.clearCookie('freightmind.sid');
        res.clearCookie('session');
        
        console.log(`Successfully logged out and destroyed session ${sessionId}`);
        res.json({ message: "Logged out successfully", redirect: "/" });
      });
    } else {
      console.log('No session to destroy');
      res.json({ message: "Already logged out", redirect: "/" });
    }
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

      // Send password reset email
      const resetUrl = `${process.env.APP_URL || 'https://freightmind.co'}/reset-password?token=${resetToken}`;

      try {
        await sendPasswordReset({ to: user.email, url: resetUrl });
        console.log('Password reset email sent to:', user.email);
      } catch (emailError) {
        console.error('Failed to send password reset email:', emailError);
        // Log the reset link as fallback
        console.log(`Password reset token for ${email}: ${resetToken}`);
        console.log(`Reset link: ${resetUrl}`);
      }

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

  // Route to check authentication status (example)
  app.get("/api/auth/status", (req: Request, res: Response, next: NextFunction) => {
    // The original code had extensive logging here, which is now simplified.
    // If there's no user in the session, it directly returns a 401.
    if (!req.session?.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    // If a user exists in the session, return user info
    res.json({ user: req.session.user });
  });
}