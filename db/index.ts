import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Always use SSL for Neon
  connectionTimeoutMillis: 30000, // 30 second timeout
  idleTimeoutMillis: 120000, // FIX: 2 minutes idle timeout (was 1 minute) for session stability
  max: 5, // FIX: Increased to 5 connections for session store + app queries
  min: 1, // FIX: Minimum 1 connection always available
  allowExitOnIdle: false, // Keep pool alive
  statement_timeout: 30000, // 30 second statement timeout
  query_timeout: 30000, // 30 second query timeout
  acquireTimeoutMillis: 10000, // FIX: 10 second timeout to acquire connection from pool
});

// Add error handlers to the pool
pool.on('error', (err) => {
  console.error('Database pool error:', err);
});

pool.on('connect', () => {
  console.log('Database connected successfully');
});

pool.on('remove', () => {
  console.log('Database client removed from pool');
});

export const db = drizzle(pool, { schema });

// Test database connection on startup
async function testConnection() {
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    console.log('Database connection test successful');
    return true;
  } catch (error) {
    console.error('Database connection test failed:', error);
    return false;
  }
}

// Run connection test
testConnection();