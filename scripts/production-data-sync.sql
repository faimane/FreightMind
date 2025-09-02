-- Production Database Sync Script
-- This script syncs critical marketplace data to production

-- Create test users if they don't exist
INSERT INTO users (username, email, password_hash, full_name, role, is_trial, trial_ends_at, is_subscribed, subscription_status, created_at)
VALUES 
  ('admintest', 'admin@test.com', '$2a$10$YourHashHere', 'Admin Test', 'admin', true, NOW() + INTERVAL '30 days', true, 'active', NOW()),
  ('user1test', 'user1@test.com', '$2a$10$YourHashHere', 'User One', 'user', true, NOW() + INTERVAL '30 days', false, 'trial', NOW()),
  ('user3test', 'user3@test.com', '$2a$10$YourHashHere', 'User Three', 'user', true, NOW() + INTERVAL '30 days', false, 'trial', NOW()),
  ('user4test', 'user4@test.com', '$2a$10$YourHashHere', 'User Four', 'user', true, NOW() + INTERVAL '30 days', false, 'trial', NOW())
ON CONFLICT (username) DO NOTHING;

-- Get user IDs
DO $$
DECLARE
  admin_id INTEGER;
  user1_id INTEGER;
  user3_id INTEGER;
  user4_id INTEGER;
BEGIN
  SELECT id INTO admin_id FROM users WHERE username = 'admintest';
  SELECT id INTO user1_id FROM users WHERE username = 'user1test';
  SELECT id INTO user3_id FROM users WHERE username = 'user3test';
  SELECT id INTO user4_id FROM users WHERE username = 'user4test';

  -- Insert marketplace bookings for demonstration
  INSERT INTO marketplace_bookings (
    user_id, origin, destination, cargo_type, cargo_weight, 
    preferred_date, budget_min, budget_max, special_requirements,
    status, urgency, temperature_controlled, fragile, hazmat,
    insurance_required, customs_clearance, loading_assistance,
    unloading_assistance, real_time_tracking, express_delivery,
    weekend_delivery, notification_email, notification_sms,
    view_count, interested_carriers, created_at
  ) VALUES
    (admin_id, 'New York, NY', 'Los Angeles, CA', 'Electronics', 5000, 
     NOW() + INTERVAL '7 days', 3000, 5000, 'Handle with care - fragile electronics',
     'active', 'standard', false, true, false,
     true, false, true, true, true, false,
     false, true, false, 0, 0, NOW()),
    
    (user1_id, 'Chicago, IL', 'Houston, TX', 'Fashion Apparel', 2000,
     NOW() + INTERVAL '5 days', 1500, 2500, 'Climate controlled transport required',
     'active', 'urgent', true, false, false,
     true, false, false, false, true, true,
     false, true, true, 0, 0, NOW()),
    
    (user3_id, 'Miami, FL', 'Atlanta, GA', 'Food Products', 8000,
     NOW() + INTERVAL '2 days', 2000, 3500, 'Refrigerated transport mandatory',
     'active', 'urgent', true, false, false,
     true, false, true, true, true, false,
     false, true, false, 0, 0, NOW()),
    
    (user4_id, 'Seattle, WA', 'Portland, OR', 'Medical Equipment', 1000,
     NOW() + INTERVAL '3 days', 1000, 2000, 'Sterile environment required',
     'active', 'standard', true, true, false,
     true, false, true, true, true, false,
     false, true, true, 0, 0, NOW())
  ON CONFLICT DO NOTHING;
  
  RAISE NOTICE 'Marketplace bookings synced successfully';
END $$;

-- Verify the sync
SELECT COUNT(*) as total_bookings FROM marketplace_bookings;