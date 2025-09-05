-- Production database fix: Ensure all users have admin role
-- This script is safe to run multiple times

-- Update all existing users to admin role (including new production users)
UPDATE users SET role = 'admin' WHERE role != 'admin';

-- Update default role for new user registrations in production
ALTER TABLE users ALTER COLUMN role SET DEFAULT 'admin';

-- Show the results
SELECT COUNT(*) as users_updated FROM users WHERE role = 'admin';

-- Confirm all users are now admin
SELECT COUNT(*) as total_users, COUNT(CASE WHEN role = 'admin' THEN 1 END) as admin_users 
FROM users;