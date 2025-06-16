import { db } from "../db";
import { users } from "@shared/schema";
import { hashPassword } from "../server/services/auth";
import { eq } from "drizzle-orm";

async function createDemoUser() {
  try {
    console.log("Creating demo user for FreightMind...");
    
    // Check if demo user already exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.username, "admin")
    });
    
    if (existingUser) {
      console.log("Demo user 'admin' already exists");
      return;
    }
    
    // Hash the demo password
    const hashedPassword = await hashPassword("password123");
    
    // Create demo admin user
    const [newUser] = await db.insert(users).values({
      username: "admin",
      email: "admin@freightmind.com",
      password: hashedPassword,
      fullName: "FreightMind Administrator",
      role: "admin",
      emailVerified: true,
      companyName: "FreightMind Demo",
      isDeleted: false
    }).returning();
    
    console.log("Demo user created successfully:");
    console.log("Username: admin");
    console.log("Password: password123");
    console.log("Email:", newUser.email);
    console.log("Role:", newUser.role);
    
  } catch (error) {
    console.error("Error creating demo user:", error);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  createDemoUser().then(() => {
    console.log("Demo user creation completed");
    process.exit(0);
  });
}

export { createDemoUser };