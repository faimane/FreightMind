import { Express, Request, Response, NextFunction } from "express";
import { db } from "../../db";
import { users } from "../../shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { admin } from "../firebase";

/**
 * Configure authentication routes
 */
export function setupAuthRoutes(app: Express) {
  // Google sign-in API endpoint
  app.post("/api/login/google", async (req, res) => {
    try {
      // Verify Firebase token
      const { token } = req.body;
      if (!token) {
        return res.status(400).json({ message: "Missing token" });
      }

      // Verify the Firebase ID token
      const decodedToken = await admin.auth().verifyIdToken(token);
      
      // Extract user information
      const { email, name, uid } = decodedToken;
      
      if (!email) {
        return res.status(400).json({ message: "Email not available in token" });
      }
      
      // Check if this user already exists in our database
      let user = await db.query.users.findFirst({
        where: eq(users.email, email)
      });
      
      // If user doesn't exist, create a new one
      if (!user) {
        // Create a new user with Google credentials
        const displayName = name || email.split('@')[0];
        const username = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '') + '_' + Math.floor(Math.random() * 1000);
        
        // Generate a secure random password (user won't need to know this)
        const randomPassword = Math.random().toString(36).slice(-10);
        const hashedPassword = await bcrypt.hash(randomPassword, 10);
        
        const [newUser] = await db.insert(users).values({
          username,
          email,
          password: hashedPassword,
          fullName: displayName,
          role: "user", // Default role for Google sign-ins
          firebaseUid: uid,
          createdAt: new Date(),
          updatedAt: new Date()
        }).returning();
        
        user = newUser;
      } else if (!user.firebaseUid) {
        // Update existing user with Firebase UID if they didn't have one
        await db.update(users)
          .set({ 
            firebaseUid: uid,
            updatedAt: new Date()
          })
          .where(eq(users.id, user.id));
      }
      
      // Check for soft deleted users
      if (user.isDeleted) {
        return res.status(403).json({ message: "User account has been deactivated" });
      }
      
      // Set user in session
      if (req.session) {
        req.session.userId = user.id;
        req.session.userRole = user.role;
      }
      
      // Return user info without sensitive data
      const { password, ...userWithoutPassword } = user;
      res.status(200).json(userWithoutPassword);
      
    } catch (error) {
      console.error("Google auth error:", error);
      res.status(401).json({ message: "Authentication failed" });
    }
  });

  // Traditional login endpoint
  app.post("/api/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }
      
      // Find user by username
      const user = await db.query.users.findFirst({
        where: eq(users.username, username)
      });
      
      if (!user) {
        console.log(`Login failed: User not found - ${username}`);
        return res.status(401).json({ message: "Invalid username or password" });
      }
      
      // Check for soft deleted users
      if (user.isDeleted) {
        return res.status(403).json({ message: "User account has been deactivated" });
      }
      
      // Verify password
      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        console.log(`Login failed: Invalid password for user ${username}`);
        return res.status(401).json({ message: "Invalid username or password" });
      }
      
      // Successful login, set user data in session
      if (req.session) {
        req.session.userId = user.id;
        req.session.userRole = user.role;
        console.log(`Login successful for user ${username} (ID: ${user.id}, Role: ${user.role})`);
      }
      
      // Return user info without password
      const { password: _, ...userWithoutPassword } = user;
      res.status(200).json(userWithoutPassword);
      
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "An error occurred during login" });
    }
  });

  // Logout endpoint
  app.post("/api/logout", (req, res) => {
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          console.error("Error destroying session:", err);
          return res.status(500).json({ message: "Error during logout" });
        }
        
        res.clearCookie("connect.sid");
        res.status(200).json({ message: "Logged out successfully" });
      });
    } else {
      res.status(200).json({ message: "No active session" });
    }
  });

  // Get current user info
  app.get("/api/user", async (req, res) => {
    // Check if user is authenticated via session
    if (!req.session || !req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      // Get user from database
      const user = await db.query.users.findFirst({
        where: eq(users.id, req.session.userId)
      });
      
      if (!user) {
        // Session references a user that no longer exists
        req.session.destroy(() => {});
        return res.status(401).json({ message: "User not found" });
      }
      
      if (user.isDeleted) {
        // User has been soft deleted
        req.session.destroy(() => {});
        return res.status(403).json({ message: "Account deactivated" });
      }
      
      // Return user info without password
      const { password, ...userWithoutPassword } = user;
      res.status(200).json(userWithoutPassword);
      
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Error retrieving user information" });
    }
  });
}