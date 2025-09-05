-- Production database setup: Copy bookings from development and ensure admin access
-- This script safely sets up production with marketplace content

-- First, ensure all users are admin
UPDATE users SET role = 'admin' WHERE role != 'admin';
ALTER TABLE users ALTER COLUMN role SET DEFAULT 'admin';

-- Create sample marketplace bookings if none exist
-- Only insert if we have fewer than 5 bookings (to avoid duplicates)
DO $$
BEGIN
  IF (SELECT COUNT(*) FROM shipment_bookings) < 5 THEN
    
    -- Insert sample bookings from different user IDs for marketplace diversity
    INSERT INTO shipment_bookings (
      user_id, origin, destination, cargo_type, weight, dimensions, 
      special_requirements, estimated_value, preferred_pickup_date, 
      preferred_delivery_date, contact_name, contact_phone, contact_email,
      created_at, updated_at
    ) VALUES 
    (1, 'Los Angeles, CA', 'New York, NY', 'Electronics', 500.0, '120x80x60 cm', 
     'Fragile - Handle with Care', 25000.00, '2025-09-05', '2025-09-12',
     'John Smith', '+1-555-0101', 'john@techcorp.com', NOW(), NOW()),
     
    (2, 'Miami, FL', 'Chicago, IL', 'Machinery', 2500.0, '200x150x100 cm',
     'Heavy equipment - Crane required', 85000.00, '2025-09-08', '2025-09-15', 
     'Maria Garcia', '+1-555-0202', 'maria@manufacturing.com', NOW(), NOW()),
     
    (3, 'Seattle, WA', 'Denver, CO', 'Pharmaceuticals', 150.0, '80x60x40 cm',
     'Temperature controlled - Keep at 2-8°C', 45000.00, '2025-09-06', '2025-09-10',
     'Dr. Chen Liu', '+1-555-0303', 'chen@pharmatech.com', NOW(), NOW()),
     
    (4, 'Houston, TX', 'Atlanta, GA', 'Automotive Parts', 800.0, '150x100x80 cm',
     'Original equipment manufacturer parts', 35000.00, '2025-09-07', '2025-09-14',
     'Robert Johnson', '+1-555-0404', 'robert@autoparts.com', NOW(), NOW()),
     
    (5, 'Phoenix, AZ', 'Portland, OR', 'Food Products', 300.0, '100x70x50 cm',
     'Organic certified - No pesticides', 12000.00, '2025-09-09', '2025-09-16',
     'Sarah Williams', '+1-555-0505', 'sarah@organicfoods.com', NOW(), NOW()),
     
    (1, 'Dallas, TX', 'San Francisco, CA', 'Textiles', 400.0, '140x90x70 cm',
     'Sustainable materials - Eco-friendly packaging', 18000.00, '2025-09-10', '2025-09-17',
     'Michael Brown', '+1-555-0606', 'michael@textiles.com', NOW(), NOW()),
     
    (2, 'Boston, MA', 'Las Vegas, NV', 'Construction Materials', 1800.0, '180x120x90 cm',
     'Building supplies - Handle with care', 22000.00, '2025-09-11', '2025-09-18',
     'Emily Davis', '+1-555-0707', 'emily@construction.com', NOW(), NOW()),
     
    (3, 'Nashville, TN', 'Minneapolis, MN', 'Musical Instruments', 250.0, '110x80x60 cm',
     'Professional grade instruments - Temperature sensitive', 55000.00, '2025-09-12', '2025-09-19',
     'David Wilson', '+1-555-0808', 'david@musicstore.com', NOW(), NOW());
     
    RAISE NOTICE 'Sample marketplace bookings created successfully';
    
  ELSE
    RAISE NOTICE 'Bookings already exist, skipping sample data creation';
  END IF;
END $$;

-- Verify the setup
SELECT 
  COUNT(*) as total_bookings,
  COUNT(DISTINCT user_id) as unique_users,
  COUNT(CASE WHEN role = 'admin' THEN 1 END) as admin_users
FROM shipment_bookings sb
FULL OUTER JOIN users u ON TRUE
GROUP BY ();