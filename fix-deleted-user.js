// Script to undelete user with ID 5
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { users } from './shared/schema.js';
import { eq } from 'drizzle-orm';

async function main() {
  try {
    console.log("Connecting to database...");
    const connectionString = process.env.DATABASE_URL;
    
    if (!connectionString) {
      console.error("DATABASE_URL environment variable is not set");
      process.exit(1);
    }
    
    const client = postgres(connectionString);
    const db = drizzle(client);
    
    console.log("Fixing deleted user with ID 5...");
    const result = await db.update(users)
      .set({ 
        isDeleted: false, 
        deletedAt: null, 
        updatedAt: new Date() 
      })
      .where(eq(users.id, 5))
      .returning();
    
    console.log("Update result:", result);
    
    // Close the database connection
    await client.end();
    console.log("Database connection closed");
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

main();