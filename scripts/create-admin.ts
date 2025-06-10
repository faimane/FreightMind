import { db } from "../db";
import { users } from "../shared/schema";
import bcryptjs from "bcryptjs";

async function createAdminUser() {
  try {
    // Check if admin already exists
    const existingAdmin = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.username, 'admin')
    });

    if (existingAdmin) {
      console.log('Admin user already exists');
      console.log('Username: admin');
      console.log('Password: admin123');
      return;
    }

    // Hash the password
    const hashedPassword = await bcryptjs.hash('admin123', 10);

    // Create admin user
    const [adminUser] = await db.insert(users).values({
      username: 'admin',
      email: 'admin@freightmind.com',
      password: hashedPassword,
      fullName: 'System Administrator',
      role: 'admin',
      companyName: 'FreightMind Systems',
      isActive: true,
      isVerified: true
    }).returning();

    console.log('Admin user created successfully!');
    console.log('Username: admin');
    console.log('Password: admin123');
    console.log('Email: admin@freightmind.com');
    
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
}

createAdminUser().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});