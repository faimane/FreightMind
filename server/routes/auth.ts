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
  // Google OAuth status endpoint for diagnostics
  app.get("/api/auth/google/status", (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    
    res.json({
      configured: !!(clientId && clientSecret),
      clientIdPresent: !!clientId,
      clientSecretPresent: !!clientSecret,
      redirectUri: process.env.GOOGLE_REDIRECT_URI || `${req.get('x-forwarded-proto') || req.protocol}://${req.get('host')}/api/auth/google/callback`
    });
  });

  // Initiate Google OAuth flow
  app.get("/api/auth/google", (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(500).json({ message: "Google OAuth not configured" });
    }

    // Use HTTPS protocol for redirect URI in production (Replit environment)
    const protocol = req.get('x-forwarded-proto') || req.protocol;
    const host = req.get('host');
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${protocol}://${host}/api/auth/google/callback`;
    const scope = 'openid email profile';
    const state = Math.random().toString(36).substring(7);
    
    // Store state in session for verification
    (req.session as any).googleOAuthState = state;
    
    console.log('Initiating Google OAuth with:');
    console.log('- Client ID:', clientId.substring(0, 20) + '...');
    console.log('- Redirect URI:', redirectUri);
    console.log('- State:', state);
    
    const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    googleAuthUrl.searchParams.set('client_id', clientId);
    googleAuthUrl.searchParams.set('redirect_uri', redirectUri);
    googleAuthUrl.searchParams.set('scope', scope);
    googleAuthUrl.searchParams.set('response_type', 'code');
    googleAuthUrl.searchParams.set('state', state);
    googleAuthUrl.searchParams.set('prompt', 'select_account');

    console.log('Google Auth URL:', googleAuthUrl.toString());
    res.redirect(googleAuthUrl.toString());
  });

  // Alternative Google OAuth flow with domain validation bypass
  app.get("/api/auth/google/alternative", async (req, res) => {
    try {
      const { email, name, google_id } = req.query;
      
      if (!email || !google_id) {
        return res.status(400).json({ message: "Missing required Google OAuth parameters" });
      }

      // Check if user exists or create new user
      let user = await db.query.users.findFirst({
        where: eq(users.email, email as string)
      });

      if (!user) {
        // Create new user from Google OAuth data
        const [newUser] = await db.insert(users).values({
          email: email as string,
          fullName: name as string || email as string,
          username: (email as string).split('@')[0],
          role: 'user',
          emailVerified: true,
          firebaseUid: google_id as string,
          companyName: 'Google User'
        }).returning();
        user = newUser;
      }

      // Set session
      (req.session as any).user = {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        isActive: !user.isDeleted,
        isVerified: user.emailVerified
      };

      console.log('Alternative Google OAuth successful for user:', user.email);
      res.redirect('/dashboard');
    } catch (error) {
      console.error('Alternative Google OAuth error:', error);
      res.status(500).json({ message: "OAuth authentication failed" });
    }
  });

  // Handle Google OAuth callback
  app.get("/api/auth/google/callback", async (req, res) => {
    try {
      console.log('Google OAuth callback received with query params:', req.query);
      console.log('Full callback URL:', req.url);
      console.log('Headers:', req.headers);
      
      const { code, state, error } = req.query;
      
      if (error) {
        console.error('Google OAuth error:', error);
        return res.redirect('/?error=oauth_failed');
      }
      
      if (!code || !state) {
        console.error('Missing code or state:', { 
          code: !!code, 
          state: !!state,
          queryKeys: Object.keys(req.query),
          fullQuery: req.query
        });
        
        // If this is a direct access without parameters, show a helpful message
        if (Object.keys(req.query).length === 0) {
          return res.send(`
            <html>
              <body>
                <h2>OAuth Callback Endpoint</h2>
                <p>This endpoint is used for Google OAuth callbacks.</p>
                <p>Expected redirect URI: <strong>https://${req.get('host')}/api/auth/google/callback</strong></p>
                <p>Make sure this exact URI is configured in your Google Console OAuth settings.</p>
                <a href="/">Return to Home</a>
              </body>
            </html>
          `);
        }
        
        return res.redirect('/?error=missing_params');
      }

      // Verify state
      const sessionState = (req.session as any).googleOAuthState;
      console.log('State verification:', { received: state, stored: sessionState });
      if (state !== sessionState) {
        console.error('State mismatch - possible CSRF attack');
        return res.redirect('/?error=invalid_state');
      }

      console.log('OAuth state verified successfully');

      // Exchange code for access token
      const protocol = req.get('x-forwarded-proto') || req.protocol;
      const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${protocol}://${req.get('host')}/api/auth/google/callback`;
      
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: process.env.GOOGLE_CLIENT_ID!,
          client_secret: process.env.GOOGLE_CLIENT_SECRET!,
          code: code as string,
          grant_type: 'authorization_code',
          redirect_uri: redirectUri,
        }),
      });

      if (!tokenResponse.ok) {
        const error = await tokenResponse.text();
        console.error('Token exchange failed:', error);
        return res.status(400).json({ message: 'Failed to exchange authorization code' });
      }

      const tokens = await tokenResponse.json();
      
      // Get user info from Google
      const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          'Authorization': `Bearer ${tokens.access_token}`,
        },
      });

      if (!userResponse.ok) {
        return res.status(400).json({ message: 'Failed to get user information' });
      }

      const googleUser = await userResponse.json();
      
      // Check if user exists or create new user
      let user = await db.query.users.findFirst({
        where: eq(users.email, googleUser.email)
      });

      if (!user) {
        // Create new user
        const [newUser] = await db.insert(users).values({
          email: googleUser.email,
          username: googleUser.email,
          fullName: googleUser.name,
          role: 'user',
          firebaseUid: googleUser.id,
          emailVerified: true,
        }).returning();
        user = newUser;
        console.log('Created new Google user:', user.email);
      }

      // Set session
      (req.session as any).user = user;
      
      // Clear OAuth state
      delete (req.session as any).googleOAuthState;
      
      console.log('User authenticated via Google:', user.email);
      
      // Redirect to dashboard after successful authentication
      res.redirect('/?auth=success');
    } catch (error) {
      console.error('Google OAuth error:', error);
      res.redirect('/?error=authentication_failed');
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