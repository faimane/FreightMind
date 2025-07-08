import { hashPassword } from "../server/services/auth";
import { db } from "../db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

async function createTestAdmin() {
  try {
    const hashedPassword = await hashPassword('admin123');
    
    // Check if admin user already exists
    const existingAdmin = await db.query.users.findFirst({
      where: eq(users.username, 'admin')
    });
    
    if (existingAdmin) {
      // Update existing admin password
      await db.update(users)
        .set({ password: hashedPassword })
        .where(eq(users.username, 'admin'));
      
      console.log('✅ Admin password updated for existing user');
      console.log('Username: admin');
      console.log('Password: admin123');
      console.log('Email: admin@freightmind.com');
      console.log('Role: admin');
    } else {
      // Create new admin user
      const [newAdmin] = await db.insert(users).values({
        username: 'admin',
        password: hashedPassword,
        email: 'admin@freightmind.com',
        fullName: 'FreightMind Admin',
        role: 'admin',
        emailVerified: true,
        isTrial: false,
        isSubscribed: true,
        subscriptionStatus: 'active'
      }).returning();
      
      console.log('✅ Admin user created successfully:');
      console.log('Username: admin');
      console.log('Password: admin123');
      console.log('Email: admin@freightmind.com');
      console.log('Role: admin');
    }
    
  } catch (error) {
    console.error('Error creating/updating admin:', error);
  } finally {
    process.exit(0);
  }
}

createTestAdmin();