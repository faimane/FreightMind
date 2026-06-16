import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function auditAdminRoles() {
  const result = await pool.query(`
    SELECT id, email, role, created_at 
    FROM users 
    WHERE role = 'admin' 
    ORDER BY created_at DESC
  `);

  console.log('\n=== ADMIN ROLE AUDIT ===');
  console.log(`Total admin accounts: ${result.rows.length}`);
  if (result.rows.length > 0) {
    console.table(result.rows);
  }

  const allUsers = await pool.query(`SELECT COUNT(*) AS total FROM users`);
  console.log(`\nTotal users in database: ${allUsers.rows[0].total}`);

  console.log('\nTo demote an unintended admin to user role, run:');
  console.log("UPDATE users SET role = 'user' WHERE email = 'email@example.com';");

  await pool.end();
}

auditAdminRoles().catch(console.error);
